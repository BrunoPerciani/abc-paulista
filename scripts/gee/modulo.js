/**
 * modulo.js: parâmetros e funções comuns a todos os scripts do GEE.
 *
 * Protocolo: Fase B1 do plano de ação, "Protocolo de padronização",
 * aprovado pelo Bruno em 23/12/2026.
 *
 * Como usar: este arquivo fica no seu repositório do Code Editor
 * (ver scripts/gee/README.md) e os outros scripts o carregam com
 *   var m = require('users/SEU_USUARIO/abc-paulista:modulo');
 *
 * Tudo o que pode mudar (caminhos dos assets, datas, limiares) está na
 * seção PARÂMETROS. Não altere valores em outros lugares, para que todos
 * os scripts usem sempre o mesmo protocolo.
 */

// =====================================================================
// PARÂMETROS
// =====================================================================

var P = {
  versaoProtocolo: 'B1-2026-12-23',

  // --- Assets enviados por você ao GEE (ver README, passo 2) ---------
  // Troque SEU_PROJETO pelo id do seu projeto do Google Cloud.
  assetMunicipios: 'projects/SEU_PROJETO/assets/abc/municipios_abc_2025',
  assetSetores:    'projects/SEU_PROJETO/assets/abc/setores_abc_2022',
  assetGrade:      'projects/SEU_PROJETO/assets/abc/grade_abc_2022',

  // --- Campos das tabelas do IBGE (conferidos nos arquivos em 23/12/2026) ---
  campoSituacao: 'SITUACAO',  // setores 2022: situação urbana/rural
  valorUrbano:   'Urbana',    // valor que marca o setor urbano
  campoIdSetor:  'CD_SETOR',
  campoMunSetor: 'CD_MUN',
  campoIdGrade:  'ID_UNICO',  // Grade Estatística 2022
  campoPopGrade: 'TOTAL',     // população da célula (só para conferência)

  // --- Área de estudo -------------------------------------------------
  bordaM: 500,                // borda em volta da máscara urbana (m)
  // As células de 200 m e de 1 km vêm no mesmo arquivo da grade.
  // Fica com a célula cuja área é menor que este valor (200 m = 40.000 m²).
  areaMaxCelulaM2: 100000,

  // --- Período: verões de 1º/dez a 31/mar ------------------------------
  // A data final é exclusiva no GEE, por isso 1º de abril.
  veroes: [
    {nome: '2021_22', inicio: '2021-12-01', fim: '2022-04-01'},
    {nome: '2022_23', inicio: '2022-12-01', fim: '2023-04-01'}
    // Se faltar cobertura, acrescente o verão seguinte:
    // {nome: '2023_24', inicio: '2023-12-01', fim: '2024-04-01'}
  ],
  // LST do ano inteiro de 2022: só como teste (comparar com o verão).
  anoTesteLst: {nome: 'ano2022', inicio: '2022-01-01', fim: '2023-01-01'},

  // --- Nuvens -----------------------------------------------------------
  // PROVISÓRIO: o limiar ainda está em aberto na conversa de metodologia.
  // Pixel fica se cs_cdf >= limiar (1 = céu limpo, 0 = nuvem).
  csLimiar: 0.60,
  // PROVISÓRIO: incerteza máxima da LST (ST_QA, em kelvin).
  // null = filtro desligado até o limiar ser definido.
  stQaMaxK: null,

  // --- Saída ----------------------------------------------------------
  crs: 'EPSG:31983',          // SIRGAS 2000 / UTM 23S
  escalaS2: 10,               // m
  escalaLandsat: 30,          // m (resolução térmica nativa: 100 m)
  nodata: -9999,
  pastaDrive: 'GEE_abc_paulista',
  tileScale: 4                // aumente para 8 ou 16 se der "out of memory"
};
exports.P = P;

// =====================================================================
// ÁREA DE ESTUDO
// =====================================================================

/** Os 7 municípios do ABC (malha IBGE). */
function municipios() {
  return ee.FeatureCollection(P.assetMunicipios);
}

/** Limite externo do ABC, numa geometria só. */
function limiteABC() {
  return municipios().geometry().dissolve(1);
}

/** Setores censitários de situação urbana (Censo 2022) dentro do ABC. */
function setoresUrbanos() {
  return ee.FeatureCollection(P.assetSetores)
    .filterBounds(limiteABC())
    .filter(ee.Filter.eq(P.campoSituacao, P.valorUrbano));
}

/** Máscara urbana: união dos setores urbanos, recortada pelo limite do ABC. */
function mascaraUrbana() {
  return setoresUrbanos().geometry().dissolve(1).intersection(limiteABC(), 1);
}

/** Área de processamento: máscara urbana com a borda de 500 m. */
function areaProcessamento() {
  return mascaraUrbana().buffer(P.bordaM, 1);
}

/**
 * Células de 200 m da Grade Estatística 2022 cujo centroide cai num setor
 * urbano do ABC. As células de 1 km ficam de fora pelo filtro de área.
 */
function celulasUrbanas() {
  var grade = ee.FeatureCollection(P.assetGrade)
    .filterBounds(limiteABC())
    .map(function (f) {
      return f.set('area_m2', f.geometry().area(1));
    })
    .filter(ee.Filter.lt('area_m2', P.areaMaxCelulaM2));

  var centroides = grade.map(function (f) {
    return ee.Feature(f.geometry().centroid(1)).copyProperties(f, [P.campoIdGrade]);
  });
  var dentro = ee.Join.simple().apply({
    primary: centroides,
    secondary: setoresUrbanos(),
    condition: ee.Filter.intersects({leftField: '.geo', rightField: '.geo', maxError: 1})
  });
  var ids = dentro.aggregate_array(P.campoIdGrade);
  return grade.filter(ee.Filter.inList(P.campoIdGrade, ids));
}

exports.municipios = municipios;
exports.limiteABC = limiteABC;
exports.setoresUrbanos = setoresUrbanos;
exports.mascaraUrbana = mascaraUrbana;
exports.areaProcessamento = areaProcessamento;
exports.celulasUrbanas = celulasUrbanas;

// =====================================================================
// SENTINEL-2: NDVI, EVI2 e NDBI
// =====================================================================

/**
 * Uma imagem Sentinel-2 vira três índices, com nuvens e sombras removidas
 * pelo Cloud Score+ (banda cs_cdf).
 */
function indicesS2(img) {
  var limpo = img.select('cs_cdf').gte(P.csLimiar);
  // Reflectância = valor ÷ 10.000. O deslocamento de +1000 do baseline
  // 04.00 já vem corrigido na coleção HARMONIZED.
  var r = img.select(['B4', 'B8', 'B11']).divide(10000);
  var ndvi = r.normalizedDifference(['B8', 'B4']).rename('ndvi');
  var evi2 = r.expression('2.5 * (N - R) / (N + 2.4 * R + 1)', {
    N: r.select('B8'), R: r.select('B4')
  }).rename('evi2');
  // B11 tem 20 m: o GEE reamostra para 10 m ao calcular o NDBI.
  var ndbi = r.normalizedDifference(['B11', 'B8']).rename('ndbi');
  return ee.Image(ee.Image.cat(ndvi, evi2, ndbi)
    .updateMask(limpo)
    .copyProperties(img, ['system:time_start', 'system:index']));
}

/** Coleção de índices do Sentinel-2 para uma lista de janelas de datas. */
function colecaoS2(janelas, regiao) {
  var cs = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
  var col = ee.ImageCollection([]);
  janelas.forEach(function (j) {
    col = col.merge(
      ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
        .filterBounds(regiao)
        .filterDate(j.inicio, j.fim)
        .linkCollection(cs, ['cs_cdf'])
        .map(indicesS2)
    );
  });
  return col;
}

/**
 * Composição do Sentinel-2: mediana por pixel de cada índice e o número
 * de observações válidas (n_obs).
 */
function composicaoS2(janelas, regiao) {
  var col = colecaoS2(janelas, regiao);
  var mediana = col.median();
  var nObs = col.select('ndvi').count().rename('n_obs');
  return mediana.addBands(nObs).clip(regiao).set({
    protocolo: P.versaoProtocolo,
    cs_limiar: P.csLimiar,
    n_imagens: col.size()
  });
}

exports.colecaoS2 = colecaoS2;
exports.composicaoS2 = composicaoS2;

// =====================================================================
// LANDSAT 8 e 9: LST
// =====================================================================

/** Uma imagem Landsat C2 L2 vira LST em °C, com nuvens e sombras removidas. */
function lstLandsat(img) {
  var qa = img.select('QA_PIXEL');
  // Bits: 0 preenchimento, 1 nuvem dilatada, 2 cirro, 3 nuvem, 4 sombra.
  var bits = (1 << 0) | (1 << 1) | (1 << 2) | (1 << 3) | (1 << 4);
  var ok = qa.bitwiseAnd(bits).eq(0);
  if (P.stQaMaxK !== null) {
    // ST_QA: incerteza da temperatura, em kelvin × 100.
    ok = ok.and(img.select('ST_QA').multiply(0.01).lte(P.stQaMaxK));
  }
  var lst = img.select('ST_B10')
    .multiply(0.00341802).add(149.0)   // kelvin
    .subtract(273.15)                  // °C
    .rename('lst');
  return ee.Image(lst.updateMask(ok)
    .copyProperties(img, ['system:time_start', 'system:index', 'SPACECRAFT_ID']));
}

/** Coleção de LST (Landsat 8 + 9) para uma lista de janelas de datas. */
function colecaoLst(janelas, regiao) {
  var col = ee.ImageCollection([]);
  janelas.forEach(function (j) {
    var l8 = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2');
    var l9 = ee.ImageCollection('LANDSAT/LC09/C02/T1_L2');
    col = col.merge(
      l8.merge(l9)
        .filterBounds(regiao)
        .filterDate(j.inicio, j.fim)
        .map(lstLandsat)
    );
  });
  return col;
}

/** Composição da LST: mediana por pixel e número de observações válidas. */
function composicaoLst(janelas, regiao) {
  var col = colecaoLst(janelas, regiao);
  return col.median()
    .addBands(col.count().rename('n_obs'))
    .clip(regiao)
    .set({
      protocolo: P.versaoProtocolo,
      st_qa_max_k: P.stQaMaxK === null ? 'desligado' : P.stQaMaxK,
      n_imagens: col.size()
    });
}

exports.colecaoLst = colecaoLst;
exports.composicaoLst = composicaoLst;

// =====================================================================
// EXPORTAÇÃO
// =====================================================================

/**
 * Exporta uma banda como GeoTIFF para o Google Drive, em EPSG:31983,
 * com os pixels sem dado gravados como P.nodata.
 */
function exportarRaster(img, nome, escala, regiao, inteiro) {
  var saida = inteiro ? img.toInt16() : img.toFloat();
  Export.image.toDrive({
    image: saida.unmask(P.nodata, false),
    description: nome,
    fileNamePrefix: nome,
    folder: P.pastaDrive,
    region: regiao,
    crs: P.crs,
    scale: escala,
    maxPixels: 1e13,
    formatOptions: {noData: P.nodata, cloudOptimized: true}
  });
}

/**
 * Estatística zonal por unidade (célula ou setor): média, mediana,
 * desvio-padrão e % de pixels válidos de cada variável.
 *  - s2: composição do Sentinel-2 (bandas ndvi, evi2, ndbi), a 10 m
 *  - lst: composição da LST (banda lst), a 30 m
 */
function estatisticasZonais(unidades, s2, lst) {
  var red = ee.Reducer.mean()
    .combine(ee.Reducer.median(), '', true)
    .combine(ee.Reducer.stdDev(), '', true)
    .combine(ee.Reducer.count(), '', true);

  // A banda constante "px" conta todos os pixels da unidade, para o %.
  var img10 = s2.select(['ndvi', 'evi2', 'ndbi'])
    .addBands(ee.Image.constant(1).rename('px10'));
  var img30 = lst.select(['lst'])
    .addBands(ee.Image.constant(1).rename('px30'));

  var r = img10.reduceRegions({
    collection: unidades, reducer: red,
    crs: P.crs, scale: P.escalaS2, tileScale: P.tileScale
  });
  r = img30.reduceRegions({
    collection: r, reducer: red,
    crs: P.crs, scale: P.escalaLandsat, tileScale: P.tileScale
  });

  function pct(f, banda, total) {
    var n = ee.Number(f.get(banda + '_count'));
    var t = ee.Number(f.get(total + '_count'));
    return ee.Algorithms.If(t.gt(0), n.divide(t).multiply(100), null);
  }
  return r.map(function (f) {
    return f.set({
      ndvi_pct_validos: pct(f, 'ndvi', 'px10'),
      evi2_pct_validos: pct(f, 'evi2', 'px10'),
      ndbi_pct_validos: pct(f, 'ndbi', 'px10'),
      lst_pct_validos:  pct(f, 'lst',  'px30')
    });
  });
}

/** Colunas do CSV, na ordem: id da unidade + estatísticas. */
function colunasEstatisticas(colunasId) {
  var cols = colunasId.slice();
  ['ndvi', 'evi2', 'ndbi', 'lst'].forEach(function (v) {
    cols.push(v + '_mean', v + '_median', v + '_stdDev', v + '_pct_validos');
  });
  return cols;
}

exports.exportarRaster = exportarRaster;
exports.estatisticasZonais = estatisticasZonais;
exports.colunasEstatisticas = colunasEstatisticas;
