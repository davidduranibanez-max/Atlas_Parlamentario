---
type: Dataset
title: "Bancadas Parlamentarias por Gestión (1980–2025)"
description: "Distribución electoral de origen de escaños en Diputados y Senadores por organización política y período parlamentario en Bolivia."
resource: "/datasets/bancadas_por_gestion.csv"
tags:
  - bancadas
  - elecciones
  - escanos
  - bolivia
  - "TLP:CLEAR"
sources:
  - id: dp-datasets
    resource: "/datasets/datapackage.yaml"
    title: "Data Package de Recursos Tabulares del Atlas Parlamentario"
  - id: oep-atlas-serie
    resource: "https://web.oep.org.bo/wp-content/uploads/2017/04/Atlas_Electoral_Tomo_IV.pdf"
    title: "Órgano Electoral Plurinacional — Atlas Electoral de Bolivia (Tomos I y IV)"
  - id: oep-credenciales-2020
    resource: "https://fuentedirecta.oep.org.bo/noticia/tse-entrega-credenciales-a-autoridades-electas-en-comicios-generales/"
    title: "OEP Fuente Directa — Entrega de credenciales Elecciones Generales 2020"
  - id: oep-eg2025
    resource: "https://web.oep.org.bo/wp-content/uploads/2025/08/30-08-2025-Separata-resultados-EG2025.pdf"
    title: "Órgano Electoral Plurinacional — Separata de Resultados Elecciones Generales 2025"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
x-odkn:
  coverage:
    temporal:
      start: 1980-06-29
      end: 2025-08-30
      accrual_periodicity: P5Y
  metadata:
    - path: /datasets/datapackage.yaml
      sha256: 5bde2cf44df687a648a018edb1651b435c6eec642f242ce1e376cffc4089b958
      standard: datapackage/2.0
  contracts:
    - path: /datasets/bancadas_por_gestion.schema.json
      sha256: 0644292949eb83be8ad93dee0592f8890e357f42885949e0003bf87ea41d1ab1
      standard: tableschema/2.0
  distributions:
    - path: /datasets/bancadas_por_gestion.csv
      sha256: 53d45b1781b593dc5e5417ab72b4e3bd68bdb781c8499cf0aae0a71076d7af34
      media_type: text/csv
  relations:
    - predicate: dct:spatial
      ref: https://www.wikidata.org/wiki/Q750
---

# Bancadas Parlamentarias por Gestión (1980–2025)

Tabla longitudinal de 69 filas que registra la **asignación electoral de origen** (`tipo_composicion = asignacion_electoral_de_origen`) para cada fuerza política o coalición que obtuvo representación parlamentaria entre las elecciones generales de 1980 y 2025.[^dp-datasets]

## Cobertura y Advertencias Metodológicas

- **Suma garantizada por gestión:** para cada uno de los 11 comicios (`1980, 1985, 1989, 1993, 1997, 2002, 2005, 2009, 2014, 2020, 2025`), la suma de `diputados` es exactamente `130` y la suma de `senadores` es `27` (1980–2005) o `36` (2009–2025).[^oep-atlas-serie]
- **Conservación de denominaciones originales:** las alianzas mantienen su sigla exacta de la tabla electoral (`ADN-NFR-PDC`, `MNR-MRTKL`, `PPB-CN`, `UN-CP`, etc.) y no se subsumen en un partido integrante.[^oep-credenciales-2020]
- **Desambiguación crítica de `AP`:** la sigla `AP` en 1993 corresponde a *Acuerdo Patriótico* (`35` diputados y `8` senadores), mientras que `AP` en 2025 corresponde a *Alianza Popular* (`8` diputados y `0` senadores). Son organizaciones distintas y no deben agregarse entre sí.[^oep-eg2025]
- **Límites de interpretación:** los valores reflejan el reparto oficial de origen (excluyendo representantes supraestatales); no reconstruyen transfugio, escisiones ni suplencias durante la legislatura.

El contrato físico y las restricciones de cada columna se definen exclusivamente en `bancadas_por_gestion.schema.json`.

[^dp-datasets]: Data Package y Table Schema de `bancadas_por_gestion.csv`.
[^oep-atlas-serie]: Atlas Electoral de Bolivia del OEP (Tomos I y IV) para las elecciones generales de 1980 a 2014.
[^oep-credenciales-2020]: Comunicado oficial del TSE sobre entrega de credenciales de las Elecciones Generales 2020.
[^oep-eg2025]: Separata oficial de resultados de las Elecciones Generales 2025 (30 de agosto de 2025).
