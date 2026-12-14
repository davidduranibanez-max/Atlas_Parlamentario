---
type: Rule
title: "Criterios de Directivas, Comisiones, Cámaras y Recintos"
description: "Reglas editoriales y de cobertura para las 114 directivas camerales, 335 registros de comisiones (221 Dip 2026, 84 Dip 2023, 30 Sen 2026), el cambio de recinto del 2 de agosto de 2021 y la navegación entre cámaras."
tags:
  - rule
  - directivas
  - comisiones
  - recintos
  - "TLP:CLEAR"
sources:
  - id: ds-directivas
    resource: "/datasets/directivas_y_comisiones.md"
    title: "Directivas y Comisiones de Ambas Cámaras (1982–2026)"
  - id: redactor-dip-2023
    resource: "https://diputados.gob.bo/wp-content/uploads/2025/02/1-REDACTOR-NOVIEMBRE-2023.pdf#page=478"
    title: "Cámara de Diputados — El Redactor Noviembre 2023 (pág. 478)"
  - id: senado-com-2026
    resource: "https://senado.gob.bo/noticias/senado-define-la-conformacion-de-sus-comisiones-y-comites-para-la-legislatura-2026-2027"
    title: "Cámara de Senadores — Comisiones y comités 2026–2027"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
---

# Criterios de Directivas, Comisiones, Cámaras y Recintos

Consolida las reglas de curación y presentación documentadas originalmente para directivas, comisiones y cámaras en [Directivas y Comisiones de Ambas Cámaras](../datasets/directivas_y_comisiones.md).[^ds-directivas]

## 1. Directivas Camerales (`114` registros, 1982–2026)

- **Distribución:** `56` registros de Diputados y `58` de Senadores (`26` incluyen `integrantes[]` detallados más allá de la presidencia).
- **Precisión temporal:** las fechas de solo año indican titularidad de la presidencia durante esa gestión sin fabricar un día exacto de elección.
- **Años de transición y período:** la directiva saliente remite al acto anterior y se conserva por separado en años de transición; el campo `periodo` corresponde a la cámara que votó, incluidas las sesiones preparatorias.
- **Brecha declarada:** faltan actas y nóminas completas de directivas de varias gestiones históricas.

## 2. Comisiones Legislativas (`335` registros parciales)

- **Captura `fichas-alp-septiembre-2026` (`221` registros):** tomada el `2026-09-16T01:23:38+00:00` para la gestión `2025–2026` y mostrada exclusivamente en el año `2026`. De `240` fichas públicas de Diputados, `221` consignan comisión en `12` comisiones (con sus presidencias, condición, cargo y comité cuando consta); las `19` fichas restantes de Diputados y las `70` del Senado carecen de ese campo en dicha captura.
- **Diputados `2023–2024` (`84` menciones):** extraídas de las nóminas aprobadas en *El Redactor* de noviembre de 2023 (página 478).[^redactor-dip-2023]
- **Senado `2026–2027` (`30` cargos):** extraídos de la comunicación oficial del Senado.[^senado-com-2026]
- **Regeneración incremental:** la herramienta de actualización regenera el segmento `fichas-alp-septiembre-2026` preservando intactos los registros de las demás fuentes.

## 3. Cambio de Recinto Legislativo y Navegación entre Cámaras

- **Recinto histórico (`1982–2020`) vs. recinto actual (desde `2021`):** hasta 2020 se emplean los planos del edificio histórico del Congreso (calibrados a partir de diagramas de 2005 y 2014). El nuevo edificio de la Asamblea Legislativa Plurinacional fue inaugurado el **2 de agosto de 2021**, por lo que `2021` exhibe un aviso de transición de recinto.
- **Cambio de cámara y autoría:** los controles «Ver Senado», «Ver Diputados» y «Ambas cámaras» preservan año, legislatura y filtros activos manteniendo ambos planos disponibles en el HTML inicial. La autoría editorial del Atlas corresponde a **David Duran Ibañez**.

[^ds-directivas]: Dataset de directivas camerales y comisiones legislativas.
[^redactor-dip-2023]: El Redactor de la Cámara de Diputados, noviembre de 2023, página 478.
[^senado-com-2026]: Nota oficial de la Cámara de Senadores sobre conformación de comisiones y comités 2026–2027.
