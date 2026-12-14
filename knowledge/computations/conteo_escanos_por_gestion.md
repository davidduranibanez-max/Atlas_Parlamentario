---
type: Attested Computation
title: "Conteo Determinístico de Escaños por Gestión y Departamento"
description: "Cómputo verificable en Python que comprueba los totales constitucionales de Diputados (130) y Senadores (27/36), la identidad U+P+E y la separación de AP-1993 frente a AP-2025."
runtime: "python"
parameters:
  - name: bundle_root
    type: string
    description: "Ruta al directorio raíz del paquete de conocimiento knowledge/."
tags:
  - computation
  - verificacion
  - escanos
  - bolivia
  - "TLP:CLEAR"
sources:
  - id: ds-bancadas
    resource: "/datasets/bancadas_por_gestion.md"
    title: "Bancadas Parlamentarias por Gestión (1980–2025)"
  - id: ds-depto
    resource: "/datasets/distribucion_departamental.md"
    title: "Distribución Departamental de Escaños (1980–2025)"
  - id: regla-escanos
    resource: "/rules/reglas_asignacion_escanos.md"
    title: "Reglas de Asignación de Escaños y Matriz Territorial (1980–2025)"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
---

# Conteo Determinístico de Escaños por Gestión y Departamento

Verifica de forma reproducible las invariantes constitucionales sobre [Bancadas Parlamentarias por Gestión](../datasets/bancadas_por_gestion.md)[^ds-bancadas] y [Distribución Departamental de Escaños](../datasets/distribucion_departamental.md),[^ds-depto] de acuerdo con [Reglas de Asignación de Escaños](../rules/reglas_asignacion_escanos.md).[^regla-escanos]

*(En este paquete sin firma criptográfica automatizada, `executor` y `attester` se omiten intencionalmente, generando únicamente el aviso informativo `I205` en validación OKF estricta.)*

# Computation

```python
import csv
from collections import defaultdict
from pathlib import Path


def verificar_escanos(bundle_root: str = "knowledge") -> dict[int, dict[str, int]]:
    root = Path(bundle_root)
    bancadas_dip = defaultdict(int)
    bancadas_sen = defaultdict(int)
    ap_por_eleccion = {}

    with (root / "datasets" / "bancadas_por_gestion.csv").open(encoding="utf-8") as fh:
        for row in csv.DictReader(fh):
            anio = int(row["eleccion_origen"])
            dip = int(row["diputados"])
            sen = int(row["senadores"])
            bancadas_dip[anio] += dip
            bancadas_sen[anio] += sen
            if row["organizacion_electoral"] == "AP":
                ap_por_eleccion[anio] = (dip, sen)

    assert ap_por_eleccion == {1993: (35, 8), 2025: (8, 0)}, (
        f"Desambiguación AP inesperada: {ap_por_eleccion}"
    )

    depto_dip = defaultdict(int)
    depto_sen = defaultdict(int)
    with (root / "datasets" / "distribucion_departamental.csv").open(encoding="utf-8") as fh:
        for row in csv.DictReader(fh):
            anio = int(row["eleccion_origen"])
            dip = int(row["diputados"])
            u, p, e = int(row["uninominales"]), int(row["plurinominales"]), int(row["especiales"])
            sen = int(row["senadores"])
            assert dip == u + p + e, f"Identidad U+P+E rota en {anio} {row['departamento']}"
            depto_dip[anio] += dip
            depto_sen[anio] += sen

    resumen = {}
    for anio in sorted(bancadas_dip):
        sen_esperado = 27 if anio <= 2005 else 36
        assert bancadas_dip[anio] == 130 == depto_dip[anio], f"Diputados != 130 en {anio}"
        assert bancadas_sen[anio] == sen_esperado == depto_sen[anio], f"Senadores != {sen_esperado} en {anio}"
        resumen[anio] = {"diputados": bancadas_dip[anio], "senadores": bancadas_sen[anio]}

    assert len(resumen) == 11, f"Se esperaban 11 elecciones, encontradas {len(resumen)}"
    return resumen
```

[^ds-bancadas]: Dataset tabular de bancadas por gestión (`bancadas_por_gestion.csv`).
[^ds-depto]: Dataset tabular de distribución departamental (`distribucion_departamental.csv`).
[^regla-escanos]: Regla normativa de asignación de escaños por régimen electoral (1980–2025).
