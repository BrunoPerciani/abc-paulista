# Changelog

Mudanças relevantes neste repositório. Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [Não lançado]

### Adicionado
- Estrutura inicial de pastas (data, scripts, qgis, results, figures, docs).
- README, licenças (MIT para código, CC BY 4.0 para dados), CITATION.cff.
- Fluxograma da metodologia e mapa de localização da área de estudo (Fig. 01).
- `docs/methodology.md` com as nove etapas previstas.
- Scripts do GEE da Fase B1 (`scripts/gee/`): área de estudo, índices do Sentinel-2, LST do Landsat 8 e 9 e estatísticas zonais por célula de 200 m e por setor.
- `scripts/analysis/prepara_assets_gee.py`: recorta setores e grade do IBGE para o ABC e gera os assets do GEE.
- `docs/memoria-de-calculo.md`, registro cronológico do processamento.
