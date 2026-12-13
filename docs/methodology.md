# Metodologia

Etapas previstas no projeto (fluxograma em [`../figures/methodology.png`](../figures/methodology.png)). Este documento será detalhado à medida que cada etapa for executada.

1. **Revisão bibliográfica e recorte territorial.** Definição dos limites territoriais e da unidade de análise do ABC Paulista com base nos setores censitários do IBGE.
2. **Sensoriamento remoto.** Aquisição e processamento de dados no Google Earth Engine para estimar os valores médios de EVI, NDBI e LST no ano de 2022.
3. **Dados demográficos e socioeconômicos.** Coleta e organização dos dados dos setores censitários do Censo Demográfico 2022 (IBGE).
4. **Áreas e equipamentos de lazer.** Levantamento no OpenStreetMap e cálculo de um indicador de incidência territorial por setor censitário.
5. **Construção dos indicadores.** Padronização e reclassificação das variáveis segundo intervalos definidos metodologicamente.
6. **Matriz de prioridade.** Integração dos indicadores para identificar as áreas mais adequadas à implementação de Infraestrutura Verde Urbana.
7. **Aplicação do framework.** Aplicação no ABC Paulista e análise estatística comparativa entre os municípios, incluindo sobreposição espacial com territórios de favelas.
8. **Hotspots.** Estimador de densidade Kernel aplicado ao índice síntese de prioridade.
9. **Validação e replicabilidade.** Validação interpretativa dos resultados e proposição de um framework replicável com etapas metodológicas nomeadas.
