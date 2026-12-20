# Cambios

## Próxima versión (sin publicar)

### Portadas variadas para Instagram y Facebook
- `npm run post:portada` (`scripts/post-portada.js`) genera `post/AAAA-MM-DD/NN/portada.jpg` (1080 × 1080) en uno de 12 formatos con el design system de SAMI (Clásico, Oscuro, Demo protagonista, Dividido, Acento, Navegador, Código + demo, Móvil, Tipográfico, Pregunta, Puntos, Chips). Cada post recibe el formato que hace más tiempo que no se usa; queda fijo en `post/portadas.json`.
- Entradas por post: `demo.png` (el componente en acción) y, opcional, `portada.json` con las piezas de `cover.png` (gancho, acento, etiqueta y nota). Contrato completo en `post/README.md`.
- `npm run post:cta` (`scripts/post-cta.js`) genera `cta.jpg`, el cierre del carrusel de Instagram que remite a sami.jerssonarrivasplata.com y al enlace de la biografía.

### Nuevo icono de SAMI
- Una S de un solo trazo y un punto con su anillo sobre el bloque azul, en los colores del sistema (`--sami-accent`, `--sami-rail-accent`). Un solo icono para todo: sustituye al bloque de cuatro cuadrados en todas las páginas.
- `npm run brand` (`scripts/brand-assets.js`) genera desde la geometría del icono todas las versiones en `src/demo/img`: el icono (`sami-mark.svg`), el símbolo solo en color, negativo y una tinta, los PNG de iPhone (180), Android/PWA (192, 512 y uno *maskable*) y la tarjeta para redes (1200 × 630), además de `src/favicon.ico` (16, 32 y 48 px).
- Todos los navegadores y plataformas: favicon SVG con `favicon.ico` de respaldo en las 247 páginas, `apple-touch-icon`, manifiesto con iconos `any` y `maskable` por separado y `theme-color` con el acento de marca (`#0652dd`).
- Diseño › Marca SAMI muestra las versiones del isotipo para descargar y la regla «Un solo icono». La guía incluye además «Cambiar el CSS de cualquier componente» (Personalizar y extender).

## 1.0.0 (2026-12-13)

Primera versión estable. La 0.1.0 queda **deprecada**: no llegó a publicarse en npm (la última publicada es la 0.0.9) y sus cambios, incluido el cambio incompatible de `sami.css`, llegan con esta versión.

### SAMI Skills: SAMI para agentes de IA
- Carpeta nueva **`sami-skills/`** con dos skills para que cualquier proyecto diseñe y construya con SAMI desde Claude, GitHub Copilot, Cursor, Codex u otros agentes. Sustituye como guía de diseño a las skills externas de `Base/` (emilkowalski, impeccable): todo sale de SAMI.
  - **`sami-design`** (nivel diseño): tokens `--sami-*`, marca y tema completo, claro/oscuro, escalas, movimiento, estados, rejilla, kit solo CSS y un formato de revisión `Antes | Después | Por qué`.
  - **`sami-components`** (nivel componentes): instalación, contrato de props y eventos, elección de componente, recetas por framework, pantallas completas y apps móviles.
- `npm run skills:build` (`scripts/sami-skills.js`) genera desde la librería el catálogo, una ficha de API por componente (185), la tabla de tokens en claro y oscuro, los adaptadores para Copilot (`.github/instructions`), Cursor (`.mdc`) y `AGENTS.md`, y el plugin/marketplace de Claude Code. El paquete npm incluye la carpeta.
- Las fichas de API incluyen los **tipos de datos** de cada prop, evento y método (`NavItem`, `DataTableColumn`, `ChartData`…, con los tipos que contienen) y los valores válidos de cada prop.
- Referencias nuevas: **iconos** por categoría (desde `icons.ts`), **API de JavaScript** con firmas y JSDoc leídas con el compilador de TypeScript (incluye lo que solo está en `window.sami`, como `exportTable` o `toXlsx`), e **idiomas**, **seguridad** y **SEO** para agentes.
- `skills:build` **valida** los ejemplos escritos a mano contra la librería (etiquetas, atributos, valores, eventos, iconos, imports, funciones, `window.sami` y enlaces): si algo no existe, falla con archivo y línea y no genera los ZIP.
- `npm run skills:test` (`sami-skills/evals/`): 15 pruebas con Claude Code sobre cinco proyectos de ejemplo; comprueban que se active la skill correcta y, con `--full`, lo que escribe el agente.
- Descripciones de las skills reescritas tras las pruebas («úsala siempre que el proyecto use SAMI, aunque el cambio sea pequeño») y `adapters/CLAUDE.md` para el proyecto que adopta SAMI: sin él la activación fue de 13/15; con él, 9/9 en los casos que fallaban, sin activaciones de más.

### SAMI Skills en el sitio, en GitHub y en npm
- Página nueva **Skills IA** (`demo/components-skills.html`), sexta pestaña de la barra superior con su propio menú lateral: qué son las SAMI Skills, para qué sirven (con el mismo pedido escrito sin y con skills), cómo instalarlas en cada agente (pestañas para Claude Code, Claude.ai, Copilot, Cursor y `AGENTS.md`), cómo usarlas, qué incluyen y cómo mantenerlas al día. Traducida al inglés y al portugués.
- Enlazada desde la portada (menú, tarjeta, una sección «Construye con SAMI desde tu agente de IA», la ventaja «Listo para IA» y el pie), desde la introducción de la Guía SAMI y desde `llms.txt`.
- **Instalación en una línea en Claude Code**: `.claude-plugin/marketplace.json` en la raíz del repositorio (apunta a `sami-skills/`), así que basta con `/plugin marketplace add jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203` y `/plugin install sami-skills@sami`.
- `skills:build` genera además **`sami-skills/zip/sami-design.zip` y `sami-components.zip`** para subirlos a Claude.ai (sin dependencias, con zlib; idénticos byte a byte si nada cambia). El sitio los sirve en `sami-skills/zip/` (copia de `sami-skills/` en `www/`).
- **Paquete npm**: versión `1.0.0` (npm tiene publicada la `0.0.9`; la `0.1.0` queda deprecada), descripción y palabras clave actualizadas, `prepublishOnly` (`build` + `skills:build`), `sami-skills/evals/` fuera del paquete y las dependencias solo de compilación (`rollup-plugin-node-polyfills`, `@stencil/webpack`, `copy-webpack-plugin`, `@types/estree`, `@types/webrtc`) pasan a `devDependencies`, para que no se instalen en los proyectos que usan SAMI.
- README: sección **SAMI Skills: SAMI para agentes de IA** (qué es, instalar por agente, usar) y lista de pasos para publicar.
- Portada: «Empieza en un minuto» muestra el mismo cuadro **«Instalación y uso»** de la Guía (npm, HTML, bundler, React, Angular, Vue, Svelte, Next.js, Nuxt, Astro, HTMX, Blazor e idioma) y su aviso de frameworks, a todo el ancho. `npm run docs:site` lo copia desde `components.html` entre las marcas `<!-- instalacion -->`, así que solo se mantiene en un sitio.
- La versión de la barra lateral de la documentación («Documentación · v1.0.0») y de la cabecera de la guía sale de `package.json`: `siteChrome()` la escribe con `stampVersion()` (`src/demo/site.js`) al ejecutar `gallery:snippets` y `docs:site`.

### Más ejemplos en las fichas de componentes
- **187 tarjetas nuevas en la galería** para los componentes que tenían uno o dos ejemplos: ahora todos los componentes vigentes tienen **al menos tres** en su ficha. La única excepción es `sami-app-shell`, con dos, porque ocupa la pantalla entera. Cada tarjeta enseña un caso real con datos ficticios, explica en una línea qué propiedades usa y, si tiene interacción, la muestra en vivo con su evento o método (por ejemplo, el «Atrás» del navegador en `sami-nav-stack history`, una paginación que cambia la lista, el consentimiento de cookies abierto con `open`, la paleta de comandos para ir a un cliente o el editor de temas con vista previa). Todo está traducido al inglés y al portugués.
- **Corrección en `sami-signature-pad`:** `required` no impedía enviar el formulario sin firmar. Ahora valida como los demás campos: `checkValidity()`, `resetValidation()`, `requiredMessage` y `validation`, con el error bajo el área de firma, `aria-invalid` y borde de error. Tiene una prueba nueva.
- **Corrección en el tema con selector propio** (`themeCss`, `applyTheme`, `sami-theme-editor target`): dentro de la zona, las partes que tienen su propio `data-theme` (como la vista previa del editor, o una tarjeta en claro u oscuro) volvían a los colores de SAMI. Ahora también reciben el tema.
- Galería:
  - Las tarjetas pueden dar su código «Cómo usarlo» con `<template data-snippet-js>` y `<template data-snippet-html>`.
  - Los textos de ayuda (`.sami-gallery-help`) se traducen como un párrafo entero, con su `<code>`, y se restauran al volver al español.
  - `gallery-snippets.js` ya no acumula código repetido cuando un ejemplo incluye su propio `</sami-code-snippet>`. Se limpió el que se había acumulado en Documentos y Referencia.
- `scripts/docs-site.js`:
  - Hasta cuatro ejemplos completos por ficha (`MAX_EXAMPLES`).
  - Tarjetas preferidas para los componentes que la puntuación no encuentra bien.
  - Ya no ignora las tarjetas que hay después de un ejemplo que incluye su propio `</sami-app-shell>`.

### Carga de la página: `contained` y más ejemplos; «Avisos y estados»
- `sami-page-loader` gana **`contained`**: cubre solo su contenedor (un panel que recarga datos, una vista previa) en lugar de toda la página. No se apaga solo al cargar la página (se maneja con `open`, `show()` y `hide()`), marca `aria-busy` en el contenedor y no en `<html>`, y sami.css pone el contenedor en `position: relative` sin especificidad. Prueba nueva.
- Su ficha pasa de un ejemplo a cuatro: pantalla completa y barra (ahora con su propio loader: el botón «Pantalla completa» no hacía nada), variantes en vista previa (por defecto, con logo, mensaje propio y barra), carga de un panel con `min-duration` y cambio de ruta en una app de una página con `samiLoaded`.
- La categoría «Alertas y avisos» pasa a llamarse **«Avisos y estados»**, con icono `message-square`: incluye también la carga de la página y los estados vacíos, que no son alertas. La dirección (`components-alertas.html`) no cambia.

### Corrección: «Ir a una página» del menú lateral
- El filtro de `sami-nav` (`filterable`) no filtraba: al escribir, el pintado de los resultados fallaba porque la variable del bucle se llamaba `h` y tapaba la función `h` de JSX. Ahora filtra en la documentación, en Ejemplos y en cualquier `sami-app-sidebar`, y muestra «Nada coincide con…» si no hay resultados.
- Intro abre el primer resultado y ↓ pasa a la lista. Hay una prueba nueva que lo cubre.

### Componentes v0 deprecados
- Los 23 componentes de la primera versión pasan de «Heredados» a **Deprecados (v0)**: no los uses en proyectos nuevos; se retirarán en la próxima versión mayor. Cada uno lleva `@deprecated` en su JSDoc con el componente que lo sustituye (por ejemplo, `sami-card` → `sami-feature-card`, `sami-tag` → `sami-badge`), así que aparece en `docs.json`, en su readme («[DEPRECATED]») y tachado en el editor (`components.d.ts`).
- Al usarse, avisan **una vez** en la consola con su sustituto (`utils/deprecated.ts`, `warnDeprecated`; texto en es/en/pt).
- En `componentes.html` el grupo se llama «Deprecados (v0)», cada tarjeta lleva la insignia «Deprecado» y, en lugar de su descripción, el componente que la sustituye. La ficha de cada uno abre con un aviso rojo «Componente deprecado (v0)» y el enlace al sustituto. El ancla `#sami-docs-idx-heredados` se conserva para no romper enlaces.
- `scripts/docs-site.js` lee qué componentes están deprecados y su sustituto del JSDoc (`docs.json`); desaparecen las listas `LEGACY` (docs-names.js) y `REPLACE` (docs-site.js), que había que mantener a mano.

### Nuevos componentes y documentación hecha con SAMI
- Nuevo **`sami-pager`**: «Anterior / Siguiente» con el título de cada destino y un desplegable con todas las páginas (`pages`), con icono, número de páginas y flecha que gira. Evento cancelable `samiNavigate` para routers. Sustituye al paginador en HTML de la documentación.
- Nuevo **`sami-feedback-form`**: formulario de sugerencias (mejora, nueva función, error, documentación) con tema, título, descripción, impacto y enlace; valida, arma la solicitud en Markdown y, con `issue-url`, la abre como issue de GitHub. La introducción tiene la sección **Solicitar una mejora** con este formulario, y hay un ejemplo en Formularios.
- `sami-page-header`: `eyebrow`, `eyebrow-icon`, `heading-id`, `size` (`lg` por defecto o `md`) y slot `breadcrumbs`. `sami-section-heading`: `heading-id`. Icono nuevo `arrow-left` (285 iconos).
- Toda la documentación usa componentes: las cabeceras de todas las páginas son `sami-page-header`; el «Anterior / Siguiente», `sami-pager`; y la introducción (`components.html`) usa `sami-facts` (cifras que se actualizan solas al generar), `sami-amenities`, `sami-feature-card`, `sami-section-heading` y `sami-alert` en lugar de HTML propio.
- Diseño gana **Tus propios componentes**: cómo crear un componente propio con el estilo de SAMI (tokens, clases del kit, contenedores, componentes SAMI por dentro y funciones del paquete), qué no usar, una tabla de casos, una demo en vivo con cambio de marca y modo oscuro, y el código en JavaScript, Shadow DOM, Stencil, Lit, React, Vue y Angular.

### Ejemplos: suscripciones, landing pages y más sectores
- **Suscripciones** («Norte Café Club»): planes mensual/anual, alta en tres pasos con código promocional y resumen de precio, «Mi suscripción» (cobros, tarjeta, RUC, pausar, cambiar de plan y cancelar con oferta para quedarse) y entregas (elegir origen, fecha, saltar un envío y valorar).
- **Landing pages** completas: software (Norte Analytics), app móvil (Norte Wallet), evento (Norte Summit 2027, con cuenta atrás, agenda, mapa y entradas), curso con inscripción (Norte Academia) y restaurante con reservas (Sabores del Norte). Comparten una sola pieza (barra, secciones y pie) y los enlaces a secciones no rompen la ruta de la demo (`sectionLinks` en `demo/kit.js`).
- **Más sectores**: gimnasio (reserva de clases, pase QR, membresías), bolsa de empleo (búsqueda con filtros, ficha y postulación en tres pasos con CV) y donaciones (meta, importe fijo o libre, donación mensual y certificado).
- Todo con datos y marcas ficticias y traducido al inglés y al portugués. `demo/i18n.js` traduce además `submit-label`, `checkout-label`, `annual-note` y `message`.

### Diseño, Guía SAMI y todo el sitio hecho con componentes SAMI
- **Barra superior**: Guía SAMI · Solo CSS · **Diseño** · Componentes · Ejemplos. «Documentación» pasa a llamarse **Guía SAMI**. «Marca y diseño» e «Iconos» se juntan en **Diseño**, con un menú lateral común (marca, principios, colores, cambiar el color de marca, tema completo, estados, botones, tipografía y el catálogo de iconos), porque por separado eran dos pestañas con muy poco cada una. Las pestañas son un `sami-nav-overflow` (lo que no cabe pasa a «Más»), el buscador va a la derecha y hay un botón «SAMI en GitHub» con el icono nuevo `github`.
- Nuevo **`sami-search-button`**: el botón de búsqueda con su atajo (⌘K / Ctrl K, también en `aria-keyshortcuts`) y `compact` para solo icono. `sami-topbar` lo usa y gana `search-placement="end"`.
- Nuevo **`sami-page-loader`**: carga de la página que se ve desde el primer pintado, antes de JavaScript (sus estilos van en `sami.css`), y se quita sola al cargar la página y, con `wait-for`, cuando están listos los componentes indicados. `variant="overlay"` o `"bar"`, `min-duration`, `timeout`, `show()` / `hide()` para apps de una página, evento `samiLoaded`, `aria-busy` en `<html>` y mensaje anunciado. Si JavaScript fallara, `sami.css` lo quita a los 12 s. Lo usan todas las páginas de la documentación, la portada, el sitio y la app móvil de ejemplo.
- Nuevos **`sami-token-swatches`** (muestras de color con su valor en claro y en oscuro, que se actualizan al cambiar tema o marca) y **`sami-token-scale`** (escalas de letra, espacios, radios y sombras). La página Diseño ya no tiene muestras ni escalas hechas a mano: usa estos componentes, `sami-brand` (nuevo `layout="stacked"`) y `sami-feature-card` para las reglas de la marca y los principios. Helpers en `utils/tokens-list.ts`.
- **Vista de escritorio | Vista móvil en todo el sitio** (`demo/view-toggle.js`, un solo módulo): en cada ejemplo de las fichas y de la galería, y en las páginas completas (guía, Ejemplos, sitio web, app móvil), que se abren en un teléfono de 390 px dentro de un `sami-modal`. En un teléfono de verdad el selector no se muestra.
- Las fichas de componente terminan con **Tipos de datos**: las interfaces que aceptan sus propiedades, con sus campos.
- `sami-app-sidebar`: su ficha enseña enlaces que redirigen (`href`), subelementos plegables, un enlace externo, espacios de trabajo con menú de cuenta y la barra plegada. Con espacios de trabajo, el logotipo muestra las iniciales del espacio actual («NL»), no las de SAMI.
- **Móvil e híbridas** y **Microfrontends y micro-apps** aparecen en la introducción, en el menú de la guía y en la portada.
- **Ejemplos**: los grupos del menú (Viajes y reservas, Comercio y servicios, Aprendizaje y entretenimiento, Salud, Plantillas de pantallas, Componentes en contexto) se muestran siempre abiertos: antes parecían vacíos hasta hacer dos clics.
- `demo/index.html` lleva a la Guía; ya no da un listado de archivos.

### Ejemplos es SAMI Suite, y la barra superior sale de una sola definición
- **El dashboard vive ahora en Ejemplos** (`demo/ejemplos.html`): la misma suite (menú lateral, Informes y más de cien pantallas) dentro del sitio de documentación, con su barra de secciones. Su portada (`#/inicio`) reúne lo que antes estaba repartido: las áreas de la suite y, además, la app móvil, el sitio web, las plantillas por sector y las 152 composiciones de la galería (`demo/suite/catalog.js`, generado por `scripts/docs-site.js`). Sin JavaScript, la página lista todas las pantallas, apps y composiciones.
- `dashboard.html` queda solo para los enlaces antiguos: lleva a `demo/ejemplos.html` con la misma ruta (`#/…`) y el mismo idioma (`?lang=`), y no se indexa. La app instalada (`manifest.webmanifest`), la portada, el sitemap, el prerender y `llms.txt` apuntan a Ejemplos.
- **Barra superior**: Documentación · **Solo CSS** · **Marca y diseño** · Componentes · Ejemplos · Iconos (luego reordenada; ver arriba). Lo que es solo del proyecto SAMI (créditos, creador, cómo aportar) sigue fuera de la barra, al final de Documentación. Las secciones salen de `demo/site.js` (barra de todas las páginas, menú lateral, buscador, paginador y generadores); ninguna página repite el marcado a mano.
- Si las pestañas no caben junto al buscador y las acciones, se cambian por un menú con la sección actual («Componentes ▾»). Se mide el espacio (`demo/site-nav.js`), así que vale para cualquier idioma y cualquier barra. Por debajo de 900 px, las secciones van al menú lateral, también en Ejemplos.

### Mantenimiento: piezas comunes en lugar de código repetido
- `utils/scroll-lock.ts`: un solo bloqueo del scroll de la página con contador de capas. Lo usan `sami-modal`, `sami-drawer`, `sami-sheet`, `sami-action-sheet`, `sami-alert-dialog`, `sami-loading`, `sami-onboarding`, `sami-image-zoom`, `sami-lightbox` y `sami-category-menu`. **Corrige** que, con dos capas abiertas (un diálogo sobre un panel), cerrar la de arriba desbloqueara la página, y que el bloqueo no funcionara si en la página no había ningún `sami-modal` (la regla CSS vivía en su hoja). Si una capa sale del DOM abierta, también se libera.
- `numberFormat(opciones, idioma)` en `utils/format.ts`: una fábrica de `Intl.NumberFormat` con caché, en el idioma de la interfaz por defecto. Sustituye 47 `new Intl.NumberFormat(...)` repartidos en 24 componentes y en `format`, `numbers` y `export`. `sami-file-upload` muestra ahora los tamaños en el idioma de la interfaz (antes, en el del navegador).
- `sami-rating` y `sami-loan-calculator` leen sus listas JSON con `parseJson` como el resto; `sami-category-menu` usa `onOutsidePointer` (utils/position) para cerrar al tocar fuera.

### Corrección: «Vista móvil» y «Vista de escritorio» en las páginas de componente
- Al pasar a la vista móvil y volver a escritorio, a veces desaparecía el ejemplo: el botón buscaba el ejemplo como «el elemento anterior a la plantilla», y tras abrir la vista móvil ese elemento era el marco del teléfono. Ahora cada ejemplo se marca una vez (`data-docs-preview`) y el marco se coloca a su lado.
- La página de `sami-nav-stack` mostraba su ejemplo con 0 px de alto (en la galería lo envuelve una caja con altura que la ficha no copiaba). Ahora va en un marco de pantalla, como `sami-fab` y `sami-bottom-nav`, con los mismos estilos que en la galería.

### Documentación y SAMI Suite cuentan lo mismo
- **SAMI Suite abre en una portada** (`dashboard.html#/inicio`): qué es la demo, cifras y un mapa de sus áreas. El menú se reordena por tipo: **áreas del negocio** (de General a Accesos y sistema), **apps por sector** (viajes, comercio, aprendizaje, salud), **plantillas de pantallas** y **componentes en contexto**. Cada grupo tiene icono y descripción (`NAV` y `NAV_KINDS` en `demo/suite/registry.js`); los tres últimos tipos se pliegan y se abren solos si contienen la pantalla actual. Informes sigue en `#/informes`.
- Botón **Componentes de esta pantalla** en la barra superior: lista los `sami-*` que usa la pantalla actual, cuántas veces y con enlace a su ficha en la documentación.
- `demo/ejemplos.html` presenta **todas las pantallas** con las mismas áreas, el mismo orden y los mismos textos que el menú y la portada de la suite, agrupadas por tipo, con «Abrir en SAMI Suite» en cada área. La cifra de pantallas es la misma en los dos sitios.

### Documentación: menú lateral por sección, introducción y «Usar solo el CSS»
- El menú lateral ya no repite la barra superior: en **Documentación** muestra la guía, «Usar solo el CSS», marca, personalizar y proyecto; en **Componentes** (índice, categorías y fichas) las categorías con sus componentes; en **Ejemplos** e **Iconos**, las partes de su página. «Iconos» sale de «Marca y diseño» (vive en `iconos.html`; los enlaces antiguos a `#sami-docs-icons` redirigen). Anterior / siguiente recorre solo su grupo: la guía o las categorías.
- **Introducción** nueva: qué es SAMI y qué incluye (202 componentes, 25 categorías, 283 iconos, 116 pantallas, 3 idiomas), cómo está organizada la documentación, empezar en tres pasos y principios.
- Página **Usar solo el CSS** (`demo/components-css.html`), con 11 secciones y ejemplos en vivo: empezar, tema y marca sin JavaScript, contenedores y rejilla (puntos de corte), espacios y utilidades, tipografía, botones, insignias y avisos, formularios (campos, select, casillas y radios), paneles y tarjetas, tablas, estados y texturas, y una pantalla completa.
- Kit **solo CSS** en `sami.css`: las clases `sami-btn*`, `sami-badge*`, `sami-alert*` y `sami-check*` que pintan `sami-button`, `sami-badge`, `sami-alert` y `sami-checkbox` salen ahora de parciales comunes (`src/global/kit/`) y también se publican en `sami.css`, dentro de `@layer sami-kit` para que tus estilos y los de los componentes siempre ganen. La casilla gana su marca (`sami-check__tick`) y el radio redondo.
- Créditos: SAMI se presenta en español, inglés y portugués; se añaden Sass y los textos en tres idiomas a la tabla de créditos.

### Microfrontends, eventos y estado compartido
- `createBus()`: **`request(tema, datos, { timeout })` / `reply(tema, fn)`** para pedir un dato a otra app y esperar la respuesta (también entre iframes y pestañas), y **`scope(prefijo)`** para que cada equipo use sus temas sin choques.
- Nuevo **`syncDocument(bus, { announce, lang, theme, onChange })`**: idioma (`<html lang>`) y tema (`data-theme`) iguales en todas las apps, iframes y pestañas, sin bucles. `sami-theme-toggle` sigue los cambios de `data-theme` hechos desde fuera.
- La sección de la documentación y `docs/microfrontends.md` explican además una marca por app (`applyBrand` con `selector`), un tema por zona, la integración con el router (`samiNavigate`), versiones distintas en iframes y reglas de CSS.

### Probar los métodos de cada componente
- Las fichas de los 82 componentes con métodos tienen **Probar sus métodos**: un botón por método que lo llama sobre el primer ejemplo de la página y muestra el resultado (o «Hecho»), y el código JavaScript de todos sus métodos con argumentos de ejemplo. Los que descargan, piden la cámara o necesitan un archivo salen solo en el código.

### En el teléfono: qué pasa con cada componente y vista móvil de los ejemplos
- Cada componente tiene clasificado su comportamiento en el teléfono (`scripts/mobile-info.js`): **Hecho para el teléfono** (16), **Se adapta al teléfono** (160, medidos a 390 px sin desbordes), **Cambia de forma en el teléfono** (11: la barra de navegación pasa a panel lateral, el menú de categorías a pantalla completa por niveles, el rail del dashboard a panel…), **Se desplaza en horizontal** (10: tablas, comprobantes A4, vistas de semana del calendario, pestañas largas…) y **Solo escritorio o tableta** (5: `sami-whiteboard`, `sami-theme-editor`, `sami-virtual-keyboard`, `sami-kbd` y `sami-preview-frame`, cada uno con su alternativa para el teléfono). Todos funcionan en una app híbrida.
- Las páginas de componente abren con el bloque **En el teléfono** (en rojo y con «No lo uses en teléfonos» para los de escritorio). `docs/mobile.md` y la categoría «Móvil e híbridas» añaden la columna «En el teléfono» y el cuadro «No usar en teléfonos».
- Cada ejemplo de las páginas de componente tiene **Vista de escritorio | Vista móvil**: la vista móvil dibuja el ejemplo en un marco de teléfono de 390 px (un iframe de la misma página), con sus media queries, sus paneles a pantalla completa y sus elementos fijos como en el teléfono.
- **Uso** con pestañas HTML, JavaScript (listas como propiedad, el primer evento con `addEventListener` y los métodos), npm, solo este componente, React (React 19 y los envoltorios de 16–18), Vue (`@samiChange`, `isCustomElement`) y Angular (`(samiChange)`, `CUSTOM_ELEMENTS_SCHEMA`). Las etiquetas largas del código se muestran con un atributo por línea y las listas JSON con un elemento por línea.

### Correcciones de la revisión de la demo
- `sami-copy-button`: la galería usaba un atributo que no existe (`value`), así que no había nada que copiar y salía «No se pudo copiar». Ahora usa `text`, y la página del componente enseña cómo comprobarlo: un ejemplo que copia y un campo donde pegar, copiar desde otro elemento con `target` y la variante de solo icono. Al copiar, el botón dice «Copiado» y lo anuncia a los lectores de pantalla.
- `sami-fab`: es fijo a la pantalla, así que en su página las copias se amontonaban en la esquina de la ventana. Ahora cada ejemplo va dentro de una pantalla de muestra, con el botón en su esquina.
- Revisión de atributos de la demo contra `docs.json`: `sami-share variant="popover"` pasa a `variant="menu"`; fuera `label` en `sami-accordion`, `name` en `sami-segmented` y `hide-label` en `sami-file-upload`, que no existen.
- Nuevo `label` (nombre accesible) en `sami-stepper`, `sami-chat`, `sami-breadcrumbs` y `sami-quantity-stepper`. Sin él usan su texto traducido de siempre.
- Iconos: el catálogo ofrece también 48 y 64 px.
- `sami-otp-input`: con 8 casillas, las casillas se encogen y ya no se salen en pantallas de 360 px.
- Páginas de la documentación a 390 px: la cabecera, las rejillas de ejemplos y el código en línea largo ya no ensanchan la página.

### Menú de categorías para tiendas y ejemplos por componente
- Nuevo `sami-category-menu`: botón «Categorías» que abre un panel con la lista de categorías a la izquierda (icono, flecha si tiene subcategorías, barra de acento en la activa) y, a la derecha, el título de la categoría, «Ver todo» y sus grupos de enlaces en columnas; los grupos con la misma `column` se apilan. Cambia de categoría al pasar el ratón, con el foco o con las flechas; Escape, clic fuera o la × lo cierran; oscurece la página. En pantallas estrechas ocupa la pantalla y se navega por niveles (lista → categoría → «Todas las categorías»). Evento `samiSelect` cancelable y métodos `show()`, `hide()` y `toggle()`.
- `sami-navbar`: `categories` (y `categories-label`) añade el menú de categorías antes de la marca; el slot `search` pone un buscador entre la marca y las acciones; `layout="stacked"` lleva los enlaces a una segunda barra (`--sami-navbar-subbar-bg`). En móvil el buscador baja a su propia fila y las acciones con icono muestran solo el icono.
- Galería (Navegación): «Cabecera de tienda con categorías» y «Menú de categorías suelto», con datos ficticios.
- Páginas de componente: los ejemplos muestran solo ese componente — **Básico**, **Variantes / Tamaños / Tonos / Formas…** (una copia por valor), **Estados** (deshabilitado, solo lectura, cargando, obligatorio, con error…), **Más ejemplos** (las apariciones de la galería con propiedades distintas y ejemplos escritos a mano en `scripts/docs-extra.js`) y **En contexto** (enlaces a las composiciones de la galería). El bloque **Uso** parte del ejemplo básico. Los modales, hojas y paneles siguen mostrando su tarjeta con el botón que los abre.
- `demo/ejemplos.html`: además de las aplicaciones y plantillas, **todas las pantallas** de SAMI Suite agrupadas como en su menú (inicio de sesión, registro, CRM, tienda, facturación, estados…) y **todas las composiciones** de la galería por categoría.

### Sitio de documentación por secciones
- Barra superior con cuatro secciones, como en las grandes librerías: **Documentación** (la guía y la galería), **Componentes**, **Ejemplos** e **Iconos**, además del buscador (Ctrl + K), el enlace a GitHub, el idioma y el tema. En pantallas estrechas las secciones pasan al menú lateral.
- Una página por componente (201, `demo/componente-*.html`): migas, categoría, descripción, etiqueta para copiar, enlaces a la galería, al código y al readme; **Ejemplos** en vivo (las tarjetas de la galería donde más se usa, con su «Cómo usarlo»); **Uso** (HTML, npm, solo ese componente y JSX); **API** con propiedades, eventos, métodos y slots leídos de `docs.json`; notas de uso; **Relacionados** (los que usa, los que lo usan y los de su categoría); anterior / siguiente e índice «En esta página».
- `demo/componentes.html`: índice por categoría con filtro y contador. El menú lateral despliega cada categoría con sus componentes; el buscador encuentra guías, categorías y los 201 componentes (también por su nombre en inglés o portugués).
- `demo/ejemplos.html`: aplicaciones completas (SAMI Suite, app móvil y sitio web), pantallas del dashboard, plantillas por sector y fragmentos por categoría.
- `demo/iconos.html`: catálogo con búsqueda, categorías con contador, tamaño, grosor y un panel de detalle con el código en HTML, JSX, botón y campo.
- Portada nueva en `index.html`. El dashboard SAMI Suite pasa a `dashboard.html` (los enlaces de la demo, `llms.txt`, el manifiesto, el sitemap y el prerender ya apuntan allí).
- Se generan con `npm run docs:site` (`scripts/docs-site.js`); los nombres de los componentes en español, inglés y portugués están en `scripts/docs-names.js`.

### Validación proactiva y reactiva
- Los campos validan solos lo básico: obligatorio, correo (`type="email"`), dirección (`type="url"`), longitud mínima, mínimo y máximo (números y fechas) y `pattern`, con mensajes en español, inglés y portugués y `required-message` para un texto propio. Lo hacen `sami-text-field`, `sami-textarea`, `sami-password-field`, `sami-number-field`, `sami-select` (ahora con `required`), `sami-checkbox` y `sami-radio-group` (que gana `setFocus()`); todos tienen `checkValidity()` y `resetValidation()`.
- Dos formas de trabajo con `validation`, en el campo o heredada del contenedor:
  - `proactive` (por defecto): tras el primer intento (salir del campo o enviar), el campo se valida mientras se escribe y el rojo desaparece en cuanto el valor es correcto;
  - `reactive`: el campo solo se valida al pedirlo; aunque se corrija, el error se queda hasta volver a pulsar el botón.
- `sami-form`: al enviar valida todos sus campos, marca los errores, enfoca el primero y emite `samiSubmit` (`valid`, `values`) y `samiInvalid` (`count`); métodos `validate()`, `resetValidation()` y `getValues()`. Con `action`, si todo es válido, se envía como un formulario normal.
- Utilidades públicas: `fieldError`, `validateFields`, `invalidFields`, `validationMode` y `shouldValidate`.
- Galería: tarjeta **Validación proactiva y reactiva** en «Formularios y campos», con los dos formularios lado a lado. Dashboard: el modal «Nuevo informe» usa `sami-form` y deja elegir «Al escribir» o «Al guardar».

### Barra lateral y slots con Stencil 4
- Con Stencil 4, `host.children` está vacío hasta el primer render, así que varios componentes no veían sus hijos al cargar. `sami-app-shell` no reconocía su `sami-app-sidebar`: la barra clara quedaba dentro de un marco azul y los textos largos del menú se cortaban. Lo mismo afectaba a la detección del pie en `sami-modal`, `sami-drawer` y `sami-sheet`, del resumen en `sami-accordion`, de la marca en `sami-navbar` y `sami-site-footer`, y de otros componentes con slots (26 archivos en total). Todos leen ahora sus hijos con `hostChildren()` (`src/utils/slots.ts`), que funciona antes y después del primer render.

### Viajes y turismo
- Componente nuevo `sami-cover-card`: destino o colección a toda foto, con el título sobre un degradado, icono, texto corto y flecha; toda la tarjeta es el enlace (`href` pasa por `safeUrl`). En tarjetas estrechas el título se achica para no pisar la flecha.
- Componentes ampliados:
  - `sami-itinerary`: estado por actividad (`status`: `idea`, `planned`, `verify`, `pending`, `confirmed`, `partial`, `balance`, `cancelled`, `refunded`), cada uno con su color y texto; `highlight` marca lo recién agregado (con texto para lectores de pantalla); `layout="board"` muestra los días como columnas (1, 2 o 4 según el ancho del contenedor). En columnas estrechas el estado pasa debajo del nombre en vez de cortarlo;
  - `sami-process variant="flow"`: nodos unidos por flechas (`connector` `arrow` o `chevron`), en fila en contenedores anchos y en columna en los estrechos; cada nodo con imagen o icono, insignia (`badge`) y destacado (`emphasis`); `numbered` añade el número de paso;
  - `sami-map`: marcadores con icono (`icon`) y nombre visible (`showLabel`, o `labels` para todos); la ficha muestra foto y metadato (`image`, `meta`); `popup="dock"` la coloca abajo a lo ancho con «Ver detalles»; `expandable` añade pantalla completa (botón, método `toggleExpand()`, evento `samiExpand`; Esc sale);
  - `sami-category-nav`: color por categoría en mosaico (`tone`: `accent`, `success`, `warning`, `danger`, `info`, `neutral`);
  - `sami-listing-card`: `placeholder-icon` para las fichas sin foto.
- Iconos nuevos: `expand`, `shrink`, `leaf`, `shopping-bag`, `hourglass` y `coins`.
- «1 seleccionado» en singular (antes «1 seleccionados») en `sami-facet`, `sami-filter-pill`, `sami-combobox`, `sami-data-table` y `sami-whiteboard`.
- Textos nuevos en español, inglés y portugués.
- Galería: página **Viajes y turismo** (`components-turismo.html`) con 14 tarjetas armadas solo con SAMI: portada con buscador y destinos, menú de cuenta, Mi itinerario lateral y por días, resultados con filtros y mapa, rejilla de reservables e informativos, categorías con color, ficha de un lugar, modal «Agregar al itinerario», proceso y flujo de pago, estados de reserva, reglas y modalidades de pago. Traducida al inglés y al portugués; el traductor de la galería también traduce `dates`, `image-tag`, `price-note`, `price-unit`, `due-label`, `total-label`, `alt`, el texto de ejemplo de `sami-search-field` y los `value` que son frases.

### Sass sin avisos al iniciar
- `npm start` mostraba 272 avisos de obsolescencia de Sass (`@import`, funciones globales como `map-get` o `nth`, `if()` y `red()`/`green()`/`blue()`). Los estilos globales usan ahora `@use`/`@forward`, `sass:map`, `sass:list` y `sass:color`: 0 avisos y el `sami.css` generado es idéntico.

### Stencil 4
- **Cambio incompatible:** `@stencil/core` 2.22.3 → 4.45.6 (la versión estable más reciente). Stencil 3 y 4 ya no generan la versión ES5 (`sami.js` con `nomodule`): el soporte pasa a ser el oficial de Stencil 4, **Chrome y Edge 79+, Firefox 70+ y Safari 14+** (también iOS). Los navegadores anteriores muestran el HTML de la página y el `<noscript>`.
- Quitada la etiqueta `<script nomodule src="…/sami.js">` de las demos y de la documentación: en Stencil 4 ese archivo reemplaza la página por un aviso en los navegadores antiguos.
- `stencil.config.ts`: sin `buildEs5` ni los ajustes de compatibilidad que Stencil 3 eliminó (`cssVarsShim`, `dynamicImportShim`, `safari10`, `shadowDomShim`, `scriptDataOpts`); se mantienen los arreglos de slots.
- Herramientas: `@stencil/sass` 3.3.4, TypeScript 5.8 (la de Stencil 4.45), Jest 29 y Puppeteer 24.
- `@stencil/sass` 3.3 inyecta `variables.scss` y `mixins.scss` con `@use`, que no llega a los archivos importados: los parciales globales (`tokens`, `layout`, `field`…) los cargan con su propio `@use`.
- Pruebas: `scripts/test-globals.js` apunta `localStorage`, `sessionStorage` y `navigator` a la ventana simulada (Node 22+ trae los suyos y Jest 29 los copiaba).
- `card-code`, `sidebar` y `sidebar-dashboard` importan `Devices` desde la entrada principal de `@jersson-arrivasplata-rojas/sami-utils` (Stencil 4 respeta su campo `exports`).
- Guía de navegadores, README, guía de inicio y `llms.txt` actualizados.

### Piezas para portafolios, estudios profesionales y sitios industriales
- Componentes nuevos:
  - `sami-seal`: sello circular con texto alrededor y un centro libre (iniciales, logo o icono); variantes `solid`, `accent` y `outline`, giro lento opcional (`spin`) que respeta «reducir movimiento»;
  - `sami-blueprint`: plano de medidas con cotas, todas las piezas a la misma escala, rectangulares o redondas, con barra de escala;
  - `sami-architecture`: diagrama de arquitectura por capas (cliente, entrada, servicios, datos…), con nodos destacados, enlaces, separadores y columnas por capa; en pantallas estrechas las capas se apilan;
  - `sami-anatomy`: explica las partes de un nombre o código (por ejemplo, el nombre de un repositorio), cada una con su leyenda;
  - `sami-pay-info`: datos de pago (billeteras, cuenta, CCI) con botón de copiar en cada uno, titular y nota; en tarjeta o en una fila.
- Componentes ampliados:
  - `sami-carousel indicators="labels"`: pestañas con el título de cada diapositiva (`data-label`) y una barra que avanza con el autoplay y se detiene con «pausa»;
  - `sami-process variant="milestones"`: trayectoria por hitos, en fila en contenedores anchos y en columna en los estrechos; `current` marca el paso actual (`aria-current="step"`);
  - `sami-accordion toggle-all`: botón «Expandir todo / Contraer todo», métodos `expandAll()` y `collapseAll()` y ranura `summary` para un texto al lado;
  - `sami-code-snippet runnable`: botón «Ejecutar» que emite `samiRun` y muestra la ranura `output` en un panel que se anuncia a los lectores de pantalla; `hide-heading` quita la cabecera;
  - `sami-fab heading` y `description`: el menú se abre como panel de contacto con título;
  - `sami-video-card layout="short"`: video vertical 9:16 con el título sobre la imagen;
  - `sami-scrollspy variant="compact"` y `sticky`: índice plegable que muestra la sección actual y sigue la lectura; ranura `actions`;
  - `sami-lightbox layout="mosaic"` y ranura `cta`: galería en mosaico con una casilla final de llamada a la acción.
- Textos nuevos en español, inglés y portugués.
- Galería: página **Sitios de referencia** (`components-referencia.html`) con 13 tarjetas, traducida al inglés y al portugués; el traductor de la galería también traduce los atributos `text`, `holder`, `note`, `methods`, `lanes`, `segments`, `images` y `actions`.
- Galería: la tabla «¿Y los demás componentes?» de **Móvil e híbridas** ya no ensancha la página en pantallas de 360 px.

### Autoría
- `package.json`: `author` con nombre y sitio (https://jerssonarrivasplata.com).
- LICENSE, créditos, CONTRIBUTING, `llms.txt` y los datos estructurados del panel enlazan al sitio del autor.
- Todas las páginas de la demo llevan `<link rel="author" href="https://jerssonarrivasplata.com">`; el generador de la galería lo mantiene.

### Barra lateral entre páginas y contadores sobre iconos
- `sami-nav remember="clave"`: en sitios de varias páginas HTML, al pulsar un enlace de la barra, la página nueva conserva el scroll de la barra y deja el foco en el enlace activo (con anillo si se llegó con teclado; Tab sigue desde ahí). Reintenta durante ~1,5 s si el menú se pinta tarde y no quita el foco si el usuario ya lo movió.
- `rememberNav(el, opciones)` (también `sami.rememberNav`) hace lo mismo con cualquier menú propio; `scrollContainer(el)` da el contenedor que se desplaza.
- La galería lo usa en su barra lateral.
- Utilidad `sami-count-anchor` + `sami-count`: número pequeño en la esquina del icono, con un aro del color del fondo. Sustituye en el panel (mensajes y notificaciones) y en la tienda (carrito) al badge centrado en la esquina del botón, que quedaba grande, desplazado y pisaba el botón vecino.

### Apps móviles e híbridas (fases 2 y 3)
- Componentes nuevos de navegación y capas (fase 2):
  - `sami-sheet`: hoja inferior con alturas de parada (`breakpoints`), asa que se arrastra, se toca o se maneja con flechas, pie fijo y cierre con el botón «atrás»;
  - `sami-wheel-picker`: columnas en rueda con scroll, teclado y búsqueda por letra;
  - `sami-datetime-button`: campo que abre la fecha o la hora en ruedas dentro de una hoja; guarda el valor en ISO;
  - `sami-nav-stack`: pantallas apiladas con transición, deslizar desde el borde para volver, botón «atrás» de Android e historial opcional;
  - `sami-toolbar`: barra superior con botón atrás (`samiBack` cancelable), título y acciones;
  - `sami-loading` y `sami.loading()`: carga a pantalla completa.
- `sami-select` acepta `interface="action-sheet"`: abre sus opciones en una hoja de acciones.
- Componentes nuevos de app (fase 3):
  - `sami-barcode-scanner`: QR y códigos de barras con el plugin `BarcodeScanner` de Capacitor, con `BarcodeDetector` en el navegador, o desde una foto o escritos a mano;
  - `sami-signature-pad`: firma con el dedo, lápiz o ratón, o con el nombre escrito; exporta PNG o SVG y viaja con el formulario;
  - `sami-onboarding`: pantallas de bienvenida; con `storage-key`, solo la primera vez;
  - `sami-offline-banner`: aviso al perder y recuperar la red (`@capacitor/network` o eventos `online`/`offline`);
  - `sami-install-banner`: invita a instalar la PWA (`beforeinstallprompt`; instrucciones en iPhone).
- La app de ejemplo `demo/movil.html` usa todo lo nuevo: pantallas que se apilan con barra y botón atrás, búsqueda en hoja, agenda con sede en hoja de acciones, fecha y hora en rueda, horarios en hoja y reserva con carga; lector y firma en Ajustes; bienvenida la primera vez y simulador de «sin conexión».
- Galería **Móvil e híbridas**: 11 tarjetas nuevas y, al final, la tabla **¿Y los demás componentes?** con los 195 componentes: dónde verlo, si tiene ejemplo en teléfono, que todos funcionan en una app híbrida y notas táctiles comprobadas en el código. La misma tabla está en `docs/mobile.md` y se genera con `node scripts/mobile-support.js`.
- `docs/mobile.md`: sección «¿Qué componentes funcionan en una app híbrida?», uso de los componentes nuevos, plugins opcionales de Capacitor, equivalencias con Ionic actualizadas y lo que queda pendiente.
- Textos de los componentes nuevos en español, inglés y portugués.

### Apps móviles e híbridas (fase 1)
- Capa de plataforma opcional (`src/utils/platform.ts`, también en `window.sami`):
  - `applyPlatform()` o `<html data-mode="auto">` ponen `data-mode="ios|md"` y `data-platform`;
  - `platformInfo`, `detectMode`, `isNativeApp` y `nativePlugin`;
  - `haptic()` usa Haptics de Capacitor o `navigator.vibrate`;
  - `onBackButton()` y `handleBackButton()` atienden el botón «atrás» de Android con prioridades;
  - `watchKeyboard()` publica `--sami-keyboard-height`.
- El aspecto es el del design system de SAMI en Android y en iOS; no se imita el estilo de cada sistema. El modo solo ajusta el área táctil (48 o 44 px) y el alto de la barra superior (56 o 44 px).
- En pantallas táctiles, los controles pequeños amplían su zona para tocar sin cambiar de tamaño: chips, migas de pan, asa del kanban, vértices del mapa e iconos del horario semanal. Las 26 páginas de la galería se revisaron a 360 px de ancho.
- `src/global/mobile.scss` añade:
  - tokens móviles (área táctil, barra superior, radio de hoja y curva de animación), tomados de los de SAMI;
  - áreas seguras (`--sami-safe-*`);
  - las clases `.sami-safe-top`, `.sami-safe-bottom`, `.sami-safe-x` y `.sami-above-keyboard`.
- Componentes nuevos:
  - `sami-action-sheet`, también desde código con `sami.actionSheet()`;
  - `sami-refresher` (deslizar para actualizar);
  - `sami-infinite-scroll` (carga al final);
  - `sami-item-sliding` (acciones al deslizar, con deslizamiento completo).
- App de ejemplo `demo/movil.html`. En el dashboard, **Componentes › App móvil (Android · iOS)** (`#/movil`) la muestra en un marco de teléfono, con cambio iOS/Android, un QR y los pasos de Capacitor.
- Nueva categoría de la galería: **Móvil e híbridas**.
- `docs/mobile.md` explica cómo trabajar, cómo empaquetar con Capacitor, Cordova o PWA, la equivalencia con cada componente de Ionic y las fases 2 y 3.

### SAMI en cualquier framework: Streamlit y Flet
- Streamlit: ahora con componentes v2 (`st.components.v2.component`, `isolate_styles=False`). SAMI vive en el DOM de la app, sin iframe, y devuelve valores con `setStateValue` o `setTriggerValue`. Antes la guía usaba un iframe.
- Flet: se usa como extensión propia (`flet create --template extension`), con `HtmlElementView` en la web y `flet-webview` en Android, iOS y macOS. Antes la guía decía que solo entraba con una vista web.

### Pizarra: texto
- La herramienta Texto vuelve a «Seleccionar» después de colocar un texto: un clic fuera solo termina el texto y ya no crea otro (T para escribir otro).
- Tamaño de texto libre de 6 a 200 px: además de S, M, L y XL, un campo en px con − y +, y los atajos Ctrl+Shift+< y Ctrl+Shift+> (también mientras se escribe). Con varios textos elegidos, − y + cambian cada uno desde su tamaño.
- El panel de estilo, cuando se abre a la derecha, queda debajo de la barra de Exportar en lugar de quedar tapado.

### Navegadores y buscadores
- Todas las páginas: `X-UA-Compatible` (Internet Explorer y Edge antiguo), `renderer` (360, QQ y Sogou usan su motor moderno), `author`, `apple-touch-icon` PNG y `og`/`twitter` con el título y la descripción de cada página.
- Un `<h1>` por página (las categorías y una cabecera en las páginas de la guía) y JSON-LD `TechArticle` + `BreadcrumbList`.
- Paginador e índice de todas las páginas en el propio HTML: se navega sin JavaScript, en navegadores de texto o solo ES5, y los rastreadores que no ejecutan scripts encuentran todas las páginas.
- `gallery-demo.js` no falla en navegadores sin `Proxy`.
- `sitio.html` ahora es indexable, con todos los metadatos y `<noscript>`.
- Iconos PNG de 180, 192 y 512 px en el `manifest`.
- `npm run seo` incluye todas las páginas en el sitemap y vuelve absolutas las URL del JSON-LD; `--prerender` parte de todas las páginas.
- `keywords` en `package.json` (npm Search, Libraries.io).
- `docs/browser-support.md`: cada navegador por motor y nivel. `docs/seo.md`: cada buscador, cómo lee la página y qué datos estructurados usar.

### SAMI en cualquier framework
- `docs/frameworks.md`: más de 90 tecnologías en cinco recetas (etiquetas y script, frameworks con componentes, metaframeworks con SSR, frameworks de servidor y sitios estáticos), y junto a frameworks de CSS y kits de componentes.
- Pestañas Svelte, Next.js, Nuxt, Astro, HTMX · Alpine.js y Blazor · Phoenix · Livewire en «Instalación» de la galería, con enlace a la guía.

### Galería repartida en páginas
- La galería pasa de una sola página (unos 39 000 nodos y 3 500 componentes a la vez) a 25 páginas: guía, «Marca y diseño», «Personalizar y extender», «Proyecto» y una por categoría. Cada una carga solo lo suyo (entre 800 y 5 400 nodos).
- Estilos y lógica compartidos en `gallery.css`, `gallery-demo.js` y `gallery-page.js`; `scripts/gallery-snippets.js` genera los «Cómo usarlo» de todas y el mapa `gallery-map.js`.
- Los enlaces antiguos (`components.html#sami-docs-icons`, `#sami-gallery-title-chat`…) llevan a la página nueva.
- «Anterior» y «Siguiente» al final de cada página; en la barra lateral, «Proyecto» va después de «Personalizar y extender».
- La tarjeta del chat lo enmarca con borde y radio, y «Cómo usarlo» queda separado debajo.
- Foto del creador en «Creador» y en el pie de la barra lateral.
- `sami-app-sidebar`: `footer-avatar-src` para poner una foto en el pie (con las iniciales si no carga).
- Panel «Hora y fechas» en «Funciones JavaScript» (`zoneTime`, `isoWeek`, `periodProgress`, `formatDuration`) y navegador y sistema en «Dispositivo».

### Widgets de hora y fecha
- `sami-clock`: hora del sistema, fecha actual o fecha y hora, en digital, analógico u hoja de calendario; otra zona horaria, 12 o 24 horas, con o sin segundos.
- `sami-world-clock`: relojes del mundo con día o noche, «mañana» o «ayer» y la diferencia con la hora local.
- `sami-stopwatch`: cronómetro con vueltas y temporizador con duraciones rápidas y anillo de progreso.
- `sami-time-progress`: cuánto ha pasado del día, la semana, el mes, el trimestre y el año.
- `sami-system-status`: hora, zona, idioma, conexión, ventana, tema, batería, dispositivo y navegador.
- Sección «Widgets» en la galería (con la cuenta atrás).
- `utils/clock`: `onTick` (un solo temporizador alineado al segundo y en pausa con la pestaña oculta), `zoneTime`, `zoneDate`, `zoneDiff`, `isoWeek`, `periodProgress`, `formatDuration`…; `browserName` y `osName` en `utils/device`.
- Iconos `battery`, `battery-charging`, `languages` y `contrast`.

### Pizarra: flechas en ángulo flexibles
- Las flechas en ángulo salen perpendiculares al lado de la figura y entran igual en la otra, con los codos redondeados.
- Con las figuras en diagonal hacen un solo codo («L») en lugar de pasarse de largo; al mover las figuras eligen otra vez los lados.
- El tramo central se arrastra para moverlo (asa alargada).
- Las curvas también salen en la dirección del lado al que están enganchadas.
- `utils/whiteboard`: `elbowRoute`, `elbowSides`, `sideOf`, `sidePoint`, `roundedPath`, `elbowBendThrough`; los conectores guardan `startSide` y `endSide`.

### Pizarra: importar y exportar diagramas
- Exportar a draw.io (`.drawio`) y Mermaid; el PNG y el SVG llevan la pizarra dentro (`exportPng()` y `exportSvg()` también, salvo con `state = false`), así que al abrirlos aquí se siguen editando.
- Abrir, arrastrar o pegar pizarras de SAMI, draw.io / diagrams.net (también comprimidos), Excalidraw y Mermaid (`flowchart`/`graph` y `stateDiagram`, con `subgraph`, etiquetas y estilos); «Pegar código de diagrama» en el menú «Más».
- Las flechas de vuelta de un diagrama Mermaid rodean por fuera en lugar de pisar las de ida.
- Métodos `importText()`, `importFile()`, `exportDrawio()` y `exportMermaid()`; `utils/mermaid` y `utils/diagram-io`.

### Tema completo: color del texto
- `ink` en el tema y en `sami-theme-editor`: color del texto aparte de los que trae cada fondo; los textos secundarios se derivan de él con contraste comprobado, también en modo oscuro.
- `inkTokens()` y `THEME_INKS`.

### Pizarra estilo Miro
- Barra de herramientas vertical a la izquierda, con menús para formas (y una sección de líneas y flechas), dibujo (bolígrafo, resaltador, láser y borrador), plantillas e iconos; deshacer y rehacer abajo, y exportar, importar y más opciones arriba.
- Flechas libres:
  - al pasar el ratón por una figura aparecen 4 puntos de conexión; se arrastra desde cualquiera, también con la herramienta de selección;
  - el extremo se suelta en cualquier punto de otra figura y queda fijo ahí; soltado en el centro queda flotante y busca el lado más corto;
  - un punto en la figura destino marca dónde se va a unir;
  - las flechas se curvan arrastrando su punto medio.
- Iconos del catálogo (273) como elementos de la pizarra, con buscador; se pueden unir con flechas.
- Exportar todo, la selección o un marco (con lo que tiene dentro) a PNG, JPG, SVG, PDF, HTML o JSON; botón «Exportar» en la barra contextual de la selección y «Copiar como imagen».
- Métodos `exportPdf(ids?)` y `exportHtml(ids?)`; `exportSvg` y `exportPng` aceptan los ids a exportar.
- Corregido: al pasar a pantalla estrecha y volver, la pizarra dejaba de medirse (el panel de estilo tapaba la figura y la rueda podía dejar de hacer zoom).
- `utils/whiteboard`: `relAnchor`, `anchorAt`, `bendThrough`, `exportSet` y `SIDE_ANCHORS`; el saneado valida `startAt`, `endAt`, `bend` e `icon`.

### Tema completo: vista previa, animaciones y tokens
- `sami-theme-editor` con `preview`: pantalla de ejemplo (barra lateral, campos, botones, estados, aviso y tarjeta) que se ve en claro u oscuro y cambia con el tema.
- Velocidad de las animaciones (`motion`: `none`, `fast`, `default`, `slow`), que cambia `--sami-duration-1..3`.
- «Avanzado»: cualquier token de SAMI, uno por línea, se aplica y se exporta con el resto.
- Los grupos se reparten en columnas y la vista previa queda fija al desplazarse.

### Galería: iconos, funciones y componentes que faltaban; demo reorganizada
- Las páginas de referencia para desarrollo pasan de la demo a la galería: «Iconos» (catálogo con buscador), «Funciones JavaScript» y «Tema completo de la interfaz». Los enlaces antiguos (`#/iconos`, `#/funciones`, `#/tema`) llevan a la galería.
- Tarjetas nuevas: encabezado de página, paleta de comandos y atajos de teclado, estados vacíos y tarjeta de informe.
- La demo conserva las páginas que muestran la librería dentro de una aplicación (interfaz, formularios, tablas, gráficos, organizar página y alertas y recorridos).
- Textos de las secciones nuevas en inglés y portugués.

### Estados y severidad
- Tres tonos nuevos con sus tokens para claro y oscuro (texto, fondo suave y sólido, contraste comprobado):
  - `critical`, más grave que un error;
  - `neutral`, que sigue a los grises del tema;
  - `discovery`, para lo experimental.
- `utils/status` reúne 27 estados por categoría, cada uno con su tono, su icono y su nombre en es/en/pt:
  - **severidad:** `success`, `warning`, `danger`, `info`, `critical` y `neutral`;
  - **operación:** `pending`, `processing`, `completed`, `failed` y `cancelled`;
  - **interacción:** `confirmation`, `loading` y `disabled`;
  - **disponibilidad:** `online`, `offline`, `maintenance` y `degraded`;
  - **novedades:** `new`, `updated`, `deprecated` y `experimental`;
  - **seguridad:** `secure`, `unauthorized`, `forbidden` y `expired`.
- Funciones `resolveTone`, `statusDef`, `statusLabel`, `statusIcon`, `statusList`, `isStatus` y `registerStatus` (para añadir estados propios).
- Las props `tone` aceptan estos estados en:
  - `sami-badge`: pone el icono y, si está vacía, el nombre del estado;
  - `sami-alert` y `sami-banner`: ponen el icono y, para lectores de pantalla, el nombre;
  - `sami-timeline`, `sami-progress`, `sami-usage-card`, `sami-modal`, `sami-alert-dialog`, `sami-auth-layout`, `sami-calendar`, `sami-kanban`, `sami-data-table` y `confirmDialog`.
- Avisos emergentes:
  - `toast.status()`, `toast.critical()` y `toast.loading()`;
  - `toast.update()` y `toast.dismiss()`;
  - los avisos en curso no se cierran solos;
  - `showToast` devuelve el id.
- Clases globales:
  - `sami-tone--*`, `sami-tone-bg`, `sami-tone-solid`, `sami-status` (punto y texto) y `sami-spin`;
  - mixins `sami-tone-vars` y `sami-each-tone` para los estilos propios.
- Iconos nuevos: `octagon-alert`, `ban`, `circle-minus`, `circle-slash`, `wifi-off`, `shield-x`, `shield-alert` y `timer-off`.
- Editor de tema: colores para «Crítico» y «Experimental».
- Galería: sección «Estados y severidad». Referencia: `docs/status.md`.

### Pizarra: escribir dentro de las figuras
- Se puede escribir dentro de figuras, notas y conectores:
  - con doble clic, que antes creaba un texto suelto por la captura del puntero;
  - con un clic más sobre la figura elegida, como en Miro;
  - tecleando directamente con la figura elegida.
- Las teclas pulsadas mientras aparece el editor no se pierden.
- Si el texto no cabe, la figura o la nota crece; los conectores enganchados la siguen.
- Barra contextual sobre la selección:
  - editar texto, estilo, duplicar, bloquear y borrar;
  - con varios elementos, también alinear, distribuir y agrupar.
- El panel de estilo:
  - ya no se abre solo ni tapa el lienzo;
  - se abre con «Estilo», tiene botón de cerrar y se coloca en el lado contrario a la selección;
  - al dibujar con una herramienta se sigue mostrando.

### Campo numérico
- `sami-number-field`: los botones − y + medían 16 px de ancho (`aspect-ratio` no se aplicaba). Ahora son cuadrados, del alto del control (30 px en `md`) y de al menos 40 px en pantallas táctiles.
- `sami-loan-calculator`: el precio muestra el símbolo de la moneda (S/, US$).
- 37 claves de idioma nuevas (1273 por idioma).

### Tema completo de la interfaz
- `sami-theme-editor`: edita el tema entero y lo aplica en vivo a toda la página.
  - Colores de marca, grises (fríos, neutros o cálidos), barra lateral y los cuatro estados.
  - Tipografía del texto y de los títulos (o una fuente propia), tamaño base e interlineado.
  - Radio de las esquinas, grosor de los bordes, sombras y densidad.
  - Siete temas de partida (SAMI, Cálido, Bosque, Grafito, Redondeado, Editorial, Compacto).
  - Exporta en CSS, JavaScript o JSON, **solo lo que cambiaste** o el **tema completo**, con descarga y los pasos para aplicarlo.
  - `persist` lo guarda en `localStorage`; `target` lo limita a un bloque; `samiThemeChange`, `getConfig()`, `getCss()` y `reset()`.
- Funciones `applyTheme`, `themeCss`, `themeJs`, `themeTokens`, `diffTheme`, `normalizeTheme`, `resetTheme`, `saveTheme`, `loadTheme`, `restoreTheme`, `THEME_PRESETS`, `THEME_FONTS` y `THEME_DEFAULTS` (también `applyTheme`, `resetTheme`, `restoreTheme` y `themeCss` en `window.sami`).
- Demo: página `#/tema` con una vista de ejemplo junto al editor; el tema elegido se mantiene en toda la demo (panel, galería y sitio). Galería: sección «Tema completo de la interfaz».

### Mapa: coordenadas al arrastrar y tramos de viaje
- `sami-map`:
  - al arrastrar un marcador muestra las coordenadas en vivo (`show-coords`) y emite `samiMarkerDrag`;
  - al soltarlo abre una ficha con decimales, grados (DMS), copiar, enlace a OpenStreetMap y la dirección si se pasa `geocoder`;
  - `route-mode` para trazar tramos de viaje: clic o Intro para añadir puntos, arrastrar o Alt + flechas para moverlos, «+» entre dos puntos para insertar uno, Supr o doble clic para quitarlo;
  - distancia de cada tramo y total con tiempo estimado (`route-speed`, `route-tone`); `route`, `samiRouteChange`, `getRoute()`, `undoRoute()` y `clearRoute()`.
- `utils/geo`: `toDms` y `routeSummary`.
- Galería: «Tramos de viaje» (a pie, bicicleta o auto, deshacer, borrar y descargar en GeoJSON) y el pin con su dirección.
- 86 claves de idioma nuevas (1236 por idioma).

### Utilidades del navegador
- Funciones públicas para no reescribir lo de siempre (en `import { … }` y en `window.sami`). Referencia: `docs/utilities.md`; para probarlas, `#/funciones` en la demo.
  - **Portapapeles:** `copyText`, `copyFrom`, `readCopySource` y `readClipboard`, con respaldo `execCommand` en http y aviso opcional.
  - **Dispositivo:**
    - `isMobile`, `isTouch`, `isIOS` (también el iPad que se presenta como Mac), `isAndroid`, `isApple` e `isStandalone`;
    - `prefersReducedMotion`, `prefersDark`, `matches`, `onMedia` y `deviceInfo`;
    - se amplían con `registerMobilePattern` y `registerDeviceCheck`.
  - **DOM:**
    - `byId`, `qs`, `qsa`, `cssEscape` y `normalizeText`;
    - `filterElements` filtra por texto, clase, atributo o función, sin distinguir tildes, oculta el elemento, su padre o un ancestro, y devuelve cuántos quedan.
  - **Descargas:**
    - `downloadText`, `downloadDataUrl`, `dataUrlToBlob`, `canvasToBlob`, `downloadCanvas` y `timestampName`;
    - `captureElement` y `downloadElementImage`, con un motor que se conecta con `registerCaptureRenderer` (p. ej. html2canvas; si `window.html2canvas` existe, se usa solo);
    - `downloadBlob` pasa a `utils/download` y se sigue exportando desde `utils/export`.
  - **Compartir:**
    - `openShare` abre una ventana emergente centrada; con `email` usa el programa de correo y con `copy` copia el enlace;
    - `nativeShare` usa el menú del sistema, con una red de respaldo;
    - `canNativeShare` dice si ese menú existe;
    - `registerShareNetwork` y `shareNetworks` añaden y listan redes, y las redes registradas también aparecen en `sami-share`.
  - **Código:**
    - `highlight`, `highlightElement` y `highlightAll` resaltan `pre > code` como highlight.js, sin dependencias y con el texto escapado;
    - `registerLanguage` añade lenguajes, también a `sami-code-snippet`;
    - se exportan `tokenize`, `dedent` y `formatHtml`;
    - nuevas clases globales `sami-pre--code` y `sami-tk--*`.
- `sami-copy-button` y `sami-share` usan `copyText`; `sami-kbd` y `sami-rich-text` usan `isApple`. Ya no tienen copias propias.
- `sami-share`:
  - acepta las redes registradas;
  - si copiar falla, avisa con «No se pudo copiar» en vez de «Enlace copiado».
- Galería y demo (`#/calculadora`): clave de 6 dígitos con los números al azar que no se mueven al escribir (`shuffle="load"`).

### Teclado de clave y teclado en pantalla
- `sami-pin-pad`: teclado para una clave numérica (PIN), como el de la banca en línea:
  - números en orden (1-2-3 arriba y 0 abajo) o al azar al abrir (`shuffle="load"`) o tras cada dígito (`shuffle="press"`);
  - puntos de progreso y error con `error`;
  - «Confirmar» opcional y botón para ver la clave;
  - la clave nunca queda en el DOM: llega en `samiComplete`.
- `sami-virtual-keyboard`: teclado en pantalla de texto (QWERTY con ñ, mayúsculas, números y símbolos) o numérico (con decimal), también ordenado o al azar. Escribe en un campo (`target`) donde está el cursor sin quitarle el foco, o guarda su propio valor (`masked` para claves).
- 3 iconos nuevos derivados de Lucide: `arrow-big-up`, `corner-down-left` y `space` (265 en total).
- Galería («Herramientas») y demo (`#/calculadora`, ahora «Calculadoras y teclados»): claves ordenadas y aleatorias, y teclados numérico y de texto.
- El traductor de la demo respeta `translate="no"`. 21 claves de idioma nuevas (1160 por idioma).

### Barra lateral: colores, sitios y menú móvil
- `sami-app-sidebar`: cuatro colores nuevos con `variant`: `muted` (gris), `tinted` (tinte del acento), `accent` (color de marca, con los rellenos de acento invertidos) e `inverse` (negro), además de `dark` y `light`. Para un color propio están los tokens `--sami-sidebar-bg`, `-ink`, `-muted`, `-line`, `-hover`, `-active`, `-accent`, `-input`, `-badge` y `-link`; los fondos de cada variante son tokens con su versión oscura. Como panel móvil se desplaza entera. Se exportan `SidebarVariant` y los demás tipos de la barra.
- `sami-nav`:
  - `indicator="bar"` marca el activo con una barra a la izquierda;
  - grupos plegables (`collapsible`, `collapsed`);
  - `scrollspy` y `spy-offset` marcan la sección visible (`aria-current="location"`) y emiten `samiSpyChange`;
  - los ids son únicos por instancia.
- `sami-app-shell`:
  - `breakpoint` elige desde qué ancho el rail queda fijo (antes siempre 1024 px);
  - al cerrar el panel, el foco vuelve al botón que lo abrió;
  - el botón de `sami-topbar` lleva `aria-expanded` y `aria-controls`;
  - nuevo evento `samiDrawerToggle`;
  - `main` y el pie usan `box-sizing: border-box`, sin desbordar sin la clase `sami-body`.
- `sami-topbar`: `menu-label` (texto «Menú» junto al icono), `menu-placement="end"` y `mobile-only` (solo en móvil).
- Galería: tarjeta «Barra lateral: colores» con las seis variantes y un color propio. Nueva página `demo/sitio.html`: un sitio de una página con barra lateral fija, scrollspy y menú móvil, hecho solo con SAMI.

### Sitios web, personalización y microfrontends
- Componentes nuevos para sitios: `sami-hero`, `sami-section-heading`, `sami-feature-card`, `sami-process`, `sami-post-card`, `sami-site-footer` y `sami-wizard` (formulario por pasos con validación por paso y `samiSubmit` con los datos).
- `sami-navbar`: megamenú en columnas cuando los subenlaces tienen `group`, `image` o el enlace lleva `mega: true`; en móvil, los grupos se ven en el panel lateral. Nuevo tipo `NavbarSublink`.
- `sami-radio-group variant="cards"`: opciones como tarjetas con `description`, `icon`, `badge` y `meta` (precio).
- Validación con `pattern`: `sami-text-field`, `sami-textarea` y `sami-password-field` aceptan `pattern` y `pattern-message`, validan al salir del campo y tienen `checkValidity()`; `sami-chips-input` y `sami-promo-code` validan cada valor y `sami-otp-input` filtra cada carácter. Se exportan `matchesPattern`, `patternError` y `PATTERNS` (RUC, DNI, teléfono, correo, URL…).
- `createBus()` (`utils/bus`): eventos con nombre de tema entre microfrontends de la misma página, entre pestañas (BroadcastChannel) y con iframes (postMessage con origen comprobado); `replay` entrega el último valor a quien llega tarde.
- Estilos desde un solo lugar:
  - ningún componente lleva colores fijos; los colores propios (tarjeta de pago, código, favoritos, mapa, reproductor, comprobante, pie, portada) pasan a `src/global/component-tokens.scss`, y las sombras y velos usan `--sami-shade-rgb` y `--sami-light-rgb`;
  - bordes con `--sami-border-width`, radios con `--sami-radius-*` y tamaños de letra con `--sami-text-*` en todos los componentes; nuevos `--sami-text-3xs`, `--sami-text-2xs` y `--sami-font-heading`.
- `registerDictionary(lang, textos, nombre)`: el tercer argumento es el nombre del idioma en `sami-language-switcher`.
- `sami-data-table`: el titular del estado vacío se traduce (antes siempre en español).
- Galería: categorías por tipo de componente (Tablas, Alertas, Tarjetas, Formularios…), títulos con el nombre del componente, sin el índice de chips (lo cubre el menú lateral, ahora claro) y secciones nuevas: estilos desde un solo lugar, `pattern`, añadir un idioma, extender componentes, microfrontends y sitios web con SAMI.
- Documentos nuevos: `docs/customization.md` y `docs/microfrontends.md`. 1139 claves de idioma.

### Marca, documentación y calculadora
- `sami-calculator`: calculadora con precedencia (× ÷ antes que + −), porcentaje, cambio de signo, retroceso y teclado físico, sin `eval` y sin ruido de coma flotante. Anuncia el resultado a lectores de pantalla y usa el separador decimal del idioma. Con `shuffle="press"` o `"load"`, los dígitos cambian de lugar (teclado aleatorio, mezclado con `crypto.getRandomValues`). Eventos `samiInput` y `samiCalculate`; métodos `clear()`, `getValue()` y `reshuffle()`. El motor se exporta como `calcEvaluate` y `calcPress`.
- `applyBrand()`, `brandCss()`, `brandTokens()` y `resetBrand()` (`utils/brand`): a partir de un color calculan los ocho tokens del acento para el tema claro y el oscuro, con contraste AA comprobado, en hexadecimal y `rgba()` con comas (sin `color-mix()`). Con `{ selector: '.mi-clase' }` cambian solo ese bloque. También se exportan `normalizeHex`, `contrastRatio` y `readableInk`.
- 9 iconos nuevos derivados de Lucide: `calculator`, `delete`, `book-open`, `rocket`, `git-pull-request`, `scale`, `award`, `paintbrush`, `puzzle` (262 en total).
- La galería es ahora una documentación con `sami-app-shell` y `sami-app-sidebar`: introducción, instalación (HTML, bundler, React, Angular, Vue), cargar solo algunos componentes, usar solo el CSS, marca SAMI, colores claro/oscuro leídos de los tokens reales, laboratorio para cambiar la marca en vivo, variantes y colores propios, escalas, créditos y licencias, creador y cómo aportar. La sección activa se marca en el menú al desplazarse.
- Demo: página «Calculadoras» (`#/calculadora`) con historial.
- Nuevos documentos: `docs/branding.md`, `docs/credits.md` y `CONTRIBUTING.md`. `LICENSE` indica el titular del copyright y `package.json` el enlace para reportar problemas.

### Compatibilidad
- La CSP de las demos admite `blob:` en `script-src` y `ws:`/`wss:` en `connect-src`: el servidor de desarrollo de Stencil carga los módulos como `blob:` y la CSP anterior impedía que los componentes se cargaran (la página dejaba de responder en todos los navegadores).
- Los 141 colores con sintaxis `rgb(r g b / a)` pasan a `rgba(r, g, b, a)`, que entienden también Chrome < 65, Safari < 12.1 y los navegadores antiguos.

### Seguridad
- `safeUrl()` y `relFor()` (en `utils/sanitize`, exportados en el paquete). Todos los componentes pasan sus `href`, `src` y `logo` por `safeUrl()`, que bloquea `javascript:`, `vbscript:` y `data:` (salvo imágenes), también disimulados con espacios o caracteres de control. `target="_blank"` añade `rel="noopener noreferrer"`.
- `sami-whiteboard` valida todo lo que importa (archivo JSON, portapapeles, `localStorage`, `value` y `setElements()`) con `sanitizeElements()`:
  - descarta tipos y propiedades desconocidos;
  - fuerza números finitos y acota textos y elementos;
  - limpia colores (sin `url()`) y solo admite imágenes seguras;
  - rechaza archivos de más de 20 MB.
- `sami-event-form` cuenta los caracteres de la descripción en un documento inerte.
- Exportación CSV: también se neutralizan las celdas que empiezan con tabulación o retorno de carro.
- Campos:
  - `sami-text-field`: `maxlength`, `minlength`, `pattern`, `inputmode` y `check-spelling`. Con `type` email, url, tel o password apaga el corrector y las mayúsculas automáticas, y elige el teclado móvil.
  - `sami-password-field`: `max-length` (128 por defecto) y `autocorrect="off"`.
  - `sami-promo-code`, `sami-search-field`, `sami-command-palette` y `sami-chips-input` tienen longitud acotada.
- Las demos llevan una CSP en `<meta>`, `referrer` estricto y `noscript`.

### Idiomas
- Portugués (`pt`) completo: 1123 claves, las mismas en los tres idiomas. `amountInWords()` escribe importes en portugués.
- `setLocale()` cambia `<html lang>` y vuelve a pintar todos los componentes. `registerDictionary()` añade idiomas o cambia textos, y `availableLocales()` los lista. Se exportan `t`, `getLocale`, `setLocale`, `LOCALES`, `LOCALE_NAMES`, `amountInWords` y `numberToWords`.
- Textos que estaban fijos en español ahora se traducen:
  - las descripciones accesibles de `sami-chart`;
  - el estado de `sami-avatar`;
  - las unidades de `sami-countdown`;
  - las etiquetas de `sami-payment-card`;
  - la tecla Mayús/Shift en los atajos de `sami-whiteboard`.
- Las demos (panel y galería) están en español, inglés y portugués. `?lang=en|pt` enlaza a cada versión.

### SEO y compatibilidad
- Las demos llevan:
  - descripción, `canonical`, `hreflang` es/en/pt/x-default, Open Graph y Twitter con imagen de 1200×630 (`demo/img/sami-og.png`), y JSON-LD;
  - `robots.txt`, `manifest.webmanifest` y `llms.txt`;
  - título y descripción por vista e idioma.
- `npm run seo -- --site https://…` genera `sitemap.xml` con alternativas por idioma, añade `Sitemap:` a `robots.txt` y convierte en absolutas las URL de `canonical`, `hreflang` y `og:*`.
- CSS con respaldo para navegadores antiguos:
  - 27 `color-mix()` con color sólido previo;
  - 40 `inset` con `top/right/bottom/left`;
  - 2 `dvh` con `vh`;
  - `@supports` en las variables con `color-mix()`.
- `loading="lazy"` y `decoding="async"` en avatares e imágenes de comentarios, contactos, entradas y repartidores.
- Documentación nueva en `docs/`: guía de inicio, idiomas, seguridad, SEO y compatibilidad por motor de renderizado. Se copia a `www/docs` y se incluye en el paquete npm.

### Cambio de comportamiento
- `sami-app-shell` ya no necesita `storage-key` cuando su barra es `sami-app-sidebar`: el estado lo guarda la barra.
- Galería: las clases `g-*`, `cat-*` y los ids `h-*` pasan a `sami-gallery-*`; en las demos, `js-*` pasa a `sami-demo-*`.
- `sami-segmented` puede encoger dentro de filas flexibles (`min-width: 0`): los botones se desplazan dentro en vez de ensanchar la página.
- `sami-tbl-wrap` es `position: relative`, así lo posicionado de la tabla (etiquetas ocultas de casillas…) no desborda la página.
- `sami-select` ya no usa el `<select>` nativo: abre una lista propia con el estilo de SAMI (igual en todos los navegadores y en tema oscuro), con teclado completo (flechas, Inicio/Fin, Re Pág/Av Pág, escribir para saltar, Esc) y el patrón «combobox de solo selección» de WAI-ARIA. Las opciones admiten `description` e `icon`. Para volver al nativo, `native`. Nuevo método `setFocus()`.
- `sami-calendar`: `start-hour` y `end-hour` pasan de 7/21 a 0/24 por defecto (la rejilla abre desplazada al horario laboral). Pásalos explícitamente para conservar la rejilla corta.

### Nuevo
- `sami-app-sidebar`: la barra lateral completa como componente (ver el readme), con 4 anchos (`sm` 232, `md` 272, `lg` 312, `xl` 352 px) o px, `resizable`, `collapsible`, `variant` `dark`/`light` y `storage-key`. Contraída, pasa `collapsed` a `sami-nav` y `compact` a `sami-usage-card`, así nada queda recortado.
- `sami-usage-card`: `compact` (anillo de 48 px con el porcentaje).
- `sami-code-snippet`: código con resaltado, pestañas, copiar, `collapsible` y `format`. La galería trae 80 bloques «Cómo usarlo» (generados con `npm run gallery:snippets`), un bloque «Empieza en un minuto», y cada página del panel muestra su código.
- `sami-language-switcher`: selector de idioma es/en/pt.
- Pizarra renovada (`sami-whiteboard`):
  - 10 figuras desde un selector (rectángulo, píldora, elipse, rombo, triángulo, hexágono, paralelogramo, cilindro, estrella y globo), marcos que mueven su contenido, imágenes (botón, pegar o soltar; se reducen a 1600 px), resaltador y puntero láser.
  - Conectores enganchados a las figuras: las siguen al moverlas o redimensionarlas; recorrido recto, en ángulo o curvo; puntas en cada extremo (flecha, triángulo, punto, barra) y etiqueta. Los «+» alrededor de una figura crean otra conectada con un clic o conectan al arrastrar.
  - Estilo: 11 colores de trazo y de relleno más uno propio, grosor, tipo de línea, opacidad, esquinas, fuente (normal, a mano, código), tamaño y alineación del texto.
  - Organizar: 8 asas y escalado de varios elementos, guías inteligentes y ajuste a la cuadrícula (Alt lo desactiva), traer al frente o al fondo, alinear, repartir, agrupar (Ctrl+G) y bloquear (Ctrl+Mayús+L); menú contextual.
  - Copiar, cortar y pegar (también entre pizarras y texto o imágenes del sistema), plantillas (flujo, mapa mental, kanban, retrospectiva, FODA; método `insertTemplate()`), minimapa, pantalla completa, ajustar a la selección (Mayús+2), Tab recorre los elementos y «?» abre los atajos.
  - La exportación SVG/PNG resuelve los colores del tema; nuevo «Copiar como imagen». La lógica geométrica vive en `utils/whiteboard.ts` (con pruebas).
- `sami-app-shell`: `collapsed` reduce el rail a 64 px en escritorio, `storage-key` lo recuerda y `toggleCollapsed()` / `samiCollapse` lo controlan. Si el rail lleva una barra `.sami-sidebar`, el shell le pasa el estado (y `collapsed` a su `sami-nav`); un botón con `data-shell-collapse` lo alterna. Token `--sami-rail-collapsed`; `sami-fab` y `sami-cookie-consent` siguen al rail contraído.
- `.sami-sidebar__extra` (contenido entre cuerpo y pie que se oculta al contraer) y `.sami-sidebar__logo--soft`.
- `sami-pricing`: `current` (plan actual con el botón desactivado e insignia «Tu plan») y `priceLabel` («A medida»).
- `sami-cart`: `hide-summary` para mostrar el resumen aparte. `sami-price-breakdown`: `value` en una línea muestra texto en lugar del importe («Se calcula después»). `sami-product-card`: `notify-label` + `samiNotify` para «Avísame» en productos agotados.
- 24 iconos nuevos (pizarra y organización): `shapes`, `frame`, `highlighter`, `laser-pointer`, `layout-template`, `keyboard`, `kanban`, `group`, `ungroup`, `lock-open`, `bring-to-front`, `send-to-back`, `align-*-vertical`/`-horizontal` (6), `distribute-horizontal`, `distribute-vertical`, `route-straight`, `route-elbow`, `spline`, `grid-3x3` (253 en total).
- Demo: la barra lateral usa el patrón «Barras laterales y menús» (`.sami-sidebar` con selector de espacio, botón para contraer, `sami-nav`, uso del plan y menú de ayuda). El menú se reordena (áreas del negocio primero; «Herramientas y documentos» une pizarra, convertidor, multimedia y exportación; luego plantillas por sector). Suscripción y Precios usan `sami-pricing`; el flujo de compra, `sami-cart` + `sami-promo-code` + `sami-price-breakdown`; la vitrina, `sami-product-card`; los contadores de cabecera, `sami-facts`.
- Pedidos, ofertas y finanzas (vistos en sitios de delivery, cupones, inmuebles y casas de cambio):
  - `sami-store-card`: local con logo, cocina, valoración, tiempo y costo de envío, pedido mínimo, promoción y estado (cerrado con `opens-at`).
  - `sami-product-card`: producto vertical u horizontal con descuento, etiquetas, vendidos, cuenta atrás (`ends-at`), agotado y acción `stepper` o `button` (`samiAdd`, `samiOpen`).
  - `sami-product-options`: grupos de opciones `single`, `multi` y `quantity` con mínimos y máximos, precios extra, notas y cantidad; valida y emite `samiSubmit` con resumen y total.
  - `sami-cart`: carrito con cantidades, envío, meta de envío gratis, tarifa de servicio, pedido mínimo, cupón (`promo` + `promo-validate`) y `hide-checkout` para un pedido ya hecho.
  - `sami-coupon`, `sami-promo-code` (validador síncrono o asíncrono, `collapsed`) y `sami-quantity-stepper` (−/+, `collapsible` empieza como «Agregar»).
  - `sami-order-tracker`: pasos del pedido, hora estimada y repartidor con llamar y escribir.
  - `sami-currency-converter`: compra y venta, ahorro frente al banco, intercambio de monedas, cupón y cuenta atrás de la tasa.
  - `sami-loan-calculator`: cuota con sistema francés, cuota inicial, plazo, seguro, cronograma por año y varias monedas (`currencies` como lista o JSON).
  - `sami-facts` (`inline`, `tiles`, `list`), `sami-contact-card` (teléfono oculto hasta pedirlo, WhatsApp, correo) y `sami-share` (botones, popover o el menú nativo del sistema).
  - `sami-pricing`: planes con facturación mensual o anual, plan destacado y usuarios por plan.
- Aprendizaje, eventos y herramientas (vistos en plataformas de cursos, venta de entradas, video, pizarras y conversores):
  - `sami-course-card`, `sami-curriculum` (módulos, lecciones con estado y avance) y `sami-quiz` (una o varias respuestas y verdadero/falso, con explicación, nota mínima y reintento).
  - `sami-comments`: comentarios con respuestas, me gusta, fijados, orden y caja para escribir.
  - `sami-video-card`: miniatura con duración, avance y «en vivo».
  - `sami-event-card`, `sami-ticket` (entrada con QR), `sami-seat-map` (zonas, ocupados, accesibles, teclado con flechas) y `sami-ticket-selector` (tipos de entrada, cargos, disponibilidad y límites).
  - `sami-whiteboard`: pizarra con selección, mano, lápiz, rectángulo, elipse, rombo, flecha, línea, texto, notas y borrador; zoom, deshacer y rehacer, guardado en `storage-key` y exportación a PNG, SVG o JSON. Diseño propio con los tokens de SAMI.
  - `sami-file-converter`: convierte en el navegador PDF, imágenes, Word, Excel, CSV, JSON, Markdown, HTML y TXT entre sí; une imágenes en un PDF y descarga todo en ZIP. Detrás está `convertFile()` (exportado), con `registerConverter()` y `registerPdfEngine()` para sumar formatos. PDF a imagen página por página necesita pdf.js; sin él se extraen las fotos JPEG del PDF.
  - `sami-fab` (botón flotante con menú de acciones o «Volver arriba») y `sami-cookie-consent` (aviso con categorías que se recuerda).
- 7 iconos para la pizarra: `mouse-pointer`, `hand`, `square`, `circle`, `diamond`, `type`, `eraser` (229 en total entonces).
- Demo: `#/comida` (locales, menú, carrito y seguimiento), `#/cupones`, `#/inmuebles`, `#/cambio`, `#/cursos`, `#/entradas`, `#/video`, `#/pizarra`, `#/convertidor` y `#/marca`. La galería de componentes suma «Pedidos, ofertas y finanzas» y «Aprendizaje, eventos y herramientas».
- Viajes y reservas (vistos en sitios de reservas de alojamiento, vuelos e inmuebles y en las maquetas de catálogo turístico):
  - `sami-search-bar` + `sami-search-field`: buscador en píldora con segmentos (destino, fechas, huéspedes…) que abren su panel y pasan al siguiente al elegir; en móvil se apila. `panel-width` fija el ancho del panel (los calendarios lo necesitan).
  - `sami-range-calendar`: dos meses para elegir llegada y salida, con noches, precio por día (`prices`, en la moneda de `currency`), días no disponibles (`disabled-dates`), `min-nights`/`max-nights` y fechas flexibles (`flexible`).
  - `sami-guest-picker`: adultos, niños, bebés y mascotas con −/+ y límites.
  - `sami-listing-card`: tarjeta de alojamiento o experiencia con carrusel de fotos, favorito, insignia, valoración y precio por noche o total.
  - `sami-favorite-button`: corazón «Guardar» con `aria-pressed` y evento `samiChange`.
  - `sami-review-score`: nota numérica (9,1 «Fantástico») sobre 10 o 5, en línea o en dos líneas, con número de opiniones.
  - `sami-rating-breakdown`: reparto de valoraciones por estrellas (objeto o lista de 5 a 1) y notas por categoría.
  - `sami-price-breakdown`: desglose de precio (noches × tarifa, tasas, descuentos) con total y nota.
  - `sami-amenities`: servicios con icono; los no disponibles van al final tachados; «Mostrar los N servicios» abre un modal agrupado.
  - `sami-category-nav`: fila de categorías con icono que se desplaza con flechas; enlazado con `ngModel` y `v-model`.
  - `sami-filter-pill`: filtro en píldora con contador y panel propio (`samiApply` / `samiClear`), o conmutable (`toggle`).
  - `sami-facet`: grupo de filtros con casillas o radios, recuento por opción y «Ver más»; enlazado con `ngModel` y `v-model`.
  - `sami-itinerary`: itinerario por días con horas, tipo (vuelo, hotel, actividad…), precio y totales; `editable` añade quitar y editar (`samiItemAction`, `samiEdit`, `samiAdd`).
  - `sami-locale-picker`: país, idioma y moneda en un panel; enlazado con `ngModel` y `v-model`.
- `sami-arrange`: área en la que cualquier contenido se reordena arrastrándolo (ratón, táctil o lápiz) o con teclado. Varias áreas con el mismo `group` intercambian piezas (p. ej. barra superior, cuerpo y barra inferior); solo se arrastra con `editing` (sin él, el diseño queda fijo); `storage-key` guarda el orden; `layout` `stack`, `row`, `grid` o `none`, y `data-span` (2, 3 o `full`) en rejilla según el ancho del área. Métodos `getOrder()`, `setOrder()`, `move()` y `reset()`; evento `samiChange`.
- `sami-tour`: recorridos guiados y popovers navegables («Novedades»): pasos con título, texto, imagen opcional, puntos y Anterior/Siguiente, anclados a un elemento (`target`) o centrados, `variant` `accent` (globo azul de anuncio) o `surface`, resaltado opcional (`spotlight`), ←/→ y Esc; `storage-key` y `auto-start` lo muestran una sola vez.
- Alertas:
  - `sami-banner`: aviso de ancho completo (`tone` `info`, `success`, `warning`, `danger`, `accent`, `neutral`; `variant` `soft` o `solid`), con acción, `sticky` y cierre que se recuerda (`storage-key`).
  - `sami-alert-dialog`: diálogo de alerta con icono y tono, «escribe X para confirmar» (`confirm-text`), cierre automático con cuenta atrás (`auto-close`), `loading` y `persistent`.
- Multimedia, exportación e imágenes:
  - `sami-media-player`: reproductor de audio (con carátula) o vídeo, con capítulos, subtítulos, velocidad, anterior/siguiente y teclado.
  - `sami-compare-slider`: comparar antes y después con un tirador (ratón, táctil o teclado).
  - `sami-image-zoom`: foto de producto con lupa al pasar, miniaturas y vista a pantalla completa.
  - `sami-image-cropper`: recortar imagen con proporciones, giro y volteo; devuelve el recorte (`outputType`, `outputWidth`, `quality`).
  - `sami-export-button`: exporta una tabla (`target`) o `rows`/`columns` a Excel (`xlsx`), CSV, PDF y Word (`docx`), sin librerías externas.
  - `sami-qr-code`: código QR en SVG (`level`, `size`, `margin`).
  - `sami-invoice`: comprobante (boleta o factura) en A4 o ticket de 80 mm, con impuestos, importe en letras y QR.
- `sami-map`: marcadores en píldora con precio (`variant: 'pill'`).
- `moneyFormat(currency, opciones)` en `utils/format`: si el idioma no lleva región, usa la del país de la moneda, y así PEN se muestra «S/ 180» y no «PEN 180».
- 31 iconos de viajes y servicios: `ticket`, `utensils`, `wifi`, `car`, `mountain`, `waves`, `tree-pine`, `coffee`, `tv`, `snowflake`, `flame`, `bath`, `square-parking`, `paw-print`, `compass`, `camera`, `shield-check`, `sliders-horizontal`, `bus`, `ship`, `landmark`, `tent`, `palmtree`, `washing-machine`, `dumbbell`, `baby`, `cigarette-off`, `accessibility`, `key-round`, `hand-coins` y `route` (222 en total).
- Textos en español e inglés para todo lo anterior.
- Demo:
  - «Norte Viajes» (marca y datos ficticios): `#/viajes` (buscador, categorías, ofertas y recorrido de novedades), `#/viajes/resultados` (filtros, lista o mapa con precios), `#/viajes/detalle?id=…` (fotos, servicios, opiniones, calendario y reserva) y `#/viajes/itinerario` (itinerario, reservas y pago).
  - `#/diseno/organizar`: barra superior, cuerpo y barra inferior que se reordenan arrastrando y se guardan.
  - `#/alertas`: banners, diálogos de alerta, avisos en línea, notificaciones y recorridos.
  - `#/multimedia/sliders`, `#/multimedia/musica`, `#/multimedia/video` y `#/multimedia/imagenes`.
  - `#/exportar`, `#/exportar/excel`, `#/exportar/word` y `#/exportar/pdf`.
  - La boleta y la factura de `#/comprobantes` usan `sami-invoice` y `sami-qr-code`.
  - La galería suma la categoría «Viajes y reservas» y las tarjetas de organizar, banner, diálogo de alerta y recorrido.
- Campos nuevos, enlazados con `ngModel` y `v-model`:
  - `sami-number-field`: número con botones −/+, flechas, `min`/`max`/`step`, `prefix-text`/`suffix-text` y `value-format`.
  - `sami-time-slots`: elegir día y hora libre para reservas (`from`, `to`, `interval`, `taken`, `closed-days`, `days`); valor `AAAA-MM-DDTHH:MM`.
  - `sami-weekly-hours`: horario semanal por días con varios tramos (`max-ranges`, `default-range`, `step`); valor en JSON.
- Componentes de pantalla y comercio:
  - `sami-auth-layout`: pantalla de acceso en tarjeta o dividida, con slots `logo`, `aside` y `footer`, e icono de estado;
  - `sami-preview-frame`: marco de vista previa de escritorio o móvil;
  - `sami-divider`: separador horizontal o vertical, con texto opcional;
  - `sami-countdown`: cuenta atrás accesible (`role="timer"`, evento `samiEnd`);
  - `sami-payment-card`: tarjeta bancaria ilustrada con reverso, temas y estado congelada.
- `sami-transfer`: lista de transferencia. Dos listas con casillas, «seleccionar todo», contador y filtro sin acentos, y flechas para pasar elementos de una a otra (doble clic pasa uno suelto). Opciones con `description` y `disabled`, `source-label`/`target-label`, `height`, `hint`/`error`, `name` para formularios nativos y evento `samiChange` con la lista de la derecha. Enlazado con `ngModel` y `v-model`. Por debajo de 520 px de contenedor, las listas se apilan.
- Piezas del armazón, que toman los colores de la barra lateral (`sami-app-shell` o `.sami-sidebar`) y también sirven sobre superficies claras:
  - `sami-brand`: logotipo (slot `logo`, o iniciales), nombre, segunda línea y enlace;
  - `sami-usage-card`: consumo de un plan o una cuota, con barra (`tone="auto"` pasa a ámbar y rojo cerca del límite), enlace para ampliar y slot para contenido extra;
  - `sami-account-button`: botón de la cuenta (avatar con estado, nombre, cargo y flecha) para usar como `slot="trigger"` de `sami-popover`; por debajo de 900 px, o con `compact`, solo el avatar.
- `sami-app-shell` al imprimir: oculta la barra lateral, la barra superior y el pie, y quita el relleno del contenido.
- `sami-data-table`:
  - celdas editables (columna `editable: true | 'text' | 'number' | 'select'` con `options`; evento `samiCellEdit`);
  - carga continua (`infinite`, `has-more`, evento `samiLoadMore`).
- `sami-chart`: `type="polar"` y gráfico combinado de barras y líneas (serie con `type: 'line'` dentro de `type="bar"`).
- Formatos `time` (570 → 09:30) y `duration` (90 → 1 h 30 min) en `value-format` y `formatValue`.
- 32 iconos: `mic`, `bot`, `database`, `server`, `key`, `bookmark`, `megaphone`, `stethoscope`, `pill`, `bed`, `cloud`, `hash`, `newspaper`, `calendar-check`, `clipboard`, `cpu`, `workflow`, `wand`, `headphones`, `film`, `music`, `building`, `plane`, `flask`, `scan`, `history`, `log-in`, `sticky-note`, `wrench`, `gauge`, `monitor` y `smartphone`.
- Demo, en SAMI Suite (diseño y datos propios, ficticios):
  - Menú en 14 grupos con unas 300 páginas nuevas.
  - 91 entidades con lista y ficha de detalle, que incluyen filtros, alta, cambio de estado, exportación, registros relacionados y anterior/siguiente. Cubren:
    - ventas, CRM, facturación, catálogo y logística;
    - salud y personas;
    - proyectos y accesos;
    - sistema, IA, marketing y soporte.
  - Paneles de IA, BI, tiempo real, viajes, CRM, inversiones, personas y médico.
  - Aplicaciones:
    - salud: recepción, flujo de pacientes, telemedicina, urgencias y camas;
    - personas y trabajo: turnos, selección, desempeño y tablero;
    - comunicación: chat, correo, videollamada y llamada;
    - finanzas y conciliación;
    - IA: generadores, constructor de agentes y de flujos, modo revisión con teclado y asistente;
    - marketing: planificador, editor de publicaciones y de páginas;
    - productividad: archivos, notas y marcadores.
  - Pantallas:
    - 11 de acceso (inicio de sesión, registro, recuperación, dos pasos, enlace mágico, SSO, bloqueo…), cada una en estilo tarjeta o dividido y en vista de escritorio o móvil;
    - precios, búsqueda, historial, próximamente, lanzamiento, mantenimiento, 404 y 500.
  - 49 páginas de componentes en uso: interfaz, formularios (fechas y horas incluidas), tablas y gráficos.
  - Sección de pagos (`#/pagos`, pago y tarjetas).
  - Todas las páginas de la demo se montan con componentes y clases de SAMI (`sami-panel`, `sami-grid`, `sami-hstack`/`sami-vstack`, `sami-tbl`, `sami-auth-layout`…): desaparecen unas 630 reglas `demo-*` propias de `index.html`; la marca, el uso del plan y el botón de la cuenta pasan a `sami-brand`, `sami-usage-card` y `sami-account-button`, así que `index.html` ya no tiene ninguna clase `demo-*`.
  - Boletas y facturas (`#/comprobantes`):
    - lista con pestañas y estados;
    - vista del comprobante en A4 (y ticket de 80 mm para boletas), con importe en letras, QR, impresión, envío por correo y anulación;
    - emisión con validación de RUC y DNI, IGV del 18 % y vista previa en vivo.
    - Empresa, RUC, DNI y clientes son ficticios.
  - Página «Lista de transferencia» (`#/formularios/transferencia`): columnas de un informe, miembros de un equipo y permisos de un rol.
- `sami-date-picker`: `type="month"` elige un mes (`2026-03`, o un rango `2026-01/2026-06` con `range`) en una rejilla de 12 meses; sustituye al `input type="month"` nativo. Nuevo método `setFocus()`.
- `window.sami`: todas las funciones de la librería para HTML plano (`toast`, `confirm`, `alert`, `formatValue`, `formatDelta`, `relativeTime`, `plural`, `initials`, `passwordStrength`, `sanitizeHtml`, `parseTime`, `contrastRatio`, `readableInk`, `registerIcons`, `iconNames`, `getLocale`). Los globales anteriores (`samiToast`, `samiConfirm`…) siguen funcionando.
- Iconos `tag`, `truck`, `store`, `receipt`, `percent`, `gift`, `message-square`, `thumbs-up`, `printer`, `zap` y `barcode` (134 en total).
- `sami-navbar` también se contrae según el ancho de su contenedor (`container-type`), no solo el de la ventana: sirve en vistas previas y paneles estrechos.
- Demo: la app pasa a llamarse **SAMI Suite** y suma una tienda online completa (resumen, productos, editor de producto, inventario, promociones, reseñas, flujo de compra y vitrina con vista móvil) y la sección «Desarrolladores» con el catálogo de iconos y las funciones de la librería. Los campos de mes y fecha del dashboard usan `sami-date-picker`.
: formulario de reunión al estilo de Teams (título obligatorio, asistentes, fecha, inicio y fin con duración, «Todo el día», zona horaria, repetición con fecha de fin, ubicación y reunión en línea, opciones —mostrar como, aviso, color, privado— y descripción con `sami-rich-text`). Métodos `validate`, `getValue`, `submit` y `reset`; evento `samiSubmit`; slot `notice`.
- Repeticiones (`utils/recurrence`): diaria, días laborables, semanal, mensual, mensual relativa («el segundo sábado»), anual y anual relativa, con `recurrenceEnd`. `sami-calendar` expande las series en el rango visible (`recurrence`, `recurrenceEnd`, `seriesId`); las repeticiones no se arrastran.
- `sami-chips-input`: `type="person"` con sugerencias (`options`, combobox con teclado), avatar en cada chip y error si no es una persona ni un correo; `hide-label`.
- `sami-map`: formas (`shapes`: rutas, polígonos y círculos con distancia, área o radio en su ficha y lista para lectores de pantalla), estilos `map-style` (`standard`, `gray`, `muted`), marcadores arrastrables (`draggable`, también con Alt + flechas), `pin-mode` para colocar un pin al pulsar, mapa estático (`interactive="false"`) y eventos `samiMapClick`, `samiMarkerMove` y `samiShapeClick`.
- Demo:
  - La galería se ordena en siete categorías con índice fijo; la sección «Mapas» muestra estilos, ruta, zonas, pin y tarjeta con mapa estático.
  - Páginas nuevas `#/tareas`, `#/medios`, `#/sedes`, `#/conocimiento` y `#/seguridad`.
  - El calendario de la galería y el de `#/calendario` crean y editan reuniones con `sami-event-form`.
- Maquetación con prefijo `sami-`: contenedores, filas y 12 columnas responsive (`sami-row`, `sami-col-md-6`, separaciones `sami-g-N`), CSS Grid (`sami-grid-cols-N`), pilas, proporciones (`sami-ratio-16x9`) y utilidades de visualización, flex, espaciado, tamaño, posición, texto, color, bordes, sombras y opacidad (`global/layout.scss`).
- Tipografía y contenido (`global/content.scss`): `sami-display-*`, `sami-heading-*`, `sami-lead`, `sami-eyebrow`, `sami-blockquote`, `sami-code`/`sami-pre`, listas, imágenes, `sami-prose` y tablas simples `sami-tbl`.
- Campos: `sami-input-group`, afijos (`prefix-text`, `suffix-text`) y etiqueta flotante (`floating`) en `sami-text-field`; `sami-password-field` con mostrar/ocultar, medidor de fuerza y requisitos (`passwordStrength` exportada).
- Componentes: `sami-spinner`, `sami-close-button`, `sami-toggle-button`, `sami-collapse`, `sami-list-group`, `sami-nav-overflow` (menú «Más» automático), `sami-scrollspy`, `sami-navbar` y `sami-map` (mapa de teselas con marcadores, ficha, escala, ubicación, pellizco y teclado; `utils/geo`).
- `sami-modal`: tamaño `2xl`, `fullscreen-below`, `tone` (`danger` usa `role="alertdialog"`), `icon`, `hide-close` y evento cancelable `samiRequestClose`. Nuevos `confirmDialog` y `alertDialog` (también `window.samiConfirm` / `window.samiAlert`).
- `sami-calendar` al estilo de Teams: vistas día, semana laboral, semana, mes y agenda; horario laboral, franjas configurables, zona horaria, ficha rápida (`peek`) con «Unirse», ubicación, organizador y asistentes; estados «mostrar como», recurrente, cancelado y privado; arrastrar para crear (`samiRangeSelect`), mover y estirar (`editable`, `samiEventChange` cancelable, también con Alt + flechas); minicalendario en el título y slot `actions`.
- Mejoras:
  - `sami-rich-text`: código en línea y bloque, separador, atajos de Markdown, recuento de palabras y `readonly`.
  - `sami-color-picker`: panel de saturación/brillo y tono, cuentagotas y `show-contrast`.
  - `sami-rating`: medias estrellas (`precision`), nombres de nivel (`labels`) e `icon="heart"`.
  - `sami-tree`: búsqueda con resaltado (`filterable`), casillas tri-estado (`checkable`) y carga diferida (`lazy`, `samiLoad`).
  - `sami-carousel`: `peek`, progreso del pase automático en el punto actual y ←/→.
  - `sami-chart`: resaltar una serie desde la leyenda y `show-values` en el mapa de calor.
  - `sami-data-table`: ajustar columna al contenido (doble clic o Intro), `column-toggle` y `persist-key`.
  - Arrastre táctil: `press-delay` en kanban y sortable, aro de progreso durante la pulsación y desplazamiento automático continuo en horizontal y vertical.
- Enlace a formularios para `sami-password-field` y `sami-list-group`.
- Demo: secciones de navegación, modales, campos, listas, índice, mapa y maquetación; calendario de la galería y de `#/calendario` con las funciones nuevas.
- Tarjetas (`global/cards.scss`): estructura (`sami-panel--flush`, `__media`, `__body`, `__foot`…) y variantes horizontal, sobre imagen, enlace completo, atenuada, elevada, discontinua, seleccionada y con franja de estado.
- Barras laterales: contenedor `.sami-sidebar` (`global/sidebar.scss`) con cabecera, cuerpo y pie, variante clara y contraída; `sami-nav` con `variant="light"` y `collapsed` (iconos con tooltip y submenús en un menú lateral).
- Menús: `sami-menu-item` con `type="checkbox"` / `type="radio"` (`group`), `checked` y `current`; `sami-popover` con `placement` `top-start`, `top-end` y `right-start`; `sami-tooltip` con `describe`.
- `sami-lightbox`: `captions` y `max` («+N» en la última miniatura).
- Iconos `panel-left`, `panel-left-close`, `panel-left-open` y `archive`.
- Demo: secciones «Tarjetas» y «Barras laterales y menús»; las imágenes de ejemplo ya no llevan texto incrustado.
- Specs: 81 suites, 266 pruebas.
- Campos: `sami-time-picker` (hora con lista propia y escritura libre: `930`, `21h`, `9 pm`), `sami-rating` (estrellas, `clearable`, media en solo lectura), `sami-color-picker` (muestras, color propio y hexadecimal) y `sami-rich-text` (editor con barra configurable, enlaces con Ctrl/⌘ K y HTML siempre saneado).
- Navegación y contenido: `sami-tree` (treeview de ARIA, variante `files`) y `sami-carousel` (scroll-snap, varias por vista, autoplay con pausa).
- Campos: `sami-combobox` (búsqueda, grupos, selección múltiple con chips), `sami-date-picker` (fecha o rango, teclado completo), `sami-range` (simple o doble), `sami-otp-input` y `sami-chip-group`.
- Acciones: `sami-button-group`, `sami-copy-button` y `sami-avatar-group`.
- Tableros y aplicaciones: `sami-sortable` (listas reordenables, también entre listas), `sami-kanban`, `sami-calendar` (mes y agenda), `sami-lightbox`, `sami-chat` y `sami-bottom-nav`.
- Arrastre con Pointer Events compartido (`utils/drag`): ratón, táctil y lápiz, desplazamiento automático y alternativa completa con teclado.
- Utilidades `utils/time` (`parseTime`), `utils/color` (normalizar hex, contraste) y `utils/sanitize` (`sanitizeHtml`, exportada en el paquete).
- Utilidades `utils/date` (cuadrícula del mes, sumar días/meses sin desbordar, formato) y `utils/position` (paneles flotantes que se voltean si no caben).
- Variantes nuevas:
  - `sami-chart`: `pie`, `scatter`, `gauge`, `radar`, `heatmap` y barras `horizontal`, con títulos de eje.
  - `sami-calendar`: vista `week` con rejilla por horas, fila "Todo el día", eventos solapados en carriles y línea de la hora actual (`start-hour`, `end-hour`).
  - `sami-popover`: `anchor` para alinear el panel con un ancestro (botón dividido).
  - `sami-data-table`: `striped`, `bordered`, `selectable` (con `samiSelectionChange`) y `resizable` (ratón y teclado, con `samiColumnResize`).
  - `sami-progress`: `size`, `striped`, `animated`, `indeterminate` y `segments`.
  - `sami-drawer`: `side="top"` y `"bottom"`. `sami-modal`: `size="xl"` y `"fullscreen"`.
  - `sami-tabs`: `orientation="vertical"`. `sami-breadcrumbs`: `separator`.
  - `sami-alert`: `variant` (`soft`, `outline`, `solid`). `sami-tooltip`: `placement` `left` y `right`.
  - `sami-button`: `shape` (`pill`, `circle`). `sami-badge`: `shape="square"`. `sami-checkbox`: `hide-label`.
- Enlace a formularios (`ngModel`, `v-model`) para combobox, date-picker, time-picker, color-picker, rating, rich-text, chip-group, range y otp-input.
- Unos 25 iconos más (grip-vertical, image, paperclip, bold, italic, list-ordered, quote, play, pause, folder-open, palette…).
- Arrastre táctil: mantener pulsada una tarjeta 300 ms la levanta y desde ahí la página deja de desplazarse; un deslizamiento rápido sigue desplazando la página. El asa ⠿ arrastra al momento.
- Demo: páginas `#/pipeline` (kanban con alta y detalle de oportunidades) y `#/calendario`; el chat de `#/mensajes` usa `sami-chat`. La galería de componentes muestra todo lo nuevo.

### Arreglado
- Tarjetas `.sami-panel` en fila (`sami-hstack`, `sami-d-flex`, `sami-grid`…): el penúltimo hijo recibía un margen inferior y quedaba desalineado.
- Demo: el router tomaba `?id=…` del hash como parte de la ruta.
- `sami-navbar`: el menú de la cuenta quedaba debajo de la barra de la tienda.
- `sami-input-group`: el campo y el botón no quedaban alineados.
- Demo, vitrina:
  - elegir o quitar un producto mostraba 2 o 3 avisos en lugar de uno (se registraban oyentes repetidos);
  - el carrito no llevaba a ninguna página;
  - el selector de categoría quedaba bajo la tarjeta.
- Demo: en móvil (390 px), filtros, pestañas, bloques de código y fichas de detalle desbordaban la página.
- `sami-topbar` y `sami-navbar` translúcida: su `backdrop-filter` hacía de bloque contenedor de los paneles `position: fixed`, y los menús de la barra (p. ej. el de la cuenta) se abrían desplazados o fuera de la pantalla. El desenfoque va ahora en una capa aparte.
- Demo: los contadores de mensajes y notificaciones tapaban los iconos de la barra superior.
- Campos de texto: medían 2 px más que los botones y el grupo campo + botón no quedaba alineado. Ahora miden 36 px (30 px en `size="sm"`).
- `sami-dropdown` (heredado) usaba un `sami-list-group` que no existía; ahora usa el nuevo componente.
- `sami-avatar-group`: los avatares se veían pequeños y el aro se cortaba. Ahora miden 36 px por defecto, el aro rodea cada avatar, el "+N" es redondo y el grupo ocupa una sola fila.
- Botón dividido en `sami-button-group`: el menú se abre alineado bajo el grupo entero y con su ancho.
- `sami-checkbox` con `error`: la casilla se pone roja también al marcarla.
- `sami-button-group`: el menú del botón dividido quedaba debajo de los botones siguientes.
- `sami-avatar-group`: los avatares se solapaban demasiado; ahora se solapan menos y el aro mide 3 px.
- `sami-file-upload`: solo el botón central abría el selector; ahora toda la zona.
- `sami-list-group`: el borde se cortaba en las esquinas, y el anillo de foco aparecía también al hacer clic (ahora solo con teclado).
- `sami-text-field`: los afijos, la etiqueta flotante y `sami-input-group` se movieron a los estilos del componente; el modo `--watch` no recompilaba el parcial global y los mostraba sin estilo.
- `sami-calendar`: la hora de fin mostraba el mínimo de dibujo (20 min) en vez de la real; los títulos se ocultaban en carriles estrechos.
- `sami-navbar`: en móviles de 390 px el botón de menú se salía de la pantalla; ahora el nombre de la marca se recorta.
- Las etiquetas del eje X en barras horizontales estrechas ya no se superponen: se reducen o se alternan.
- Un texto oculto para lectores de pantalla dentro de tablas y tableros con scroll horizontal ensanchaba la página en móvil.

## 0.1.0 (deprecada, no publicada: sus cambios llegan con la 1.0.0)

### Cambio incompatible
- Los componentes ya no importan `global/base.scss` cada uno. Hay que cargar `dist/sami/sami.css` una vez en la página. Antes, cada componente repetía las utilidades globales en su CSS.

### Nuevo
- Sistema de tokens `--sami-*` con tema claro/oscuro (`prefers-color-scheme` o `data-theme`), escala de espaciado, radios, movimiento, sombras y paleta de series para gráficos.
- Capa base opt-in `.sami-body`, campos compartidos (`.sami-field`), texturas (`sami-texture-grain|dots|grid|hatch`) y utilidades de layout.
- Componentes: app-shell, nav, topbar, page-header, command-palette, stat, chart, data-table, report-card, button, badge, avatar, kbd, skeleton, progress, theme-toggle, text-field, select, chips-input, segmented, popover, menu-item, modal, toaster, pagination, empty-state.
- `sami-icon` con registro de iconos de trazo (`name`) y `registerIcons()`; se mantiene el modo anterior.
- Utilidades exportadas: `toast`, `showToast`, `registerIcons`, `formatValue`, `formatDelta`, `relativeTime`, entre otras; i18n `es`/`en` según `<html lang>`.
- Componentes de formulario: `sami-checkbox`, `sami-switch`, `sami-radio-group`, `sami-textarea`, `sami-file-upload` y `sami-stepper`.
- Navegación y contenido: `sami-tabs`, `sami-breadcrumbs`, `sami-accordion` / `sami-accordion-item` y `sami-timeline`.
- Avisos y capas: `sami-alert`, `sami-tooltip` y `sami-drawer` (offcanvas).
- Envoltorios generados para React, Angular (con `ngModel`) y Vue 3 (con `v-model`) en `frameworks/`.
- Versión ES5 (`sami.js`, `nomodule`) con polyfills para navegadores antiguos.
- Alternativas para navegadores sin `<dialog>`, `ResizeObserver`, `:focus-visible`, `Intl.RelativeTimeFormat`, `Intl.PluralRules` o `color-mix()`.
- Demos: panel de informes en `src/index.html` (`src/demo/reports.js`) y galería en `src/demo/components.html`.
- Specs para todos los componentes y para `utils/format`, `utils/chart` y `utils/dialog`: 44 suites, 121 pruebas.

### Actualizado
- `@stencil/core` 2.15.2 → 2.22.3 (la última de la versión 2; la 3 y la 4 eliminan la versión ES5).
- `@stencil/sass` y los output targets pasan a `devDependencies`.

### Arreglado
- `sami-form` renderizaba la clase `sami-input` y leía `method`/`action` desde propiedades inexistentes.
- `sami-tab`: `show()` fallaba al marcar la pestaña activa.
- Los componentes anteriores leen `part` y asignan `slot` con atributos: funcionan en navegadores antiguos y en las pruebas.
- Las 24 specs heredadas, que comprobaban el marcado de otro componente, se reescribieron con pruebas de comportamiento.
- Props y métodos sin documentar en los componentes anteriores.
- La demo usa rutas relativas para evitar la reescritura del entry de Stencil 2.15, que en el build www apuntaba a chunks inexistentes.
- Foco visible en `sami-hyperlink` y `sami-input`.
