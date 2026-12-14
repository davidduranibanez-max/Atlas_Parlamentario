---
type: Variable
title: "Departamento de Bolivia (`departamento`)"
description: "Definición semántica Contract-First del eje territorial departamental enlazada al contrato físico y al clasificador DPA INE."
resource: "/datasets/datapackage.yaml#distribucion_departamental/departamento"
tags:
  - variable
  - departamentos
  - territorial
  - "TLP:CLEAR"
sources:
  - id: dp-datasets
    resource: "/datasets/datapackage.yaml"
    title: "Data Package de Recursos Tabulares del Atlas Parlamentario"
  - id: cls-deptos
    resource: "/classifications/departamentos_bolivia.md"
    title: "Clasificador de Departamentos de Bolivia (DPA INE)"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
x-odkn:
  relations:
    - predicate: dct:conformsTo
      path: /classifications/departamentos_bolivia.md
---

# Departamento de Bolivia (`departamento`)

Identifica la circunscripción departamental de representación en [Distribución Departamental de Escaños](../datasets/distribucion_departamental.md) y [Fichas Públicas de Legisladores ALP 2025–2030](../datasets/fichas_legisladores.md).[^dp-datasets]

La lista enumerada y el tipo físico residen exclusivamente en `distribucion_departamental.schema.json`. Los códigos oficiales de División Político-Administrativa (`01`–`09`) se gobiernan por [Departamentos de Bolivia (DPA INE)](../classifications/departamentos_bolivia.md).[^cls-deptos]

## Orden Canónico y Uso Territorial
El orden institucional del atlas sigue la numeración DPA: Chuquisaca (`01`), La Paz (`02`), Cochabamba (`03`), Oruro (`04`), Potosí (`05`), Tarija (`06`), Santa Cruz (`07`), Beni (`08`) y Pando (`09`).

[^dp-datasets]: Contrato físico de los recursos tabulares (`datapackage.yaml`).
[^cls-deptos]: Clasificador oficial de los nueve departamentos de Bolivia.
