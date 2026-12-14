---
type: Dataset
title: "Cronología Parlamentaria, Leyes y Proyectos (1982–2026)"
description: "Tres tablas curadas de actividad histórica y legislativa de Bolivia: 656 sucesos y censuras a ministros, 1.100 leyes promulgadas y 200 proyectos de ley."
resource: "/datasets/cronologia_sucesos.csv"
tags:
  - cronologia
  - leyes
  - proyectos-de-ley
  - censuras
  - "TLP:CLEAR"
sources:
  - id: dp-datasets
    resource: "/datasets/datapackage.yaml"
    title: "Data Package de Recursos Tabulares del Atlas Parlamentario"
  - id: visor-normas
    resource: "https://normas-bolivia.rmgs.com.bo/"
    title: "Visor de Normas de Bolivia — Archivo de Leyes Promulgadas"
  - id: gaceta-oficial
    resource: "https://www.gacetaoficialdebolivia.gob.bo/"
    title: "Gaceta Oficial del Estado Plurinacional de Bolivia"
  - id: diputados-proyectos
    resource: "https://diputados.gob.bo/proyectos-de-ley-en-tratamiento/"
    title: "Cámara de Diputados — Catálogo Público de Proyectos de Ley"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
x-odkn:
  coverage:
    temporal:
      start: 1982-01-01
      end: 2026-12-13
      accrual_periodicity: P1Y
  metadata:
    - path: /datasets/datapackage.yaml
      sha256: 5bde2cf44df687a648a018edb1651b435c6eec642f242ce1e376cffc4089b958
      standard: datapackage/2.0
  contracts:
    - path: /datasets/cronologia_sucesos.schema.json
      sha256: 15965b4faa337fee9aac4f7c94835f3385dc3fdf568e24317dee2801ed79d46f
      standard: tableschema/2.0
    - path: /datasets/leyes_promulgadas.schema.json
      sha256: 9648c2269b1b447ac55cd51f24cc07db89b43b4efdbb571ab8b9b8e6fa27d02b
      standard: tableschema/2.0
    - path: /datasets/proyectos_ley.schema.json
      sha256: 9c8c670234359bab9ac40bac27cca4c573d8b8317f808b47958cfd3a513c370a
      standard: tableschema/2.0
  distributions:
    - path: /datasets/cronologia_sucesos.csv
      sha256: c162847ec19fb1900c3d481bf1db88fbd1f46c30da1ea809e2c1916d7fa03cc5
      media_type: text/csv
    - path: /datasets/leyes_promulgadas.csv
      sha256: 2635f19e83d4072bb9a9ddc6aa25078e3c14a090ef8c2cb17b5fdb105a1069e2
      media_type: text/csv
    - path: /datasets/proyectos_ley.csv
      sha256: 11f7e4b8704105227607a7d5b3017943f6e556c52ee7ffe8299caad27c7c863e
      media_type: text/csv
  relations:
    - predicate: dct:spatial
      ref: https://www.wikidata.org/wiki/Q750
---

# Cronología Parlamentaria, Leyes y Proyectos (1982–2026)

Agrupa las tres distribuciones tabulares de la cronología institucional y legislativa del Atlas Parlamentario de Bolivia con corte al 13 de diciembre de 2026.[^dp-datasets]

## Distribuciones Incluidas

1. **Sucesos y censuras (`cronologia_sucesos.csv`, 656 filas):** comprende `627` sucesos asignados a una de las 11 legislaturas en cuatro categorías (`politico`, `economico`, `social`, `internacional`), `20` registros sin legislatura inequívoca (anteriores al 1 de octubre de 1982 o con fecha parcial que cruza un relevo) y `9` votaciones aprobadas de `censura` a ministros (desde Zenón Barrientos en 1983 hasta José Gabriel Espinoza en agosto de 2026). Permanecen pendientes `473` sucesos en las nueve legislaturas previas a 2020 para completar la meta de 100 por período.
2. **Leyes promulgadas (`leyes_promulgadas.csv`, 1.100 filas):** exactamente `100` leyes promulgadas por legislatura en los once períodos, clasificadas por fecha de promulgación y excluyendo decretos, proyectos y censuras. Fuentes: Visor de Normas (`980`),[^visor-normas] Gaceta Oficial (`119`)[^gaceta-oficial] y Lexivox (`1`, Ley 3942).
3. **Proyectos de ley (`proyectos_ley.csv`, 200 filas):** `100` expedientes de `2020–2025` y `100` de `2025–2030` seleccionados a partir de `5.480` fichas públicas de la Cámara de Diputados, con tres números de CI suprimidos de los títulos públicos.[^diputados-proyectos] Quedan pendientes los expedientes históricos de las nueve legislaturas anteriores a 2020.

Los contratos físicos residen en `cronologia_sucesos.schema.json`, `leyes_promulgadas.schema.json` y `proyectos_ley.schema.json`.

[^dp-datasets]: Data Package y Table Schemas de sucesos, leyes promulgadas y proyectos de ley.
[^visor-normas]: Visor de Normas de Bolivia (`normas-bolivia.rmgs.com.bo`), fuente de 980 registros de leyes.
[^gaceta-oficial]: Gaceta Oficial de Bolivia, fuente de 119 leyes promulgadas y fechas de inicio de actividad legislativa.
[^diputados-proyectos]: Catálogo público de proyectos de ley en tratamiento de la Cámara de Diputados.
