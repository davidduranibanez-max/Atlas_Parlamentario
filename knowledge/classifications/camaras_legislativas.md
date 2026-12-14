---
type: Classification
title: "Cámaras, Condiciones y Circunscripciones Legislativas"
description: "Clasificador institucional controlado de instituciones legislativas, cámaras (Diputados 130, Senadores 27 y 36), condición titular/suplente y modalidades de circunscripción en Bolivia."
resource: "/classifications/camaras_legislativas.csv"
tags:
  - clasificador
  - camaras
  - circunscripciones
  - poder-legislativo
  - "TLP:CLEAR"
sources:
  - id: dp-clasificadores
    resource: "/classifications/datapackage.yaml"
    title: "Data Package de Clasificadores del Atlas Parlamentario"
  - id: oep-atlas-iv
    resource: "https://web.oep.org.bo/wp-content/uploads/2017/03/Atlas_Electoral_tomo-I_Cap_IV.pdf"
    title: "OEP — Atlas Electoral de Bolivia, Tomo I, Capítulo IV (Reforma 2009)"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
x-odkn:
  metadata:
    - path: /classifications/datapackage.yaml
      sha256: 364eb4573bcced5cc513c7348b905b517578b204f1933716480f1ceb97e2a1d9
      standard: datapackage/2.0
  contracts:
    - path: /classifications/camaras_legislativas.schema.json
      sha256: ce51e848d168ea236dea37ee488e1cb53be5af858ca0b41f354081fad1d530c8
      standard: tableschema/2.0
  distributions:
    - path: /classifications/camaras_legislativas.csv
      sha256: 3d8cb67a16d10de79c29bb2a02d6131d22bbfea26c15916c5d0d2cc66d64ca6f
      media_type: text/csv
---

# Cámaras, Condiciones y Circunscripciones Legislativas

Vocabulario controlado de la arquitectura orgánica del Poder Legislativo boliviano entre 1980 y 2025, con intervalos semiabiertos de vigencia `[valid_from, valid_to)`.[^dp-clasificadores]

Agrupa cuatro familias jerárquicas mediante `parent_code`:

- **`INSTITUCION`:** transición de `CONGRESO_NACIONAL` (CPE 1967) a `ALP` (*Asamblea Legislativa Plurinacional*, CPE 2009).[^oep-atlas-iv]
- **`CAMARA`:** `DIPUTADOS` (`130` escaños constantes), `SENADORES_27` (`27` escaños, 1980–2005) y `SENADORES_36` (`36` escaños, desde 2009).
- **`CONDICION`:** `TITULAR` y `SUPLENTE`.
- **`CIRCUNSCRIPCION`:** `PLURINOMINAL`, `UNINOMINAL` (desde 1997), `ESPECIAL_IOC` (7 escaños desde 2009) y `DEPARTAMENTAL_SENADO`.

Para la equivalencia longitudinal entre el Senado de 27 y el de 36 escaños, consultar [Reforma del Senado 2009](../crosswalks/reforma_senado_2009.md).

[^dp-clasificadores]: Data Package y Table Schema de `camaras_legislativas.csv`.
[^oep-atlas-iv]: Atlas Electoral de Bolivia del OEP, Tomo I, Capítulo IV (transición institucional de 2009).
