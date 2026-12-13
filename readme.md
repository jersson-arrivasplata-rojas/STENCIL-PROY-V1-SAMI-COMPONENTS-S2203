<p><img src="https://raw.githubusercontent.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/master/src/demo/img/sami-mark-512.png" width="88" height="88" alt="SAMI" /></p>

# SAMI Components

Librería de Web Components (Stencil 4) para construir paneles de operación y analítica, tiendas, reservas, cursos, formularios y documentos. Trae:

- shell con barra lateral y barra superior;
- navegación, filtros, cifras, gráficos y tablas;
- formularios, informes guardados, diálogos y notificaciones.

Funciona con o sin framework, en navegadores actuales y antiguos.

**Sitio y documentación:** [sami.jerssonarrivasplata.com](https://sami.jerssonarrivasplata.com/) · **Repositorio:** [GitHub](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203) · **npm:** [`@jersson-arrivasplata-rojas/sami`](https://www.npmjs.com/package/@jersson-arrivasplata-rojas/sami) · **Para agentes de IA:** [SAMI Skills](#sami-skills-sami-para-agentes-de-ia)

```bash
npm install @jersson-arrivasplata-rojas/sami
```

**Por qué SAMI**

- **Más de 160 componentes** listos para producción. En la galería, cada uno trae su bloque «Cómo usarlo» con el código para copiar y pegar.
- **Tres idiomas de serie**, español, inglés y portugués, con cambio en vivo (`sami-language-switcher`). Números, fechas y monedas salen en el formato de cada país.
- **Accesible**: teclado completo, patrones WAI-ARIA, alto contraste de Windows, movimiento reducido y lectores de pantalla.
- **Seguro por defecto**:
  - URLs saneadas (`safeUrl`) y HTML saneado en un documento inerte;
  - importaciones validadas;
  - campos con `autocomplete`, `maxlength` y teclado móvil correctos;
  - exportación CSV sin inyección de fórmulas.
- **Pensado para buscadores**: HTML semántico en *light DOM*, plantillas de `<head>` con `hreflang`, Open Graph y JSON-LD, `robots.txt`, `sitemap.xml` y `llms.txt`.
- **Funciona en todas partes**: HTML puro, React, Angular y Vue, con fallbacks CSS para navegadores con menos funciones.
- **Listo para agentes de IA**: las [SAMI Skills](#sami-skills-sami-para-agentes-de-ia) enseñan a Claude, GitHub Copilot, Cursor, Codex y otros agentes a diseñar y construir con SAMI (tokens, marca y componentes) en tu proyecto, y `llms.txt` resume el sitio para asistentes.

## Documentación

| Guía | Contenido |
|---|---|
| [SAMI en cualquier framework](docs/frameworks.md) | Más de 90 tecnologías en cinco recetas: React, Vue, Angular, Svelte, Solid, Qwik, Lit, Next.js, Nuxt, Astro, HTMX, Alpine, Hotwire, Blazor, Vaadin, Phoenix, Livewire, Rust, Python, Hugo, Docusaurus… y junto a Tailwind, Bootstrap o Material UI. |
| [Apps móviles e híbridas](docs/mobile.md) | Android e iOS con Capacitor, Cordova o PWA: diseño de SAMI con el área táctil de cada sistema, áreas seguras, hápticos, botón «atrás», hoja de acciones y hoja inferior, pantallas apiladas con deslizar para volver, fecha en rueda, carga a pantalla completa, lector de códigos, firma, bienvenida, avisos de red y banner para instalar. Tabla de qué pasa con cada componente en el teléfono (se adapta, cambia de forma, se desplaza o solo escritorio; todos funcionan en una app híbrida) y equivalencias con Ionic. |
| [Guía de inicio](docs/getting-started.md) | Instalar, primer uso, frameworks, aplicación completa con `sami-app-sidebar` y mostrar código con `sami-code-snippet`. |
| [Idiomas](docs/i18n.md) | es / en / pt, `setLocale()`, `sami-language-switcher` y `registerDictionary()` para añadir idiomas. |
| [Seguridad](docs/security.md) | Qué protege SAMI por su cuenta, CSP recomendada y lista de lo que te toca a ti. |
| [SEO y buscadores](docs/seo.md) | `<head>` modelo, `hreflang`, Open Graph, prerenderizado, sitemap y lista de comprobación. |
| [Compatibilidad con navegadores](docs/browser-support.md) | Soporte por motor (Blink, Gecko, WebKit, Goanna, EdgeHTML, Presto, Trident…) y qué se simplifica en cada caso. |
| [Personalizar y extender](docs/customization.md) | Bordes, colores y tipografía desde un solo lugar (`tokens.scss` y `component-tokens.scss`), `pattern` en los campos, nuevos idiomas y cómo extender componentes. |
| [Microfrontends, eventos y estado compartido](docs/microfrontends.md) | Varias apps en una página, en iframes o en pestañas: `createBus()`, petición y respuesta (`request` / `reply`), ámbitos por equipo (`scope`), idioma y tema compartidos (`syncDocument`), una marca por app y reglas para cargar SAMI una sola vez. |
| [Utilidades del navegador](docs/utilities.md) | `copyText`, `isMobile`, `deviceInfo`, `filterElements`, `downloadCanvas`, `openShare`, `nativeShare`, `highlightAll`… y cómo ampliarlas con `register…`. |
| [Marca y tokens](docs/branding.md) | Logo, colores claro/oscuro, `applyBrand()` para cambiar la marca con un color, variantes y colores propios sin romper el sistema. |
| [Estados y severidad](docs/status.md) | Ocho tonos (con `critical`, `neutral` y `discovery`) y 27 estados por categoría (operación, interacción, disponibilidad, novedades, seguridad) que aceptan las props `tone` de los componentes. |
| [Créditos y licencias](docs/credits.md) | Lucide, Stencil, OpenStreetMap, Inter y las referencias de diseño, con su licencia. |
| [Cómo aportar](CONTRIBUTING.md) | Pasos para enviar un *pull request* y reglas del proyecto. |
| [SAMI Skills](sami-skills/README.md) · [página](https://sami.jerssonarrivasplata.com/demo/components-skills.html) | Skills para agentes de IA (Claude Code, Claude.ai, GitHub Copilot, Cursor, Codex…) para que otros proyectos diseñen y construyan con SAMI: `sami-design` (tokens, marca, tema, estados, movimiento) y `sami-components` (catálogo, API de cada componente, frameworks y pantallas completas). `npm run skills:build` las regenera desde la librería. |
| Guía SAMI (`demo/components.html`) | Documentación con barra lateral (instalación, carga parcial, solo CSS, marca, colores, créditos) y todos los componentes en vivo, cada uno con su bloque «Cómo usarlo». Cada grupo y cada categoría es una página propia (`demo/components-marca.html`, `demo/components-widgets.html`…), con «Anterior» y «Siguiente» al final. |
| Componentes (`demo/componentes.html`) | Índice de los componentes por categoría, con filtro, y una página por componente (`demo/componente-button.html`…): ejemplos en vivo, cómo instalarlo, API completa (propiedades, eventos, métodos y slots), notas de uso, relacionados e índice «En esta página». |
| Ejemplos (`demo/ejemplos.html`) y Diseño (`demo/components-marca.html`, `demo/iconos.html`) | SAMI Suite (el dashboard, con más de cien pantallas), la app móvil, el sitio web, plantillas por sector y composiciones de la galería; marca, colores, tema, tipografía y el catálogo de iconos con búsqueda, categorías y código para copiar. |

El sitio tiene seis secciones, las de la barra superior (definidas una sola vez en `src/demo/site.js` y pintadas con `sami-nav-overflow`: las que no caben pasan a «Más»). Todo lo que se ve en el sitio son componentes SAMI: la barra (`sami-topbar` con `sami-search-button`), el menú lateral (`sami-app-sidebar` + `sami-nav`), la carga de la página (`sami-page-loader`), la vista móvil (`sami-segmented` + `sami-modal`) y la página de Diseño (`sami-brand`, `sami-feature-card`, `sami-token-swatches`, `sami-token-scale`, `sami-theme-editor`).

- `src/index.html`: portada (qué es SAMI, instalación y accesos a cada sección).
- **Guía SAMI** — `src/demo/components.html` (en el build: `www/demo/components.html`): guía (introducción, instalación, apps móviles e híbridas, microfrontends, personalizar y extender) y, al final, lo propio del proyecto (créditos, creador, cómo aportar). Las páginas de la galería (`components-*.html`) comparten `gallery.css`, `gallery-demo.js` y `gallery-page.js`; los enlaces antiguos `components.html#sección` llevan a la página nueva.
- **Solo CSS** — `src/demo/components-css.html`: usar SAMI sin JavaScript.
- **Diseño** — `src/demo/components-marca.html` (marca, colores, tema, estados y tipografía) e `src/demo/iconos.html` (catálogo de iconos), con un menú lateral común.
- **Componentes** — `src/demo/componentes.html` y una página por componente (`componente-*.html`), generadas con `npm run docs:site` a partir de `path/to/docs.json` y de las tarjetas de la galería. Cada ficha termina con **Tipos de datos**: las interfaces que aceptan sus propiedades (`NavItem`, `SidebarMenuItem`…), con sus campos.
- **Skills IA** — `src/demo/components-skills.html`: qué son las SAMI Skills, para qué sirven, cómo instalarlas en cada agente (con los ZIP para Claude.ai, servidos desde `www/sami-skills/zip/`), cómo usarlas y cómo mantenerlas al día.
- **Ejemplos** — `src/demo/ejemplos.html`: SAMI Suite (un panel de **Informes** y más de cien pantallas hechas solo con estos componentes; su portada `#/inicio` presenta además la app móvil, el sitio web, las plantillas y las composiciones de la galería). Incluye apps por sector (suscripciones, gimnasio, bolsa de empleo, donaciones, viajes, comercio, cursos, salud) y cinco **landing pages** completas (software, app móvil, evento, curso y restaurante). `src/dashboard.html` solo redirige aquí a los enlaces antiguos.
- `src/demo/index.html` lleva a la Guía (`components.html`) con la misma búsqueda y el mismo ancla.

## Empezar

```bash
npm install
npm start          # desarrollo con recarga: http://localhost:8017
npm run build      # dist/ (paquete) + www/ (demo estática)
npx stencil test --spec
npm run seo -- --site https://tu-dominio.com   # tras el build: sitemap.xml, robots.txt y URLs absolutas
npm run gallery:snippets                         # regenera los bloques «Cómo usarlo» de la galería
npm run docs:site                                # regenera las páginas de componentes, el índice, ejemplos e iconos
npm run skills:build                             # regenera las SAMI Skills (catálogo, API, tokens, adaptadores y ZIP)
npm run brand                                    # regenera el isotipo: SVG, PNG de app, favicon.ico y tarjeta para redes
```

## Uso

Carga **una vez** la hoja global y el loader. Desde la 1.0.0 los componentes ya no incluyen los estilos base por su cuenta: sin `sami.css` no hay tokens, ni tipografía, ni campos.

```html
<link rel="stylesheet" href="node_modules/@jersson-arrivasplata-rojas/sami/dist/sami/sami.css" />
<script type="module" src="node_modules/@jersson-arrivasplata-rojas/sami/dist/sami/sami.esm.js"></script>

<body class="sami-body">
  <sami-button variant="primary" icon="plus">Nuevo informe</sami-button>
</body>
```

- `class="sami-body"` en `<body>` aplica el fondo, la tipografía, el anillo de foco, la selección y las barras de scroll. Es opcional: los componentes funcionan sin ella.
- Idioma: los textos internos (paginación, búsqueda, estados vacíos…) siguen `<html lang>`. Se incluyen `es` (por defecto), `en` y `pt`; `setLocale('en')` o `<sami-language-switcher>` cambian el idioma en vivo. Ver [Idiomas](docs/i18n.md).
- Las props que reciben listas (`data`, `columns`, `rows`, `items`, `options`) aceptan un array por JavaScript o JSON en el atributo HTML.

## SAMI Skills: SAMI para agentes de IA

Si trabajas con un agente de IA (Claude Code, Claude.ai, GitHub Copilot, Cursor, Codex…), instala las **SAMI Skills** en tu proyecto. Sin ellas, el agente escribe interfaces de memoria: colores fijos, componentes hechos a mano que SAMI ya tiene y atributos que no existen. Con ellas, conoce el lenguaje de diseño de SAMI y sus más de 180 componentes, y escribe el código como lo haría alguien que conoce SAMI a fondo.

Guía completa con ejemplos: **[sami.jerssonarrivasplata.com/demo/components-skills.html](https://sami.jerssonarrivasplata.com/demo/components-skills.html)** · carpeta [`sami-skills/`](sami-skills/README.md).

| Skill | Para qué sirve | Se activa al… |
|---|---|---|
| `sami-design` | Tokens `--sami-*`, marca (`applyBrand`), tema completo (`applyTheme`), claro/oscuro, estados, movimiento, accesibilidad, rejilla y kit solo CSS; revisa interfaces con una tabla *Antes / Después / Por qué*. | diseñar, dar estilo, tematizar o revisar una interfaz, con o sin los componentes. |
| `sami-components` | Instalar y cargar SAMI, elegir el componente correcto, una ficha de API por componente (props, eventos, métodos, slots y tipos), recetas por framework, pantallas completas y apps móviles. | escribir marcado `<sami-…>`, integrar SAMI en un framework o migrar componentes deprecados. |

Un proyecto que solo carga `sami.css` usa `sami-design`; uno que usa las etiquetas usa las dos.

### Instalar

| Agente | Cómo |
|---|---|
| **Claude Code** (plugin, recomendado) | `/plugin marketplace add jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203` y luego `/plugin install sami-skills@sami`. Para actualizar: `/plugin marketplace update sami`. |
| **Claude Code** (copiar) | `mkdir -p .claude/skills && cp -r node_modules/@jersson-arrivasplata-rojas/sami/sami-skills/skills/* .claude/skills/` (o en `~/.claude/skills/` para todas tus sesiones). |
| **Claude.ai / Claude Desktop** | Descarga [`sami-design.zip`](sami-skills/zip/sami-design.zip) y [`sami-components.zip`](sami-skills/zip/sami-components.zip) y súbelos en **Configuración → Capacidades → Skills**. |
| **GitHub Copilot** | `cp -r node_modules/@jersson-arrivasplata-rojas/sami/sami-skills/adapters/github/* .github/` (instrucciones del repositorio y por tipo de archivo). |
| **Cursor** | `cp node_modules/@jersson-arrivasplata-rojas/sami/sami-skills/adapters/cursor/rules/*.mdc .cursor/rules/` |
| **Codex, Jules, Aider, Windsurf, Zed** | `cp node_modules/@jersson-arrivasplata-rojas/sami/sami-skills/adapters/AGENTS.md ./AGENTS.md` (o añade su contenido a tu `AGENTS.md`). |

### Usar

No hace falta llamarlas: el agente las carga cuando la tarea encaja. Pide lo que necesitas como siempre (o nómbralas: «usa sami-design para revisar esta pantalla»).

| Le pides | Con las SAMI Skills, el agente… |
|---|---|
| «Crea una pantalla de facturas con filtros, tabla y botón para exportar.» | usa `sami-page-header`, `sami-data-table` y `sami-export-button`, sin colores fijos. |
| «Cambia la marca a verde #0f766e.» | usa `applyBrand()` / `brandCss()` y no toca `sami.css`. |
| «Revisa este CSS.» | responde con la tabla *Antes / Después / Por qué* y cambia valores fijos por tokens. |
| «Este proyecto usa `sami-card`.» | avisa de que está deprecado y propone `sami-feature-card`. |

Las skills se generan desde la librería (`npm run skills:build`) y se publican con cada versión: actualízalas cuando actualices SAMI.

## Temas y tokens

Todo el estilo sale de variables CSS `--sami-*` (`src/global/tokens.scss`): color, superficies, texto, espaciado (`--sami-space-1…16`), radios, alturas de control, duraciones, sombras, capas z y la paleta de series de gráficos (`--sami-series-1…8`).

- **Claro / oscuro:** sigue `prefers-color-scheme`; se fuerza con `data-theme="light|dark"` en `<html>`. `<sami-theme-toggle>` lo alterna y lo recuerda en `localStorage`.
- **Marca:** `applyBrand('#6d28d9')` calcula los ocho tokens del acento (claro y oscuro, con contraste comprobado); `brandCss()` te da el CSS. Con `{ selector: '.mi-promo' }` solo cambia ese bloque. Ver [Marca y tokens](docs/branding.md).
- **Tema completo:** `<sami-theme-editor>` o `applyTheme({ brand, neutral, font, radius, density, … })` cambian tipografía, colores, bordes, sombras, densidad y animaciones a la vez (y cualquier token suelto); con `preview`, el editor enseña una pantalla de ejemplo en claro u oscuro; `themeCss(tema)` exporta solo lo cambiado y `themeCss(tema, { full: true })` el tema entero. Ver [Tema completo](docs/branding.md#tema-completo-de-la-interfaz).
- **Desde un solo lugar:** bordes (`--sami-border-width`, `--sami-radius-*`), tipografía (`--sami-font`, `--sami-font-heading`, `--sami-text-*`) y los colores propios de algunos componentes (tarjeta de pago, código, pie de sitio, portada…) en `src/global/component-tokens.scss`. Ningún componente lleva colores fijos. Ver [Personalizar y extender](docs/customization.md).
- **Estado reservado:** `success`, `warning`, `danger`, `info`, `critical`, `neutral` y `discovery` solo comunican estado. No los uses como colores de serie.
- **Estados semánticos:** las props `tone` aceptan también `pending`, `processing`, `completed`, `failed`, `cancelled`, `confirmation`, `loading`, `disabled`, `online`, `offline`, `maintenance`, `degraded`, `new`, `updated`, `deprecated`, `experimental`, `secure`, `unauthorized`, `forbidden` y `expired`, con su icono y su nombre traducido. `registerStatus()` añade los tuyos. Ver [Estados y severidad](docs/status.md).

## Texturas

Las texturas son decorativas y opcionales. Usa **una por página** y en superficies sin datos (el rail de la demo lleva grano):

| Clase | Efecto |
|---|---|
| `sami-texture-grain` | Grano fino (ruido SVG) |
| `sami-texture-dots` | Trama de puntos |
| `sami-texture-grid` | Cuadrícula tenue |
| `sami-texture-hatch` | Rayado a 45°, para marcar datos estimados o pendientes |

Se desactivan solas con `prefers-reduced-transparency` y `forced-colors`. En gráficos, `<sami-chart texture>` añade patrones a las series para lectura en blanco y negro o con daltonismo.

## Rejilla, tipografía y utilidades

`sami.css` incluye un sistema de maquetación propio (todo con prefijo `sami-`). Puntos de corte: `sm` 640, `md` 768, `lg` 1024, `xl` 1280 y `2xl` 1536 px. El infijo va en medio: `sami-col-md-6`, `sami-d-lg-none`.

| Qué | Clases |
|---|---|
| Contenedores | `sami-container` (y `-sm` … `-2xl`, `-fluid`), `sami-container-prose` |
| Filas y columnas (12) | `sami-row` + `sami-col`, `sami-col-N`, `sami-col-auto`, `sami-col-{bp}-N`; `sami-row-cols-N`, `sami-offset-*`, `sami-order-*`; separación `sami-g-N`, `sami-gx-N`, `sami-gy-N` |
| CSS Grid | `sami-grid`, `sami-grid-cols-N`, `sami-g-col-N`, `sami-g-start-N`, `sami-g-col-full`, `sami-grid-fit` (columnas automáticas) |
| Pilas | `sami-hstack`, `sami-vstack`, `sami-vr`, `sami-space-y-N`, `sami-divide-y` |
| Tipografía | `sami-display-1…4`, `sami-heading-1…6`, `sami-lead`, `sami-eyebrow`, `sami-small`, `sami-mark`, `sami-blockquote`, `sami-code`, `sami-pre`, listas (`sami-list-unstyled`, `sami-list-inline`, `sami-dl`) y `sami-prose` para texto largo |
| Tablas simples | `sami-tbl` (`--striped`, `--hover`, `--bordered`, `--compact`) dentro de `sami-tbl-wrap`. Para datos interactivos, `sami-data-table`. |
| Imágenes | `sami-img-fluid`, `sami-img-thumbnail`, `sami-figure`, `sami-ratio sami-ratio-16x9` (también `1x1`, `4x3`, `3x2`, `21x9`) |
| Campos | `sami-input-group` (une campos y botones), afijos y etiqueta flotante en `sami-text-field` (`prefix-text`, `suffix-text`, `floating`) |
| Utilidades | Visualización (`sami-d-*`), flex (`sami-justify-*`, `sami-items-*`, `sami-gap-N`), márgenes y rellenos (`sami-m*-N`, `sami-p*-N`), anchos, posición, `sami-sticky-top`, texto (`sami-text-*`, `sami-fs-*`, `sami-fw-*`, `sami-truncate`, `sami-line-clamp-N`), colores de texto y fondo con tokens, bordes, `sami-rounded-*`, sombras, opacidad, `sami-visually-hidden`, `sami-stretched-link`, `sami-focus-ring` |
| Contadores sobre iconos | `sami-count-anchor` envuelve un botón de icono y `sami-count` en un `sami-badge` deja el número pequeño en la esquina del icono, con un aro del color del fondo (ver abajo) |

```html
<div class="sami-container">
  <div class="sami-row sami-g-4">
    <div class="sami-col-12 sami-col-lg-8"><sami-chart …></sami-chart></div>
    <aside class="sami-col-12 sami-col-lg-4 sami-vstack sami-gap-3">…</aside>
  </div>
</div>
```

Número sobre un botón de icono (mensajes, avisos, carrito). El número va también en el `label` del botón; el contador es decorativo:

```html
<span class="sami-count-anchor">
  <sami-button variant="ghost" icon-only icon="bell" label="Notificaciones, 3 nuevas"></sami-button>
  <sami-badge class="sami-count" tone="danger" variant="solid" aria-hidden="true">3</sami-badge>
</span>
```

Las utilidades usan `!important` (como cualquier capa de utilidades) y los colores salen siempre de los tokens, así que funcionan en claro y oscuro.

### Tarjetas

`global/cards.scss` amplía `.sami-panel` para armar tarjetas de contenido, métrica, perfil, precio o enlace:

| Qué | Clases |
|---|---|
| Estructura | `sami-panel--flush` (sin relleno: imagen a sangre), `__media` (`--square`), `__body`, `__header`, `__eyebrow`, `__title`, `__text`, `__meta`, `__figure`, `__checks`, `__actions`, `__foot` (`--end`). El pie queda siempre abajo aunque la tarjeta crezca con su fila. |
| Variantes | `--horizontal` (imagen a la izquierda desde 640 px), `--overlay` (texto sobre la imagen con velo), `--interactive` (toda la tarjeta es un enlace: elevación al pasar y foco visible), `--muted`, `--elevated`, `--dashed` (huecos para añadir), `--selected` |
| Franja de estado | `--accent`, `--success`, `--warning`, `--danger`, `--info` |

```html
<article class="sami-panel sami-panel--flush sami-panel--interactive">
  <img class="sami-panel__media" src="evento.jpg" alt="">
  <div class="sami-panel__body">
    <p class="sami-panel__eyebrow">Evento · 20 dic</p>
    <h3 class="sami-panel__title"><a href="/eventos/1">Encuentro anual de clientes</a></h3>
    <p class="sami-panel__text">Novedades de producto y sesión de preguntas.</p>
  </div>
  <div class="sami-panel__foot">…</div>
</article>
```

### Barras laterales

**Recomendado: `sami-app-sidebar`.** Es la barra lateral completa como componente:

- cabecera con selector de espacio de trabajo o marca;
- cuerpo con `sami-nav`;
- slot `extra` para la tarjeta de uso;
- pie con menú de ayuda o de cuenta;
- seis colores con `variant`: `dark` (rail de marca), `light` (superficie), `muted` (gris), `tinted` (tinte del acento), `accent` (color de marca) e `inverse` (negro), más colores propios con los tokens `--sami-sidebar-*` (ver [Personalizar](docs/customization.md#barra-lateral-colores-y-menú-móvil)).

Anchos y estado:

- **Ancho:** `width` acepta `sm` (232 px), `md` (272), `lg` (312), `xl` (352) o un número en px. Con `resizable` se ensancha arrastrando el borde (o con flechas; doble clic restaura).
- **Contraer:** `collapsible` la reduce a 64 px. Los hijos se adaptan solos: `sami-nav` pasa a iconos y `sami-usage-card`, a un anillo compacto.
- **Recordar:** `storage-key` guarda el ancho y si está contraída.

Dentro de `sami-app-shell`, el contenido se desplaza a la vez que la barra.

**Sitios web:** la misma pareja sirve para la barra lateral de un sitio personal o de empresa. `sami-app-shell breakpoint="1100"` decide desde qué ancho queda fija. `sami-nav indicator="bar" scrollspy` marca la sección visible y admite grupos plegables (`collapsible: true`). En móvil, `sami-topbar mobile-only menu-label="Menú"` muestra el botón que la abre como panel. Ejemplo completo en `demo/sitio.html`.

```html
<sami-app-shell>
  <sami-app-sidebar slot="sidebar" heading="Norte Labs" subheading="Plan Growth" width="md" resizable storage-key="mi-app-sidebar">
    <sami-nav id="nav"></sami-nav>
    <sami-usage-card slot="extra" heading="Créditos" value="320" max="500"></sami-usage-card>
  </sami-app-sidebar>
  …
</sami-app-shell>
```

**Sitios de varias páginas HTML:** si cada enlace de la barra carga otra página, la barra vuelve arriba y el foco se pierde (con teclado hay que recorrer todo otra vez con Tab). `sami-nav remember` lo evita: guarda el scroll de la barra al pulsar un enlace y, en la página nueva, devuelve el scroll, deja el enlace activo a la vista y le pone el foco. Con teclado (Intro) se ve el anillo de foco y Tab sigue desde ese enlace; con ratón, el foco queda sin anillo, como hace el navegador con los clics. El valor es la clave en `sessionStorage` (una por menú). Para un menú propio, sin `sami-nav`: `rememberNav(elemento, { key })` y `restore()` cuando esté pintado (en HTML plano, `sami.rememberNav`).

```html
<sami-nav remember="docs"></sami-nav>
```

```js
import { rememberNav } from '@jersson-arrivasplata-rojas/sami';
const memoria = rememberNav(document.querySelector('#menu'), { key: 'menu-docs' });
memoria.restore(); // reintenta ~1,5 s si el menú se pinta tarde
```

Para maquetar una barra propia sin el componente, `global/sidebar.scss` da el contenedor `.sami-sidebar` para montar una barra lateral fuera de `sami-app-shell`: `__header` (marca o selector de espacio de trabajo), `__body` (desplazamiento propio) y `__footer` (menú de usuario). `sami-sidebar--light` la pone sobre la superficie; `is-collapsed` la deja en 64 px. Dentro va `sami-nav` con `variant="light"` o `collapsed` a juego. Los textos que se ocultan al contraer llevan `sami-sidebar__text`; lo que sobra contraído (tarjeta de uso…) va en `sami-sidebar__extra`. Dentro de `sami-app-shell` (con `slot="sidebar"`) el shell la contrae: basta un botón con `data-shell-collapse`.

```html
<aside class="sami-sidebar sami-sidebar--light" aria-label="Barra lateral">
  <div class="sami-sidebar__header">…</div>
  <div class="sami-sidebar__body"><sami-nav variant="light" filterable></sami-nav></div>
  <div class="sami-sidebar__footer">
    <sami-popover class="sami-sidebar__menu" placement="top-start" label="Cuenta">
      <button slot="trigger" type="button" class="sami-sidebar__switch">…</button>
      <sami-menu-item icon="log-out" tone="danger">Cerrar sesión</sami-menu-item>
    </sami-popover>
  </div>
</aside>
```

Para contraerla, alterna la clase `is-collapsed` y la propiedad `collapsed` de `sami-nav` desde un botón con `aria-expanded`. En móvil, la misma `sami-nav` cabe en un `sami-drawer side="left"`.

## Catálogo

Cada componente documenta sus props, eventos y slots en `output/components/**/readme.md` (se generan en el build).

**Estructura**

| Componente | Para qué |
|---|---|
| `sami-app-shell` | Layout: rail lateral (slot `sidebar`), `topbar`, contenido y `footer`. Enlace "saltar al contenido", rail en panel deslizante por debajo de 1024 px y `collapsed` (64 px, recordado con `storage-key`). |
| `sami-app-sidebar` | Barra lateral completa: espacio de trabajo, `sami-nav`, slot `extra`, menú del pie (con foto: `footer-avatar-src`), `width` `sm`/`md`/`lg`/`xl` o px, `resizable`, `collapsible`, `variant` `dark`/`light` y `storage-key`. Métodos `toggle()`, `setWidth()`, `getWidth()`; eventos `samiCollapse`, `samiResize`, `samiWorkspaceChange`, `samiMenuSelect`. |
| `sami-language-switcher` | Selector de idioma (Español, English, Português): cambia `<html lang>`, vuelve a pintar los componentes y lo recuerda con `storage-key`. |
| `sami-code-snippet` | Bloque de código con resaltado (HTML, JS/TS, CSS, JSON, shell), pestañas, botón de copiar, `collapsible` y `format`. Nunca ejecuta el código. Como ventana de editor: `hide-heading` deja solo las pestañas de archivo y `runnable` añade «Ejecutar» (`samiRun`) con un panel de salida (`slot="output"`). |
| `sami-nav` | Navegación por grupos, con submenús, contadores y filtro "Ir a una página". `remember` conserva el scroll y el foco al cambiar de página. `variant="light"` para barras claras; `collapsed` la deja en iconos con su nombre en un tooltip, y los submenús se abren en un menú lateral (también con →). |
| `sami-topbar` | Barra superior: botón de menú en móvil, disparador de búsqueda (⌘K / Ctrl K) y slot `actions`. `search-placement="end"` lleva el buscador a la derecha, junto a las acciones. |
| `sami-search-button` | Botón de búsqueda con el atajo (`sami-kbd`, ⌘K / Ctrl K, también en `aria-keyshortcuts`); `compact` lo deja en solo icono. Emite `samiSearchOpen`; lo usa `sami-topbar`. |
| `sami-page-header` | Título, descripción y acciones de la página. Antetítulo (`eyebrow`, `eyebrow-icon`), slot `breadcrumbs`, `heading-id` para enlazar el título y `size` `lg` (por defecto) o `md`. |
| `sami-command-palette` | Paleta de comandos con búsqueda, grupos y teclado. Se abre con ⌘K / Ctrl K. |
| `sami-auth-layout` | Pantalla de acceso (inicio de sesión, registro, recuperación…): `variant="card"` (tarjeta centrada) o `"split"` (panel de marca a la izquierda, se muestra desde 860 px de ancho del contenedor). `brand`, `heading`, `description`, `icon` + `tone` para pantallas de estado y `heading-level`. Slots: el formulario (por defecto), `logo`, `aside` y `footer`. |
| `sami-preview-frame` | Marco de vista previa de escritorio (barra con dirección, `url`) o móvil (`device="mobile"`, 390 px). Su contenido se adapta al ancho del marco (`container-type`). |
| `sami-divider` | Separador horizontal o vertical (`orientation`), con texto opcional (`label`, `align`) y `spacing`. `role="separator"`. |
| `sami-brand` | Marca de la app: logotipo (slot `logo`, o iniciales), `name`, `description` (espacio de trabajo, plan) y `href`; `layout="stacked"` pone el nombre bajo el logotipo. En la barra lateral toma sus colores; contraída, solo el logotipo. |
| `sami-usage-card` | Consumo de un plan o una cuota (`heading`, `value`, `max`, `value-text`) con barra, enlace para ampliar (`href`, `link-label`) y slot extra. Pensado para el pie de la barra lateral. |
| `sami-account-button` | Botón de la cuenta para la barra superior: avatar con `status`, nombre, `description` y flecha. Se usa como `slot="trigger"` de `sami-popover`; `compact` (o menos de 900 px) deja solo el avatar. |

**Datos**

| Componente | Para qué |
|---|---|
| `sami-stat` | Cifra clave con delta (mejor/peor, `invert` para métricas donde bajar es bueno), sparkline y esqueleto de carga. |
| `sami-chart` | Línea, área, barras (agrupadas, apiladas u horizontales con `horizontal`), anillo, circular (`pie`), dispersión (`scatter`, con `x-label`/`y-label`), indicador semicircular (`gauge`, con `max` y `target`), `radar` (varias series sobre ejes comunes) y mapa de calor (`heatmap`: filas = series, columnas = etiquetas, cinco tonos de un solo color con leyenda mín.–máx.). Tooltip, teclado, leyenda, línea objetivo, comparación y vista de tabla. Al pasar por la leyenda se resalta esa serie y las demás se atenúan. En el mapa de calor, `show-values` escribe el valor en cada celda (si cabe) con la tinta que contrasta con su tono. |
| `sami-data-table` | Tabla con orden, búsqueda sin acentos, paginación, tipos de celda (moneda, delta, badge, usuario, fecha), filas clicables y estados vacíos. `striped` y `bordered` para el estilo; `selectable` añade casillas por fila y "seleccionar todo" (`selected` + `samiSelectionChange`). `resizable` permite cambiar el ancho de las columnas arrastrando el borde del encabezado o con el teclado (←/→, Mayús para saltos grandes, Inicio o doble clic para restablecer); emite `samiColumnResize`. Doble clic (o Intro) en el borde ajusta la columna al contenido. `column-toggle` añade el menú «Columnas» para ocultarlas (`samiColumnsChange`) y `persist-key` recuerda anchos y columnas ocultas en `localStorage`. |
| `sami-report-card` | Tarjeta de informe guardado: vista previa, cifra, programación, destacar y menú de acciones. |
| `sami-countdown` | Cuenta atrás hasta `target` (fecha ISO o milisegundos) en las `units` elegidas; `size` `sm`/`md`/`lg`; `samiEnd` al llegar a cero. Los lectores de pantalla leen el tiempo restante al llegar (`role="timer"`), sin anuncios cada segundo. |
| `sami-clock` | Widget de hora del sistema, fecha actual o fecha y hora (`show`: `time`, `date`, `datetime`), en digital, analógico o como hoja de calendario (`variant`: `digital`, `analog`, `tile`). `timezone` para otra zona, `hour12`, `seconds`, `date-style`, `show-zone`, `size` y `plain` (sin tarjeta). Se actualiza solo, alineado al segundo y en pausa con la pestaña oculta; `at` fija la hora para capturas y pruebas. |
| `sami-world-clock` | Relojes del mundo: hora en varias ciudades (`zones`: «Europe/Madrid\|Madrid, Asia/Tokyo» o JSON), con día o noche, «mañana» o «ayer» y la diferencia con la hora local; empieza por la zona del sistema (`show-local`). |
| `sami-stopwatch` | Cronómetro con vueltas o temporizador (`mode="timer"`, `duration` en segundos, `presets`) con anillo de progreso. Métodos `start()`, `pause()`, `reset()`, `lap()`; eventos `samiStart`, `samiPause`, `samiReset`, `samiLap`, `samiEnd`. Avisa a los lectores de pantalla al empezar, pausar, marcar vuelta y terminar. |
| `sami-time-progress` | Avance del tiempo: cuánto ha pasado del día, la semana, el mes, el trimestre y el año (`periods`), con lo que queda («Quedan 6 h 0 min», «Día 346 de 365 · semana 50»). |
| `sami-system-status` | Estado del sistema: hora, fecha, zona horaria, idioma, conexión (y su tipo), tamaño de la ventana, tema claro u oscuro, batería (si el navegador la da a conocer), dispositivo y navegador (`items`). Se actualiza cuando cambia cada dato. |
| `sami-payment-card` | Tarjeta bancaria ilustrada: `brand` (`visa`, `mastercard`, `amex`), `last4` o `number` + `reveal`, `holder`, `expiry`, `bank`, `theme`, reverso con CVC (`flipped`) y estado `frozen`. Se anuncia como imagen con un nombre legible («Visa terminada en 4242…»). |
| `sami-invoice` | Comprobante (boleta o factura) en A4 o ticket de 80 mm (`format`): emisor, cliente, líneas, impuesto (`tax-rate`), importe en letras, QR y estado. |
| `sami-qr-code` | Código QR en SVG, sin librerías externas: `value`, `level`, `size`, `margin` y texto opcional. |
| `sami-export-button` | Exporta una tabla (`target`) o `rows`/`columns` a Excel (`xlsx`), CSV, PDF y Word (`docx`) desde un menú (`formats`), sin librerías externas. |
| `sami-page-loader` | Carga de la página: se ve desde el primer pintado (sus estilos están en `sami.css`) y se quita sola al terminar de cargar; `wait-for` espera además a componentes concretos, `variant="bar"` es una barra fina arriba, `show()` / `hide()` para cambios de ruta y `contained` para cubrir solo un panel. Marca `<html aria-busy>` (o el contenedor) y anuncia el mensaje. |
| `sami-progress` | Barra con tamaños, `striped`, `animated`, `indeterminate` y `segments` (barra apilada con leyenda, p. ej. almacenamiento por tipo). |
| `sami-avatar-group` | Avatares superpuestos con `max` (36 px por defecto, `size` para cambiarlo); el "+N" nombra a las personas ocultas para lectores de pantalla. Dentro del grupo no se pinta el punto de estado: el estado sigue en el nombre accesible. |
| `sami-list-group` | Lista de elementos con icono, avatar, segunda línea, dato e insignia. `mode`: `static`, `action` (botones o enlaces), `single` (radios) o `multiple` (casillas); `flush`, `numbered`, `dense`. |
| `sami-map` | Mapa de teselas sin librerías externas (OpenStreetMap por defecto, `tile-url` para otro servidor). Marcadores con ficha, `fit-markers`, escala, «mi ubicación» (`locate`), arrastre, pellizco, Ctrl/⌘ + rueda y teclado (flechas, + y −). Formas (`shapes`: rutas, polígonos y círculos con distancia, área o radio), estilos `map-style` (`standard`, `gray`, `muted`), marcadores `draggable`, `pin-mode` para colocar un pin y modo estático (`interactive="false"`). Al arrastrar un marcador muestra las coordenadas en vivo y luego una ficha con decimales, grados (DMS), copiar, OpenStreetMap y la dirección si pasas un `geocoder`. `route-mode` dibuja tramos de viaje: clic para añadir puntos, arrastrar para moverlos, «+» entre dos puntos para insertar uno, distancia y tiempo por tramo (`route-speed`). Métodos `zoomIn`, `zoomOut`, `flyTo`, `fitToMarkers`, `getRoute`, `undoRoute`, `clearRoute`; eventos `samiMarkerClick`, `samiMarkerMove`, `samiMarkerDrag`, `samiRouteChange`, `samiShapeClick`, `samiMapClick` y `samiMove`. Marcadores con icono (`icon`), nombre visible (`showLabel` o `labels`), foto y metadato en la ficha (`image`, `meta`); `popup="dock"` muestra la ficha abajo a lo ancho y `expandable` añade pantalla completa (`toggleExpand`, `samiExpand`). |
| `sami-badge`, `sami-avatar`, `sami-skeleton`, `sami-empty-state`, `sami-spinner` | Piezas de apoyo. `sami-badge` admite `shape="square"`. `sami-spinner` (aro o puntos) anuncia su estado con `role="status"`. |

**Entrada y acciones**

| Componente | Para qué |
|---|---|
| `sami-button` | Variantes `primary`, `secondary`, `ghost`, `danger`, `danger-ghost`; tamaños, icono, solo-icono, carga y enlace. `shape="pill"` o `"circle"`. |
| `sami-button-group` | Agrupa botones con bordes unidos (`role="group"`), horizontal o vertical; sirve para barras de herramientas y botones divididos con `sami-popover`. |
| `sami-toggle-button` | Botón de alternancia (`aria-pressed`): etiqueta e icono para cada estado y, con `target`, alterna una clase o `hidden` en otro elemento. |
| `sami-close-button` | Botón de cerrar con nombre accesible, tres tamaños y versión `inverse`. |
| `sami-copy-button` | Copia un texto (`text`) o el contenido de otro elemento (`target`) al portapapeles y lo confirma en pantalla y para lectores de pantalla. |
| `sami-text-field`, `sami-select`, `sami-chips-input` | Campos con etiqueta, ayuda, error y estados. `sami-text-field` admite `prefix-text`/`suffix-text` (S/, PEN, %, .com) y `floating` (etiqueta flotante). `sami-select` abre una lista propia con teclado completo y escritura para saltar (opciones con `description` e `icon`), admite etiqueta en línea para barras de filtros y `native` para usar el del sistema. `sami-chips-input` con `type="person"` sugiere personas (`options`) y acepta correos. |
| `sami-form` | Formulario que valida sus campos SAMI al enviar: marca en rojo los que tienen error, enfoca el primero y emite `samiSubmit` (`valid`, `values`) y `samiInvalid`. `validation="proactive"` (por defecto): tras el primer intento, cada campo se pone bien solo en cuanto su valor es correcto; `validation="reactive"`: el error se queda hasta volver a enviar. Los campos (`sami-text-field`, `sami-textarea`, `sami-password-field`, `sami-number-field`, `sami-select`, `sami-checkbox`, `sami-radio-group`) validan obligatorio, correo, dirección, longitud mínima, rango y `pattern`, admiten `required-message` y `validation` propio, y tienen `checkValidity()` y `resetValidation()`. |
| `sami-segmented` | Selector segmentado (rangos de fecha, vistas). |
| `sami-popover` + `sami-menu-item` | Menús y paneles desplegables (`kind="menu"` o `kind="dialog"`), con slot `trigger`. `anchor` alinea el panel con un ancestro (p. ej. `anchor="sami-button-group"` en un botón dividido) y le da al menos su ancho. `placement`: `bottom-start`, `bottom-end`, `top-start`, `top-end` (menú de usuario al pie de una barra lateral) o `right-start` (al lado); si no cabe, se voltea. Los ítems admiten `type="checkbox"` (no cierran el menú) y `type="radio"` (exclusivos por `group`), `hint` para atajos, `description`, `disabled`, `tone="danger"` y `current`. |
| `sami-modal` | Diálogo con título, descripción, slot `footer` y cierre con Esc. Tamaños `sm` a `2xl` y `fullscreen`; `fullscreen-below="md"` lo pone a pantalla completa en móvil. `tone="danger"` o `"warning"` añade icono (y `role="alertdialog"` en `danger`); `hide-close`, `persistent`. `samiRequestClose` (cancelable, con el motivo: `escape`, `backdrop`, `close-button`) permite pedir confirmación ante cambios sin guardar. Usa `<dialog>` nativo y, si el navegador no lo tiene, una alternativa con fondo, foco atrapado y Esc. |
| `sami-toaster` | Notificaciones; se usa con la API `toast`. |
| `sami-theme-toggle`, `sami-kbd`, `sami-icon` | Tema, atajos de teclado e iconos. |
| `sami-token-swatches` | Muestras de los tokens de color con su valor real en claro y en oscuro; se actualizan solas al cambiar el tema o la marca (`applyBrand`). |
| `sami-token-scale` | Escalas del tema dibujadas con sus tokens: `kind` `text`, `space`, `radius` o `shadow`. |
| `sami-theme-editor` | Editor del tema completo: colores, grises, color del texto, estados, tipografía, interlineado, radios, bordes, sombras, densidad, velocidad de las animaciones y tokens sueltos («Avanzado»), con temas de partida. Con `preview`, vista previa en claro u oscuro que cambia con el tema. Aplica los cambios en vivo, los guarda (`persist`) y los exporta en CSS, JS o JSON, solo lo cambiado o el tema entero. |

**Formularios**

| Componente | Para qué |
|---|---|
| `sami-checkbox` | Casilla con etiqueta, ayuda, error (la casilla se pone roja, también marcada) y estado `indeterminate` ("seleccionar todo"). `hide-label` deja la etiqueta solo para lectores de pantalla. |
| `sami-switch` | Interruptor (`role="switch"`) para ajustes que se aplican al momento. |
| `sami-radio-group` | Opciones excluyentes en `fieldset`/`legend`, vertical u horizontal, con ayuda por opción. `variant="cards"`: tarjetas seleccionables con icono, descripción, insignia y precio (`meta`). |
| `sami-wizard` | Formulario por pasos: cada hijo con `data-step` es un paso, con su progreso arriba. «Siguiente» valida el paso (campos SAMI con `pattern` y validación nativa); `samiSubmit` entrega los datos de todos los pasos. Métodos `next()`, `back()`, `goTo()`, `validateStep()`, `getData()`, `submit()`. |
| `sami-textarea` | Texto largo con contador (`maxlength`) y altura automática (`auto-resize`, `max-rows`). |
| `sami-file-upload` | Arrastrar y soltar o elegir desde el equipo; valida tipo (`accept`), tamaño (`max-size-mb`) y número (`max-files`) con mensajes claros. Toda la zona abre el selector de archivos. No sube nada: entrega los `File` en `samiChange` y `getFiles()`. |
| `sami-stepper` | Pasos de un formulario largo (horizontal o vertical); en móvil se resume como "Paso 2 de 4". `label` da nombre a la lista de pasos. |
| `sami-transfer` | Lista de transferencia: dos listas con casillas, «seleccionar todo», filtro y flechas para pasar elementos (doble clic pasa uno). `value` es la lista de la derecha; `samiChange`, `name` para formularios y `ngModel`/`v-model`. |
| `sami-combobox` | Lista con búsqueda (sin acentos), grupos y opciones deshabilitadas. `multiple` muestra las elegidas como chips; `clearable` y `max`. Patrón combobox de ARIA 1.2. |
| `sami-date-picker` | Calendario desplegable con teclado completo (flechas, Re Pág/Av Pág para meses, Mayús para años). `range` elige un periodo (`"2026-12-01/2026-12-15"`), `min`/`max` y primer día de la semana. `type="month"` elige meses en una rejilla de 12 (`"2026-03"`). El valor es ISO. |
| `sami-time-picker` | Hora con lista propia (en lugar del desplegable del navegador): se escribe en formato libre (`9`, `930`, `9:30`, `21h`, `9 pm`) o se elige con flechas. `step` en minutos, `min`/`max`, `hour-cycle` (`auto`, `12`, `24`). El valor es `HH:MM`. |
| `sami-number-field` | Número con botones −/+ y flechas (Re Pág/Av Pág saltan 10 pasos). `min`, `max`, `step` (fija los decimales), `prefix-text`/`suffix-text` y `value-format` para lo que se anuncia. `samiInput` al escribir, `samiChange` al confirmar. |
| `sami-time-slots` | Elegir día y hora libre (reservas, citas). `from`/`to`, `interval` en minutos, `taken` (huecos ocupados), `closed-days`, `days` visibles y `min`. El valor es `AAAA-MM-DDTHH:MM`. |
| `sami-weekly-hours` | Horario semanal: abre o cierra cada día y le da uno o varios tramos (`max-ranges`, `default-range`, `step`). El valor es JSON: `{"mon":[["09:00","18:00"]],"sat":[]}`. |
| `sami-password-field` | Contraseña con botón mostrar/ocultar, medidor de fuerza (4 niveles, premia la longitud) y lista de requisitos (`rules`, `min-length`). Con `autocomplete="current-password"` (inicio de sesión) no muestra medidor. `isValid()`. |
| `sami-rating` | Valoración con estrellas (radios nativos, flechas). `precision="0.5"` admite medias; `labels` nombra cada nivel ("Malo" … "Excelente"); `icon="heart"`. `clearable` permite volver a 0; `readonly` muestra medias con fracción ("4,5 de 5"). `max`, `size`, `show-value`. |
| `sami-color-picker` | Muestras de color, color propio con panel de saturación/brillo y tono (ratón, táctil y teclado), cuentagotas donde el navegador lo permite y campo hexadecimal validado (`#f0a` → `#ff00aa`). `show-contrast` muestra el contraste con texto blanco y oscuro (AA/AAA). |
| `sami-rich-text` | Editor de texto enriquecido: negrita, cursiva, subrayado, tachado, títulos, listas, cita, enlaces (Ctrl/⌘ K), deshacer. La barra es configurable con `toolbar` (ver el ejemplo de abajo; la barra vertical separa grupos) y tiene teclado de barra de herramientas. Todo el HTML (valor inicial y lo que se pega) pasa por `sanitizeHtml`: solo etiquetas de texto y enlaces http(s)/mailto. Contador con `maxlength` y `word-count`. Código en línea (Ctrl/⌘ E), bloque de código y separador; atajos de Markdown (`# `, `## `, `- `, `1. `, `> `, `---`, ```` ``` ````) con `markdown-shortcuts` (activo por defecto). `readonly` para mostrar. |
| `sami-range` | Deslizador nativo; `dual` elige un rango con dos tiradores que no se cruzan. Muestra el valor con formato (`value-format`, `currency`, `suffix`). |
| `sami-otp-input` | Código de un solo uso por casillas: pegar lo reparte, Retroceso vuelve, `samiComplete` al llenarse. Autocompletado del SMS en móviles (`one-time-code`). |
| `sami-chip-group` | Chips de filtro conmutables (uno o varios), con contador opcional. |

**Navegación y contenido**

| Componente | Para qué |
|---|---|
| `sami-tabs` | Pestañas accesibles (flechas, Inicio/Fin). Los paneles son hijos con `data-tab`; sin paneles sirven como filtro. Variantes `line` y `pill`; `orientation="vertical"` las pone en columna desde 768 px. |
| `sami-pager` | «Anterior / Siguiente» al final de una guía, documentación o curso, con el título de cada destino y, con `pages`, un desplegable con todas las páginas. Son enlaces normales; con un router, cancela `samiNavigate`. |
| `sami-breadcrumbs` | Migas de pan; las rutas largas se colapsan con "…". `separator`: `chevron`, `slash`, `arrow`, `pipe` o `dot`. `samiNavigate` es cancelable para routers. `label` cambia el nombre del `nav`. |
| `sami-accordion` + `sami-accordion-item` | Secciones plegables (una o varias abiertas con `multiple`). `toggle-all` añade «Expandir todo / Contraer todo» (con texto al lado en `slot="summary"`) y los métodos `expandAll()` y `collapseAll()`. |
| `sami-navbar` | Barra de navegación para sitios y portales: marca, enlaces con submenús y slot `actions`. Por debajo de `expand` (`sm`, `md`, `lg`) los enlaces pasan a un panel lateral. `sticky`, `translucent`, `variant="inverse"`. Megamenú: subenlaces con `group` (columnas), `image` (miniatura) o `mega: true`. Tiendas: `categories` (menú de categorías), slot `search` y `layout="stacked"` (enlaces en una segunda barra). |
| `sami-category-menu` | Menú de categorías de tienda: botón «Categorías» y panel con la lista a la izquierda y los grupos de enlaces de la categoría activa en columnas (`column` apila grupos). Ratón, foco y flechas; en móvil, a pantalla completa y por niveles. `samiSelect` cancelable. |
| `sami-nav-overflow` | Pestañas o filtros que nunca se salen de la fila: lo que no cabe pasa a un menú «Más» (patrón priority+). `keep` fija un elemento; `variant` `underline` o `pill`. |
| `sami-scrollspy` | Índice «En esta página» que marca la sección visible. Lee los títulos de `target` (`headings`, por defecto `h2[id], h3[id]`) o usa `items`. `variant="compact"`: barra «Índice · sección actual» que despliega la lista, con `sticky` y `slot="actions"` (p. ej. «PDF»). |
| `sami-collapse` | Bloque plegable animado con su botón (`label`, `label-open`) o con disparadores externos (`data-sami-toggle="collapse"` + `aria-controls`). Métodos `toggle`, `show`, `hide`. |
| `sami-tree` | Árbol jerárquico (patrón treeview de ARIA): flechas, Inicio/Fin, `*` abre hermanos, búsqueda por letra. `variant="files"` añade iconos de carpeta y archivo; `guides` dibuja líneas. `filterable` añade búsqueda que resalta coincidencias y abre sus carpetas; `checkable`, casillas tri-estado (`samiCheck` con las hojas marcadas); `lazy` en un nodo carga sus hijos al abrirlo (`samiLoad`). Emite `samiSelect` y `samiToggle`. |
| `sami-carousel` | Carrusel con scroll-snap para cualquier contenido: `per-view` (y `per-view-mobile`), `peek` (deja asomar la siguiente), flechas, puntos, `loop` y `autoplay` con botón de pausa; el punto actual muestra cuánto falta para el siguiente pase. ← y → cambian de posición con el foco dentro. Se detiene al pasar el ratón, al enfocar y con movimiento reducido. Cada diapositiva se anuncia como "2 de 5". `indicators="labels"` cambia los puntos por el título de cada diapositiva (`data-label`) sobre una barra de progreso, para portadas. |
| `sami-timeline` | Historial de actividad con fechas relativas, tonos e iconos o avatar. |
| `sami-bottom-nav` | Barra de navegación inferior para móvil (por debajo de 768 px, o siempre con `always`), con contadores y zona segura de iOS. |

**Tableros y aplicaciones**

| Componente | Para qué |
|---|---|
| `sami-sortable` | Lista reordenable arrastrando (ratón, táctil o lápiz) o con teclado: Espacio levanta, flechas mueven, Esc cancela. Listas con el mismo `group` intercambian elementos. |
| `sami-kanban` | Tablero por columnas: totales por columna (`value-format`), límite de tarjetas, prioridad, etiquetas, responsables y vencimiento. Arrastre entre columnas y teclado desde el asa; en táctil, mantener pulsada la tarjeta un momento (`press-delay`, 300 ms por defecto; un aro muestra el progreso) o arrastrar desde el asa. Cerca de los bordes el tablero y la página se desplazan solos. Emite `samiCardMove` con el nuevo orden. |
| `sami-calendar` | Calendario al estilo de Teams. Vistas `day`, `workweek`, `week`, `month` y `agenda` (elige cuáles con `views`). La rejilla horaria tiene fila "Todo el día", horario laboral sombreado (`work-hours`, `work-days`), franjas de `slot-minutes`, zona horaria (`show-timezone`), línea de la hora actual y eventos solapados en carriles. Cada evento puede llevar `location`, `joinUrl` (botón «Unirse» desde 15 min antes), `organizer`, `attendees`, `showAs` (ocupado, provisional, libre, fuera de la oficina, en otro lugar), `recurring`, `cancelled`, `private`, `category` y `locked`. `peek` abre una ficha rápida al pulsar un evento. Arrastrar en un hueco selecciona un rango (`samiRangeSelect`); con `editable`, los eventos se mueven y estiran con el ratón o con Alt + flechas (`samiEventChange`, cancelable). El título abre un minicalendario para saltar de fecha y el slot `actions` añade botones a la cabecera. Las series (`recurrence`: diaria, días laborables, semanal, mensual, anual y sus variantes relativas, con `recurrenceEnd`) se expanden solas. |
| `sami-feedback-form` | Formulario para pedir mejoras o informar de errores: tipo, tema (con `topics`, un buscador), título, descripción, impacto y enlace. Valida, arma la solicitud en Markdown y, con `issue-url`, la abre como issue de GitHub (cancelable con `samiSubmit`). Métodos `validate()`, `getValue()`, `submit()` y `reset()`. |
| `sami-event-form` | Formulario de reunión: título, asistentes, fecha y horas con duración, «Todo el día», zona horaria, repetición, ubicación, reunión en línea, opciones y descripción. `submit()` valida y devuelve el evento listo para `sami-calendar` (también `samiSubmit`). |
| `sami-lightbox` | Galería de miniaturas y visor a pantalla completa: flechas, deslizar en táctil, pie de foto y contador. `captions` muestra el pie sobre cada miniatura; `max` limita las miniaturas y la última indica «+N». `layout="mosaic"` alterna fotos anchas y normales en filas del mismo alto y `slot="cta"` añade una última celda con una llamada a la acción. |
| `sami-chat` | Conversación agrupada por autor y día, con estado de lectura y cuadro de envío (Intro envía, Mayús+Intro salta de línea). `samiSend` es cancelable para enviar por tu API. `label` nombra el historial. |
| `sami-arrange` | Área en la que cualquier contenido se reordena arrastrándolo o con teclado. Con `editing` se mueve; sin él, queda fijo. Áreas con el mismo `group` intercambian piezas (barra superior, cuerpo, barra inferior); `storage-key` guarda el orden; `layout` `stack`, `row`, `grid` o `none` y `data-span` en rejilla. |
| `sami-media-player` | Reproductor de audio (con carátula) o vídeo (`kind`): capítulos, subtítulos, velocidad, anterior/siguiente y teclado. |
| `sami-compare-slider` | Antes y después con un tirador (ratón, táctil o teclado). |
| `sami-image-zoom` | Foto de producto con lupa al pasar, miniaturas y pantalla completa. |
| `sami-image-cropper` | Recorte con proporciones (`aspects`), giro y volteo; devuelve el recorte en `samiChange`. |

**Viajes y reservas**

| Componente | Para qué |
|---|---|
| `sami-search-bar` + `sami-search-field` | Buscador en píldora por segmentos (destino, fechas, huéspedes…) con su panel; al elegir pasa al siguiente. En móvil se apila. |
| `sami-range-calendar` | Llegada y salida en dos meses, con noches, precio por día (`prices`), días no disponibles, `min-nights`/`max-nights` y fechas flexibles. |
| `sami-guest-picker` | Adultos, niños, bebés y mascotas con −/+ y límites. |
| `sami-listing-card` | Alojamiento o experiencia: fotos en carrusel, favorito, insignia, valoración y precio. Sin foto, `placeholder-icon` muestra el icono de la categoría. |
| `sami-cover-card` | Destino o colección a toda foto: título sobre un degradado, icono, texto corto y flecha; toda la tarjeta es el enlace. |
| `sami-favorite-button` | Corazón «Guardar» (`aria-pressed`). |
| `sami-review-score` | Nota numérica con palabra («Fantástico») y número de opiniones. |
| `sami-rating-breakdown` | Reparto de valoraciones por estrellas y notas por categoría. |
| `sami-price-breakdown` | Desglose de precio con total y nota. |
| `sami-amenities` | Servicios con icono; «Mostrar los N servicios» abre la lista completa agrupada. |
| `sami-category-nav` | Fila de categorías con icono y flechas; en mosaico, cada categoría puede llevar su color (`tone`: `accent`, `success`, `warning`, `danger`, `info`, `neutral`). |
| `sami-filter-pill` | Filtro en píldora con contador y panel propio, o conmutable. |
| `sami-facet` | Grupo de filtros con casillas o radios, recuento y «Ver más». |
| `sami-itinerary` | Itinerario por días con horas, tipo, precio y totales. Estados por actividad (`status`: idea guardada, planificado, por verificar, pendiente, confirmada, pago parcial, saldo pendiente, cancelada, reembolsada), `highlight` para lo recién agregado y `layout="board"` para ver los días en columnas. |
| `sami-locale-picker` | País, idioma y moneda. |

**Pedidos, ofertas y finanzas**

| Componente | Para qué |
|---|---|
| `sami-store-card` | Local o tienda: logo, cocina, valoración, tiempo y costo de envío, pedido mínimo, promoción y estado. |
| `sami-product-card` | Producto vertical u horizontal con descuento, etiquetas, vendidos, cuenta atrás, agotado y botón o −/+. |
| `sami-product-options` | Opciones del producto (una, varias o por cantidad) con precios extra, notas y validación. |
| `sami-cart` | Carrito con envío, meta de envío gratis, tarifa de servicio, pedido mínimo y cupón. |
| `sami-coupon`, `sami-promo-code`, `sami-quantity-stepper` | Cupón con código, campo de código con validador y selector −/+ (`label` nombra el grupo). |
| `sami-order-tracker` | Estado del pedido paso a paso, hora estimada y repartidor. |
| `sami-currency-converter` | Cambio de moneda con compra y venta, ahorro frente al banco y cupón. |
| `sami-loan-calculator` | Simulador de crédito hipotecario con cuota, intereses y cronograma. |
| `sami-calculator` | Calculadora con precedencia, porcentaje, signo y teclado físico, sin `eval`; `shuffle="press"` o `"load"` cambia de lugar los dígitos (teclado aleatorio). |
| `sami-pin-pad` | Clave numérica (PIN) como la de los bancos: números en orden o al azar (`shuffle="load"`/`"press"`), puntos de progreso, error y «Confirmar»; la clave no queda en el DOM. |
| `sami-virtual-keyboard` | Teclado en pantalla de texto (QWERTY con ñ, mayúsculas, símbolos) o numérico, ordenado o al azar; escribe en un campo (`target`) sin quitarle el foco. |
| `sami-facts` | Datos clave en línea, mosaicos o lista. |
| `sami-contact-card`, `sami-share` | Contacto de un anunciante y botones para compartir. |
| `sami-pricing` | Planes y precios con facturación mensual o anual. |

**Sitios web**

| Componente | Para qué |
|---|---|
| `sami-hero` | Portada: antetítulo, título (h1), descripción, acciones, cifras e imagen. `layout` `split`, `cover` (imagen de fondo con velo) o `center`; slot `media`. |
| `sami-section-heading` | Encabezado de sección: antetítulo, título (h2–h4), descripción, `align`, `heading-id` y slot `actions`. |
| `sami-feature-card` | Servicio, sector o característica: número («01»), icono o imagen, viñetas, insignia y enlace que cubre la tarjeta. |
| `sami-process` | Proceso en pasos numerados (`steps`), trayectoria con fechas (`timeline`) o hitos sobre una línea horizontal (`milestones`, que pasa a vertical en pantallas estrechas; `current` resalta el hito actual), con subtítulo, viñetas y etiquetas. `flow` dibuja nodos unidos por flechas (`connector` `arrow` o `chevron`, `numbered`), con imagen o icono, insignia y un nodo destacado (`emphasis`). |
| `sami-seal` | Sello circular: una frase alrededor del anillo y un texto corto al centro (iniciales, año) o un icono; `variant` `solid`, `accent` u `outline` y giro lento opcional (`spin`) que respeta «reducir movimiento». |
| `sami-architecture` | Diagrama de arquitectura por carriles (cliente → entrada → servicios): cajas con tecnología, pieza resaltada, separador entre grupos y columnas por carril; se apila en móvil. |
| `sami-blueprint` | Plano de medidas a escala común: equipos, piezas o espacios con sus cotas (rectángulos o diámetros) y barra de escala. Dentro de `data-theme="dark"` queda como un plano técnico. |
| `sami-anatomy` | Anatomía de un nombre o código: cada parte en su caja con su significado debajo (convención de repositorios, SKU, formatos). |
| `sami-pay-info` | Datos para pagar por billetera o transferencia (Yape, Plin, cuenta, CCI) con «Copiar» en cada dato, titular y nota final; `layout="inline"` para una fila. Solo muestra y copia: no procesa pagos. |
| `sami-post-card` | Artículo de blog o noticia: imagen, categoría, fecha con `Intl`, minutos de lectura, extracto, etiquetas y autor; vertical u horizontal. |
| `sami-site-footer` | Pie del sitio: marca, columnas de enlaces, redes y canales, enlaces legales y copyright; colores en `--sami-footer-*`. |

**Aprendizaje, eventos y herramientas**

| Componente | Para qué |
|---|---|
| `sami-course-card`, `sami-curriculum`, `sami-quiz` | Ficha de curso, temario con avance y cuestionario con explicación. |
| `sami-comments` | Comentarios con respuestas, me gusta y fijados. |
| `sami-video-card` | Miniatura de video con duración, avance y «en vivo». `layout="short"`: vídeo vertical 9:16 (reels, shorts) con el título sobre la imagen y la red como insignia. |
| `sami-event-card`, `sami-ticket` | Evento con fecha, lugar y estado; entrada con QR. |
| `sami-seat-map`, `sami-ticket-selector` | Elegir asientos en un mapa o cantidades por tipo de entrada. |
| `sami-whiteboard` | Pizarra al estilo de Miro: barra de herramientas vertical, 10 figuras, iconos del catálogo, marcos, notas, imágenes, resaltador y láser; plantillas, guías, agrupar, bloquear, minimapa. Las flechas salen de cualquier lado de una figura (puntos de conexión al pasar el ratón) y se unen en cualquier punto de otra: el extremo queda fijo en ese punto o flotante si se suelta en el centro, y se curvan arrastrando su punto medio. Las flechas en ángulo salen siempre perpendiculares al lado de la figura, hacen un solo codo («L») cuando las figuras quedan en diagonal y su tramo central se mueve arrastrándolo. Exporta todo, la selección o un marco a PNG, JPG, SVG, PDF, HTML, JSON, draw.io (`.drawio`) o Mermaid; el PNG y el SVG llevan la pizarra dentro y, al abrirlos de nuevo aquí, se siguen editando. Abre o importa (también arrastrando o pegando) pizarras de SAMI, draw.io / diagrams.net, Excalidraw y diagramas Mermaid (`flowchart`/`graph` y `stateDiagram`), que se dibujan con figuras y flechas enganchadas; «Pegar código de diagrama» acepta el texto directamente. Métodos `importText()`, `importFile()`, `exportDrawio()` y `exportMermaid()`. Se escribe dentro de cualquier figura, nota o conector con doble clic, con un clic más sobre la figura elegida o tecleando directamente; la figura crece si el texto no cabe. Barra contextual sobre la selección (editar texto, estilo, alinear, agrupar, duplicar, bloquear, borrar) y panel de estilo a demanda que no tapa lo elegido. |
| `sami-file-converter` | Convierte PDF, imágenes, Word, Excel, CSV, JSON, Markdown, HTML y TXT en el navegador. También está la función `convertFile()`. |
| `sami-fab`, `sami-cookie-consent` | Botón flotante con acciones y aviso de cookies. Con `heading` y `description`, el menú del botón flotante es una tarjeta de contacto (nombre, horario y acciones en filas). |

**Avisos y capas**

| Componente | Para qué |
|---|---|
| `sami-alert` | Aviso en línea `info`, `success`, `warning`, `danger` o `neutral`, con título, acciones y cierre opcional. `variant`: `soft`, `outline` o `solid`. |
| `sami-tooltip` | Pista breve al pasar el ratón o enfocar; se enlaza con `aria-describedby` y se cierra con Esc. `placement`: arriba, abajo, izquierda o derecha (se voltea si no cabe). Solo para texto de apoyo: nada que haga falta para completar una tarea. `describe="false"` cuando la pista solo repite el nombre del control (no se lee dos veces). |
| `sami-drawer` | Panel deslizante desde la izquierda, la derecha, arriba o abajo (hoja inferior en móvil), tres tamaños, slot `footer`. Mismo comportamiento de diálogo que `sami-modal`. |
| `sami-banner` | Aviso de ancho completo: `tone`, `variant` `soft` o `solid`, acción, `sticky` y cierre que se recuerda (`storage-key`). |
| `sami-alert-dialog` | Diálogo de alerta con icono y tono; `confirm-text` pide escribir una palabra para confirmar, `auto-close` cierra con cuenta atrás y `loading` muestra el proceso. |
| `sami-tour` | Recorrido guiado o popover navegable («Novedades»): pasos anclados a un elemento o centrados, puntos, Anterior/Siguiente, ←/→, `spotlight`; `storage-key` lo muestra una sola vez. |

**Deprecados (v0).** Los 23 componentes de la primera versión (`sami-card`, `sami-header`, `sami-sidebar`, `sami-grid`, `sami-input`, `sami-tag`…) están deprecados: no los uses en proyectos nuevos. Siguen funcionando por compatibilidad, avisan una vez en la consola con el componente que los sustituye y se retirarán en la próxima versión mayor. Llevan `@deprecated` en su JSDoc, así que tu editor los tacha (`components.d.ts`) y su readme y la documentación lo indican. La lista con su sustituto está en `componentes.html#sami-docs-idx-heredados`.

### Ejemplos

```html
<sami-stat label="MRR" value="268,4 mil US$" delta="12.4" trend="[210,224,231,248,268]"></sami-stat>

<sami-chart type="area" label="Ingresos recurrentes" value-format="currency"
  data='{"labels":["ene","feb","mar"],"series":[{"name":"MRR","values":[210,224,231]}]}'>
</sami-chart>

<sami-popover label="Acciones">
  <sami-button slot="trigger" icon="more-horizontal" icon-only label="Más acciones"></sami-button>
  <sami-menu-item icon="pencil">Editar</sami-menu-item>
  <sami-menu-item icon="trash" tone="danger">Eliminar</sami-menu-item>
</sami-popover>
```

```js
const table = document.querySelector('sami-data-table');
table.columns = [
  { key: 'account', label: 'Cuenta', type: 'user', sortable: true },
  { key: 'mrr', label: 'MRR', type: 'currency', sortable: true },
  { key: 'change', label: 'Variación', type: 'delta' },
  { key: 'status', label: 'Estado', type: 'badge', tones: { Activa: 'success', 'En riesgo': 'warning' } },
];
table.rows = [{ id: 1, account: 'Rumbo Logística', mrr: 18400, change: 12.4, status: 'Activa' }];
```

```html
<sami-tabs label="Secciones del cliente"
  items='[{"value":"resumen","label":"Resumen"},{"value":"facturas","label":"Facturas","badge":3}]'>
  <div data-tab="resumen">…</div>
  <div data-tab="facturas">…</div>
</sami-tabs>

<sami-alert tone="warning" heading="Cuota casi agotada">
  Has usado el 92 % de las llamadas a la API este mes.
  <sami-button slot="actions" size="sm" label="Ampliar plan"></sami-button>
</sami-alert>

<sami-file-upload label="Adjuntos" hint="PDF o CSV, hasta 10 MB" accept=".pdf,.csv" multiple max-size-mb="10"></sami-file-upload>

<sami-drawer id="filtros" heading="Filtros">
  …
  <sami-button slot="footer" variant="primary" label="Aplicar"></sami-button>
</sami-drawer>
<script>document.querySelector('#filtros').show();</script>
```

```html
<sami-combobox label="País" clearable
  options='[{"value":"pe","label":"Perú"},{"value":"cl","label":"Chile"},{"value":"mx","label":"México"}]'></sami-combobox>

<sami-date-picker label="Periodo del informe" range min="2026-01-01"></sami-date-picker>

<sami-range label="Rango de precio" dual min="0" max="500" value='[80,320]' value-format="currency" currency="USD"></sami-range>

<sami-time-picker label="Hora de envío" value="08:30" step="15" min="07:00" max="21:00"></sami-time-picker>

<sami-rich-text label="Notas" maxlength="2000" toolbar="bold italic | bulletList numberedList | link"></sami-rich-text>
```

```js
const board = document.querySelector('sami-kanban');
board.columns = [
  { id: 'lead', title: 'Prospecto' },
  { id: 'won', title: 'Ganado', tone: 'success' },
];
board.cards = [{ id: 'k1', column: 'lead', title: 'Norte Labs', value: 18400, assignees: ['Ana Torres'] }];
board.addEventListener('samiCardMove', e => guardar(e.detail.card.id, e.detail.to));
// Para añadir o quitar tarjetas asigna un array nuevo: board.cards = [...board.cards, nueva]

const chat = document.querySelector('sami-chat');
chat.addEventListener('samiSend', async e => {
  e.preventDefault();                 // el componente no lo añade solo
  const msg = await api.enviar(e.detail);
  chat.addMessage(msg);
});
```

Las props que son listas (`options`, `items`, `cards`, `events`…) aceptan JSON en el atributo o un array por JavaScript. Stencil solo vuelve a pintar si cambia la referencia: asigna siempre un array nuevo, no el mismo modificado.

Para cambiar el texto de un botón usa la prop `label` (`btn.label = 'Guardar cambios'`), no `textContent`: este último borra el `<button>` interno.

### Notificaciones

```js
import { toast } from '@jersson-arrivasplata-rojas/sami';

toast.success('Informe guardado', { description: '«MRR Enterprise» ya está en tus informes.' });
toast('Informe duplicado', { action: { label: 'Deshacer', onClick: undo } });
```

`tone` acepta cualquier [estado](docs/status.md). Un aviso en curso no se cierra solo; actualízalo al terminar:

```js
const id = await toast.loading('Importando 42 facturas…');
toast.update(id, { title: '42 facturas importadas', tone: 'completed' });
toast.status('degraded', 'Pagos más lentos de lo normal');
toast.critical('Servicio de facturación caído');
```

Sin bundler: `window.samiToast.success(...)`. Como máximo se muestran 3 a la vez; se pausan con el ratón o el foco encima, y los errores y los estados críticos se anuncian como `assertive`.

### Confirmaciones

```js
import { confirmDialog, alertDialog } from '@jersson-arrivasplata-rojas/sami';

if (await confirmDialog({ title: '¿Eliminar el proyecto?', message: 'No se puede deshacer.', confirmLabel: 'Eliminar', tone: 'danger' })) {
  borrar();
}
await alertDialog({ title: 'Mantenimiento el domingo', message: 'De 02:00 a 03:00.' });
```

Crean un `sami-modal` pequeño y devuelven `true`/`false`. Sin bundler: `window.samiConfirm(...)` y `window.samiAlert(...)`.

### Funciones en HTML plano

Al cargar SAMI, `window.sami` reúne las utilidades:

- avisos y diálogos: `toast`, `confirm`, `alert`;
- formato: `formatValue`, `formatDelta`, `relativeTime`, `plural`, `initials`;
- `passwordStrength`, `sanitizeHtml`, `parseTime`, `contrastRatio`, `readableInk`, `getLocale`;
- navegación: `rememberNav` (scroll y foco de la barra lateral entre páginas);
- iconos: `registerIcons`, `iconNames`;
- estados: `resolveTone`, `statusDef`, `statusLabel`, `statusList`, `registerStatus`;
- las [utilidades del navegador](docs/utilities.md): `copyText`, `isMobile`, `deviceInfo`, `filterElements`, `downloadCanvas`, `openShare`, `highlightAll`…

```js
sami.formatValue(1284567.5, 'compact'); // "1,3 M"
sami.relativeTime(pedido.fecha);        // "hace 2 días"
```

La galería tiene una sección para probar cada una («Funciones JavaScript», `demo/components-personalizar.html#sami-docs-functions`).

### Utilidades del navegador

Antes de escribir tu propia función para copiar, detectar el móvil, filtrar una lista, descargar una imagen, compartir o resaltar código, usa la de SAMI: es la misma que usan los componentes y se puede ampliar.

```js
import { copyText, isMobile, filterElements, downloadCanvas, openShare, highlightAll } from '@jersson-arrivasplata-rojas/sami';

await copyText('20999000123', { toast: 'RUC copiado' });  // también en http
if (isMobile()) abrirApp();
const { shown } = filterElements('#productos li', 'cafe'); // sin distinguir tildes
await downloadCanvas(grafico, 'ventas.png');
openShare('linkedin', location.href);
highlightAll();                                             // pre code[class*="language-"]
```

Para ampliarlas:

- `registerShareNetwork()` añade redes, que también aparecen en `sami-share`.
- `registerLanguage()` añade lenguajes a `sami-code-snippet` y a `highlightAll`.
- `registerCaptureRenderer()` conecta html2canvas u otro motor para capturar HTML.
- `registerDeviceCheck()` y `registerMobilePattern()` amplían la detección del dispositivo.

Referencia completa: [Utilidades del navegador](docs/utilities.md).

### Iconos

`<sami-icon name="bar-chart">` incluye 277 iconos de trazo (derivados de Lucide, licencia ISC; ver [créditos](docs/credits.md)); el catálogo con buscador está en la galería (`demo/components-marca.html#sami-docs-icons`) y `iconNames()` devuelve la lista. Para añadir más:

```js
import { registerIcons } from '@jersson-arrivasplata-rojas/sami';
registerIcons({ rocket: '<path d="…" />' });
```

## Navegadores y dispositivos

Resumen; la tabla por motor de renderizado está en [Compatibilidad con navegadores](docs/browser-support.md).

SAMI se compila con Stencil 4.45: un solo build en módulos ES (`sami.esm.js`, `type="module"`). Desde Stencil 3 no existe la versión ES5 (`nomodule`). Soporte oficial de Stencil 4: Chrome y Edge 79+, Firefox 70+ y Safari 14+ (también en iOS). Los navegadores anteriores muestran el HTML de la página y el `<noscript>`.

| Navegador | Soporte |
|---|---|
| Chrome, Edge (Chromium), Firefox, Safari, Samsung Internet y Opera actuales | Completo |
| Safari 14+ / iOS 14+ | Funciona, con las degradaciones de abajo |
| Chrome y Edge 79+, Firefox 70+ | Funciona, con las degradaciones de abajo |
| Edge 12–18 (EdgeHTML), Safari < 14, Chrome < 79, Firefox < 70 | Sin componentes: se ve el HTML de la página y el `<noscript>` |
| Internet Explorer 11 | **No soportado.** Microsoft lo retiró en 2022 y el tema depende de variables CSS que IE no tiene |

Lo que se simplifica en navegadores antiguos (todo sigue siendo usable):

| Si falta… | Qué pasa |
|---|---|
| `<dialog>` (Safari < 15.4, Firefox < 98) | `sami-modal`, `sami-drawer`, `sami-lightbox` y `sami-command-palette` usan una alternativa con fondo, foco atrapado, Esc y devolución del foco. |
| `:focus-visible` (Safari < 15.4) | El anillo de foco aparece también al hacer clic, no solo con teclado. |
| `gap` en flexbox (Safari 14.0) | Algunos grupos quedan sin separación entre elementos. |
| Container queries (Chrome < 105, Safari < 16) | Las cifras de `sami-stat` usan un tamaño fijo en vez de adaptarse a la tarjeta. |
| `color-mix()` | Se usan los colores `*-soft` fijos de los tokens. |
| `ResizeObserver`/`scroll-snap` | `sami-carousel` cambia de diapositiva sin ajuste magnético; flechas y puntos siguen funcionando. |

**Dispositivos.** Las pantallas se adaptan desde 320 px. Por debajo de 1024 px el rail lateral pasa a panel deslizante; en móvil, `sami-drawer` ocupa todo el ancho. Se respetan las zonas seguras de iOS (`viewport-fit=cover`), `prefers-reduced-motion`, `prefers-color-scheme` y `forced-colors` (alto contraste de Windows). Las demos se revisaron en Chrome actual a 390 px y a 1280–1440 px, en claro y oscuro. Las versiones mínimas de la tabla se apoyan en las alternativas de arriba, pero no se han probado en esos navegadores reales: conviene una pasada en BrowserStack o en dispositivos antes de prometer soporte a un cliente.

## Integración con frameworks

Son Web Components estándar: funcionan en cualquier página que cargue `sami.css` y el loader. El build genera además envoltorios con tipos y enlace a formularios en `frameworks/`:

| Entorno | Cómo |
|---|---|
| HTML, PHP, Django, Rails, .NET, WordPress… | Las etiquetas `<link>` y `<script>` de [Uso](#uso). Las listas se pasan como JSON en el atributo o por JavaScript. |
| React 16–18 | `frameworks/react`: `<SamiButton>`, `<SamiTabs>`… con props tipadas y eventos como `onSamiChange`. Registra los componentes solo. |
| React 19 | Admite custom elements de forma nativa: puedes usar `<sami-button>` directamente o los envoltorios. |
| Angular | `frameworks/angular`: declara `DIRECTIVES` y los accesores `TextValueAccessor` (text-field, textarea), `SelectValueAccessor` (select, segmented, radio-group) y `BooleanValueAccessor` (checkbox, switch) en tu módulo. Combobox, date-picker, time-picker, color-picker, rating, chip-group y range usan el accesor de selección; otp-input y rich-text, el de texto, y llama a `defineCustomElements()` de `@jersson-arrivasplata-rojas/sami/loader`. Con eso funcionan `ngModel` y los formularios reactivos. |
| Vue 3 | `frameworks/vue`: componentes con `v-model` en los mismos campos (incluidos combobox, date-picker, time-picker, color-picker, rating, rich-text, range, chip-group y otp-input). Llama a `defineCustomElements()` al iniciar la app. |
| Sin bundler | `<script type="module" src="https://unpkg.com/@jersson-arrivasplata-rojas/sami/dist/sami/sami.esm.js">` una vez publicado el paquete. |

Los envoltorios son código fuente generado en cada build: para publicarlos como paquetes propios (`@…/sami-react`, `-angular`, `-vue`) hace falta añadir a cada carpeta su `package.json` y su compilación.

En Angular, añade `CUSTOM_ELEMENTS_SCHEMA` si usas las etiquetas sin los envoltorios.

## Criterios de diseño

La carpeta `Base/` recoge las guías que siguen los componentes:

- Paleta sobria con un solo acento y una sola familia tipográfica; cifras tabulares en tablas y deltas.
- Todos los estados resueltos: hover, foco visible, presionado, deshabilitado, carga (esqueletos) y vacío con orientación.
- Movimiento de 120–240 ms con salida suave; desactivado con `prefers-reduced-motion`.
- Gráficos con paleta categórica en orden fijo, un solo eje, marcas finas, leyenda a partir de 2 series, tooltip y alternativa en tabla.

## Publicar e instalar el paquete

Notas de mantenimiento, ordenadas a partir de `data/data.txt`. El paquete es `@jersson-arrivasplata-rojas/sami`.

### Qué se publica

`package.json` → `files` publica solo `dist/` (componentes, `sami.css`, tipos y custom elements sueltos), `loader/`, `docs/` y `sami-skills/` (sin `sami-skills/evals/`), más `readme.md`, `CHANGELOG.md`, `LICENSE` y `package.json`. Las dependencias que solo usa la compilación (Stencil Sass, polyfills de Rollup, webpack, `@types/*`) están en `devDependencies`, así que no se instalan en los proyectos que usan SAMI.

### Antes de publicar

1. Sube la versión en `package.json` (`npm version patch|minor|major --no-git-tag-version`) y en la portada (`src/index.html` y su traducción en `src/demo/i18n-docs.js`). La barra lateral de la documentación y las SAMI Skills la toman de `package.json` al ejecutar `npm run gallery:snippets`, `npm run docs:site` y `npm run skills:build`.
2. Pasa «Sin publicar» del `CHANGELOG.md` a un encabezado con la versión y la fecha.
3. `npm test` y revisa el contenido del paquete con `npm pack --dry-run`.
4. Publica. `prepublishOnly` ejecuta `npm run build` y `npm run skills:build`, así que `dist/` y las SAMI Skills salen de la misma versión.
5. Etiqueta la versión en git (`git tag v<versión> && git push --tags`) y despliega `www/` en [sami.jerssonarrivasplata.com](https://sami.jerssonarrivasplata.com/) (con `npm run seo -- --site https://sami.jerssonarrivasplata.com`).

### npm (registro público)

```bash
npm login --registry=https://registry.npmjs.org/ --scope=@jersson-arrivasplata-rojas
npm config set @jersson-arrivasplata-rojas:registry https://registry.npmjs.org/
npm publish --access=public   # prepublishOnly compila y regenera las skills
```

Instalar en otro proyecto:

```bash
npm install @jersson-arrivasplata-rojas/sami
```

### GitHub Packages

Guía: https://docs.github.com/en/packages/quickstart

```bash
npm config set @jersson-arrivasplata-rojas:registry https://npm.pkg.github.com
npm login --registry=https://npm.pkg.github.com --scope=@jersson-arrivasplata-rojas
npm publish
```

Para instalar desde GitHub Packages, el proyecto consumidor necesita la misma línea `@jersson-arrivasplata-rojas:registry=…` en su `.npmrc` y un token con permiso `read:packages`.

Instalar directo desde el repositorio, sin registro:

```bash
npm install github:jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203
```

### Volver al registro por defecto

```bash
npm config set registry https://registry.npmjs.org/
npm config delete @jersson-arrivasplata-rojas:registry
```

### Limpieza cuando la instalación falla

```bash
npm cache clean --force
npm prune
npm install --registry https://registry.npmjs.org
```

### Proxies corporativos con certificados propios

Estos comandos **desactivan la verificación TLS** y exponen a ataques de intermediario. Úsalos solo de forma temporal en una red que lo exija, y revierte después:

```bash
npm config set strict-ssl false        # revertir: npm config set strict-ssl true
yarn config set strict-ssl false       # revertir: yarn config set strict-ssl true
export NODE_TLS_REJECT_UNAUTHORIZED=0  # solo en la sesión actual; revertir: unset NODE_TLS_REJECT_UNAUTHORIZED
```

Es mejor configurar el certificado de la empresa: `npm config set cafile /ruta/al/certificado.pem`.

### Otras notas del proyecto

```bash
npm init stencil                          # cómo se creó el proyecto
npm install @stencil/sass --save-dev      # Sass para los estilos
npx -p @angular/cli ng new angular-workspace --no-create-application
npx -p @angular/cli ng generate library component-library
npm install @stencil/angular-output-target --save-dev
```

El panel en React que consume esta librería vive en el proyecto `STENCIL-PROY-V1-SAMI-DASHBOARD-REACT-S2203`.

Corregí tres comandos de las notas originales: `--scope` va sin barra (`@jersson-arrivasplata-rojas`, no `/@…`), `npm config set registry=…/@scope` no es una forma válida de fijar el registro de un scope, y la URL `github.com/…/@jersson-arrivasplata-rojas/sami` no existe.

## Cobertura frente a un dashboard completo

Se tomó como referencia el menú de una plantilla de administración comercial (unas 250 páginas) y la guía de componentes de una plantilla CRM en Tailwind. Las páginas son composiciones: con SAMI se arma cada una a partir de los componentes de arriba. Esta tabla dice qué se puede construir ya y qué falta.

| Sección | Con qué se construye | Falta |
|---|---|---|
| Dashboards, Analytics, Reports, Finance | app-shell, nav, topbar, page-header, stat, chart, data-table, segmented, select, date-picker | — (la demo de Informes es un ejemplo completo) |
| CRM, Customers, Orders & Billing, Catalog, Inventory, Online Store, People, Support | data-table (con selección de filas), tabs, drawer, timeline, breadcrumbs, badge, avatar, avatar-group, pagination, empty-state, alert, kanban | Acciones en lote ya preparadas (la selección existe; los botones de la barra los pone cada página) |
| Forms: Field Types, Validation, Step Forms, File Uploads | text-field, textarea, select, combobox, chips-input, checkbox, radio-group, switch, range, otp-input, date-picker, stepper, file-upload | Constructor de formularios |
| Date/Time Fields | `sami-date-picker` (fecha o rango), `sami-time-picker` | Fecha y hora en un solo campo |
| Components (UI) | accordion, alert (3 variantes), avatar(-group), badge, breadcrumbs, button(-group), toggle-button, close-button, copy-button, chip-group, collapse, list-group, popover + menu-item, modal (hasta 2xl y pantalla completa, confirmaciones), drawer (4 lados), navbar, nav-overflow, scrollspy, progress, spinner, tabs (horizontal y vertical), toaster, tooltip (4 lados), lightbox, sortable, carousel, tree, rating, color-picker, password-field | Cuenta atrás |
| Layout, Typography, Utilities | rejilla de 12 columnas, CSS Grid, pilas, tipografía, `sami-prose`, tablas simples, proporciones, utilidades responsive | — |
| Maps | `sami-map` (teselas, estilos, marcadores con ficha y arrastrables con coordenadas, pin, tramos de viaje editables, rutas, polígonos, círculos, ubicación) | Agrupación de marcadores, rutas calculadas por calles |
| Tables | data-table (orden, búsqueda, paginación, tipos de celda, densidad, rayada, bordes, selección, columnas redimensionables y ajustables al contenido, mostrar/ocultar columnas, preferencias guardadas) | Filas expandibles |
| Charts | `sami-chart`: línea, área, barras (verticales, apiladas, horizontales), anillo, circular, dispersión, indicador, radar y mapa de calor | Polar, burbujas y combinados barra + línea |
| Calendar, Bookings | `sami-calendar` (día, semana laboral, semana, mes y agenda; ficha rápida, arrastrar para crear, mover y estirar) + `sami-event-form` para crear y editar, con repeticiones | Varias zonas horarias a la vez, excepciones dentro de una serie |
| Work (kanban), Pipeline | `sami-kanban` + drawer, combobox, date-picker | — (la demo tiene `#/pipeline`) |
| Company Chat, Email | `sami-chat`, lista de conversaciones con data-table o nav | Adjuntos y emojis en el cuadro de envío |
| Sign-In Screens, Additional Screens | text-field, checkbox, button, alert, otp-input, empty-state | — (no hay páginas de ejemplo) |
| Mobile | app-shell, bottom-nav, drawer `side="bottom"` | — |
| Icons | `sami-icon` (unos 115) + `registerIcons()` | — |

## Limitaciones conocidas

- **Rutas del build www:** las demos cargan el entry con ruta relativa (`build/sami.esm.js`). Con Stencil 2.15, una ruta absoluta se reescribía a un archivo con hash que importaba chunks inexistentes; se mantienen relativas por seguridad.
- **Arrastre táctil:** en `sami-kanban` y `sami-sortable`, un deslizamiento rápido desplaza la página; para arrastrar hay que mantener pulsada la tarjeta unos 300 ms (vibra si el dispositivo lo permite) o usar el asa ⠿, que arrastra al momento. Se probó con eventos táctiles emulados en Chrome, no en un teléfono real.
- **Editor de texto enriquecido:** usa `document.execCommand`, marcado como obsoleto pero disponible en todos los navegadores; el HTML resultante se limpia siempre con `sanitizeHtml`. Aun así, vuelve a sanear en el servidor antes de guardar o mostrar HTML de usuarios.
- **Stencil 4 en Windows:** si compilas con un `stencil.config.ts` fuera de la carpeta del proyecto (sin un `package.json` en ninguna carpeta superior), Stencil 4.45 puede quedarse en un bucle al resolver paquetes (compara `C:/` con `C:\`). Deja la configuración dentro del proyecto.
- **Avisos de Sass:** la compilación muestra avisos de sintaxis antigua (`@import`, `red()`, `map-get`…) que Dart Sass 3 eliminará. No impiden compilar; migrar a `@use` y a los módulos `sass:color`, `sass:map` y `sass:list` queda pendiente.
- **Teselas del mapa:** `sami-map` usa por defecto los servidores de OpenStreetMap, pensados para uso moderado. Para producción con tráfico, apunta `tile-url` a un proveedor propio o de pago y respeta su atribución (`attribution`).
- **Calendario:** desde esta versión `start-hour` y `end-hour` valen 0 y 24 por defecto (antes 7 y 21) y la vista abre en el horario laboral. Si dependías de la rejilla corta, pásalos de forma explícita.
- Todos los componentes y las utilidades tienen specs (`npm run test.spec`): 225 suites, 840 pruebas.

## Creador

SAMI Components es un proyecto de **Jersson G. Arrivasplata Rojas** ([sitio personal](https://jerssonarrivasplata.com) · [GitHub](https://github.com/jersson-arrivasplata-rojas) · [sitio de SAMI](https://sami.jerssonarrivasplata.com/)).

Licencia [MIT](LICENSE): puedes usarlo en proyectos personales y comerciales, modificarlo y distribuirlo manteniendo el aviso de copyright. Una mención o enlace al proyecto se agradece.

## Contribuir

SAMI crece con la comunidad: nuevos componentes, idiomas (`registerDictionary()`), iconos con su licencia, ejemplos, pruebas y documentación. Lee [CONTRIBUTING.md](CONTRIBUTING.md), haz un *fork* y envía un [pull request](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/pulls), o [reporta un problema](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/issues).
