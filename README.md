# Atlas Parlamentario de Bolivia

Atlas estático y paquete de conocimiento abierto para explorar las bancadas, legisladores, directivas, comisiones, leyes y cronologías del Poder Legislativo de Bolivia entre 1982 y 2026.

## Arquitectura y separación de responsabilidades

El repositorio separa explícitamente el conocimiento curado, los datos fuente de investigación y la aplicación web consumidora:

- **`knowledge/`** — Paquete de conocimiento estructurado bajo **Open Knowledge Format (OKF v0.3)** y **Open Data Knowledge Network (ODKN v0.4)** (`TLP:CLEAR`):
  - **Plano 0 (contratos y distribuciones tabulares):** `datasets/`, `classifications/` y `crosswalks/` con `datapackage.yaml`, esquemas Frictionless Table Schema v2 (`*.schema.json`) y archivos CSV UTF-8 LF con hashes SHA-256 verificables.
  - **Plano 1 (grafo semántico y reglas):** `index.md`, `log.md`, `variables/`, `rules/` (metodología electoral, asignación de escaños, exclusiones de CI, directivas/comisiones y cronología) y `computations/` (cómputos reproducibles en Python).
  - **Plano 2 (sidecars operativos y gobernanza):** `.odkn/policy/`, `.odkn/access/` y `.odkn/drift/`.
- **`Investigación electoral/`** — Base documental upstream, tablas originales, esquemas gráficos y scripts de consulta/verificación electoral.
- **`Página web/`** — Aplicación estática construida con **Astro** que actúa como consumidora de datos públicos para presentar hemiciclos, filtros, fichas y cronologías.
- **`scripts/validate_odkn.py`** — Validador determinístico en Python estándar (sin dependencias externas) ejecutado en CI sobre `knowledge/`.

## Desarrollo

Se requiere Node.js >=22.13. Desde la carpeta `Página web`:

```bash
npm ci
npm run dev
```

Para generar la versión estática:

```bash
npm run build
npm start
```

Para validar el paquete de conocimiento ODKN desde la raíz del repositorio:

```bash
python3 scripts/validate_odkn.py knowledge
```

La salida web está en `Página web/dist`. El servidor local abre http://localhost:4173. Las dependencias deben instalarse para el sistema donde se compile; los archivos estáticos compilados pueden servirse en Windows o Linux.

## Publicación con GitHub Pages

En el repositorio, abre **Settings → Pages → Build and deployment** y selecciona **GitHub Actions** como **Source**. Esto sustituye la compilación automática con Jekyll, que no puede interpretar los componentes de Astro. Este ajuste se realiza una vez en GitHub; el pull request por sí solo no cambia esa opción.

El archivo `.github/workflows/github-pages.yml` valida el paquete `knowledge/` con `python3 scripts/validate_odkn.py knowledge`, compila Astro con Node 24 desde `Página web` y ejecuta `npm test`. Comprueba los pull requests sin desplegarlos. Al integrar los cambios en `main`, publica únicamente la salida estática `dist` en:

https://davidduranibanez-max.github.io/Atlas_Parlamentario/

Para comprobar esa misma ruta localmente, desde `Página web`:

```bash
npm run build:pages
npm run preview:pages
```

Abre http://localhost:4174/Atlas_Parlamentario/. Los comandos habituales `npm run build` y `npm start` mantienen el uso local en la raíz. Ejecuta de nuevo `npm run build` antes de usar `npm start` si la última compilación fue para Pages.

El despliegue sigue la [guía oficial de Astro para GitHub Pages](https://docs.astro.build/en/guides/deploy/github/).

## Datos, metodología y verificación

- [Índice del paquete de conocimiento ODKN](knowledge/index.md) y [registro de curación](knowledge/log.md).
- [Metodología del Atlas](knowledge/rules/metodologia_atlas.md), [reglas de asignación de escaños](knowledge/rules/reglas_asignacion_escanos.md), [criterios de directivas y cámaras](knowledge/rules/criterios_directivas_camaras.md) y [metodología de cronología y leyes](knowledge/rules/metodologia_cronologia.md).
- [Documentación de la página web](Página%20web/README.md) y [registro de verificaciones web](Página%20web/VERIFICACION.md).

## Versión pública y privacidad (`TLP:CLEAR`)

Esta copia pública omite los 329 números de CI de las nóminas históricas, retira 3 números de CI de títulos de proyectos de ley y excluye los 8 PDF fuente descargados (conservando sus referencias, enlaces oficiales y hashes). Consulta [Exclusiones de CI y política de privacidad](knowledge/rules/exclusiones_ci_privacidad.md).

Los respaldos privados originales permanecen fuera del control de versiones en `.respaldo-local/` (ignorado por Git). La exportación pública retira las CI antes de escribir los datos publicados.
