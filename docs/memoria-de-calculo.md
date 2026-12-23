# Memória de cálculo

Registro cronológico de descobertas, correções de dados e mudanças de processamento, com a origem de cada decisão e os arquivos envolvidos. Números só entram aqui depois de calculados por um script do repositório.

## 23/12/2026: scripts do GEE da Fase B1

- **Origem:** protocolo de padronização da Fase B1 do plano de ação, aprovado pelo Bruno em 23/12/2026.
- **Arquivos:** `scripts/gee/modulo.js`, `01_area_estudo.js`, `02_sentinel2_indices.js`, `03_landsat_lst.js`, `04_estatisticas_zonais.js`.
- **O que fazem:** máscara urbana (setores urbanos 2022 + 500 m), NDVI, EVI2 e NDBI do Sentinel-2 a 10 m, LST do Landsat 8 e 9, medianas dos verões 2021–22 e 2022–23 com nº de observações válidas, e estatísticas por célula de 200 m e por setor.
- **Provisório:** limiar do Cloud Score+ em 0,60 e filtro de `ST_QA` desligado, até a decisão na conversa de metodologia. Os arquivos exportados com esses valores servem para conferência, não para o texto.
- **Escolhas de implementação a confirmar:** ver `scripts/gee/README.md`, seção "Escolhas de implementação a confirmar".
- **Resultados:** ainda nenhum. Os scripts não foram rodados.

## 23/12/2026: vetores do IBGE preparados para o GEE

- **Script:** `scripts/analysis/prepara_assets_gee.py`. **Fontes:** malha municipal 2025, malha de setores do Censo 2022 (SP) e quadrante ID_25 da Grade Estatística 2022 (links em `data/raw/README.md`).
- **Campos conferidos nos arquivos:** `SITUACAO` (`Urbana`/`Rural`), `CD_SETOR`, `CD_MUN`, `ID_UNICO`, `TOTAL` e `TOTAL_DOM` existem com os nomes usados em `modulo.js`.
- **Setores:** 5.843 no ABC, 5.718 urbanos e 125 rurais. Máscara urbana de 348,1 km², dos 827,4 km² do ABC; com a borda de 500 m, 502,7 km².
- **Células:** 8.727 de 200 m com centroide em setor urbano, das quais 1.898 sem moradores. População somada: 2.667.012.
- **Fora da seleção:** células com centroide no ABC que somam 35.823 moradores (1,3%), em setor rural ou sem setor no centroide. As células de 1 km não ocupam área urbana (sobreposição de 0,0 km²).
- **Situação detalhada (`CD_SIT`) dentro da máscara:** código 1, 224,2 km² e 2.466.313 moradores; código 2, 89,9 km² e 122.083; código 3, 34,2 km² e 78.616.
- **Escolhas de implementação:** as cinco listadas em `scripts/gee/README.md` foram validadas pelo Bruno em 23/12/2026.
- **Áreas** calculadas em EPSG:31983. **Imagens:** nada foi processado no GEE ainda.
