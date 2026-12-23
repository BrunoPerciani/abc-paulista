/**
 * 02_sentinel2_indices.js: NDVI, EVI2 e NDBI do Sentinel-2 (10 m).
 *
 * Coleção COPERNICUS/S2_SR_HARMONIZED, verões de 1º/dez a 31/mar
 * (2021-22 e 2022-23 juntos), nuvens removidas pelo Cloud Score+,
 * mediana por pixel e número de observações válidas.
 *
 * Exporta para o Google Drive (pasta P.pastaDrive) um GeoTIFF por variável,
 * em EPSG:31983, com nodata = -9999. As tarefas aparecem na aba "Tasks":
 * clique em "Run" em cada uma.
 */
var m = require('users/SEU_USUARIO/abc-paulista:modulo');
var P = m.P;

var regiao = m.areaProcessamento();
var col = m.colecaoS2(P.veroes, regiao);
var comp = m.composicaoS2(P.veroes, regiao);

// --- Conferências no Console ---------------------------------------
print('Protocolo', P.versaoProtocolo, 'Limiar Cloud Score+ (PROVISÓRIO)', P.csLimiar);
print('Imagens Sentinel-2 na janela', col.size());
print('Observações válidas por pixel (mín., média, máx.)',
      comp.select('n_obs').reduceRegion({
        reducer: ee.Reducer.minMax().combine(ee.Reducer.mean(), '', true),
        geometry: m.mascaraUrbana(), crs: P.crs, scale: 100, maxPixels: 1e10,
        tileScale: P.tileScale
      }));

// --- Mapa -----------------------------------------------------------
Map.centerObject(regiao, 11);
Map.addLayer(comp.select('ndvi'), {min: 0, max: 0.8, palette: ['a50026', 'ffffbf', '006837']}, 'NDVI');
Map.addLayer(comp.select('evi2'), {min: 0, max: 0.6, palette: ['a50026', 'ffffbf', '006837']}, 'EVI2', false);
Map.addLayer(comp.select('ndbi'), {min: -0.4, max: 0.3, palette: ['2166ac', 'f7f7f7', 'b2182b']}, 'NDBI', false);
Map.addLayer(comp.select('n_obs'), {min: 0, max: 30, palette: ['000000', 'ffffff']}, 'Nº de observações', false);

// --- Exportação -----------------------------------------------------
var sufixo = '_s2_verao_' + P.veroes.map(function (v) { return v.nome; }).join('_');
m.exportarRaster(comp.select('ndvi'),  'ndvi'  + sufixo, P.escalaS2, regiao, false);
m.exportarRaster(comp.select('evi2'),  'evi2'  + sufixo, P.escalaS2, regiao, false);
m.exportarRaster(comp.select('ndbi'),  'ndbi'  + sufixo, P.escalaS2, regiao, false);
m.exportarRaster(comp.select('n_obs'), 'nobs'  + sufixo, P.escalaS2, regiao, true);
