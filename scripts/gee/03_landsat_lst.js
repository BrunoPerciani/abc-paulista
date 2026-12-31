/**
 * 03_landsat_lst.js: temperatura de superfície (LST) do Landsat 8 e 9.
 *
 * Coleções LANDSAT/LC08/C02/T1_L2 e LANDSAT/LC09/C02/T1_L2, banda ST_B10
 * (K = valor × 0,00341802 + 149,0; °C = K − 273,15), nuvens e sombras
 * removidas pela QA_PIXEL. Produto a 30 m; resolução térmica nativa 100 m.
 *
 * Gera duas composições:
 *  - principal: verões 2021-22 e 2022-23 (1º/dez a 31/mar);
 *  - teste: ano inteiro de 2022, só para comparar com o verão.
 */
var m = require('users/SEU_USUARIO/abc-paulista:modulo');
var P = m.P;

var regiao = m.areaProcessamento();
var verao = m.composicaoLst(P.veroes, regiao);
var ano = m.composicaoLst([P.anoTesteLst], regiao);

// --- Conferências no Console ---------------------------------------
print('Protocolo', P.versaoProtocolo,
      'Filtro ST_QA (PROVISÓRIO)', P.stQaMaxK === null ? 'desligado' : P.stQaMaxK);
print('Imagens Landsat no verão', m.colecaoLst(P.veroes, regiao).size());
print('Imagens Landsat em 2022', m.colecaoLst([P.anoTesteLst], regiao).size());

function resumo(img) {
  return img.reduceRegion({
    reducer: ee.Reducer.minMax().combine(ee.Reducer.mean(), '', true),
    geometry: m.mascaraUrbana(), crs: P.crs, scale: 100, maxPixels: 1e10,
    tileScale: P.tileScale
  });
}
print('Verão: LST (°C) e nº de observações', resumo(verao));
print('Ano 2022: LST (°C) e nº de observações', resumo(ano));

// --- Mapa -----------------------------------------------------------
var visLst = {min: 20, max: 45, palette: ['313695', 'ffffbf', 'a50026']};
Map.centerObject(regiao, 11);
Map.addLayer(verao.select('lst'), visLst, 'LST verão (°C)');
Map.addLayer(ano.select('lst'), visLst, 'LST ano 2022 (°C, teste)', false);
Map.addLayer(verao.select('n_obs'), {min: 0, max: 15, palette: ['000000', 'ffffff']}, 'Nº de observações (verão)', false);

// --- Exportação -----------------------------------------------------
var sufixo = '_landsat_verao_' + P.veroes.map(function (v) { return v.nome; }).join('_');
m.exportarRaster(verao.select('lst'),   'lst'  + sufixo, P.escalaLandsat, regiao, false);
m.exportarRaster(verao.select('n_obs'), 'nobs' + sufixo, P.escalaLandsat, regiao, true);
m.exportarRaster(ano.select('lst'),     'lst_landsat_' + P.anoTesteLst.nome + '_teste',  P.escalaLandsat, regiao, false);
m.exportarRaster(ano.select('n_obs'),   'nobs_landsat_' + P.anoTesteLst.nome + '_teste', P.escalaLandsat, regiao, true);
