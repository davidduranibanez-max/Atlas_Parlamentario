---
type: Variable
title: "Escaños Asignados (`escanos`)"
description: "Definición semántica Contract-First de la medida aditiva de escaños titulares asignados por elección, cámara, fuerza política o departamento."
resource: "/datasets/datapackage.yaml#bancadas_por_gestion/diputados"
tags:
  - variable
  - escanos
  - medida-aditiva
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

# Escaños Asignados (`escanos`)

Medida entera no negativa y aditiva que cuantifica el número de curules titulares asignadas oficialmente tras una elección general en [Bancadas Parlamentarias por Gestión](../datasets/bancadas_por_gestion.md), [Distribución Departamental de Escaños](../datasets/distribucion_departamental.md) y [Atlas Parlamentario de Bolivia](../datasets/atlas_parlamentario.md) (campos `diputados`, `senadores`, `diputados_titulares` y `senadores_titulares`).[^dp-datasets]

Los tipos y rangos máximos (`0..130` y `0..36`) viven exclusivamente en los archivos `*.schema.json`. Los totales constitucionales por régimen se conforman a [Cámaras, Condiciones y Circunscripciones Legislativas](../classifications/camaras_legislativas.md).[^cls-camaras]

## Propiedades de Agregación
- **Aditividad intra-gestión:** los escaños son sumables por departamento y por organización política dentro de una misma elección y cámara, excluyendo representantes supraestatales.
- **Comparabilidad inter-gestión:** para comparar porcentajes de representación senatorial antes y después de 2009 debe considerarse el cambio de denominador (`27` -> `36`), documentado en [Reforma Constitucional del Senado y la ALP (2009)](../crosswalks/reforma_senado_2009.md).

[^dp-datasets]: Contrato físico de los recursos tabulares (`datapackage.yaml`).
[^cls-camaras]: Clasificador de cámaras y dotación constitucional de escaños.
