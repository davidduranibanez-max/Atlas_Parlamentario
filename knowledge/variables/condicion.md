---
type: Variable
title: "Condición Parlamentaria (`condicion`)"
description: "Definición semántica Contract-First de la condición titular o suplente de cada representante en nóminas, fichas y comisiones."
resource: "/datasets/datapackage.yaml#comisiones_legislativas/condicion"
tags:
  - variable
  - titularidad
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

# Condición Parlamentaria (`condicion`)

Distingue si un parlamentario ocupa el mandato en calidad de `Titular` o `Suplente` en [Directivas y Comisiones de Ambas Cámaras](../datasets/directivas_y_comisiones.md) y su campo homólogo `titularidad` en [Fichas Públicas de Legisladores ALP 2025–2030](../datasets/fichas_legisladores.md).[^dp-datasets]

El dominio físico reside exclusivamente en los esquemas `*.schema.json` y se conforma a la familia `CONDICION` de [Cámaras, Condiciones y Circunscripciones Legislativas](../classifications/camaras_legislativas.md).[^cls-camaras]

## Regla de Conteo
Los totales constitucionales de cámara (`130` Diputados; `27` o `36` Senadores) contabilizan **únicamente escaños titulares**. Cuando existe emparejamiento nominal entre titular y suplente, la relación `pareja_id` es simétrica y de condición opuesta.

[^dp-datasets]: Contrato físico de los recursos tabulares (`datapackage.yaml`).
[^cls-camaras]: Clasificador controlado de cámaras, condiciones y circunscripciones.
