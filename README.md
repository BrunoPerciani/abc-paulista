# Infraestrutura Verde Urbana no ABC Paulista

Repositório do artigo **"Development of a Multi-Criteria Framework for Urban Green Infrastructure implementation in the ABC Paulista Region"**, desenvolvido no projeto de Iniciação Científica "Desenvolvimento de um Framework Multicritério para Implementação de Infraestrutura Verde Urbana na Região do ABC Paulista" (UFABC). O projeto foi submetido ao Edital 02/2026 da Pró-reitoria de Pesquisa com um título anterior.

- **Autor:** Bruno Zomignani Perciani
- **Orientador:** Prof. Victor Fernandez Nascimento
- **Área:** Sensoriamento Remoto e Planejamento Urbano
- **Status:** em andamento (dados de sensoriamento remoto ainda não processados)

## Área de estudo

Os sete municípios do ABC Paulista (Região Metropolitana de São Paulo), delimitados a partir da malha municipal do IBGE (2025). Sistema de referência dos dados processados: SIRGAS 2000 / UTM 23S (EPSG:31983).

![Localização da região do ABC Paulista](figures/01_localizacao_abc_paulista.png)

## Método

Metodologia fechada em 23/12/2026, resumida em [`docs/methodology.md`](docs/methodology.md). Em quatro fases: (A) células urbanas de 200 m da Grade Estatística 2022; (B) NDVI, EVI2 e NDBI do Sentinel-2 e LST do Landsat no Google Earth Engine, com cobertura do solo por IA; (C) subíndices de necessidade ambiental e demanda social, acesso a verde por 2SFCA e matriz de prioridade 3 × 3; (D) robustez, comparação das Favelas e Comunidades Urbanas, municípios e hotspots (Gi\*).

O fluxograma em [`figures/methodology.png`](figures/methodology.png) é o da versão 0.1 do projeto; o da metodologia nova ainda será feito.

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `data/raw/` | Origem e instruções de download dos dados brutos (os arquivos brutos não são versionados) |
| `data/processed/` | Dados recortados e preparados para a análise |
| `scripts/gee/` | Scripts do Google Earth Engine (NDVI, EVI2, NDBI, LST, estatísticas zonais) |
| `scripts/analysis/` | Preparação dos dados, subíndices, acesso a verde, matriz de prioridade, robustez e hotspots |
| `qgis/` | Projeto QGIS |
| `results/` | Tabelas e saídas da análise |
| `figures/` | Mapas e figuras |
| `docs/` | Documentação do método |

## Licença

Código sob licença MIT ([`LICENSE`](LICENSE)). Dados, figuras e documentação sob CC BY 4.0. Veja [`LICENSE`](LICENSE).

## Como citar

Veja [`CITATION.cff`](CITATION.cff).
