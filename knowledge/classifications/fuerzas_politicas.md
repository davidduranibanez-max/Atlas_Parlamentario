---
type: Classification
title: "Fuerzas Políticas y Alianzas Parlamentarias (1980–2025)"
description: "Catálogo controlado de 49 siglas canónicas de partidos, alianzas y naciones indígena originario campesinas con representación parlamentaria en Bolivia, distinguiendo AP-1993 de AP-2025."
resource: "/classifications/fuerzas_politicas.csv"
tags:
  - clasificador
  - partidos
  - alianzas
  - bancadas
  - "TLP:CLEAR"
sources:
  - id: dp-clasificadores
    resource: "/classifications/datapackage.yaml"
    title: "Data Package de Clasificadores del Atlas Parlamentario"
  - id: oep-partidos
    resource: "https://observatoriodemocraciaintercultural.oep.org.bo/democracia-representativa/ejercicio-de-la-democracia-representativa/organizaciones-politicas/lista-de-partidos-politicos-a-nivel-nacional/"
    title: "OEP — Lista Oficial de Partidos Políticos a Nivel Nacional"
  - id: oep-eg2025
    resource: "https://web.oep.org.bo/wp-content/uploads/2025/08/30-08-2025-Separata-resultados-EG2025.pdf"
    title: "OEP — Separata de Resultados Elecciones Generales 2025"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
x-odkn:
  metadata:
    - path: /classifications/datapackage.yaml
      sha256: 364eb4573bcced5cc513c7348b905b517578b204f1933716480f1ceb97e2a1d9
      standard: datapackage/2.0
  contracts:
    - path: /classifications/fuerzas_politicas.schema.json
      sha256: ce51e848d168ea236dea37ee488e1cb53be5af858ca0b41f354081fad1d530c8
      standard: tableschema/2.0
  distributions:
    - path: /classifications/fuerzas_politicas.csv
      sha256: a42aa1e8df1ec18b6ddf1ce9684bc1c7b59ff26d88a388075264dbb280c9b8b9
      media_type: text/csv
---

# Fuerzas Políticas y Alianzas Parlamentarias (1980–2025)

Lista controlada de las 49 identidades canónicas (`PARTIDO`, `ALIANZA` y `NACION_INDIGENA`) que obtuvieron escaños en Diputados o Senadores a lo largo de los once comicios generales de Bolivia.[^dp-clasificadores]

## Reglas de Identidad Canónica

- **Conservación de coaliciones:** las alianzas mantienen su propia entrada (`ADN-NFR-PDC`, `MNR-MRTKL`, `MIR-NM-FRI`, `PPB-CN`, `UN-CP`) sin subsumirse en un partido integrante.[^oep-partidos]
- **Separación obligatoria de homónimos (`AP-1993` vs. `AP-2025`):** en las tablas originales la sigla `AP` aparece tanto en 1993 (*Acuerdo Patriótico*) como en 2025 (*Alianza Popular*).[^oep-eg2025] Este clasificador asigna códigos disjuntos (`AP-1993` y `AP-2025`) con ventanas temporales excluyentes para impedir cruces espurios.
- **Normalización tipográfica:** variantes de espacio o guion presentes en nóminas de origen (`MAS IPSP`, `APB SÚMATE`, `BIA YUQUI`, `PPB-CONVERGENCIA`) se normalizan hacia las claves canónicas `MAS-IPSP`, `APB-SÚMATE`, `BIA-YUQUI` y `PPB-CN`.

Para los vínculos históricos entre siglas y coaliciones, consultar [Homologación de Siglas Históricas](../crosswalks/homologacion_siglas_historicas.md).

[^dp-clasificadores]: Data Package y Table Schema de `fuerzas_politicas.csv`.
[^oep-partidos]: Registro oficial de organizaciones políticas de alcance nacional del OEP.
[^oep-eg2025]: Separata de resultados de las Elecciones Generales 2025 (30 de agosto de 2025).
