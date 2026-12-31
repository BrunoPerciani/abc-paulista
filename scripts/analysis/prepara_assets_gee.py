"""Gera os 3 zips de shapefile que o GEE usa como assets e os números de conferência.

Uso:
    python prepara_assets_gee.py MUNICIPIOS.gpkg SP_setores_CD2022.zip grade_id25.zip PASTA_SAIDA

Fontes (IBGE, ver data/raw/README.md). O ABC cabe inteiro no quadrante ID_25 da
grade. Requer geopandas. Nada é alterado nas geometrias: só recorte por município
(setores) e por interseção com o limite do ABC (grade).
"""
import sys
import tempfile
import zipfile
from pathlib import Path

import geopandas as gpd

UTM = 31983
AREA_MAX_CELULA_M2 = 100_000  # igual a areaMaxCelulaM2 em scripts/gee/modulo.js


def salvar(gdf, nome, saida):
    with tempfile.TemporaryDirectory() as tmp:
        gdf.to_file(Path(tmp) / f"{nome}.shp", encoding="utf-8")
        with zipfile.ZipFile(saida / f"{nome}.zip", "w", zipfile.ZIP_DEFLATED) as z:
            for f in sorted(Path(tmp).iterdir()):
                z.write(f, f.name)


def main(arq_mun, arq_set, arq_grade, saida):
    saida = Path(saida)
    saida.mkdir(parents=True, exist_ok=True)

    mun = gpd.read_file(arq_mun)
    codigos = "','".join(mun.CD_MUN)
    setores = gpd.read_file(arq_set, where=f"CD_MUN IN ('{codigos}')")
    limite = mun.to_crs(setores.crs).union_all()
    grade = gpd.read_file(arq_grade, bbox=limite.bounds)
    grade = grade[grade.intersects(limite)]

    salvar(mun[["CD_MUN", "NM_MUN", "AREA_KM2", "geometry"]], "municipios_abc_2025", saida)
    salvar(setores[["CD_SETOR", "SITUACAO", "CD_SIT", "CD_TIPO", "AREA_KM2", "CD_MUN",
                    "NM_MUN", "CD_FCU", "NM_FCU", "geometry"]], "setores_abc_2022", saida)
    salvar(grade[["ID_UNICO", "nome_1km", "QUADRANTE", "TOTAL", "TOTAL_DOM", "geometry"]],
           "grade_abc_2022", saida)

    # Números de conferência, com a mesma regra do modulo.js (centroide em setor urbano)
    abc = mun.to_crs(UTM).union_all()
    s = setores.to_crs(UTM)
    urbanos = s[s.SITUACAO == "Urbana"]
    mascara = urbanos.union_all().intersection(abc)
    c = grade.to_crs(UTM)
    c["cel200"] = c.area < AREA_MAX_CELULA_M2
    c["geometry"] = c.centroid
    c["no_abc"] = c.within(abc)
    c = c.sjoin(s[["SITUACAO", "CD_SIT", "NM_MUN", "geometry"]], predicate="within", how="left")
    c = c.drop_duplicates("ID_UNICO")
    sel = c[c.cel200 & (c.SITUACAO == "Urbana")]
    fora = c[c.no_abc & ~c.index.isin(sel.index)]

    print("setores:", len(setores), "| urbanos:", len(urbanos))
    print("área do ABC (km²):", round(abc.area / 1e6, 1))
    print("máscara urbana (km²):", round(mascara.area / 1e6, 1))
    print("máscara + 500 m (km²):", round(mascara.buffer(500).area / 1e6, 1))
    print("células no zip:", len(grade), "| urbanas de 200 m:", len(sel))
    print("população nas células urbanas:", sel.TOTAL.sum())
    print("células urbanas sem moradores:", (sel.TOTAL == 0).sum())
    print("população do ABC fora das células urbanas:", fora.TOTAL.sum())
    print(urbanos.assign(km2=urbanos.area / 1e6).groupby("CD_SIT").km2.agg(["size", "sum"]).round(1))
    print(sel.groupby("CD_SIT").TOTAL.agg(["size", "sum"]))
    print(sel.groupby("NM_MUN").TOTAL.agg(["size", "sum"]))


if __name__ == "__main__":
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    main(*sys.argv[1:])
