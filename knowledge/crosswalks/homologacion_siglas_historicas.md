---
type: Crosswalk
title: "Homologación de Siglas Históricas y Alianzas (1980–2025)"
description: "Correspondencia longitudinal XKOS de continuidades nominales, convergencias en coaliciones N:1 y separación explícita entre el retiro de AP-1993 (1:0) y la creación de AP-2025 (0:1)."
resource: "/crosswalks/homologacion_siglas_historicas.csv"
tags:
  - crosswalk
  - xkos
  - fuerzas-politicas
  - siglas
  - "TLP:CLEAR"
sources:
  - id: dp-crosswalks
    resource: "/crosswalks/datapackage.yaml"
    title: "Data Package de Correspondencias Longitudinales del Atlas Parlamentario"
  - id: cls-fuerzas
    resource: "/classifications/fuerzas_politicas.md"
    title: "Clasificador de Fuerzas Políticas y Alianzas Parlamentarias"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
x-odkn:
  metadata:
    - path: /crosswalks/datapackage.yaml
      sha256: 1448d9f67eac97b14415cdb482f45c7c43c70905c87e8ce21c187a368aff9eaf
      standard: datapackage/2.0
  contracts:
    - path: /crosswalks/homologacion_siglas_historicas.schema.json
      sha256: 708519d229940f387b15ca6f07b8a6b9a7570f10c15526cd030d5ebed900294e
      standard: tableschema/2.0
  distributions:
    - path: /crosswalks/homologacion_siglas_historicas.csv
      sha256: c9199ef8d24ad4e3cc53318bb141b801b9a0388839400a478a328a69ffefddb0
      media_type: text/csv
  lineage:
    - relation: prov:used
      path: /classifications/fuerzas_politicas.md
      title: "Fuerzas Políticas y Alianzas Parlamentarias (1980–2025)"
---

# Homologación de Siglas Históricas y Alianzas (1980–2025)

Correspondencia longitudinal controlada sobre [Fuerzas Políticas y Alianzas Parlamentarias](../classifications/fuerzas_politicas.md) diseñada para análisis comparados en modo `strict` sin mutar la asignación electoral original de cada elección.[^dp-crosswalks]

## Criterios XKOS Aplicados

- **Continuidades nominales `1:1` (`weight = 1.0`):** vincula denominaciones sucesivas de una misma fuerza o frente principal (`MAS -> MAS-IPSP`, `CONDEPA -> CONDEPA-MP`, `MIR -> MIR-NM -> MIR-NM-FRI`, `UN -> UN-CP`).[^cls-fuerzas]
- **Convergencias electorales `N:1`:** registra coaliciones formadas por partidos con representación previa (`MNR` + `MRTKL` -> `MNR-MRTKL`; `UCS` + `FSB` -> `UCS-FSB`) sin atribuir la coalición íntegra a un único socio.
- **No equivalencia explícita de `AP` (`1:0` y `0:1`):** `AP-1993` (*Acuerdo Patriótico*) se retira en `1997-08-06` (`1:0`, sin sucesor directo) y `AP-2025` (*Alianza Popular*) aparece como nueva entidad en `2025-08-17` (`0:1`), impidiendo cualquier agregación longitudinal indebida entre ambas.

Cada correspondencia declara su fundamento metodológico en `rule_ref` ([Metodología del Atlas Parlamentario](../rules/metodologia_atlas.md)).

[^dp-crosswalks]: Data Package y Table Schema de `homologacion_siglas_historicas.csv`.
[^cls-fuerzas]: Catálogo de 49 fuerzas políticas y alianzas parlamentarias (1980–2025).
