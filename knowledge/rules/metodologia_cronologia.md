---
type: Rule
title: "Metodología de Cronología, Leyes, Censuras y Proyectos de Ley"
description: "Reglas de clasificación por legislatura, cortes exactos de relevo con citas oficiales, cobertura verificada y pendientes de 1.100 leyes, 656 sucesos (9 censuras) y 200 proyectos de ley."
tags:
  - rule
  - cronologia
  - leyes
  - censuras
  - proyectos-de-ley
  - "TLP:CLEAR"
sources:
  - id: ds-cronologia
    resource: "/datasets/cronologia_parlamentaria.md"
    title: "Cronología Parlamentaria, Leyes y Proyectos (1982–2026)"
  - id: hist-1982
    resource: "https://historiabolivia.org.bo/img_usr/Tomo-VI.pdf#page=171"
    title: "Historia de Bolivia, Tomo VI — Reanudación de sesiones de 1982 (pág. 171)"
  - id: tcp-const
    resource: "https://tcpbolivia.bo/apectcp/sites/default/files/pdf/Librolasconstituciones1826-2009.pdf#page=162"
    title: "TCP Bolivia — Las Constituciones de Bolivia 1826–2009 (apertura ordinaria 6 de agosto, pág. 162)"
  - id: gaceta-2006
    resource: "https://www.gacetaoficialdebolivia.gob.bo/normas/descargarPdf/8904#page=1"
    title: "Gaceta Oficial — Actividad legislativa del 20 de enero de 2006 (norma 8904)"
  - id: gaceta-2010
    resource: "https://www.gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/56984"
    title: "Gaceta Oficial — Actividad legislativa del 20 de enero de 2010 (norma 56984)"
  - id: opinion-2015
    resource: "https://www.opinion.com.bo/noticias1/el-pais/parlamentarios-electos-juran-cargos-nueva-legislatura/20150118143200510834.html"
    title: "Opinión — Juramento de parlamentarios para la legislatura 2015–2020 (18 de enero de 2015)"
  - id: xinhua-2020
    resource: "https://spanish.xinhuanet.com/2020-11/04/c_139489318.htm"
    title: "Xinhua — Relevo legislativo del 4 de noviembre de 2020"
  - id: dip-2025
    resource: "https://diputados.gob.bo/noticias/diputadas-y-diputados-titulares-juran-al-cargo-para-el-periodo-constitucional-2025-2030-el-jueves-elegiran-directiva/"
    title: "Cámara de Diputados — Juramento para el período constitucional 2025–2030 (4 de noviembre de 2025)"
  - id: censura-1983
    resource: "https://elpais.com/diario/1983/02/28/internacional/415234815_850215.html"
    title: "El País — Censura parlamentaria al ministro Zenón Barrientos (febrero de 1983)"
  - id: censura-2020
    resource: "https://diputados.gob.bo/noticias/alp-censura-a-los-titulares-de-gobierno-arturo-murillo-y-victor-hugo-cardenas-de-educacion/"
    title: "Cámara de Diputados — Censura de la ALP en octubre de 2020"
  - id: censura-2026
    resource: "https://elpais.bo/nacional/20260818_asamblea-censura-al-ministro-de-economia-en-medio-de-advertencias-de-inconstitucionalidad.html"
    title: "El País Tarija — Censura al ministro de Economía en agosto de 2026"
  - id: wb-api
    resource: "https://search.worldbank.org/api/v2/projects?format=json&countrycode_exact=BO&rows=500"
    title: "Banco Mundial — API de proyectos aprobados para Bolivia"
  - id: archivo-dip
    resource: "https://diputados.gob.bo/wp-content/uploads/2025/07/UNIFICADO-FINAL-ULTIMO-SBB-ALP.pdf#page=35"
    title: "Archivo Central de Diputados — Inventario de serie histórica de proyectos 2002–2021 (pág. 35)"
  - id: censoguia
    resource: "https://censoarchivos.cultura.gob.es/CensoGuia/imprimirFondo.htm?id=1442613"
    title: "Censo-Guía de Archivos — Fondo histórico de proyectos y redactores parlamentarios (id=1442613)"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
---

# Metodología de Cronología, Leyes, Censuras y Proyectos de Ley

Documenta los criterios de asignación temporal, fuentes, cobertura alcanzada y brechas abiertas de [Cronología Parlamentaria, Leyes y Proyectos](../datasets/cronologia_parlamentaria.md) al corte del 13 de diciembre de 2026.[^ds-cronologia]

## 1. Fechas de Corte Inicial por Legislatura y Cobertura Verificada

| Legislatura | Fecha de corte inicial | Fuente del corte | Sucesos asignados | Pendientes (meta 100) | Censuras | Leyes promulgadas | Proyectos de ley |
|---|---|---|---:|---:|---:|---:|---:|
| 1982–1985 | `1982-10-01` | Reanudación de sesiones[^hist-1982] | 85 | 15 | 1 | 100 | 0 |
| 1985–1989 | `1985-08-06` | Apertura ordinaria constitucional[^tcp-const] | 54 | 46 | 0 | 100 | 0 |
| 1989–1993 | `1989-08-06` | Apertura ordinaria constitucional | 45 | 55 | 0 | 100 | 0 |
| 1993–1997 | `1993-08-06` | Apertura ordinaria constitucional | 38 | 62 | 0 | 100 | 0 |
| 1997–2002 | `1997-08-06` | Apertura ordinaria constitucional | 48 | 52 | 0 | 100 | 0 |
| 2002–2006 | `2002-08-06` | Apertura ordinaria constitucional | 29 | 71 | 0 | 100 | 0 |
| 2006–2010 | `2006-01-20` | Actividad legislativa Gaceta 8904[^gaceta-2006] | 35 | 65 | 3 | 100 | 0 |
| 2010–2015 | `2010-01-20` | Actividad legislativa Gaceta 56984[^gaceta-2010] | 45 | 55 | 0 | 100 | 0 |
| 2015–2020 | `2015-01-18` | Juramento parlamentario[^opinion-2015] | 48 | 52 | 3 | 100 | 0 |
| 2020–2025 | `2020-11-04` | Relevo legislativo[^xinhua-2020] | 100 | 0 | 1 | 100 | 100 |
| 2025–2030 | `2025-11-04` | Juramento 2025–2030[^dip-2025] | 100 | 0 | 1 | 100 | 100 |

## 2. Reglas por Serie Documental

- **Leyes promulgadas (`1.100` registros):** exactamente `100` por legislatura clasificadas por **fecha de promulgación**; excluye decretos, proyectos de ley y censuras. Fuentes permitidas: Visor de Normas (`980`), Gaceta Oficial (`119`) y Lexivox (`1`, Ley 3942). Requieren revisión editorial individual del orden de importancia y extractos.
- **Sucesos (`656` registros totales):** `627` asignados a una legislatura, `20` sin legislatura inequívoca (anteriores al 1 de octubre de 1982 o con precisión parcial que cruza un relevo) y `9` votaciones aprobadas de **censura a ministros** (desde Zenón Barrientos en febrero de 1983[^censura-1983] hasta las votaciones de octubre de 2020[^censura-2020] y José Gabriel Espinoza en agosto de 2026[^censura-2026]). Se retiraron entradas deportivas, culturales sin efecto estatal y duplicados; los proyectos del Banco Mundial se fechan por aprobación sin presumir desembolso.[^wb-api] Faltan `473` sucesos en los nueve períodos previos a 2020.
- **Proyectos de ley (`200` expedientes):** `100` de `2020–2025` y `100` de `2025–2030` seleccionados de `5.480` fichas públicas de Diputados (unificando versiones por cámara, número y gestión; excluyendo anexos e informes; con `3` CI retiradas de títulos públicos). Si carecen de fecha de presentación comprobada, se ubican por su gestión legislativa (p. ej. `2024–2025 -> bo-eleccion-2020`), sin asignar la fecha de carga del portal. Quedan pendientes las nueve legislaturas anteriores a 2020, cuya serie física `2002–2021` consta en el Archivo Central de Diputados[^archivo-dip] y el Censo-Guía de Archivos.[^censoguia]

[^ds-cronologia]: Dataset de cronología parlamentaria, leyes y proyectos.
[^hist-1982]: Historia de Bolivia, Tomo VI, pág. 171 (reanudación de sesiones el 1 de octubre de 1982).
[^tcp-const]: Tribunal Constitucional Plurinacional, Las Constituciones de Bolivia 1826–2009, pág. 162.
[^gaceta-2006]: Gaceta Oficial de Bolivia, norma 8904, pág. 1 (20 de enero de 2006).
[^gaceta-2010]: Gaceta Oficial de Bolivia, norma 56984 (20 de enero de 2010).
[^opinion-2015]: Diario Opinión, juramento de la legislatura 2015–2020 (18 de enero de 2015).
[^xinhua-2020]: Agencia Xinhua, relevo de la Asamblea Legislativa Plurinacional (4 de noviembre de 2020).
[^dip-2025]: Cámara de Diputados, juramento de titulares para el período 2025–2030 (4 de noviembre de 2025).
[^censura-1983]: El País (España), crónica de la censura parlamentaria de febrero de 1983.
[^censura-2020]: Cámara de Diputados, votaciones de censura de la ALP de octubre de 2020.
[^censura-2026]: El País (Tarija), votación de censura de la ALP de agosto de 2026.
[^wb-api]: API pública de proyectos del Banco Mundial para Bolivia (`countrycode_exact=BO`).
[^archivo-dip]: Inventario documental del Archivo Central de la Cámara de Diputados (pág. 35).
[^censoguia]: Censo-Guía de Archivos de España e Iberoamérica, fondo histórico legislativo `id=1442613`.
