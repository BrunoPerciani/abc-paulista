/**
 * 01_area_estudo.js: confere a área de estudo antes de processar imagens.
 *
 * Mostra no mapa o limite do ABC, a máscara urbana (setores urbanos 2022),
 * a área de processamento (máscara + 500 m) e as células urbanas de 200 m.
 * No Console, imprime os números para a memória de cálculo.
 *
 * Não exporta nada. Rode este script primeiro e confira os números.
 */
var m = require('users/SEU_USUARIO/abc-paulista:modulo');
var P = m.P;

var municipios = m.municipios();
var mascara = m.mascaraUrbana();
var area = m.areaProcessamento();
var celulas = m.celulasUrbanas();
var setores = m.setoresUrbanos();

// --- Mapa -----------------------------------------------------------
Map.centerObject(municipios, 10);
Map.addLayer(municipios.style({color: '000000', fillColor: '00000000', width: 2}), {}, 'Municípios do ABC');
Map.addLayer(ee.Image().paint(area, 1), {palette: ['ffcc00'], opacity: 0.3}, 'Área de processamento (+500 m)');
Map.addLayer(ee.Image().paint(mascara, 1), {palette: ['ff0000'], opacity: 0.4}, 'Máscara urbana');
Map.addLayer(celulas.style({color: '0000ff', fillColor: '00000000', width: 1}), {}, 'Células de 200 m', false);

// --- Números para conferir -----------------------------------------
function km2(geom) {
  return ee.Number(geom.area(1)).divide(1e6);
}
print('Protocolo', P.versaoProtocolo);
print('Municípios no asset', municipios.size());
print('Área do ABC (km²)', km2(m.limiteABC()));
print('Setores urbanos', setores.size());
print('Área da máscara urbana (km²)', km2(mascara));
print('Área de processamento (km²)', km2(area));
print('Células urbanas de 200 m', celulas.size());
print('População nas células (campo ' + P.campoPopGrade + ')',
      celulas.aggregate_sum(P.campoPopGrade));

// Área urbana por município (km²)
var porMunicipio = municipios.map(function (f) {
  return f.set({
    area_km2: km2(f.geometry()),
    area_urbana_km2: km2(f.geometry().intersection(mascara, 1))
  });
});
print('Área urbana por município', porMunicipio.select(['.*'], null, false));

// Campos dos assets, para conferir os nomes usados em modulo.js
print('Exemplo de setor (confira os campos)', ee.FeatureCollection(P.assetSetores).first());
print('Exemplo de célula (confira os campos)', ee.FeatureCollection(P.assetGrade).first());
print('Valores do campo de situação',
      ee.FeatureCollection(P.assetSetores).aggregate_histogram(P.campoSituacao));
