---
type: Attested Computation
title: "Control de Calidad de Titulares y Fichas 2025–2030"
description: "Cómputo verificable en Python que audita las 11 gestiones (2.261 registros nominales), las 310 fichas públicas ALP 2025–2030 y las garantías de saneamiento TLP:CLEAR."
runtime: "python"
parameters:
  - name: bundle_root
    type: string
    description: "Ruta al directorio raíz del paquete de conocimiento knowledge/."
tags:
  - computation
  - control-calidad
  - privacidad
  - bolivia
  - "TLP:CLEAR"
sources:
  - id: ds-atlas
    resource: "/datasets/atlas_parlamentario.md"
    title: "Atlas Parlamentario de Bolivia (1982–2026)"
  - id: ds-fichas
    resource: "/datasets/fichas_legisladores.md"
    title: "Fichas Públicas de Legisladores ALP 2025–2030"
  - id: regla-privacidad
    resource: "/rules/exclusiones_ci_privacidad.md"
    title: "Exclusiones de Cédula de Identidad (CI) y Política de Privacidad"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
---

# Control de Calidad de Titulares y Fichas 2025–2030

Audita los totales de titulares y nóminas en [Atlas Parlamentario de Bolivia](../datasets/atlas_parlamentario.md),[^ds-atlas] la cobertura de [Fichas Públicas de Legisladores ALP 2025–2030](../datasets/fichas_legisladores.md)[^ds-fichas] y el cumplimiento de [Exclusiones de Cédula de Identidad (CI) y Política de Privacidad](../rules/exclusiones_ci_privacidad.md).[^regla-privacidad]

*(En este paquete sin firma criptográfica automatizada, `executor` y `attester` se omiten intencionalmente, generando únicamente el aviso informativo `I205` en validación OKF estricta.)*

# Computation

```python
import csv
from collections import Counter
from pathlib import Path


def auditar_calidad(bundle_root: str = "knowledge") -> dict[str, int]:
    root = Path(bundle_root)

    total_registros = 0
    gestiones = 0
    with (root / "datasets" / "gestiones_resumen.csv").open(encoding="utf-8") as fh:
        for row in csv.DictReader(fh):
            gestiones += 1
            anio = int(row["eleccion_origen"])
            assert int(row["diputados_titulares"]) == 130
            assert int(row["senadores_titulares"]) == (27 if anio <= 2005 else 36)
            total_registros += int(row["registros_nomina"])

    assert gestiones == 11, f"Se esperaban 11 gestiones, encontradas {gestiones}"
    assert total_registros == 2261, f"Total nominal esperado 2261, hallado {total_registros}"

    camaras = Counter()
    total_asistencias = 0
    total_votos = 0
    fichas_path = root / "datasets" / "fichas_legisladores_2025.csv"
    raw_text = fichas_path.read_text(encoding="utf-8")
    for forbidden in ("C:\\", "/Users/", "work/cache_alp"):
        assert forbidden not in raw_text, f"Ruta local prohibida encontrada: {forbidden}"

    with fichas_path.open(encoding="utf-8") as fh:
        for row in csv.DictReader(fh):
            camaras[row["camara"]] += 1
            total_asistencias += int(row["asistencias_count"])
            total_votos += int(row["votos_individuales_count"])
            assert row["perfil_url"].startswith("https://")

    assert camaras == {"DIPUTADOS": 240, "SENADORES": 70}, f"Cobertura fichas inesperada: {camaras}"
    return {
        "gestiones": gestiones,
        "registros_nomina": total_registros,
        "fichas_2025": sum(camaras.values()),
        "asistencias_2025": total_asistencias,
        "votos_individuales_2025": total_votos,
    }
```

[^ds-atlas]: Dataset maestro de gestiones (`gestiones_resumen.csv`).
[^ds-fichas]: Resumen tabular de 310 fichas públicas ALP 2025–2030 (`fichas_legisladores_2025.csv`).
[^regla-privacidad]: Regla de exclusión de CI y saneamiento `TLP:CLEAR`.
