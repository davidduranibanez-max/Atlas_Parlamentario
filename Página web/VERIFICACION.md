# Verificación del atlas con Astro

Fecha: 11 de octubre de 2026. Registro del recorrido final: `verificacion/pruebas_navegador.json`.

## Componentes, dependencias y riesgos

Los cambios afectan sólo a Página web de Atlas Parlamentario: componentes Astro, CSS, JavaScript de filtros y fichas, exportación de JSON, geometría y plantillas SVG. La producción continúa siendo un conjunto de archivos estáticos. El servidor local sigue sirviendo `dist` en el puerto 4173; no se reiniciaron aplicaciones, Windows ni WSL.

Se separó la actividad extensa en 310 fichas de carga individual. Se revisó que descargar una ficha conserve tanto los campos de la nómina como sus datos adicionales. Los hemiciclos iniciales se generan en HTML; los filtros mantienen la identidad de los asientos. El directorio completo, cada bancada y la ficha son desplegables. La ficha está a la derecha del hemiciclo en escritorio y encima en celulares; ambas cámaras permanecen una debajo de la otra.

Las nuevas plantillas históricas mantienen la paleta, tipografía y trazos del simulador. Hay tres SVG: Diputados de 130 escaños, Senado de 27 y Senado de 36. Fondo y puntos interactivos comparten geometría. Sus puntos se midieron directamente de la referencia de 2014 para Diputados y Senado de 36, y de la referencia de 2005 para Senado de 27, sin medidas arquitectónicas ni asignaciones históricas personales de asiento. Los años hasta 2020 utilizan la sede antigua; 2021 muestra la nueva y avisa del traslado de agosto. Cambiar de 2020 a 2021 actualiza la plantilla aunque la nómina de gestión sea la misma. Fuentes y criterio en `public/data/recintos.json`.

La compilación y dependencias de Astro son Linux/WSL. Las dependencias de Windows del simulador no se ejecutaron con Node Linux ni se reemplazaron. El iniciador de Windows sirve únicamente los archivos compilados con módulos estándar. La copia anterior del sitio se conserva en `verificacion/respaldo_estatico_antes_astro.tar.gz`.

## Pruebas ejecutadas y resultados

- Compilación estática de Astro con las herramientas normales del chat: correcta, una página generada. Sintaxis de módulos: correcta.
- Diez comprobaciones de datos y geometría con Node Linux, también ejecutadas directamente para mostrar cada resultado: diez correctas. Incluyen 45 años, 11 nóminas, 2.261 registros, filtros, 310 fichas separadas, fuentes, incidencias, colores, capacidades históricas, una línea de tiempo vacía y fidelidad a las mediciones: ocho filas exactas de Diputados, cuatro columnas de nueve puntos del Senado de 36 y escala uniforme con desviación menor a 0,01 píxel de referencia. Los diagramas iniciales de siete arcos se sustituyeron por estas coordenadas medidas.
- Huellas SHA-256 de 15 fuentes de datos y cinco archivos originales del template, comparadas también con sus copias: correctas. No se modificaron originales ni recursos de otros proyectos.
- Recorrido real en Chromium de Windows: filtros combinados, búsquedas, 45 años, selección de personas, campos originales, descarga completa, suplentes, desplegables y tema persistente correctos.
- Plantillas por año y cambio de sede de 2021: correctos. Las variantes históricas permiten seleccionar personas y no desbordan a 320, 390, 768 y 1440 px.
- Diseño actual: 16 tamaños entre 320 y 2560 px, incluida una pantalla horizontal de 844 × 390. Sin desbordamiento horizontal; cabecera de 44–48 px; ficha limitada a la altura disponible. Colocación a la derecha comprobada en todos los tamaños de escritorio.
- Navegación con JavaScript desactivado: los 166 escaños iniciales están en el HTML generado por Astro.
- Apertura inicial: ninguna solicitud de actividad extensa de fichas. Peso comparable de HTML, JS, CSS y JSON: 3,665,985 → 418,122 bytes sin compresión (88.6 % menos). El JSON de 2025 pasó de 3,465,679 a 271,141 bytes. Son medidas de tamaño; no garantizan tiempos en otras conexiones. Detalle en `verificacion/rendimiento_despues.json`.
- No se detectaron errores JavaScript ni recursos estáticos locales fallidos en el recorrido final. Los SVG históricos se abrieron con un analizador XML estándar. Las coordenadas se extrajeron con Pillow del runtime de Windows usando permisos específicos de interoperabilidad; la imagen del usuario permaneció intacta. Las tres variantes finales se inspeccionaron visualmente; se retiró una etiqueta interior que se superponía a los puntos de Diputados. Capturas de escritorio, móvil y recintos guardadas en `verificacion/` para inspección visual.

## Límites de la verificación

El sandbox bloquea apertura de puertos y conexiones de red normales (`EPERM`), comprobado en esta sesión. Servidor local y navegador requirieron permisos específicos de red/interoperabilidad; esas pruebas no demuestran ejecución de red dentro del sandbox restringido. Lecturas, exportación, compilación, comprobaciones de integridad y pruebas de lógica funcionaron con herramientas normales.

Se probaron tamaños representativos en Chromium; no se probaron físicamente todos los celulares ni Safari. No se verificó alojamiento externo ni ejecución dentro de otros chats. Las fotos remotas pueden faltar y tienen sustitución por iniciales. La actividad individual conserva cobertura parcial y fecha de captura. La distribución histórica es una representación de la nómina de origen; no reconstruye cambios de bancada año a año. La línea de sucesos políticos sigue vacía, tal como se pidió.

## Copia pública para GitHub

Se excluyeron 329 números de CI, los ocho PDF fuente y todo el historial privado. Las copias originales se conservan localmente. La cuenta se verificó por la API de GitHub como `davidduranibanez-max`. La copia pública compiló correctamente y pasó las diez pruebas de lógica; su recorrido en navegador incluye la ficha y descarga de 2010 sin CI. La exportación posterior conserva los nombres, cámaras, condiciones y bancadas y vuelve a retirar los números de CI. Los datos públicos conservan el formato JSON compacto.

## Configuración de GitHub Pages con Astro

Preparación local del 11 de octubre de 2026 en la copia pública. El registro de Actions `38192277689` falló en «Build with Jekyll» porque trató el código de `Explorer.astro` como YAML. Se añadió un workflow de Astro que compila desde `Página web`, comprueba los pull requests y despliega sólo desde `main`. Utiliza Node 24, el lockfile existente y publica la salida estática. El comando `build:pages` configura `/Atlas_Parlamentario/`; el comando de compilación habitual mantiene `/`. El icono también respeta la ruta de publicación.

Pruebas realizadas:

- `npm run build:pages`, `npm test` y las diez pruebas ejecutadas directamente: correctos con Node Linux y herramientas normales del chat.
- Workflow analizado con PyYAML: YAML válido; carpeta de compilación correcta; despliegue excluido para pull requests.
- Navegador en `http://localhost:4190/Atlas_Parlamentario/`: 28 comprobaciones correctas, 45 años, fichas y descargas, 16 tamaños de pantalla, HTML sin JavaScript, estilos, scripts e icono con respuesta 200 bajo la ruta de publicación. Sin errores JavaScript ni archivos estáticos fallidos. Resultado en `verificacion/pruebas_github_pages.json`.
- `npm run build` y el mismo recorrido en la raíz local `http://localhost:4191/`: correctos, 28 comprobaciones y 16 tamaños. Resultado en `verificacion/pruebas_local_despues_pages.json`. La salida local se dejó compilada para `/` y los servidores temporales de pruebas se cerraron.
- JSON públicos revisados: ningún campo CI contiene números. No se modificaron los datos ni los archivos del proyecto original.

Límites: la vista previa y el navegador requirieron permisos específicos porque el sandbox normal bloquea los puertos; las compilaciones y las pruebas de lógica funcionaron dentro del sandbox. El primer intento del navegador se realizó antes de que estuviera disponible el servidor y se repitió después de comprobar la respuesta HTTP. Sólo se probaron los servidores temporales de esta tarea; no se probaron otros chats. La ejecución de este nuevo workflow y el despliegue real en GitHub siguen pendientes de publicar e integrar el pull request. También debe seleccionarse **GitHub Actions** en **Settings → Pages → Source**; ese ajuste no se cambia mediante un archivo del repositorio. No se subieron cambios ni se modificaron los ajustes remotos.


## Reparación de la conexión de la carpeta principal

La carpeta habitual `Atlas Parlamentario` quedó en `main`, conectada con `origin/main` del repositorio público existente. Se conservó un respaldo verificado de 481 archivos originales y del historial anterior, incluido el commit local `c15b27f`, en `.respaldo-local/antes-conexion-github-main`. Los JSON activos son la versión sin CI y su exportador sigue retirando esas identificaciones. Los ocho PDF fuente mantienen sus rutas locales y están excluidos de Git. La copia pública auxiliar se archivó dentro del respaldo; ya no se necesita para sincronizar.

Se retiró únicamente el hook de bloqueo que se había creado en este proyecto. La selección local de cuenta sigue siendo `davidduranibanez-max`; las credenciales globales y otros proyectos no se modificaron. Se preservaron también las referencias internas de Codex y el historial anterior en el equipo. La rama que se envía normalmente es `main`, con la historia pública existente.

Pruebas: lectura y comprobaciones con herramientas normales de Bash; compilación estática y diez pruebas de lógica correctas en Linux. Git nativo de Windows ejecutó `pull --ff-only origin main` correctamente y `push --dry-run origin main` confirmó un avance normal, sin forzar cambios. El navegador recorrió la página de la carpeta principal en `localhost:4173`, con 28 comprobaciones, 45 años y 16 tamaños de pantalla; ficha y descarga histórica sin CI, sin errores JavaScript ni archivos fallidos. Registro: `verificacion/pruebas_conexion_main.json`. Se verificó que respaldo y PDF locales estén ignorados.

Límites: el directorio `.git` se presenta como sólo lectura en el sandbox Linux, por lo que las modificaciones de Git y las pruebas de red/interoperabilidad se realizaron con Git de Windows y permisos específicos; esto no prueba escritura de Git dentro del sandbox Linux. No se reiniciaron aplicaciones, Windows ni WSL ni se ejecutó un envío real. La revisión remota siguió siendo `b7788c694128d2a8af35f4c926dcdad1971855dd`. El envío real y el nuevo despliegue de Actions quedan a cargo del usuario; no se probaron otros chats.

## Aviso 2 — 2026-12-12

- ID de plataforma no visible.
- Texto: «Y actualiza para que la página funcione correctamente.»
- Alcance de la verificación funcional: local y ruta de GitHub Pages.
- Acuse del coordinador: recibido.

### Revisión funcional del 12 de diciembre de 2026

Flujo medio. Se reprodujeron en la web pública tres fallos del cliente y se corrigieron localmente. La cámara y condición inválidas vuelven a los valores válidos. Ante un fallo de red se ocultan los resultados anteriores hasta el reintento. La ayuda para suplentes se actualiza al cambiar la condición. Se protegió la interacción durante el arranque y se evitó reconstruir el selector anual generado por Astro.

Al buscar «pdc» en 2026, MutationObserver registró 538 cambios de atributos en botones de escaño antes y 309 después, con los mismos 63 resultados. Es una medida de trabajo del navegador, no de tiempo de carga.

Pasaron 10 pruebas de lógica y 30 comprobaciones por ruta en Chromium sobre las compilaciones de Astro, incluidas 45 gestiones anuales, 16 tamaños y recuperación de una descarga interrumpida. Informes en verificacion/revision_local_dic.json y verificacion/revision_pages_dic.json. Las pruebas de lógica y sintaxis funcionaron en el entorno normal. WSL, red y navegador requirieron permisos específicos. Se cerraron los servidores temporales. Sin envío remoto ni prueba de despliegue nuevo.

Medición de 09:01 a 09:08, hora boliviana. Windows 15,65 GiB totales, 3,55 GiB disponibles al inicio y 1,91 GiB al final. CPU 28 % y 31 %. vmmemWSL inicialmente no visible y al final 2,10 GiB. Linux disponible 7140 y 7073 MiB, swap usada 0. Libres al cierre C 11,4 GiB, E 6,98 GiB, Linux 942 GiB. Muestreo manual inicial con intervalos superiores a 30 segundos y periódico desde las 09:05. Consumo de tokens no disponible.

## Aviso de contacto — 2026-12-12

- Respuesta del usuario (`call_58ed68e492af43cfbf668e0a5faf23bc`): «Mi perfil general.» y «Correo electrónico».
- Alcance: módulo contacto RF4.
- Acuse del coordinador: recibido.
- Respuesta del usuario (`call_858389ac9ffe40dc9c23517f54ed49fd`): `davidduranibanez@gmail.com`.
- Clasificación: correo público RF4.
- Acuse del coordinador: recibido.

## Cronologías, filtros y sugerencias · 12 de diciembre de 2026

Objetivo y alcance. Mantener un único explorador estático en Astro, con un año compartido por la nómina y dos líneas. Evitar duplicar filtros, perder el contexto de la ficha o confundir un año sin registros con un año sin actividad. Se conservan las fuentes originales del proyecto y la omisión de CI en la copia pública.

- RF1. Selección de 59 sucesos para los 45 años de 1982 a 2026. Hay 8 económicos, 26 políticos, 18 sociales y 7 internacionales. Cada año agrupa los colores visibles y abre sus registros con enlaces a Wikipedia. Las fechas parciales se conservan. De 50 enlaces distintos, 39 respondieron correctamente en la revisión final y 11 devolvieron HTTP 429 por límite de consultas, aunque se habían podido abrir antes. Se corrigieron enlaces inexistentes. La verificación de disponibilidad no equivale a una auditoría histórica exhaustiva.
- RF2. Se trasladaron los filtros sobre la ficha. Se mantuvieron los recintos históricos, selección, directorio y ficha. La composición utiliza el estilo editorial y las barras indicados en el README. En celular las dos escalas se desplazan juntas y se mantiene a la vista el año seleccionado al redimensionar.
- RF3. Selección de 53 leyes de 28 años, sin proyectos en trámite. Las fechas de 52 coinciden con el texto de la Gaceta. Ejemplos de correcciones son la [Ley 3058](https://www.gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/10163) de 2005 y la [Ley 777](https://www.gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/153505) de 2016. El [enlace de la Gaceta para la Ley 3942](https://www.gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/27851) devolvió otra disposición. Se enlazó el [texto de la Ley 3942 en Lexivox](https://www.lexivox.org/norms/BO-L-3942.html).
- RF4. Perfil general redactado para revisión, créditos y correo elegido por el autor. Se probó el rechazo de texto en blanco y la composición del asunto y cuerpo con tildes y símbolos sustituyendo el destino por un fragmento local durante el ensayo. La entrega del correo depende de la aplicación del visitante. No se envió ningún mensaje.

La consulta en dos rondas a ChatGPT web orientó la agrupación por año, la distinción entre ausencia de datos y filtros sin coincidencias y la navegación por teclado. Astra elaboró el diseño, Sol concretó los paquetes y Luna preparó los catálogos iniciales y registró el contacto en el rol de enlace. La coordinación cotejó fuentes, corrigió fechas y enlaces, integró la interfaz y ejecutó las pruebas. Medición de tokens no disponible.

### Pruebas y límites

Los primeros ensayos detectaron un mensaje vacío al excluir todos los factores, una barra de resultados de 45 px y un desfase en la escala al estrechar la ventana. Se corrigieron. Una prueba iniciada antes del fin de la compilación devolvió 404. Las dos ejecuciones finales esperaron el cierre de Astro.

Pasaron 10 pruebas de lógica con Node en Windows y 31 comprobaciones de Chromium en cada ruta local, incluida la simulación de Pages. Ver [informe local](verificacion/cronologia_local.json) e [informe de la subruta](verificacion/cronologia_pages.json). Se recorrieron 45 años, 16 tamaños de 320 a 2560 px, temas, teclado, cargas interrumpidas, descargas y fichas públicas. No se registraron errores de JavaScript ni respuestas fallidas de recursos estáticos. No se probaron dispositivos físicos. WSL compiló las dos versiones. El entorno normal permitió pruebas de lógica y sintaxis, pero no la conexión HTTP local. Con permiso para acceder al anfitrión, ambas rutas respondieron 200 e incluyeron el correo. No hubo publicación remota.

### Recursos

Muestras de Windows y WSL a las 09:24 y 09:35, y periódicas desde las 09:36 hasta las 09:46, hora de Bolivia. Para las dos copias estáticas y capturas se estimó un crecimiento inferior a 100 MiB. Windows tenía 15,65 GiB de RAM total y 2,83 GiB disponibles a las 09:35. Durante la primera compilación se observó una muestra de 768 MiB disponibles. Al cierre a las 09:46:41 quedaban 2,53 GiB disponibles, CPU al 54 % y vmmemWSL con 1,05 GiB de memoria residente. Linux tenía disponibles 7242 de 7764 MiB y usaba 0 de 2048 MiB de swap. Espacio libre en C de 11,45 GiB, E de 6,97 GiB y Linux de 942 GiB. Se cerraron los procesos de pruebas y medición. El servidor local original seguía en el puerto 4173 con PID 18392 y unos 49 MiB residentes. Se detiene con Ctrl+C en su terminal.

## Corrección de escala por legislatura · 12 de diciembre, 20:43

Se sustituyó la escala de 45 años por los años de la legislatura activa según el manifiesto. Se conserva la agrupación anual por cierre, sin inferir la fecha de relevo. Cada marca abre una entrada de la secuencia del año y la destaca, con los sucesos sin mes al final. Se reutilizaron los catálogos existentes. Las dos líneas se desplazan juntas en pantallas estrechas.

Pasaron las 10 pruebas de lógica y las 31 comprobaciones de [Chromium local](verificacion/cronologia_local.json). Se cotejaron los años visibles y el título de las 11 legislaturas en los 45 cortes. Se verificaron las marcas individuales de 2025 y 2026, el filtro, años sin leyes cargadas, teclado y 16 tamaños. Compilación WSL y Chromium con permisos de anfitrión, sintaxis y lógica desde el entorno normal. La prueba de Pages anterior corresponde a la versión previa. Sin publicación.

Medición periódica entre 20:40 y 20:43. Windows 15,65 GiB totales, inicialmente 3,23 GiB disponibles, CPU 23 %, vmmemWSL inicialmente sin lectura y en la última muestra 2,10 GiB residentes. Al final CPU 40 %, Linux 7240 MiB disponibles, swap usada 0. Libres C 9,52 GiB, E 6,98 GiB y Linux 942 GiB. Monitor cerrado. Se conserva el servidor local.

## Ampliación de sucesos y barras por legislatura · 12 de diciembre de 2026

El catálogo pasó de 59 a 293 sucesos repartidos entre los 45 cortes de 1982 a 2026. Cada año quedó con 5 a 12 entradas. La selección incluye 53 hitos económicos, 110 políticos, 83 sociales y 47 internacionales. Las 53 leyes de la segunda fila siguen teniendo su catálogo propio. Hay 201 enlaces de sucesos y los títulos son únicos. El recuento es de hechos o decisiones con entidad propia. Cuando se muestran varias etapas de un proceso, el título identifica la diferencia, como inicio de una movilización y acuerdo posterior, o sentencia, captura y extradición.

Fuentes de búsqueda y contraste. [INE](https://www.ine.gob.bo/index.php/bolivia/aspectos-historicos/), [OEP](https://web.oep.org.bo/wp-content/uploads/2017/03/Atlas_Electoral_tomo-III_Cap_I.pdf), [hemeroteca del BCB](https://bibliotecadigital.bcb.gob.bo/), [Un día en la historia de Bolivia](https://mail.historia.com.bo/1983), [Revista de Ciencia Política](https://www.scielo.cl/scielo.php?pid=S0718-090X2012000100002&script=sci_arttext), Wikipedia, Gaceta, publicaciones académicas, archivos institucionales y balances de prensa. Las fechas conservan la precisión que permite la documentación. El enlace acompaña a cada registro. Se comprobó una muestra masiva de 152 destinos durante la revisión. 130 respondieron 200, cuatro devolvieron 404 y los demás devolvieron 403 o caducaron. Se reemplazaron los 404 por páginas o documentos comprobados. Los 403 no equivalen a una página inexistente. Algunos de esos textos se consultaron mediante el buscador. La selección cubre todos los años y puede ampliarse con archivos no digitalizados y más fuentes departamentales.

Se mantuvo una conversación de dos rondas con ChatGPT. Primero se preguntó por cobertura anual, posibles candidatos y repositorios para 1982–2002. Después se preguntó por 1999–2026, cómo reconocer hitos distintos de una misma crisis y qué pasa con la navegación móvil cuando crece la densidad. Se adoptaron la búsqueda por años con menor cobertura, la precisión temporal explícita y la distinción entre actos sucesivos. Se conservaron las marcas individuales que solicitó el usuario. Se utilizó la captura de referencia para colocar la etiqueta sobre cada fila, quitar el texto dentro de las barras y añadir una ficha flotante con fecha y título. Trabajo realizado sin delegación por indicación del usuario. Medición de tokens no disponible.

Se verificaron el número de barras de sucesos de cada uno de los 45 cortes, el texto de la ficha flotante al pasar el puntero, su cierre con Escape y la selección de un acontecimiento por nombre. El informe de [Chromium local](verificacion/cronologia_local.json) registra las comprobaciones. La prueba de Pages archivada corresponde a una revisión anterior.

Medición en Windows y WSL entre 20:52 y 21:02, hora de Bolivia. El texto agregado y las capturas se estimaron en menos de 10 MiB. Windows tenía 15,65 GiB totales y 3,07 GiB disponibles al comenzar el monitoreo. A las 21:01:50 contaba con 1,78 GiB disponibles y vmmemWSL con 2,04 GiB residentes. Linux tenía 7130 MiB disponibles de 7764 MiB y no usaba swap. Espacio libre en C de 9,51 GiB, E de 6,98 GiB y Linux de 942 GiB. Se conserva el servidor local.

## Cronología compacta y navegación por páginas · 12 de diciembre de 2026

La cronología quedó sobre el fondo de la página, con dos filas de 18 px que ocupan todo el ancho hasta sus controles. Los nombres distinguen las filas para lectores de pantalla. El botón de lista alterna el panel de registros, que empieza cerrado y se cierra al elegir otra marca. La flecha conserva el filtro de categorías. Cada hemiciclo integra su nombre y el total de escaños en el borde superior. Se retiraron los títulos duplicados de los planos actuales y se conservaron las proporciones de sus elementos.

El menú comparte el año entre Asamblea, Sistema electoral, Fuentes y datos, y Sugerencias. Las fuentes de nóminas se muestran juntas en su página. El selector electoral recupera las tablas del corte correspondiente. El perfil y los filtros siguen junto a los hemiciclos.

Pasaron 10 pruebas de lógica y 32 comprobaciones de Chromium en cada ruta local, incluida la subruta de Pages. Se probaron los 45 años, 16 dimensiones, el panel plegado y el paso entre los cuatro módulos. Las capturas adjuntas guiaron el ajuste visual. Se cotejaron capturas de escritorio de la compilación final. El primer recorrido quedó desfasado porque se agregaron las verificaciones de las cámaras mientras compilaba la versión anterior. El recorrido final partió de la compilación con esos cambios.

Muestras de Windows y WSL entre 21:06 y 21:12. Windows 15,65 GiB totales, 5 GiB disponibles a las 21:06 y 1,81 GiB a las 21:12. En la última muestra completa, CPU al 52 %, Linux con 7230 MiB disponibles y swap usada de 0 MiB, espacio libre de 9,50 GiB en C, 6,97 GiB en E y 942 GiB en Linux. El monitor temporal se cerró y el servidor local sigue disponible.

## Eventos y filtros

Se incorporó una página estática de Eventos por año y categoría y se agruparon los filtros en un desplegable. La revisión de fechas está en curso. Se precisaron la expulsión de Klaus Barbie y las elecciones municipales de 1987 a partir de fuentes documentales. Los procesos prolongados y sucesos con fechas no comprobadas conservan la precisión conocida. La respuesta de ChatGPT y la investigación completa de las fechas aún están pendientes.

El usuario pidió mostrar «En desarrollo» en Sistema electoral. La ruta conserva la navegación y los datos permanecen en el proyecto.
El indicador de la ficha muestra únicamente la cantidad de filtros aplicados. Se considera «Titulares» la condición inicial y el año un corte de referencia. El botón de limpieza permanece dentro del desplegable.
Validación local final en Chromium a 390 px. El desplegable abre, el contador pasa de 0 a 1 y vuelve a 0 al limpiar, Eventos muestra siete registros para 1983 y Sistema electoral muestra «En desarrollo». No hubo desbordamiento en esa muestra. Compilación estática completada. Diez pruebas de lógica aprobadas. La revisión documental de fechas sigue pendiente. Muestras a las 21:26, 21:28 y 21:29, hora boliviana. Windows tuvo entre 544 MiB y 1,91 GiB disponibles en las muestras, Linux más de 7 GiB disponibles, swap sin uso y las unidades afectadas con espacio disponible. La consulta a ChatGPT exigida por el workflow no se realizó en este turno.

## Revisión documental de los 184 registros con fechas parciales

Se retomó la investigación completa y la conversación original de ChatGPT por indicación del usuario, sin agentes adicionales. Se recorrieron los 184 títulos mediante búsquedas documentales. La revisión distingue día de un acto, inicio y fin de un proceso y período de un indicador anual. Se debe conservar la precisión de las fuentes. La instrucción posterior de completar los módulos lleva a restituir Sistema electoral con sus tablas y selector anual. Se actualizará este apartado con los resultados comprobados.

## Cronología, fuentes y proyectos de ley · 13 de diciembre de 2026

- `npm test` pasó las 12 pruebas con el comando normal de la sesión en Windows. `node --check` y `git diff --check` pasaron. El compilador de Windows no encuentra el módulo nativo de Rolldown porque la carpeta de dependencias corresponde a Linux. La compilación de Astro con las dependencias instaladas en WSL generó las cinco rutas en la raíz local. La ejecución directa de WSL desde el entorno restringido devuelve acceso denegado. Se utilizó el anfitrión para la compilación y para Chromium.
- De 413 destinos de proyectos y sucesos incorporados o revisados, 392 respondieron HTTP 200. Los 200 enlaces de proyectos están entre las respuestas 200. Otros 13 destinos respondieron 403 y ocho 429 ante el comprobador. En fuentes como AP, Wikipedia, la OIT, la OEA y el FMI se contrastó el contenido por el navegador de investigación cuando estuvo disponible. El estado HTTP acredita acceso del comprobador, con independencia del cotejo editorial. Se reemplazó un enlace 404 del Senado por la nota del OEP. El resultado de los enlaces está en `.respaldo-local/atlas_estado_enlaces_20261213.json`.
- La prueba general en Chromium comprobó marcas, selección de proyectos, enlaces, color de censura, filtrado, 45 cortes, hemiciclos y navegación. Se detuvo en la comprobación de altura de la cabecera a 320 px, donde midió 103 px frente a los 82 px del test. La cabecera queda para la fase de diseño solicitada por el usuario. La ejecución de Chromium en el entorno restringido también falló antes de abrir una página.
- La prueba específica sobre la compilación final pasó en Chromium. Se comprobaron las marcas de las dos líneas en los 45 cortes de las 11 legislaturas, los expedientes enlazados, el color y el filtro de censura en las dos vistas, y la página de Eventos desde 320 px. El informe se conserva en `.respaldo-local/atlas_resultado_cronologia_20261213.json`. El servidor temporal se cerró tras la prueba.
- Entre las 02:18 y las 02:24 de Bolivia, Windows registró 16.409.100 KiB de RAM total y entre 2,5 y 5,2 GiB disponibles, CPU entre 7 % y 44 %, y muestras de vmmemWSL de 0,80 y 2,18 GiB residentes. WSL tuvo aproximadamente 7 GiB disponibles y no utilizó swap. Había aproximadamente 19,5 GiB en C, 6,9 GiB en E y 942 GiB en el disco de Linux. Se usaron los procesos de prueba y las dependencias ya instaladas.

La cobertura y los pendientes por legislatura están documentados en la [metodología de cronología](../knowledge/rules/metodologia_cronologia.md). La verificación corresponde a la compilación local.

## Corrección de los períodos y las marcas · 13 de diciembre de 2026, 02:33, hora de Bolivia

Pasaron las 13 pruebas de lógica en el entorno normal y se compilaron las cinco rutas con WSL. En la pestaña local de Chrome se comprobó que la segunda vuelta de octubre de 2025 aparece en 2020–2025 y la posesión de noviembre en 2025–2030. Eventos reproduce la asignación. El navegador midió 15 × 15 píxeles en todas las marcas del período probado. La línea global tenía cero marcas vacías y cero censuras. La censura de agosto de 2026 apareció en la línea legislativa. Se volvió al año que el usuario tenía abierto.

La corrección cambió el criterio de asignación y el recuento visible. Quedan 405 sucesos asignados de las cuatro categorías y faltan 695 para llegar a 100 en cada uno de los once períodos. La tabla actualizada de la [metodología de cronología](../knowledge/rules/metodologia_cronologia.md) indica el faltante de cada legislatura. La medición previa a la compilación registró 4,8 GiB disponibles de RAM de Windows, CPU de 22 %, 7.092 MiB disponibles en WSL, cero swap utilizada y 6,9 GiB libres en E.

## Disposición de la cronología · 13 de diciembre de 2026, 02:38, hora de Bolivia

Se recuperó el encabezado de una sola línea y el ancho de la cronología. Se retiraron la leyenda de colores, el contador y el selector del encabezado. El filtro «Año» conserva ambas opciones para los años de relevo y actualiza la cronología y el hemiciclo.

Pasaron las 13 pruebas de lógica y la compilación de WSL. En el Chrome del usuario, el encabezado mostró solo «Legislatura 2006–2010», la última marca de sucesos quedó a un píxel del borde de su línea y todas las marcas medidas dieron 15 × 15 píxeles. Se eligieron ambas legislaturas de 2025 en el filtro «Año» y se comprobó que cada una mostró su hito correspondiente. La pestaña volvió a la vista de 2007 que estaba abierta antes de la comprobación. La medición previa registró 4,55 GiB disponibles de RAM en Windows, CPU de 51 %, 7.079 MiB disponibles en WSL, cero uso de swap y 6,9 GiB libres en E.

## Revisión para GitHub · 13 de diciembre de 2026, 13:49, Bolivia

La disposición final sustituye la medición de cuadrados de las entradas anteriores: las dos barras usan altura de 18 px y anchos adaptados al espacio anual, sin sombras en las marcas. Se verificó visualmente en Chrome la legislatura 2015–2020. El encabezado carece de leyenda, contador y selector adicional. Las censuras celestes quedan en la barra legislativa.

Se corrigió la regla de navegación móvil que causaba una cabecera de 103 px a 320 px. La prueba completa de `tests/navegador.mjs` pasó en localhost:4173: 45 años, 16 tamaños de 320 a 2560 px, enlaces y páginas, filtrado, selección de escaños, descargas, tema, censuras, años de relevo y reintento tras fallo de carga. Cero errores JavaScript y recursos estáticos fallidos. Informe: `verificacion/revision_publicacion.json`. Pasaron además las 13 pruebas de lógica en Windows y la compilación Astro de cinco rutas en WSL. Chromium y WSL requieren la ejecución desde el anfitrión; las restricciones del entorno normal siguen registradas arriba.

Se eliminaron tres números de CI de los títulos de proyectos en la copia pública. La revisión de las nóminas no encontró números de CI. Antes de compilar se midieron 3,43 GiB libres de RAM en Windows, 37 % de CPU, 7.101 MiB disponibles en Linux, swap sin uso y 6,9 GiB libres en E. La consulta posterior a CIM desde el entorno restringido fue denegada; el trabajo pesado ya había finalizado.

La investigación sigue pendiente en el alcance detallado en `../knowledge/rules/metodologia_cronologia.md`: 695 eventos y 100 proyectos por cada una de nueve legislaturas anteriores a 2020. La publicación no se describe como cobertura completa.


## Cierre de la actualización del 13 de diciembre de 2026

Se completó la revisión de las cronologías (1.100 leyes promulgadas, 656 sucesos), directivas (114 fichas), comisiones (335 registros) y cambio de cámara. Pasaron las 13 pruebas de lógica, la compilación de cinco páginas para la raíz local y para GitHub Pages, y el recorrido de Chromium con 33 comprobaciones, incluidos el cambio de cámara, los 45 años, 16 tamaños de pantalla, la ficha histórica sin CI y la recuperación de una descarga interrumpida. Sin errores JavaScript ni recursos fallidos. Registro: `verificacion/pruebas_navegador.json`.
