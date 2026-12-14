---
type: Classification
title: "Departamentos de Bolivia (DPA INE)"
description: "Lista controlada de los nueve departamentos del Estado Plurinacional de Bolivia con códigos de División Político-Administrativa (DPA) del INE y notas sobre su dotación histórica de escaños."
resource: "/classifications/departamentos_bolivia.csv"
tags:
  - clasificador
  - departamentos
  - ine-dpa
  - bolivia
  - "TLP:CLEAR"
sources:
  - id: dp-clasificadores
    resource: "/classifications/datapackage.yaml"
    title: "Data Package de Clasificadores del Atlas Parlamentario"
  - id: ley-1614
    resource: "https://apisi.senado.gob.bo/images/9ef926b3-c1ea-4783-9a84-8bae10d65ee9_1747929333.pdf"
    title: "Ley N° 1614 de Distribución de Escaños entre Departamentos (15 de enero de 2025)"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
x-odkn:
  metadata:
    - path: /classifications/datapackage.yaml
      sha256: 364eb4573bcced5cc513c7348b905b517578b204f1933716480f1ceb97e2a1d9
      standard: datapackage/2.0
  contracts:
    - path: /classifications/departamentos_bolivia.schema.json
      sha256: 5475bc237838e7b5666f8a053937cdea35c5da9f4248d3d12686c998c9372e9e
      standard: tableschema/2.0
  distributions:
    - path: /classifications/departamentos_bolivia.csv
      sha256: 7d826003632ec47bc8e33c19ce0d711879051578b027752889f81276c3f9634c
      media_type: text/csv
---

# Departamentos de Bolivia (DPA INE)

Catálogo territorial canónico de los nueve departamentos de Bolivia (`01` Chuquisaca a `09` Pando) en formato tabular estándar ODKN (`code`, `label`, `parent_code`, `valid_from`, `valid_to`, `notes`).[^dp-clasificadores]

Los códigos y sus descripciones residen exclusivamente en `departamentos_bolivia.csv` y gobiernan el eje territorial de [Distribución Departamental de Escaños](../datasets/distribucion_departamental.md), incluyendo la reasignación de 2025 dispuesta por la Ley 1614.[^ley-1614]

[^dp-clasificadores]: Data Package y Table Schema de `departamentos_bolivia.csv`.
[^ley-1614]: Ley N° 1614 de distribución de escaños departamentales (15 de enero de 2025).
