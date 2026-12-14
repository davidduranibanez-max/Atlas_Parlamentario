---
type: Rule
title: "Exclusiones de Cédula de Identidad (CI) y Política de Privacidad"
description: "Regla de saneamiento de la copia pública TLP:CLEAR: omisión de 329 números de CI en nóminas, supresión de 3 CI en proyectos de ley, exclusión de 8 PDF fuente y eliminación de rutas locales."
tags:
  - rule
  - privacidad
  - saneamiento
  - gobernanza
  - "TLP:CLEAR"
sources:
  - id: log-curacion
    resource: "/log.md"
    title: "Registro de Curación del Paquete de Conocimiento ODKN"
  - id: ds-fichas
    resource: "/datasets/fichas_legisladores.md"
    title: "Fichas Públicas de Legisladores ALP 2025–2030"
  - id: ds-cronologia
    resource: "/datasets/cronologia_parlamentaria.md"
    title: "Cronología Parlamentaria, Leyes y Proyectos (1982–2026)"
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T20:00:00Z"
---

# Exclusiones de Cédula de Identidad (CI) y Política de Privacidad

Define la frontera de confianza pública (`TLP:CLEAR`, `has_personal_data: false`) que rige todos los activos publicados en Git y declarados en los sidecars `.odkn/policy/`.[^log-curacion]

## Controles Obligatorios de Saneamiento

1. **Omisión de CI en nóminas históricas (`329` registros):** todo número de cédula de identidad presente en nóminas electorales históricas se reemplaza antes de exportar los datos públicos por la cadena `"Omitida en esta copia pública"`. Ningún archivo en Git puede contener dígitos de CI en el campo `ci`.
2. **Supresión de CI en proyectos de ley (`3` expedientes):** se retiraron tres números de cédula de identidad que aparecían en títulos del catálogo público de proyectos de ley (`proyectos_ley.csv`), conservando el número de expediente, la gestión y el enlace oficial a la ficha parlamentaria.[^ds-cronologia]
3. **Exclusión de archivos PDF fuente (`8` documentos):** los PDF oficiales descargados permanecen fuera del control de versiones de Git para mantener el repositorio liviano y respetar la distribución directa por los entes emisores; en su lugar se conservan URLs oficiales, páginas citadas y hashes SHA-256 de verificación.
4. **Cero rutas locales personales:** ningún dato publicado, descriptor o documentación puede contener rutas del sistema local (`C:\...`, `/Users/...`, `work/cache_alp/...` ni respaldos en `.respaldo-local/`).
5. **No inferencia de votos individuales:** en [Fichas Públicas de Legisladores ALP 2025–2030](../datasets/fichas_legisladores.md), todo voto nominal o asistencia requiere `fuente_url` verificable y jamás se infiere a partir de resultados agregados o militancia partidaria.[^ds-fichas]

## Declaración de Gobernanza en Plano 2

Todos los sidecars `.odkn/policy/datasets/*.policy.json` de este paquete declaran explícitamente `"authoritative": false`, `"access_tier_hint": "L0"`, `"allow_external_llm_context": true` y `"has_personal_data": false`, en coherencia con el techo `TLP:CLEAR` del paquete (ADR D16).

[^log-curacion]: Registro de curación y verificación de la copia pública saneada (2026-12-13).
[^ds-fichas]: Dataset de fichas públicas de legisladores ALP 2025–2030.
[^ds-cronologia]: Dataset de cronología parlamentaria, leyes promulgadas y proyectos de ley.
