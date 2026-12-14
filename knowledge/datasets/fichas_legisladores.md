---
type: Dataset
title: "Fichas Públicas de Legisladores ALP 2025–2030"
description: "Resumen tabular de las 310 fichas públicas capturadas de los portales de Diputados (240) y Senadores (70) para la legislatura 2025–2030, con conteos de asistencias, votos individuales e incidencias."
resource: "/datasets/fichas_legisladores_2025.csv"
tags:
  - legisladores
  - asistencias
  - votaciones
  - alp-2025-2030
  - "TLP:CLEAR"
sources:
  - id: dp-datasets
    resource: "/datasets/datapackage.yaml"
    title: "Data Package de Recursos Tabulares del Atlas Parlamentario"
  - id: portal-diputados
    resource: "https://diputados.gob.bo/diputados-home/"
    title: "Portal Público de la Cámara de Diputados — Padrón 2025–2030"
  - id: portal-senado
    resource: "https://senado.gob.bo/"
    title: "Portal Público de la Cámara de Senadores — Legislatura 2025–2030"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
x-odkn:
  coverage:
    temporal:
      start: 2025-11-04
      end: 2026-09-16
      accrual_periodicity: P1M
  metadata:
    - path: /datasets/datapackage.yaml
      sha256: 5bde2cf44df687a648a018edb1651b435c6eec642f242ce1e376cffc4089b958
      standard: datapackage/2.0
  contracts:
    - path: /datasets/fichas_legisladores_2025.schema.json
      sha256: bb2b0c3cf20c67812f8a82fb144af6473250f2cbea90a01098620d7531fe128f
      standard: tableschema/2.0
  distributions:
    - path: /datasets/fichas_legisladores_2025.csv
      sha256: bd5154693571dd06a5bb943178b0613e35b7dd19ed73f33987558b851ae35607
      media_type: text/csv
  relations:
    - predicate: dct:spatial
      ref: https://www.wikidata.org/wiki/Q750
---

# Fichas Públicas de Legisladores ALP 2025–2030

Consolidado tabular de los `310` expedientes individuales enriquecidos desde los portales públicos de la Asamblea Legislativa Plurinacional (captura `2026-09-16T01:23:38+00:00`, legislatura observada `2025–2026`).[^dp-datasets]

## Cobertura, Trazabilidad y Política de Privacidad

- **Cobertura por cámara:** `240` fichas de la Cámara de Diputados[^portal-diputados] y `70` fichas de la Cámara de Senadores.[^portal-senado] Cada expediente individual detallado en el consumidor web conserva su `snapshot_utc`, sus registros de asistencias con `fuente_url` oficial (total `4.843` registros de asistencia) y sus votos nominales con `fuente_url` y `nombre_fuente` (total `228` votos individuales).
- **Política de no inferencia de votos:** el proyecto prohíbe inferir votos individuales a partir de resultados agregados o adscripción partidaria.
- **Incidencia de padrón documentada:** el portal de Diputados publicó `255` fichas frente a una nómina teórica de `260` (130 titulares y 130 suplentes), registrada explícitamente bajo el código `PADRON_NO_SUMA_260`.
- **Saneamiento de privacidad (`TLP:CLEAR`):** no incluye números de cédula de identidad (CI), domicilios ni rutas locales de captura.

El esquema físico de columnas y restricciones reside en `fichas_legisladores_2025.schema.json`.

[^dp-datasets]: Data Package y Table Schema de `fichas_legisladores_2025.csv`.
[^portal-diputados]: Portal oficial de la Cámara de Diputados (padrón 2025–2030, captura 2026-09-16 UTC).
[^portal-senado]: Portal oficial de la Cámara de Senadores (legislatura 2025–2030).
