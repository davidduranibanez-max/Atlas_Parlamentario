---
okf_version: "0.3"
title: "Atlas Parlamentario de Bolivia (1982–2026) — Paquete de Conocimiento ODKN"
description: "Paquete de conocimiento abierto (OKF v0.3 / ODKN v0.4) con contratos tabulares, clasificadores, correspondencias longitudinales, variables, reglas metodológicas y cómputos verificables del Poder Legislativo de Bolivia entre 1982 y 2026."
license: "CC-BY-4.0"
x-odkn:
  base_uri: https://davidduranibanez-max.github.io/Atlas_Parlamentario/knowledge/
  tlp_ceiling: TLP:CLEAR
  prefixes:
    dct: http://purl.org/dc/terms/
    dcat: http://www.w3.org/ns/dcat#
    skos: http://www.w3.org/2004/02/skos/core#
    prov: http://www.w3.org/ns/prov#
  type_map:
    Classification: data
    Crosswalk: data
---

# Atlas Parlamentario de Bolivia (1982–2026)

Paquete de conocimiento estructurado bajo **Open Knowledge Format (OKF v0.3)** y el perfil normativo **Open Data Knowledge Network (ODKN v0.4)** para los once períodos parlamentarios de Bolivia (`1982–1985` a `2025–2030`, con corte al 13 de diciembre de 2026).

Todos los activos de este paquete corresponden a la copia pública saneada (`TLP:CLEAR`): excluyen números de cédula de identidad (CI), rutas locales de trabajo y archivos PDF de terceros, preservando todas las citas oficiales y hashes verificables.

Consultar el [Registro de Curación](log.md) para la cronología completa de compilación, auditoría y publicación.

## Datasets
* [Atlas Parlamentario de Bolivia (1982–2026)](datasets/atlas_parlamentario.md) - Resumen consolidado de los once períodos parlamentarios con totales de curules y control de calidad.
* [Bancadas Parlamentarias por Gestión (1980–2025)](datasets/bancadas_por_gestion.md) - Asignación electoral de origen por organización política y cámara.
* [Distribución Departamental de Escaños (1980–2025)](datasets/distribucion_departamental.md) - Reparto territorial de diputaciones (U/P/E) y senadurías en los nueve departamentos.
* [Cronología Parlamentaria, Leyes y Proyectos (1982–2026)](datasets/cronologia_parlamentaria.md) - 656 sucesos y censuras ministeriales, 1.100 leyes promulgadas y 200 proyectos de ley.
* [Directivas y Comisiones de Ambas Cámaras (1982–2026)](datasets/directivas_y_comisiones.md) - 114 directivas históricas y 335 registros de comisiones legislativas.
* [Fichas Públicas de Legisladores ALP 2025–2030](datasets/fichas_legisladores.md) - 310 fichas públicas de Diputados y Senadores con asistencias y votos individuales trazables.

## Clasificaciones y Correspondencias
* [Departamentos de Bolivia (DPA INE)](classifications/departamentos_bolivia.md) - Catálogo controlado de los nueve departamentos alineado a códigos DPA del INE.
* [Cámaras, Condiciones y Circunscripciones Legislativas](classifications/camaras_legislativas.md) - Vocabulario institucional de cámaras, condición titular/suplente y tipos de circunscripción.
* [Fuerzas Políticas y Alianzas Parlamentarias (1980–2025)](classifications/fuerzas_politicas.md) - 49 siglas canónicas con vigencia temporal y separación explícita entre AP-1993 y AP-2025.
* [Reforma Constitucional del Senado y la ALP (2009)](crosswalks/reforma_senado_2009.md) - Correspondencia longitudinal del Senado (27 -> 36 escaños), Congreso -> ALP y creación de escaños especiales IOC.
* [Homologación de Siglas Históricas y Alianzas (1980–2025)](crosswalks/homologacion_siglas_historicas.md) - Correspondencia XKOS de siglas, coaliciones N:1 y no equivalencia entre AP-1993 y AP-2025.

## Variables
* [Cámara Legislativa (`camara`)](variables/camara.md) - Definición semántica de la cámara parlamentaria.
* [Bancada / Organización Electoral (`bancada`)](variables/bancada.md) - Identidad electoral de origen y desambiguación de siglas.
* [Condición Parlamentaria (`condicion`)](variables/condicion.md) - Distinción entre titular y suplente.
* [Modalidad de Circunscripción (`circunscripcion`)](variables/circunscripcion.md) - Escaños uninominales, plurinominales, especiales IOC y senatoriales.
* [Departamento de Bolivia (`departamento`)](variables/departamento.md) - Eje territorial departamental DPA INE.
* [Escaños Asignados (`escanos`)](variables/escanos.md) - Medida aditiva de curules titulares por cámara y gestión.

## Reglas Metodológicas y Normativas
* [Metodología del Atlas Parlamentario de Bolivia (1982–2026)](rules/metodologia_atlas.md) - Unidad de análisis, asignación de origen vs. `snapshot_efectivo: null`, AP-1993/AP-2025 y casos límite.
* [Reglas de Asignación de Escaños y Matriz Territorial (1980–2025)](rules/reglas_asignacion_escanos.md) - Marco legal de los 11 regímenes electorales, regla mixta compensatoria y matriz departamental.
* [Exclusiones de Cédula de Identidad (CI) y Política de Privacidad](rules/exclusiones_ci_privacidad.md) - Garantías `TLP:CLEAR` de la copia pública saneada (329 CI omitidas, 3 CI retiradas y 8 PDF excluidos).
* [Criterios de Directivas, Comisiones, Cámaras y Recintos](rules/criterios_directivas_camaras.md) - Reglas de 114 directivas, 335 comisiones, cambio de recinto del 2 de agosto de 2021 y créditos.
* [Metodología de Cronología, Leyes, Censuras y Proyectos de Ley](rules/metodologia_cronologia.md) - Cortes oficiales de legislatura, 1.100 leyes, 656 sucesos (9 censuras) y 200 proyectos de ley.

## Cómputos Verificables
* [Conteo Determinístico de Escaños por Gestión y Departamento](computations/conteo_escanos_por_gestion.md) - Verificación reproducible de 130 Diputados, 27/36 Senadores, U+P+E y desambiguación AP.
* [Control de Calidad de Titulares y Fichas 2025–2030](computations/control_calidad_titulares.md) - Auditoría reproducible de 2.261 registros nominales, 310 fichas ALP 2025–2030 y saneamiento `TLP:CLEAR`.
