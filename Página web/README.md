# Atlas parlamentario con Astro

Sitio local del proyecto Atlas Parlamentario. Astro genera una página estática; los hemiciclos iniciales ya vienen en el HTML y las interacciones usan JavaScript nativo. La carpeta `dist` contiene toda la página: HTML, estilos, JavaScript y JSON. Puede alojarse directamente en cualquier servidor de archivos estáticos. No utiliza API, cuentas ni un servicio de base de datos en tiempo de consulta.

## Abrir

El servidor de esta sesión está disponible en http://localhost:4173.

Para iniciarlo después, abre `Iniciar atlas.cmd` en Windows o ejecuta `npm start` desde esta carpeta. Ambos sirven la versión ya compilada en el puerto 4173. Se requiere Node instalado. Cierra el servidor de esa sesión con Ctrl+C. El puerto predeterminado es 4173; la variable `ATLAS_PORT` permite elegir otro.

## Procedencia

- Nóminas: archivos `parlamentarios_AAAA_AAAA.csv` de la carpeta documental local indicada con `--fuente-alp` o `ATLAS_FUENTE_ALP`.
- Enriquecimiento de fichas 2025–2030: base SQLite de sólo lectura en `ALP 2025_2030` dentro de esa carpeta.
- Normas, asignaciones electorales y referencias anuales: investigación electoral ya preparada en este proyecto.
- Plantilla visual: planos vectoriales e icono en `public/assets/template`, incluidos en `dist/assets/template`.

La exportación utiliza los archivos por legislatura porque pueden estar más actualizados que el consolidado. Conserva los 2.261 registros originales, incluidas incidencias, sin sustituir siglas por conjeturas. Incorpora 310 fichas del portal cuando hay una coincidencia única de nombre, cámara, departamento y condición. Las fotografías son referencias remotas publicadas en esa base; su disponibilidad depende del portal y la ficha muestra iniciales si no cargan.

## Uso

El explorador muestra el hemiciclo junto a un panel con las vistas «Resumen», «Filtros» y «Parlamentario». El resumen presenta los titulares de la cámara visible por bancada, con colores, cantidades y porcentajes; seleccionar una bancada aplica el filtro. Al abrir el sitio sin parámetros se muestra 2020–2025. El tamaño del plano se ajusta al espacio disponible en escritorio sin alterar su proporción. Las cifras corresponden a la nómina electoral de origen y no reconstruyen cambios posteriores de bancada.

Asamblea, Sistema electoral, Fuentes y datos y Sugerencias tienen páginas propias. La navegación conserva el año seleccionado. La página electoral permite elegir otro año y volver a la Asamblea con ese corte.

El año se elige en la cronología o en los filtros sobre la ficha. Cámara, departamento, bancada, condición y búsqueda se combinan. La búsqueda admite nombres sin tildes. Los puntos representan titulares y conservan su posición al filtrar; los suplentes se consultan en el directorio y en las parejas que la fuente identifica de forma unívoca.

El directorio y la ficha completa son desplegables. La ficha aparece a la derecha del hemiciclo en escritorio y encima en celulares; se abre al seleccionar un escaño o una persona del directorio. Sus bancadas y las secciones adicionales de cada ficha son desplegables. El botón «Ver Senado» o «Ver Diputados» cambia de cámara en el mismo lugar y sincroniza el filtro. «Ambas cámaras» conserva el directorio completo y muestra el hemiciclo de la persona seleccionada. La directiva y las comisiones documentadas se consultan junto al título de cada cámara. Seleccionar un escaño o una fila abre la ficha. Incluye campos originales, procedencia, observaciones y, cuando existe un enlace comprobado en la base, comisión, comité, cargo, perfil y actividad individual observada. Las fichas completas pueden descargarse como JSON.

Los hemiciclos reflejan las siglas de la nómina, mientras que la tabla del sistema electoral conserva la asignación oficial. Sus diferencias se presentan explícitamente. Ninguna de estas vistas reconstruye los cambios posteriores de bancada de cada año.

Los colores documentados usan tonos representativos de pantalla; los colores históricos sin referencia comprobada se identifican como colores de referencia en la ficha. Una coalición no se declara idéntica a uno de sus integrantes por compartir un tono.

## Plantillas del antiguo Congreso

Los años 1982–2020 usan los esquemas históricos: Diputados en arco con 130 escaños y Senado en dos bloques alargados con variantes de 27 y 36 escaños. Los centros de los 130 y 36 puntos se midieron directamente de la captura del [esquema electoral de 2014](https://es.wikipedia.org/wiki/Elecciones_generales_de_Bolivia_de_2014), manteniendo las proporciones con una escala uniforme y la paleta y trazos del template del simulador. Diputados conserva sus ocho filas de distintos largos; Senado, las cuatro columnas curvas con nueve puntos cada una. La variante de 27 escaños se midió por separado del [diagrama de 2005](https://es.wikipedia.org/wiki/Elecciones_generales_de_Bolivia_de_2005). Las mediciones están en `verificacion/medicion_referencia_historica.json` y `verificacion/medicion_senado_27.json`. Son esquemas de distribución; no son planos arquitectónicos ni asignan posiciones personales históricas.

Desde 2021 se muestra el edificio nuevo. El año 2021 incluye un aviso del traslado del 2 de agosto, porque ambas sedes se usaron durante ese año. La fecha está documentada por la [Cámara de Diputados](https://diputados.gob.bo/noticias/presidente-de-diputados-nuevo-edificio-de-la-alp-representa-la-transformacion-del-estado-republicano-al-estado-plurinacional/). Se elige la plantilla según el año consultado, incluso dentro de la misma gestión 2020–2025. Los SVG nuevos están en `public/assets/template`, y se regeneran con `node scripts/generar_planos_historicos.mjs`. La geometría de fondo y los puntos interactivos se calculan con las mismas funciones. Los SVG originales del simulador se conservan intactos.

## Cronologías y contacto

Las dos líneas muestran los registros de la legislatura seleccionada. El filtro «Año» ofrece las dos legislaturas en los años de relevo y actualiza el hemiciclo y la cronología. Los hechos se asignan por su fecha inicial y las leyes por su promulgación. El índice anual conserva el período de referencia para abrir enlaces que indican solamente el año.

Cada marca corresponde a un registro. Las marcas se agrupan por año en dos filas continuas de altura fija, con un ancho que se ajusta al espacio disponible. Las censuras a ministros usan celeste en la línea legislativa. El puntero o el foco del teclado muestran la fecha o gestión y el título. El botón de lista abre el detalle anual y resalta el registro seleccionado. Las líneas se desplazan juntas. Con el teclado, Tab pasa de una línea a la siguiente, las flechas, Inicio y Fin recorren las marcas, y Enter o Espacio las seleccionan. La flecha final filtra los sucesos políticos, económicos, sociales e internacionales. Escape cierra el menú.

- `public/data/lineas_tiempo.json` registra los archivos de cada línea. Los elementos de `sucesos.json` tienen fecha con precisión de año, mes o día, tipo, título resumido y enlace a una fuente. La selección abarca los 45 cortes de 1982 a 2026 y utiliza prensa, Wikipedia y registros oficiales. Se registran las fechas con la precisión que permite cada fuente.
- `leyes.json` contiene una selección de leyes promulgadas, identificadas por fecha y número, con un enlace al texto de la [Gaceta Oficial](https://www.gacetaoficialdebolivia.gob.bo/). Para la [Ley 3942](https://www.lexivox.org/norms/BO-L-3942.html) se usa Lexivox porque el enlace de la Gaceta abre otra disposición. Los números pueden repetirse en distintas épocas. La inclusión histórica no afirma vigencia actual. Antes de incorporar una norma, contrastar número, objeto y fecha del texto, pues la fecha del buscador puede diferir.
- `proyectos_ley.json` conserva expedientes de 2020–2025 y 2025–2030 fuera de la línea legislativa. Muestra número, cámara de origen y gestión del proyecto, con enlace a su ficha oficial. La [metodología de cronología y leyes](../knowledge/rules/metodologia_cronologia.md) detalla los criterios, la cobertura y los períodos pendientes.
- `src/components/Contact.astro` reúne presentación, créditos y contacto. «Abrir correo» prepara un borrador con el año y la sugerencia en la aplicación configurada en el dispositivo. Si no hay aplicación vinculada, se puede copiar el correo visible. El Atlas no almacena ni transmite el formulario a un servidor.

Las referencias visuales son las [barras de estado de data.gov.sg](https://status.data.gov.sg/) y la [tipografía y composición de Anthropic](https://www.anthropic.com/). El diseño usa fuentes del sistema y mantiene las fotos y planos del Atlas.

## Actualizar la copia de datos

Ejecuta `python scripts/exportar_datos.py --fuente-alp <ruta>` (o `python3` en Linux/WSL, o define la variable `ATLAS_FUENTE_ALP`) desde esta carpeta. El script sólo lee la fuente y actualiza los JSON en `public/data`. Después ejecuta `npm run build` para regenerar `dist`. La nómina contiene referencias a 310 JSON de fichas extensas; cada ficha se descarga únicamente cuando se selecciona su registro. No modifica los CSV, la base SQLite ni los documentos originales. Acepta `--fuente-alp` (y el alias `--origen`) para indicar la ubicación de la carpeta documental. La configuración de líneas de tiempo no se sobrescribe.

## Desarrollo y compilación

- `npm run dev`: Astro en http://localhost:4321, con recarga de cambios.
- `npm run build`: genera `dist`, sin servidor de aplicación ni base de datos en producción.
- `npm start`: sirve `dist` en http://localhost:4173.
- `npm run preview`: vista previa de Astro en http://localhost:4174.

La estructura está separada en componentes `.astro`, estilos, módulos de datos y el cliente de interacción. El código propio y los JSON se conservan como fuentes; `dist` es una salida regenerable. La compilación usa Astro 7.3.7 y Node >=22.13. Las dependencias de esta carpeta se instalaron para Linux/WSL; deben compilarse con Node Linux. El archivo `Iniciar atlas.cmd` puede servir los archivos ya compilados con Node Windows porque el servidor de archivos utiliza sólo módulos estándar. Las dependencias del simulador de Windows permanecen intactas.

## Verificación

- `npm test`: comprobaciones de referencias anuales, geometría, filtros, incidencias y evidencia de las fichas.
- `tests/navegador.mjs`: recorrido en Playwright usando el navegador instalado en este equipo. Las rutas de las herramientas pueden configurarse con `ATLAS_PLAYWRIGHT` y `ATLAS_CHROME`.
- `VERIFICACION.md`: resultados y límites de las pruebas.
- `dist/data/control_calidad.json`: cobertura, diferencias de conteos y huellas de las fuentes.
