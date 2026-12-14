---
type: Crosswalk
title: "Reforma Constitucional del Senado y la ALP (2009)"
description: "Correspondencia longitudinal XKOS que vincula el Congreso Nacional y el Senado de 27 escaños (1980–2005) con la Asamblea Legislativa Plurinacional, el Senado de 36 escaños y las circunscripciones especiales IOC desde 2009."
resource: "/crosswalks/reforma_senado_2009.csv"
tags:
  - crosswalk
  - xkos
  - senado
  - reforma-2009
  - "TLP:CLEAR"
sources:
  - id: dp-crosswalks
    resource: "/crosswalks/datapackage.yaml"
    title: "Data Package de Correspondencias Longitudinales del Atlas Parlamentario"
  - id: cls-camaras
    resource: "/classifications/camaras_legislativas.md"
    title: "Clasificador de Cámaras, Condiciones y Circunscripciones Legislativas"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
x-odkn:
  metadata:
    - path: /crosswalks/datapackage.yaml
      sha256: 1448d9f67eac97b14415cdb482f45c7c43c70905c87e8ce21c187a368aff9eaf
      standard: datapackage/2.0
  contracts:
    - path: /crosswalks/reforma_senado_2009.schema.json
      sha256: 708519d229940f387b15ca6f07b8a6b9a7570f10c15526cd030d5ebed900294e
      standard: tableschema/2.0
  distributions:
    - path: /crosswalks/reforma_senado_2009.csv
      sha256: f7366f4ef45370790e0db17ede35eca97608da5b364034a561f502ba981fcf94
      media_type: text/csv
  lineage:
    - relation: prov:used
      path: /classifications/camaras_legislativas.md
      title: "Cámaras, Condiciones y Circunscripciones Legislativas"
---

# Reforma Constitucional del Senado y la ALP (2009)

Tabla independiente de correspondencia longitudinal (`source 1980–2005 -> target 2009–2025`) sobre [Cámaras, Condiciones y Circunscripciones Legislativas](../classifications/camaras_legislativas.md).[^dp-crosswalks]

- **Ampliación del Senado (`SENADORES_27 -> SENADORES_36`, cardinalidad `1:1`, peso `1.0`):** documenta el paso de 3 a 4 senadores por departamento (de 27 a 36 escaños nacionales) y del reparto mayoritario 2+1 a la asignación proporcional por divisores naturales establecida por la CPE de 2009 y la Ley 4021.[^cls-camaras]
- **Continuidad orgánica (`CONGRESO_NACIONAL -> ALP`, cardinalidad `1:1`, peso `1.0`):** vincula ambas denominaciones constitucionales para series históricas sin alterar registros históricos previos.
- **Creación de escaños especiales (`NULL -> ESPECIAL_IOC`, cardinalidad `0:1`):** registra explícitamente la aparición de las 7 circunscripciones especiales indígena originario campesinas en 2009 para evitar comparaciones silenciosas con gestiones anteriores.

Cada fila referencia su sustento normativo en `rule_ref` ([Reglas de Asignación de Escaños](../rules/reglas_asignacion_escanos.md)).

[^dp-crosswalks]: Data Package y Table Schema de `reforma_senado_2009.csv`.
[^cls-camaras]: Clasificador de instituciones, cámaras y circunscripciones legislativas.
