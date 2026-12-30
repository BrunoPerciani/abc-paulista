# Metodologia

Metodologia fechada em 23/12/2026, aprovada por Bruno após a reunião com o orientador. Ela substitui a da versão 0.1 do projeto (Edital 02/2026), resumida no fim desta página. O documento de trabalho completo, com justificativas e comparações, é o plano de ação da metodologia (fora do repositório).

O estudo cruza a **necessidade ambiental** de cada célula urbana de 200 m (falta de verde, falta de árvores na rua, calor, construção) com a **demanda social** (densidade, renda, acesso a verde) para apontar onde a Infraestrutura Verde Urbana é mais urgente.

O trabalho tem quatro fases. Cada uma depende da anterior.

| Fase | Conteúdo | Etapas do fluxograma proposto | Relatório |
|---|---|---|---|
| A | Base territorial e dados | 1 e 2 | parcial |
| B | Processamento no Google Earth Engine (cubo de dados e IA) | 3 | parcial |
| C | Indicadores e matriz de prioridade | 4 e 5 | parcial |
| D | Robustez, análises e validação | 6 a 8 | final |

## Fase A: base territorial e dados

**A1. Área urbana e unidade de análise.** Máscara urbana com os setores de situação urbana do Censo 2022 sobre o limite do ABC. A unidade principal é a **célula de 200 m da Grade Estatística 2022** (IBGE). Uma célula entra quando o centroide cai em setor urbano. População (`TOTAL`) e domicílios (`TOTAL_DOM`) vêm direto da grade. A renda, que só existe por setor, é transferida às células por **dasimetria**, com peso nos domicílios de cada célula (Mennis, 2003). Células sem moradores recebem nota A, mas ficam fora da prioridade. Tudo é refeito por setor censitário como teste de MAUP (Openshaw, 1984).

- Limitação declarada: a renda transferida mantém a resolução do setor, e as células de um setor ficam com o mesmo valor.
- Projeção: a grade (Albers de área igual) é reprojetada para EPSG:31983; as áreas são conferidas na projeção original.

**A2. Conferência das bases.** Grade Estatística 2022, renda do responsável por setor (V06001–V06005, variável a confirmar), polígonos de Favelas e Comunidades Urbanas (FCU), arborização por face de quadra (Censo 2022, campos a conferir) e áreas verdes e ruas do OpenStreetMap em recorte histórico de 2022.

## Fase B: processamento no GEE

**B1. Composição e índices.** Imagens do verão (1º/dez a 31/mar) de 2021–22 e 2022–23, sem nuvens e sombras, reduzidas a uma mediana única por pixel. O protocolo de padronização está em [`../scripts/gee/`](../scripts/gee/).

| Variável | Sensor e coleção | Resolução | Papel |
|---|---|---|---|
| NDVI | Sentinel-2 L2A (`COPERNICUS/S2_SR_HARMONIZED`) | 10 m | índice de vegetação principal |
| EVI2 | Sentinel-2 L2A | 10 m | teste de robustez do NDVI |
| NDBI | Sentinel-2 L2A (B11 reamostrada) | 10 m | área construída |
| LST | Landsat 8 e 9, Coleção 2 nível 2 (`ST_B10`) | 30 m (térmica nativa 100 m) | temperatura de superfície |

Os índices vêm só do Sentinel-2, então não há harmonização entre sensores. Nuvens: Cloud Score+ no Sentinel-2 (`cs_cdf` ≥ 0,60, provisório) e `QA_PIXEL` no Landsat (limiar de `ST_QA` a definir).

**B2. IA 1: cobertura do solo a 10 m.** Random Forest sobre o Satellite Embedding V1 (Brown et al., 2025) e os índices do Sentinel-2, com classes árvore, vegetação rasteira, impermeável, solo e água. Comparação com a altura de copa de 1 m (Meta e WRI; Tolan et al., 2024 [conferir]) e com o Google Open Buildings. Acurácia com área ajustada pelo erro (Olofsson et al., 2014 [conferir]).

**B3. IA 2: LST a 10 m (opcional, só no relatório final).** Regressão Random Forest entre a LST de 100 m e os índices do Sentinel-2 (Hutengs e Vohland, 2016 [conferir]).

## Fase C: indicadores e matriz de prioridade

**C1. Subíndices A e S.** Cada camada é resumida por célula (estatística zonal), convertida em percentil de 0 a 1 em toda a área urbana do ABC e combinada por média com pesos iguais dentro de cada dimensão.

| Subíndice | Indicador | Prioridade maior quando o valor é |
|---|---|---|
| A. Necessidade ambiental | NDVI (EVI2 como teste) | baixo |
| A | Fração de copa arbórea | baixa |
| A | Arborização viária: % do comprimento de faces de quadra com árvore | baixa |
| A | Superfície impermeável ou área construída | alta |
| A | LST | alta |
| S. Demanda social | Densidade líquida (população ÷ área urbanizada da célula) | alta |
| S | Rendimento do responsável (transferido do setor) | baixo |
| S | Área verde acessível por habitante (C2) | baixa |

Redundância testada por Spearman, VIF e PCA. Se a arborização viária tiver Spearman acima de 0,8 com a copa ou VIF acima de 5, ela sai da nota A e passa a validar a copa e a IA 1.

**C2. Acesso a áreas verdes.** Substitui o índice de lazer da v0.1. Indicador principal: área verde acessível por habitante pelo **2SFCA** (Luo e Wang, 2003), a 10 minutos a pé pela rede de ruas do OSM (2022). Complementar: distância a pé até a área verde mais próxima com 0,5 ha ou mais. Também se calcula o % de moradores a até 300 m de um parque (regra 3-30-300).

**C3. Matriz de prioridade 3 × 3.** A e S divididos em tercis e cruzados, com as 9 combinações agrupadas em **5 níveis de prioridade**. Índice contínuo de apoio: média geométrica de A e S (OECD e JRC, 2008 [conferir]).

## Fase D: robustez, análises e validação

Núcleo:

- **D1. Robustez:** Monte Carlo com milhares de recálculos variando pesos e erros dos dados; comparação grade × setor (MAUP).
- **D2. Favelas e Comunidades Urbanas:** todas as FCU caracterizadas e estratificadas por porte e relevo, comparadas por pareamento com áreas fora de FCU semelhantes em renda, densidade e declividade, usando o subíndice A (que não tem renda). Célula marcada como FCU com 50% ou mais da área em favela.
- **D3. Municípios e hotspots:** % da área e da população em prioridade muito alta por município, com testes que consideram a vizinhança (correção de Holm) e curva de Lorenz. Hotspots por **Getis-Ord Gi\*** com correção FDR, no lugar do Kernel; permutações restritas por setor.
- **D4. Validação:** interna (D1), convergente (correlação de S com o IPVS da Fundação SEADE [conferir versão]), da classificação (B2).

Opcionais: índices de Sobol, LISA bivariado A × S e MGWR da LST sobre copa, impermeável e densidade.

## O que mudou em relação à v0.1

| v0.1 (Edital 02/2026) | Metodologia de 23/12/2026 |
|---|---|
| Setor censitário como unidade, área total dos municípios | Célula de 200 m da Grade Estatística, só área urbana; setor como teste de MAUP |
| EVI, NDBI e LST do Landsat, média anual de 2022 | NDVI (EVI2 como teste) e NDBI do Sentinel-2 a 10 m; LST do Landsat; mediana dos verões 2021–2023 |
| Sem cobertura do solo nem copa | IA 1 (Random Forest sobre embeddings), copa de 1 m, Open Buildings, arborização por face de quadra |
| Índice de lazer (incidência por setor, OSM) | 2SFCA e distância em rede (OSM 2022) |
| Normalização e reclassificação em matriz de 5 classes | Percentis, subíndices A e S e matriz 3 × 3 agrupada em 5 níveis |
| Sobreposição com favelas | Comparação pareada das FCU, estratificadas, pelo subíndice A |
| Kernel para hotspots | Getis-Ord Gi\* com FDR; Monte Carlo de pesos e testes espaciais |

O fluxograma em [`../figures/methodology.png`](../figures/methodology.png) é o da v0.1 (Figura 02 do projeto). O fluxograma da metodologia nova será adicionado quando estiver pronto.
