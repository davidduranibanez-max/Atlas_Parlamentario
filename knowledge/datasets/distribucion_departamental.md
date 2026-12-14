---
type: Dataset
title: "Distribución Departamental de Escaños (1980–2025)"
description: "Matriz territorial de 99 filas (11 elecciones por 9 departamentos) con diputaciones totales, uninominales, plurinominales, especiales indígena originario campesinas y senadurías."
resource: "/datasets/distribucion_departamental.csv"
tags:
  - territorial
  - departamentos
  - escanos
  - circunscripciones
  - "TLP:CLEAR"
sources:
  - id: dp-datasets
    resource: "/datasets/datapackage.yaml"
    title: "Data Package de Recursos Tabulares del Atlas Parlamentario"
  - id: oep-atlas-i
    resource: "https://web.oep.org.bo/wp-content/uploads/2017/03/Atlas_Electoral_tomo-I_Cap_I-II.pdf"
    title: "OEP — Atlas Electoral de Bolivia, Tomo I (1980–1993)"
  - id: ley-1614
    resource: "https://apisi.senado.gob.bo/images/9ef926b3-c1ea-4783-9a84-8bae10d65ee9_1747929333.pdf"
    title: "Ley N° 1614 de Distribución de Escaños entre Departamentos (15 de enero de 2025)"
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
    - path: /datasets/distribucion_departamental.schema.json
      sha256: eb9afbcd464a982a8d5c3041a00bc34a52e7c8e64fbb6c620d1ce9ba865e885f
      standard: tableschema/2.0
  distributions:
    - path: /datasets/distribucion_departamental.csv
      sha256: 825181b2a412ce82554a0f69b47ab6608b3ffea6677668367b6c978e54478c65
      media_type: text/csv
  relations:
    - predicate: dct:spatial
      ref: https://www.wikidata.org/wiki/Q750
---

# Distribución Departamental de Escaños (1980–2025)

Matriz de 99 filas (`11` elecciones generales × `9` departamentos de Bolivia) que desglosa la representación territorial de ambas cámaras y las modalidades de diputación (`uninominales`, `plurinominales` y `especiales`).[^dp-datasets]

## Evolución Institucional y Advertencias Cartográficas

- **Identidad aritmética por fila:** en todas las filas se cumple `diputados = uninominales + plurinominales + especiales`, con suma nacional constante de `130` diputaciones por elección.[^oep-atlas-i]
- **Reforma del Senado en 2009:** hasta 2005 cada departamento elige `3` senadores (`27` nacionales: 2 primera mayoría y 1 segunda); desde 2009 cada departamento elige `4` senadores (`36` nacionales, proporcional por divisores naturales).
- **Reasignación censal 2025 (Ley 1614):** Santa Cruz incrementa un escaño de Diputados (`28 -> 29`) y Chuquisaca reduce uno (`10 -> 9`).[^ley-1614]
- **Restricción cartográfica:** este recurso aporta metadatos territoriales departamentales; no contiene polígonos históricos de circunscripciones uninominales. No corresponde reutilizar la cartografía electoral de 2025 para representar elecciones anteriores.

Las definiciones de tipo y rangos numéricos viven exclusivamente en `distribucion_departamental.schema.json`.

[^dp-datasets]: Data Package y Table Schema de `distribucion_departamental.csv`.
[^oep-atlas-i]: Atlas Electoral de Bolivia del OEP, Tomo I, Capítulos I–II.
[^ley-1614]: Ley N° 1614, de 15 de enero de 2025, de distribución de escaños entre departamentos.
