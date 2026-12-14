---
type: Rule
title: "Reglas de Asignación de Escaños y Matriz Territorial (1980–2025)"
description: "Marco constitucional y legal de los once regímenes electorales de Bolivia (CPE 1967 y 2009, Leyes 531 a 1614), regla mixta compensatoria, reforma senatorial 2009 y matriz territorial de Diputados."
tags:
  - rule
  - sistema-electoral
  - escanos
  - normativa
  - "TLP:CLEAR"
sources:
  - id: oep-atlas-i-12
    resource: "https://web.oep.org.bo/wp-content/uploads/2017/03/Atlas_Electoral_tomo-I_Cap_I-II.pdf"
    title: "OEP — Atlas Electoral de Bolivia, Tomo I, Capítulos I–II (1980–1993)"
  - id: oep-atlas-i-31
    resource: "https://web.oep.org.bo/wp-content/uploads/2017/04/Atlas_Electoral_tomo-I_Cap_III-1.pdf"
    title: "OEP — Atlas Electoral de Bolivia, Tomo I, Capítulo III-1 (1997–2002)"
  - id: oep-atlas-i-32
    resource: "https://web.oep.org.bo/wp-content/uploads/2017/04/Atlas_Electoral_tomo-I_Cap_III-2.pdf"
    title: "OEP — Atlas Electoral de Bolivia, Tomo I, Capítulo III-2 (2005)"
  - id: oep-atlas-i-4
    resource: "https://web.oep.org.bo/wp-content/uploads/2017/03/Atlas_Electoral_tomo-I_Cap_IV.pdf"
    title: "OEP — Atlas Electoral de Bolivia, Tomo I, Capítulo IV (2009)"
  - id: oep-atlas-iv
    resource: "https://web.oep.org.bo/wp-content/uploads/2017/04/Atlas_Electoral_Tomo_IV.pdf"
    title: "OEP — Atlas Electoral de Bolivia, Tomo IV (2014)"
  - id: oep-compendio-2020
    resource: "https://web.oep.org.bo/wp-content/uploads/2020/10/Compendio_EG_2020.pdf"
    title: "OEP — Compendio Normativo Elecciones Generales 2020"
  - id: ley-1614
    resource: "https://apisi.senado.gob.bo/images/9ef926b3-c1ea-4783-9a84-8bae10d65ee9_1747929333.pdf"
    title: "Ley N° 1614 de Distribución de Escaños entre Departamentos (15 de enero de 2025)"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
---

# Reglas de Asignación de Escaños y Matriz Territorial (1980–2025)

Sustenta [Distribución Departamental de Escaños](../datasets/distribucion_departamental.md) y [Reforma Constitucional del Senado y la ALP (2009)](../crosswalks/reforma_senado_2009.md).

## 1. Evolución de los Once Regímenes Electorales

| Elección | Diputados (U / P / E) | Senado | Norma principal y fórmula de asignación |
|---:|---|---:|---|
| 1980 | `0 U / 130 P / 0 E` | 27 | CPE 1967; Ley Electoral 531 (8 abr 1980). Cociente simple y residuos mayores en listas departamentales.[^oep-atlas-i-12] |
| 1985 | `0 U / 130 P / 0 E` | 27 | CPE 1967; Ley 531 y convocatoria adelantada Ley 679 (14 dic 1984). Cociente simple y residuos mayores. |
| 1989 | `0 U / 130 P / 0 E` | 27 | CPE 1967; Ley Electoral 857 (20 may 1986). Doble cociente departamental. |
| 1993 | `0 U / 130 P / 0 E` | 27 | CPE 1967; Ley Electoral 1246 (5 jul 1991). Divisores impares (Sainte-Laguë: 1, 3, 5…). |
| 1997 | `68 U / 62 P / 0 E` | 27 | CPE reformada 1994–1995; Ley 1246; Ley 1704 (2 ago 1996). Sistema mixto compensatorio (mayoría relativa uninominal + divisores naturales).[^oep-atlas-i-31] |
| 2002 | `68 U / 62 P / 0 E` | 27 | CPE reformada; Código Electoral Ley 1984 (1999). Sistema mixto compensatorio. |
| 2005 | `70 U / 60 P / 0 E` | 27 | CPE reformada; Código Electoral; Decreto Supremo 28429 (1 nov 2005). Sistema mixto compensatorio.[^oep-atlas-i-32] |
| 2009 | `70 U / 53 P / 7 E` | 36 | CPE 2009; Ley 4021 del Régimen Electoral Transitorio (14 abr 2009). 70 U, 53 P, 7 E; proporcionalidad compensatoria.[^oep-atlas-i-4] |
| 2014 | `63 U / 60 P / 7 E` | 36 | CPE 2009; Leyes 018 y 026 (2010); Ley 421 (7 oct 2013). 63 U, 60 P, 7 E; proporcionalidad compensatoria.[^oep-atlas-iv] |
| 2020 | `63 U / 60 P / 7 E` | 36 | CPE 2009; Leyes 018, 026 y 421; Ley 1266 de régimen excepcional (anula 2019, art. 2).[^oep-compendio-2020] |
| 2025 | `63 U / 60 P / 7 E` | 36 | CPE 2009; Leyes 018, 026 y 1096; Ley 1614 (15 ene 2025). La segunda vuelta presidencial no altera el reparto legislativo.[^ley-1614] |

## 2. Reglas Estructurales de Ambas Cámaras

- **Cámara de Diputados (130 escaños constantes):** en el sistema mixto vigente desde 1997, las diputaciones plurinominales (`P`) **compensan** las victorias uninominales (`U`); no deben sumarse como dos repartos proporcionales independientes.
- **Cámara de Senadores (27 -> 36 escaños):** hasta 2005 cada departamento elige `3` senadores (`2` para la primera mayoría y `1` para la segunda); desde 2009 cada departamento elige `4` senadores mediante asignación proporcional por divisores naturales.

## 3. Matriz Territorial de Diputados (`CH / LP / CB / OR / PT / TJ / SC / BE / PA`)

| Elecciones | CH | LP | CB | OR | PT | TJ | SC | BE | PA | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1980, 1985, 1989 y 1993 | 13 | 28 | 18 | 10 | 19 | 9 | 17 | 9 | 7 | 130 |
| 1997 y 2002 | 11 | 31 | 18 | 10 | 15 | 9 | 22 | 9 | 5 | 130 |
| 2005 y 2009 | 11 | 29 | 19 | 9 | 14 | 9 | 25 | 9 | 5 | 130 |
| 2014 y 2020 | 10 | 29 | 19 | 9 | 13 | 9 | 28 | 8 | 5 | 130 |
| 2025 (Ley 1614) | 9 | 29 | 19 | 9 | 13 | 9 | 29 | 8 | 5 | 130 |

**Prohibición cartográfica:** los polígonos de circunscripciones uninominales cambian entre censos y leyes de escaños; no es metodológicamente válido reutilizar la cartografía de 2025 para representar elecciones históricas.

[^oep-atlas-i-12]: Atlas Electoral de Bolivia, Tomo I, Capítulos I–II (1980–1993).
[^oep-atlas-i-31]: Atlas Electoral de Bolivia, Tomo I, Capítulo III-1 (1997–2002).
[^oep-atlas-i-32]: Atlas Electoral de Bolivia, Tomo I, Capítulo III-2 (2005).
[^oep-atlas-i-4]: Atlas Electoral de Bolivia, Tomo I, Capítulo IV (2009).
[^oep-atlas-iv]: Atlas Electoral de Bolivia, Tomo IV (2014).
[^oep-compendio-2020]: Compendio Normativo Elecciones Generales 2020 (OEP).
[^ley-1614]: Ley N° 1614, de 15 de enero de 2025, de distribución de escaños departamentales.
