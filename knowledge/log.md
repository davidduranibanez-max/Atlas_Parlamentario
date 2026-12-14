# Registro de Curación (`log.md`)

## 2026-12-13
- **Empaquetado ODKN v0.4 (`antigravity/odkn-v0.4`):** Estructuración del paquete de conocimiento `knowledge/` bajo OKF v0.3 / ODKN v0.4 con separación estricta entre contratos tabulares de Plano 0 (`datasets/`, `classifications/`, `crosswalks/`), semántica y reglas de Plano 1 (`variables/`, `rules/`, `computations/`) y descriptores operativos/gobernanza de Plano 2 (`.odkn/policy/`, `.odkn/access/`, `.odkn/drift/`).
- **Saneamiento y publicación pública:** Verificación de ausencia de números de CI (329 omitidos en nóminas históricas y 3 retirados de títulos de proyectos de ley), exclusión de 8 PDF fuente de Git y limpieza de rutas locales personales en los datos públicos.
- **Ampliación cronológica y legislativa (14:09 BO):** Consolidación de 1.100 leyes promulgadas (100 por legislatura, excluyendo proyectos, decretos y censuras), 656 registros en `sucesos.json` (627 asignados a una legislatura, 20 sin legislatura inequívoca y 9 censuras a ministros entre 1983 y agosto de 2026) y 200 proyectos de ley (100 de 2020–2025 y 100 de 2025–2030 curados a partir de 5.480 fichas públicas de Diputados).
- **Directivas de ambas cámaras (14:05 BO):** Cotejo de 114 fichas de directivas para 1982–2026 (56 de Diputados y 58 de Senadores; 26 con `integrantes[]`), conservando fechas solo anuales donde no se acredita el día exacto de elección y separando la directiva saliente en años de transición.
- **Cámaras, comisiones y créditos (14:03 BO):** Integración de 335 registros de comisiones (221 de 240 fichas de Diputados de la captura `fichas-alp-septiembre-2026` en 12 comisiones, 84 menciones del Redactor de Diputados noviembre 2023 para 2023–2024 y 30 cargos del Senado 2026–2027), selector unificado de cámara y atribución de autoría a David Duran Ibañez.
- **Revisión previa a publicación (13:49 BO):** Validación de 13 pruebas de lógica (`node --test`), compilación estática de Astro y recorrido en Chromium en 45 años y 16 anchos de pantalla sin desbordamiento horizontal; restauración de barras cronológicas contiguas de 18 px y censuras en la barra legislativa.

## 2026-12-12
- **Revisión de fechas de sucesos:** Corrección y verificación de fechas críticas (`suceso-043` 1989-08-15, `suceso-140` 2004-07-07, `suceso-263` 2023-10-04, `suceso-271` 2025-05-20 y `suceso-291` 2026-11-25), retiro de entradas deportivas/culturales sin efecto estatal suficiente y depuración de duplicados en la cronología histórica.

## 2026-10-11
- **Base electoral longitudinal y verificación inicial:** Compilación y comprobación de los 11 períodos parlamentarios (`1982–1985` a `2025–2030`, 45 referencias anuales 1982–2026, 59 archivos JSON, 99 filas departamentales, 2 tablas CSV y 22 esquemas gráficos PNG/SVG).
- **Cotejo de totales por régimen:** Verificación de 130 escaños en Diputados en los 11 períodos, 27 senadores en 1980–2005 y 36 senadores desde 2009; cruce de la elección 2025 con tablas oficiales de titulares y suplentes (36 senadores, 63 uninominales, 60 plurinominales y 7 especiales, excluyendo representantes supraestatales) y documentación de la separación entre asignación electoral de origen y composición efectiva (`snapshot_efectivo: null`).

## 2026-09-16
- **Captura del portal legislativo ALP 2025–2030:** Extracción de 310 fichas públicas (`2026-09-16T01:23:38+00:00`: 240 Diputados y 70 Senadores) con 4.843 registros de asistencias y 228 votos individuales documentados con `fuente_url` oficial, registrando la incidencia `PADRON_NO_SUMA_260` (255 fichas publicadas en portal frente a 260 teóricas).
