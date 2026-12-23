# Scripts do Google Earth Engine

Processamento da Fase B1 (composição e índices) segundo o protocolo de padronização aprovado em 23/12/2026. Os scripts são para o **Code Editor** do GEE (JavaScript, no navegador), sem instalar nada.

| Arquivo | O que faz | Exporta |
|---|---|---|
| `modulo.js` | Parâmetros (assets, datas, limiares) e funções comuns. Os outros scripts o carregam | nada |
| `01_area_estudo.js` | Monta e confere a área de estudo: máscara urbana, borda de 500 m, células de 200 m | nada (só Console e mapa) |
| `02_sentinel2_indices.js` | NDVI, EVI2 e NDBI do Sentinel-2 a 10 m, mediana dos verões | 4 GeoTIFFs (3 índices + nº de observações) |
| `03_landsat_lst.js` | LST do Landsat 8 e 9, mediana dos verões e teste com o ano de 2022 | 4 GeoTIFFs (LST + nº de observações, verão e ano) |
| `04_estatisticas_zonais.js` | Média, mediana, desvio-padrão e % de pixels válidos por unidade | 2 CSVs (células de 200 m e setores) |

## Protocolo aplicado

| Item | Sentinel-2 (índices) | Landsat 8 e 9 (LST) |
|---|---|---|
| Coleção | `COPERNICUS/S2_SR_HARMONIZED` | `LANDSAT/LC08/C02/T1_L2` e `LANDSAT/LC09/C02/T1_L2` |
| Escala | reflectância = valor ÷ 10.000 | K = `ST_B10` × 0,00341802 + 149,0; °C = K − 273,15 |
| Nuvens | Cloud Score+ (`cs_cdf` ≥ 0,60, **provisório**) | `QA_PIXEL` bits 1 a 4 (e bit 0, preenchimento); `ST_QA` **desligado até definir o limiar** |
| Bandas | B4 e B8 a 10 m; B11 a 20 m, reamostrado só no NDBI | `ST_B10`, produto a 30 m (térmica nativa 100 m) |
| Período | 1º/dez a 31/mar, verões 2021–22 e 2022–23 juntos | idem; ano de 2022 só como teste |
| Composição | mediana por pixel + nº de observações válidas | idem |
| Saída | GeoTIFF em EPSG:31983, 10 m, nodata −9999 | GeoTIFF em EPSG:31983, 30 m, nodata −9999 |

Índices: NDVI = (B8 − B4) / (B8 + B4); EVI2 = 2,5 (B8 − B4) / (B8 + 2,4 B4 + 1); NDBI = (B11 − B8) / (B11 + B8).

Todos os valores ficam na seção PARÂMETROS de `modulo.js`. Quando os limiares de nuvem forem decididos, basta mudar `csLimiar` e `stQaMaxK` ali e rodar de novo.

## Passo a passo (primeira vez no GEE)

### 1. Conta e projeto

1. Entre em <https://code.earthengine.google.com> com sua conta Google.
2. Se pedir, registre um projeto do Google Cloud para **uso não comercial** (pesquisa acadêmica). Anote o id do projeto: ele entra no caminho dos assets.

### 2. Subir os vetores (assets)

O GEE não lê GeoPackage. No QGIS, exporte cada camada como **shapefile** (Exportar → Salvar feições como → ESRI Shapefile), recortada para o ABC para ficar leve, e compacte os arquivos `.shp`, `.shx`, `.dbf` e `.prj` de cada uma num `.zip`.

| Asset | Origem | Nome sugerido no GEE |
|---|---|---|
| Municípios do ABC | `Vectors/ABC Paulista.gpkg` (IBGE 2025) | `abc/municipios_abc_2025` |
| Setores censitários 2022 do ABC | malha de setores do Censo 2022 (IBGE) | `abc/setores_abc_2022` |
| Grade Estatística 2022 do ABC | IBGE, recortes para fins estatísticos | `abc/grade_abc_2022` |

No Code Editor: aba **Assets** → **NEW** → **Shape files** → escolha o `.zip` → em *Asset ID* use o nome da tabela (crie antes a pasta `abc`) → **Upload**. O andamento aparece na aba **Tasks**.

### 3. Criar o repositório de scripts

1. Aba **Scripts** → **NEW** → **Repository**, nome `abc-paulista`.
2. Dentro dele, crie um arquivo para cada `.js` desta pasta, com o mesmo nome sem a extensão (`modulo`, `01_area_estudo`, ...) e cole o conteúdo.
3. Em cada script, troque `SEU_USUARIO` na linha do `require` pelo seu usuário do GEE.
4. Em `modulo.js`, troque `SEU_PROJETO` pelo id do projeto (passo 1).

### 4. Rodar, nesta ordem

1. **`01_area_estudo`**: clique em **Run**. No Console, confira os campos dos assets (o script imprime um setor e uma célula de exemplo e os valores do campo de situação). Se os nomes forem diferentes dos de `modulo.js` (`SITUACAO`, `Urbana`, `CD_SETOR`, `CD_MUN`, `ID_UNICO`, `TOTAL`), corrija-os lá. Anote na memória de cálculo as áreas, o número de setores e células e a população.
2. **`02_sentinel2_indices`** e **`03_landsat_lst`**: **Run**, olhe o mapa e o Console, depois vá em **Tasks** e clique em **RUN** em cada exportação. Os GeoTIFFs vão para a pasta `GEE_abc_paulista` do seu Google Drive.
3. **`04_estatisticas_zonais`**: **Run** e depois **RUN** nas duas tarefas. Os CSVs vão para a mesma pasta.

Os arquivos exportados não entram no Git (ver `data/raw/README.md`): os GeoTIFFs vão para a pasta `Rasters` do projeto QGIS e os CSVs para `data/processed/` quando forem conferidos.

### Se der erro

- `Asset not found`: confira o caminho em `modulo.js` e se o upload terminou (aba Tasks).
- `User memory limit exceeded` ou `Computation timed out` no Console: é só a prévia; a exportação em Tasks costuma passar. Se a exportação falhar, aumente `tileScale` em `modulo.js` para 8 ou 16.
- Campo não encontrado: veja o exemplo impresso pelo script 01 e corrija o nome do campo em `modulo.js`.

## Escolhas de implementação (validadas pelo Bruno em 23/12/2026)

Pontos que o briefing não fixava, decididos depois e registrados na Fase B1 do plano de ação:

1. **Células urbanas**: entra a célula de 200 m cujo **centroide** cai num setor urbano.
2. **Borda de 500 m**: só amplia a área de processamento e dos GeoTIFFs (evita efeito de borda). As estatísticas usam as células e os setores sem a borda.
3. **Os dois verões juntos** numa mediana só. Para conferir um verão isolado, deixe só ele em `veroes`.
4. **Reamostragem do B11**: vizinho mais próximo (padrão do GEE).
5. **QA_PIXEL bit 0** (preenchimento) também é descartado, além dos bits 1 a 4.

## Ainda em aberto (sem código)

IA 1 (cobertura do solo), IA 2 (LST a 10 m), limiares finais de nuvem (`cs_cdf` e `ST_QA`) e os campos da arborização por face de quadra.
