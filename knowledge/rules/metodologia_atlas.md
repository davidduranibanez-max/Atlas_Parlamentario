---
type: Rule
title: "Metodología del Atlas Parlamentario de Bolivia (1982–2026)"
description: "Criterios fundamentales de unidad de análisis, asignación electoral de origen vs. snapshot_efectivo nulo, años de transición, separación AP-1993/AP-2025 y cuatro casos límite obligatorios."
tags:
  - rule
  - metodologia
  - bolivia
  - longitudinal
  - "TLP:CLEAR"
sources:
  - id: oep-atlas-i
    resource: "https://web.oep.org.bo/wp-content/uploads/2017/03/Atlas_Electoral_tomo-I_Cap_I-II.pdf"
    title: "OEP — Atlas Electoral de Bolivia, Tomo I, Capítulos I–II (págs. PDF 38 y 40)"
  - id: oep-atlas-iv
    resource: "https://web.oep.org.bo/wp-content/uploads/2017/04/Atlas_Electoral_Tomo_IV.pdf"
    title: "OEP — Atlas Electoral de Bolivia, Tomo IV (Elecciones 2014, págs. PDF 22–23)"
  - id: oep-compendio-2020
    resource: "https://web.oep.org.bo/wp-content/uploads/2020/10/Compendio_EG_2020.pdf"
    title: "OEP — Compendio Normativo Elecciones Generales 2020 (pág. PDF 305, Ley 1266 art. 2)"
  - id: oep-obs-2020
    resource: "https://web.oep.org.bo/wp-content/uploads/2021/03/Informes_Observadores_EG_2020.pdf"
    title: "OEP — Informes de Observación Electoral EG 2020 (prórroga de mandato)"
  - id: ley-1614
    resource: "https://apisi.senado.gob.bo/images/9ef926b3-c1ea-4783-9a84-8bae10d65ee9_1747929333.pdf"
    title: "Ley N° 1614 de Distribución de Escaños entre Departamentos (15 de enero de 2025)"
  - id: oep-ley-escanos
    resource: "https://fuentedirecta.oep.org.bo/noticia/con-la-promulgacion-de-la-ley-de-escanos-el-tse-inicia-los-ajustes-en-la-cartografia-electoral/"
    title: "OEP Fuente Directa — Ajustes cartográficos tras la Ley 1614"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
---

# Metodología del Atlas Parlamentario de Bolivia (1982–2026)

Esta regla establece los criterios metodológicos que rigen [Atlas Parlamentario de Bolivia](../datasets/atlas_parlamentario.md), [Bancadas Parlamentarias por Gestión](../datasets/bancadas_por_gestion.md) y [Homologación de Siglas Históricas](../crosswalks/homologacion_siglas_historicas.md).

## 1. Unidad de Análisis y Cortes Temporales

- **Cobertura:** 11 períodos parlamentarios (`1982–1985` hasta `2025–2030`, donde `2030` es final previsto; corte electoral `2026-10-11` y corte cronológico `2026-12-13`), 45 referencias anuales (`1982..2026`), 99 filas departamentales (`11 × 9`) y 2.261 registros nominales saneados.
- **Corte anual y años de transición:** el corte de los años anteriores es el 31 de diciembre (y el 11 de octubre para 2026 en la base electoral). Los años de relevo conservan ambas gestiones y resuelven su referencia principal a la elección correspondiente: `1982 -> 1980`, `2005 -> 2002`, `2006 -> 2005`, `2009 -> 2005`, `2010 -> 2009`, `2014 -> 2009`, `2015 -> 2014`, `2019 -> 2014`, `2020 -> 2020`, `2026 -> 2025`. En 2005, 2009 y 2014 la elección realizada en diciembre/octubre no reemplaza al Parlamento todavía en ejercicio al cierre del año.

## 2. Asignación Electoral de Origen vs. `snapshot_efectivo: null`

- Los escaños por organización representan exclusivamente la **asignación electoral de origen** (excluyendo representantes supraestatales).
- El campo `snapshot_efectivo` es `null`, lo cual significa **dato no reconstruido**, nunca «cero cambios de bancada», «cero escisiones» ni «cero vacancias». Para presentar una composición efectiva anual se requiere evidencia parlamentaria independiente con su fecha y respaldo documental.
- **Denominación de alianzas y desambiguación de `AP`:** cada coalición conserva la sigla de la tabla oficial sin atribuirse a un solo partido integrante. **`AP` de 1993 (*Acuerdo Patriótico*) y `AP` de 2025 (*Alianza Popular*) son organizaciones completamente distintas**, codificadas como `AP-1993` y `AP-2025` en [Fuerzas Políticas](../classifications/fuerzas_politicas.md).
- **Criterio visual:** los colores de pantalla son editoriales y cada punto del hemiciclo equivale esquemáticamente a un escaño asignado; no reproduce la ubicación física real ni el espectro ideológico.

## 3. Cuatro Casos Límite Obligatorios

1. **1982 (restitución del Congreso de 1980):** su asignación electoral funciona como referencia de origen y no como auditoría de cambios personales o políticos ocurridos entre junio de 1980 y octubre de 1982.[^oep-atlas-i]
2. **2014 (incidencia en titular masculino de UD):** los cuadros de asignación suman 130 diputaciones, pero la tabla de candidatos electos registra una candidatura titular masculina de `UD` sin reemplazo; se preserva como incidencia separada sin inventar duración.[^oep-atlas-iv]
3. **2019–2020 (anulación de 2019 y prórroga):** el artículo 2 de la Ley 1266 dejó sin efecto las elecciones de 2019 y sus resultados;[^oep-compendio-2020] se mantiene la legislatura `2015–2020` prorrogada hasta la instalación de la legislatura surgida de las elecciones de 2020.[^oep-obs-2020]
4. **2025–2026 (primera vuelta legislativa y Ley 1614):** la composición parlamentaria surge de la primera vuelta legislativa (la segunda vuelta presidencial no modifica la distribución de curules) bajo la reasignación censal de la Ley 1614 (`Santa Cruz +1 -> 29`, `Chuquisaca -1 -> 9`).[^ley-1614][^oep-ley-escanos]

[^oep-atlas-i]: Atlas Electoral de Bolivia del OEP, Tomo I, Capítulos I–II, páginas PDF 38 y 40.
[^oep-atlas-iv]: Atlas Electoral de Bolivia del OEP, Tomo IV (Elecciones 2014), páginas PDF 22–23.
[^oep-compendio-2020]: Compendio Normativo Elecciones Generales 2020 del OEP, página PDF 305 (Ley 1266, art. 2).
[^oep-obs-2020]: Informes de Observación Electoral EG 2020 publicados por el OEP.
[^ley-1614]: Ley N° 1614 de Distribución de Escaños entre Departamentos (15 de enero de 2025).
[^oep-ley-escanos]: Nota oficial de OEP Fuente Directa sobre ajustes de cartografía electoral por la Ley 1614.
