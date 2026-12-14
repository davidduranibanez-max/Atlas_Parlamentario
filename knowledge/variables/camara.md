---
type: Variable
title: "Cámara Legislativa (`camara`)"
description: "Definición semántica Contract-First del campo camara enlazada a los recursos tabulares y al clasificador institucional del Poder Legislativo."
resource: "/datasets/datapackage.yaml#directivas_camaras/camara"
tags:
  - variable
  - camaras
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

# Cámara Legislativa (`camara`)

Identifica la cámara parlamentaria correspondiente a cada registro en [Directivas y Comisiones de Ambas Cámaras](../datasets/directivas_y_comisiones.md) y [Fichas Públicas de Legisladores ALP 2025–2030](../datasets/fichas_legisladores.md).[^dp-datasets]

El tipo físico y el dominio textual (`Diputados`/`Senadores` o `DIPUTADOS`/`SENADORES` según la fuente de origen) residen exclusivamente en los contratos `*.schema.json`. Los valores canónicos y sus vigencias institucionales se gobiernan por [Cámaras, Condiciones y Circunscripciones Legislativas](../classifications/camaras_legislativas.md).[^cls-camaras]

## Caveat Longitudinal
La Cámara de Diputados mantiene 130 titulares en los once períodos, mientras que la Cámara de Senadores pasó de 27 a 36 escaños en 2009; para análisis comparativos estrictos, aplicar [Reforma Constitucional del Senado y la ALP (2009)](../crosswalks/reforma_senado_2009.md).

[^dp-datasets]: Contrato físico de los recursos tabulares (`datapackage.yaml`).
[^cls-camaras]: Clasificador controlado de instituciones y cámaras legislativas.
