---
type: Dataset
title: "Directivas y Comisiones de Ambas Cámaras (1982–2026)"
description: "Registro histórico de 114 directivas camerales (Diputados y Senadores, 1982–2026) y 335 asignaciones documentadas en comisiones y comités legislativos."
resource: "/datasets/directivas_camaras.csv"
tags:
  - directivas
  - comisiones
  - camaras
  - bolivia
  - "TLP:CLEAR"
sources:
  - id: dp-datasets
    resource: "/datasets/datapackage.yaml"
    title: "Data Package de Recursos Tabulares del Atlas Parlamentario"
  - id: redactor-dip-2023
    resource: "https://diputados.gob.bo/wp-content/uploads/2025/02/1-REDACTOR-NOVIEMBRE-2023.pdf#page=478"
    title: "Cámara de Diputados — El Redactor Noviembre 2023 (nóminas de comisiones 2023–2024)"
  - id: senado-com-2026
    resource: "https://senado.gob.bo/noticias/senado-define-la-conformacion-de-sus-comisiones-y-comites-para-la-legislatura-2026-2027"
    title: "Cámara de Senadores — Conformación de comisiones y comités 2026–2027"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
x-odkn:
  coverage:
    temporal:
      start: 1982-10-01
      end: 2026-12-13
      accrual_periodicity: P1Y
  metadata:
    - path: /datasets/datapackage.yaml
      sha256: 5bde2cf44df687a648a018edb1651b435c6eec642f242ce1e376cffc4089b958
      standard: datapackage/2.0
  contracts:
    - path: /datasets/directivas_camaras.schema.json
      sha256: e556d210d7e9e24a73d95d1d59b7ccf945e62192eb61cc4da08bca1cc2d10fd0
      standard: tableschema/2.0
    - path: /datasets/comisiones_legislativas.schema.json
      sha256: 194d0497dfa34cfa20755720841b1943857364b5cd898da27f20f53b878fb724
      standard: tableschema/2.0
  distributions:
    - path: /datasets/directivas_camaras.csv
      sha256: bc7d9b50b960d0581374eac206feb55115b5e8df02d112f482409c037eb9c011
      media_type: text/csv
    - path: /datasets/comisiones_legislativas.csv
      sha256: 3a9a186b6bc110b0d247abef46402c09ec015920638c6e93cce7cfd2dd0f85bb
      media_type: text/csv
  relations:
    - predicate: dct:spatial
      ref: https://www.wikidata.org/wiki/Q750
---

# Directivas y Comisiones de Ambas Cámaras (1982–2026)

Compila la integración orgánica documentada de la Cámara de Diputados y la Cámara de Senadores a partir de fuentes oficiales, notas camerales y hemeroteca.[^dp-datasets]

## Distribuciones y Cobertura

- **Directivas camerales (`directivas_camaras.csv`, 114 filas):** `56` registros de Diputados y `58` de Senadores para 1982–2026 (`26` registros incluyen el detalle de `integrantes` además de la presidencia). Los registros con fecha solo anual indican titularidad sin fabricar un día exacto de elección; en años de transición se conserva por separado la directiva saliente. Faltan actas y nóminas completas de varias gestiones históricas.
- **Comisiones legislativas (`comisiones_legislativas.csv`, 335 filas):** cobertura parcial integrada por tres fuentes verificables:
  1. `221` asignaciones de la captura `fichas-alp-septiembre-2026` (`2026-09-16T01:23:38+00:00`, gestión `2025–2026`, visible únicamente en 2026) en `12` comisiones de Diputados (19 fichas de Diputados y las 70 del Senado carecían del campo en esa captura).
  2. `84` menciones de Diputados `2023–2024` extraídas de *El Redactor* de noviembre de 2023 (p. 478).[^redactor-dip-2023]
  3. `30` cargos del Senado `2026–2027` según publicación institucional.[^senado-com-2026]

Los contratos físicos residen en `directivas_camaras.schema.json` y `comisiones_legislativas.schema.json`.

[^dp-datasets]: Data Package y Table Schemas de directivas y comisiones legislativas.
[^redactor-dip-2023]: El Redactor de la Cámara de Diputados, noviembre de 2023, página 478.
[^senado-com-2026]: Publicación oficial de la Cámara de Senadores sobre conformación de comisiones y comités 2026–2027.
