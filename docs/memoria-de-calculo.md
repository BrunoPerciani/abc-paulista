# Memória de cálculo

Registro cronológico de descobertas, correções de dados e mudanças de processamento, com a origem de cada decisão e os arquivos envolvidos. Números só entram aqui depois de calculados por um script do repositório.

## 23/12/2026: scripts do GEE da Fase B1

- **Origem:** protocolo de padronização da Fase B1 do plano de ação, aprovado pelo Bruno em 23/12/2026.
- **Arquivos:** `scripts/gee/modulo.js`, `01_area_estudo.js`, `02_sentinel2_indices.js`, `03_landsat_lst.js`, `04_estatisticas_zonais.js`.
- **O que fazem:** máscara urbana (setores urbanos 2022 + 500 m), NDVI, EVI2 e NDBI do Sentinel-2 a 10 m, LST do Landsat 8 e 9, medianas dos verões 2021–22 e 2022–23 com nº de observações válidas, e estatísticas por célula de 200 m e por setor.
- **Provisório:** limiar do Cloud Score+ em 0,60 e filtro de `ST_QA` desligado, até a decisão na conversa de metodologia. Os arquivos exportados com esses valores servem para conferência, não para o texto.
- **Escolhas de implementação:** as 5 listadas em `scripts/gee/README.md` (centroide, borda só no processamento, verões juntos, B11 por vizinho mais próximo, bit 0 da QA_PIXEL) foram validadas pelo Bruno em 23/12/2026.
- **Resultados:** ainda nenhum. Os scripts não foram rodados.
