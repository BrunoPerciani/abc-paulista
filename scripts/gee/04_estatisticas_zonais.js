/**
 * 04_estatisticas_zonais.js: resumo das variáveis por unidade de análise.
 *
 * Unidade principal: células de 200 m da Grade Estatística 2022 (ID_UNICO).
 * Segunda unidade (teste de MAUP): setores censitários urbanos de 2022.
 *
 * Para cada unidade e variável (NDVI, EVI2, NDBI, LST): média, mediana,
 * desvio-padrão e % de pixels válidos. Um CSV por unidade, no Google Drive.
 * As composições são recalculadas aqui com o mesmo protocolo (modulo.js),
 * então os números batem com os GeoTIFFs dos scripts 02 e 03.
 */
var m = require('users/SEU_USUARIO/abc-paulista:modulo');
var P = m.P;

var regiao = m.areaProcessamento();
var s2 = m.composicaoS2(P.veroes, regiao);
var lst = m.composicaoLst(P.veroes, regiao);
var sufixo = '_verao_' + P.veroes.map(function (v) { return v.nome; }).join('_');

// --- Células de 200 m ------------------------------------------------
var celulas = m.celulasUrbanas();
var estCelulas = m.estatisticasZonais(celulas, s2, lst);
print('Células: exemplo de linha', estCelulas.first());
Export.table.toDrive({
  collection: estCelulas,
  description: 'estatisticas_grade200m' + sufixo,
  fileNamePrefix: 'estatisticas_grade200m' + sufixo,
  folder: P.pastaDrive,
  fileFormat: 'CSV',
  selectors: m.colunasEstatisticas([P.campoIdGrade])
});

// --- Setores censitários urbanos (teste de MAUP) --------------------
var setores = m.setoresUrbanos();
var estSetores = m.estatisticasZonais(setores, s2, lst);
print('Setores: exemplo de linha', estSetores.first());
Export.table.toDrive({
  collection: estSetores,
  description: 'estatisticas_setores2022' + sufixo,
  fileNamePrefix: 'estatisticas_setores2022' + sufixo,
  folder: P.pastaDrive,
  fileFormat: 'CSV',
  selectors: m.colunasEstatisticas([P.campoIdSetor, P.campoMunSetor])
});
