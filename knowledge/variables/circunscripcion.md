---
type: Variable
title: "Modalidad de Circunscripción (`circunscripcion`)"
description: "Definición semántica Contract-First de las modalidades de elección de escaños (uninominal, plurinominal, especial IOC y departamental senatorial)."
resource: "/datasets/datapackage.yaml#distribucion_departamental/uninominales"
tags:
  - variable
  - circunscripciones
  - sistema-electoral
  - "TLP:CLEAR"
sources:
  - id: dp-datasets
    resource: "/datasets/datapackage.yaml"
    title: "Data Package de Recursos Tabulares del Atlas Parlamentario"
  - id: cls-camaras
    resource: "/classifications/camaras_legislativas.md"
    title: "Clasificador de Cámaras, Condiciones y Circunscripciones Legislativas"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
x-odkn:
  relations:
    - predicate: dct:conformsTo
      path: /classifications/camaras_legislativas.md
---

# Modalidad de Circunscripción (`circunscripcion`)

Describe la modalidad territorial de elección que origina cada curul en [Distribución Departamental de Escaños](../datasets/distribucion_departamental.md) (`uninominales`, `plurinominales`, `especiales` y `senadores`).[^dp-datasets]

Las restricciones numéricas viven en `distribucion_departamental.schema.json`, mientras que las categorías y vigencias se gobiernan por la familia `CIRCUNSCRIPCION` de [Cámaras, Condiciones y Circunscripciones Legislativas](../classifications/camaras_legislativas.md).[^cls-camaras]

## Caveats de Comparación Histórica
- Entre `1980` y `1993` las 130 diputaciones se elegían íntegramente por listas departamentales (`0 U / 130 P / 0 E`).
- Desde `1997` rige un sistema mixto compensatorio: las diputaciones plurinominales compensan las victorias uninominales y no deben interpretarse como dos sistemas proporcionales independientes.
- Las `7` circunscripciones especiales indígena originario campesinas (`ESPECIAL_IOC`) existen desde `2009` (`0:1` en [Reforma Constitucional del Senado y la ALP (2009)](../crosswalks/reforma_senado_2009.md)).

[^dp-datasets]: Contrato físico de los recursos tabulares (`datapackage.yaml`).
[^cls-camaras]: Clasificador institucional de modalidades de circunscripción.
