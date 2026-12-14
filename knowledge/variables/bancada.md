---
type: Variable
title: "Bancada / Organización Electoral (`bancada`)"
description: "Definición semántica Contract-First de la sigla de organización política o coalición electoral enlazada al clasificador de fuerzas políticas."
resource: "/datasets/datapackage.yaml#bancadas_por_gestion/organizacion_electoral"
tags:
  - variable
  - bancadas
  - fuerzas-politicas
  - "TLP:CLEAR"
sources:
  - id: dp-datasets
    resource: "/datasets/datapackage.yaml"
    title: "Data Package de Recursos Tabulares del Atlas Parlamentario"
  - id: cls-fuerzas
    resource: "/classifications/fuerzas_politicas.md"
    title: "Clasificador de Fuerzas Políticas y Alianzas Parlamentarias"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
x-odkn:
  relations:
    - predicate: dct:conformsTo
      path: /classifications/fuerzas_politicas.md
---

# Bancada / Organización Electoral (`bancada`)

Designa la organización política, frente o alianza que obtuvo la asignación electoral de origen en [Bancadas Parlamentarias por Gestión](../datasets/bancadas_por_gestion.md) y su equivalente `partido_sigla` en [Fichas Públicas de Legisladores ALP 2025–2030](../datasets/fichas_legisladores.md).[^dp-datasets]

Las restricciones físicas residen en `bancadas_por_gestion.schema.json`. La identidad canónica de cada fuerza política se gobierna por [Fuerzas Políticas y Alianzas Parlamentarias](../classifications/fuerzas_politicas.md).[^cls-fuerzas]

## Caveats Longitudinales
1. **Asignación de origen:** no refleja cambios de bancada ni disidencias durante el mandato (`snapshot_efectivo: null`).
2. **Desambiguación de `AP`:** `AP` en 1993 (*Acuerdo Patriótico*) y `AP` en 2025 (*Alianza Popular*) son organizaciones completamente distintas; los cruces en modo `strict` deben pasar por [Homologación de Siglas Históricas y Alianzas](../crosswalks/homologacion_siglas_historicas.md).

[^dp-datasets]: Contrato físico de los recursos tabulares (`datapackage.yaml`).
[^cls-fuerzas]: Vocabulario controlado de fuerzas políticas y alianzas parlamentarias (1980–2025).
