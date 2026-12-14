---
type: Dataset
title: "Atlas Parlamentario de Bolivia (1982–2026)"
description: "Resumen consolidado de los once períodos parlamentarios de Bolivia (elecciones 1980–2025), con totales de curules, nóminas saneadas e indicadores de control de calidad."
resource: "/datasets/gestiones_resumen.csv"
tags:
  - atlas-parlamentario
  - bolivia
  - poder-legislativo
  - longitudinal
  - "TLP:CLEAR"
sources:
  - id: dp-datasets
    resource: "/datasets/datapackage.yaml"
    title: "Data Package de Recursos Tabulares del Atlas Parlamentario"
  - id: oep-atlas-i
    resource: "https://web.oep.org.bo/wp-content/uploads/2017/03/Atlas_Electoral_tomo-I_Cap_I-II.pdf"
    title: "Órgano Electoral Plurinacional — Atlas Electoral de Bolivia, Tomo I (1980–1993)"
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
      end: 2026-12-13
      accrual_periodicity: P5Y
  metadata:
    - path: /datasets/datapackage.yaml
      sha256: 5bde2cf44df687a648a018edb1651b435c6eec642f242ce1e376cffc4089b958
      standard: datapackage/2.0
  contracts:
    - path: /datasets/gestiones_resumen.schema.json
      sha256: 53e90eb6575a0e7d45abfd388542414fd868c046329967a546c933c0721c639e
      standard: tableschema/2.0
  distributions:
    - path: /datasets/gestiones_resumen.csv
      sha256: c038e4c5d631193715e9e6f02d08e985627989b74241c7a7dfe2b0269e97e63f
      media_type: text/csv
  relations:
    - predicate: dct:spatial
      ref: https://www.wikidata.org/wiki/Q750
---

# Atlas Parlamentario de Bolivia (1982–2026)

Dataset maestro que sintetiza los once períodos constitucionales del Poder Legislativo boliviano, desde la restitución democrática del Congreso de 1980 en octubre de 1982 (`bo-eleccion-1980`) hasta la legislatura `2025–2030` surgida de las elecciones generales de 2025 (`bo-eleccion-2025`, donde 2030 es fin previsto y el corte de esta entrega es el 13 de diciembre de 2026).[^dp-datasets]

## Alcance y Criterio de Unidad

- **Unidad principal:** período parlamentario originado en una elección general (11 gestiones y 45 referencias anuales `1982–2026`).[^oep-atlas-i]
- **Totales verificados:** 130 diputados titulares en las 11 gestiones; 27 senadores titulares bajo el Congreso Nacional (`1980–2005`) y 36 senadores titulares bajo la Asamblea Legislativa Plurinacional (`2009–2025`).[^oep-eg2025]
- **Nómina consolidada:** 2.261 registros nominales saneados entre las 11 gestiones (sin números de cédula de identidad ni rutas locales de trabajo).
- **Asignación de origen vs. composición efectiva:** el atlas registra la asignación electoral de origen; el campo `snapshot_efectivo` permanece en `null` (*dato no reconstruido*), sin asumir cero cambios de bancada ni vacancias posteriores.

La estructura física de columnas y restricciones de `gestiones_resumen.csv` reside exclusivamente en `gestiones_resumen.schema.json`. Para el desglose por fuerza política y departamento, consultar [Bancadas Parlamentarias por Gestión](bancadas_por_gestion.md) y [Distribución Departamental de Escaños](distribucion_departamental.md).

[^dp-datasets]: Data Package y Table Schema de los recursos tabulares del Atlas Parlamentario.
[^oep-atlas-i]: Atlas Electoral de Bolivia del OEP, Tomo I, Capítulos I–II (elecciones generales 1980–1993).
[^oep-eg2025]: Separata oficial de resultados de las Elecciones Generales 2025 publicada por el OEP el 30 de agosto de 2025.
