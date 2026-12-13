<!-- Generado desde sami-skills/skills/*/SKILL.md (npm run skills:build). Fuente: https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/tree/master/sami-skills -->

# SAMI en este proyecto

Este proyecto usa **SAMI** (`@jersson-arrivasplata-rojas/sami`) como sistema de diseño y librería de componentes. Sigue estas dos guías.

---

# Guía 1 · SAMI · Diseño

SAMI es un sistema de diseño **sobrio**: un solo acento de marca, superficies neutras, una familia tipográfica y movimiento breve. Los datos y las acciones importantes destacan porque nada más compite con ellos. Todo el aspecto sale de variables CSS `--sami-*` que vienen en `sami.css`, con un valor para el tema claro y otro para el oscuro.

Esta skill decide **cómo se ve** una interfaz. Para elegir y usar las etiquetas `<sami-…>`, usa también la skill `sami-components`.

## Primero: ¿a qué nivel adopta SAMI el proyecto?

Mira `package.json`, el `<head>` de las plantillas y las hojas de estilo, y ubica el proyecto en uno de estos niveles. No mezcles otro sistema de diseño en lo que construyas.

| Nivel | Señal en el proyecto | Qué haces |
|---|---|---|
| **1. Solo diseño** | Carga `sami.css`, pero no usa etiquetas `<sami-…>` (o no puede ejecutar JavaScript). | Maqueta con HTML propio, tokens `var(--sami-…)`, la rejilla y las clases `sami-*` y el kit solo CSS (`.sami-btn`, `.sami-badge`, `.sami-alert`, `.sami-check`). Ver [layout-css.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/layout-css.md). |
| **2. Diseño + componentes** | Carga `sami.css` y `sami.esm.js` / `defineCustomElements()`. | Usa los componentes (skill `sami-components`) y estas reglas para todo lo que escribas alrededor. |
| **3. Marca propia sobre SAMI** | Llama a `applyBrand()` / `applyTheme()`, o redefine tokens después de `sami.css`. | Respeta ese tema: cambia tokens, nunca los estilos de la librería. Ver [brand-theme.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/brand-theme.md). |
| **Aún no usa SAMI** | Nada de lo anterior. | Instálalo (`npm install @jersson-arrivasplata-rojas/sami`) y carga `sami.css` una sola vez por página, o enlázalo por CDN. Pregunta antes si el proyecto ya tiene otro sistema de diseño. |

## Reglas que no se negocian

1. **Ningún valor suelto.** Colores, tamaños de letra, espacios, radios, sombras, duraciones y capas salen de un token: `color: var(--sami-ink-2)`, `padding: var(--sami-space-4)`, `border-radius: var(--sami-radius-md)`. Un `#hex`, un `rgb()` o un `px` que no sea un token es un error, salvo `1px`/`2px` de bordes y anillos de foco.
2. **Claro y oscuro siempre.** Usa los tokens semánticos (`--sami-surface`, `--sami-ink`, `--sami-line`…) y el oscuro sale solo. Si creas un color propio, define su valor claro **y** su valor oscuro (`[data-theme="dark"]` y `@media (prefers-color-scheme: dark)`).
3. **Un solo acento.** `--sami-accent` es para la acción principal, el elemento activo y el foco. No pintes de acento títulos, fondos grandes ni decoraciones. Una pantalla tiene **un** botón `primary` por grupo de acciones.
4. **Los colores de estado solo comunican estado.** `success`, `warning`, `danger`, `info`, `critical`, `neutral` y `discovery` no son colores de decoración ni de series de gráficos. El color nunca va solo: acompáñalo de icono y texto. Ver [states.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/states.md).
5. **Contraste comprobado.** Texto ≥ 4.5:1; bordes de controles, iconos y foco ≥ 3:1. Para texto sobre el acento usa `--sami-accent-ink`; para enlaces y texto de acento sobre superficie, `--sami-accent-text` (no `--sami-accent`).
6. **Escalas cerradas.**
   - Espacios en base 4: `--sami-space-1` (4 px) … `--sami-space-16` (64 px).
   - Texto: `--sami-text-xs` 12 · `sm` 13 · `base` 14 · `md` 16 · `lg` 18 · `xl` 22 · `2xl` 26 · `3xl` 32 px. Interlineado `--sami-leading` (1.5) y `--sami-leading-tight` (1.25) en títulos.
   - Radios: `--sami-radius-xs` 4 · `sm` 6 · `md` 10 · `lg` 14 · `full`. Controles e inputs usan `md`; tarjetas y paneles, `lg`; píldoras, `full`.
   - Alturas de control: `--sami-control-sm` 30 · `md` 36 · `lg` 44 px.
   - Sombras: `--sami-shadow-1` (reposo), `-2` (tarjeta elevada), `-pop` (menús y popovers), `-modal` (diálogos). Nada de sombras inventadas.
   - Capas: `--sami-z-sticky` 20 · `rail` 40 · `popover` 60 · `modal` 80 · `toast` 100.
7. **Una familia tipográfica.** `--sami-font` para todo (Inter si está instalada, si no la del sistema; SAMI no la descarga). `--sami-font-heading` solo para títulos de sitio (hero, secciones). `--sami-font-mono` para código y cifras de ancho fijo. Las cifras en tablas y métricas llevan `font-variant-numeric: tabular-nums`.
8. **Movimiento breve y con propósito.** Duraciones `--sami-duration-1/2/3` (120/180/240 ms) con `--sami-ease-out`. Nada de `ease-in` en la interfaz ni de `transition: all`. Pulsar un botón escala a `0.97`. Todo movimiento se quita con `prefers-reduced-motion: reduce`. Ver [motion-a11y.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/motion-a11y.md).
9. **Foco visible siempre.** Anillo de 2 px con `--sami-focus` y desplazamiento de 2 px, solo con teclado (`:focus-visible`). Nunca `outline: none` sin sustituto.
10. **No edites SAMI; sobrescribe tokens.** Tu hoja va **después** de `sami.css`. Para un bloque distinto, redefine los tokens dentro de una clase tuya. Los tokens nuevos llevan tu propio prefijo (`--mi-…`), nunca `--sami-…`.
11. **Texturas: una por página y lejos de los datos.** `sami-texture-grain`, `-dots`, `-grid` son decorativas; `sami-texture-hatch` marca datos estimados o pendientes.
12. **Táctil.** En móvil, toda zona tocable mide al menos `--sami-touch-target` (48 px Android, 44 px iOS) y respeta las áreas seguras (`--sami-safe-*`).

## Cómo trabajar

### Al diseñar una pantalla o sección nueva

1. **Identifica el tipo de superficie:** panel u operación (densidad, escaneo rápido, tablas y cifras), sitio web (portada, secciones, lectura), app móvil o documento imprimible. Elige la plantilla de SAMI que corresponda (ver la skill `sami-components`).
2. **Estructura con la rejilla de SAMI** (`sami-container`, `sami-row` + `sami-col-*`, `sami-grid`, `sami-vstack`/`sami-hstack`). Puntos de corte: `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 · `2xl` 1536 px.
3. **Jerarquía con tamaño y peso, no con color.** Un `h1` por página; tinta `--sami-ink` para lo principal, `--sami-ink-2` para lo secundario y `--sami-muted` para metadatos.
4. **Superficies por capas:** fondo `--sami-bg` → tarjeta `--sami-surface` con borde `--sami-line` → zona interior `--sami-surface-2`. Las líneas separan; las sombras solo elevan lo que flota.
5. **Estados completos:** vacío (qué pasó y cuál es el siguiente paso), cargando (esqueleto con la forma final, no un spinner a pantalla completa), error junto a su causa, éxito breve.
6. **Comprueba en claro y en oscuro, a 360 px y en escritorio, con teclado y con movimiento reducido.**

### Al cambiar la marca o el tema

- Un solo color de marca → `applyBrand('#0f766e')` o `brandCss('#0f766e')` (calcula los 8 tokens del acento en claro y oscuro con contraste comprobado).
- Tipografía, neutros, radios, densidad, sombras, velocidad → `applyTheme({ brand, neutral, font, radius, density, motion, … })` o `<sami-theme-editor persist="mi-tema" preview>` para que la persona lo ajuste y exporte el CSS.
- Solo un bloque → `applyBrand(color, { selector: '.mi-promo' })` o tokens dentro de `.mi-promo { … }`.

Detalles, presets y CSP estricta: [brand-theme.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/brand-theme.md). Valores exactos de cada token: [tokens.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/tokens.md).

### Al revisar una interfaz

Sigue [review.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/review.md). Entrega los hallazgos en **una tabla** `| Antes | Después | Por qué |`, una fila por problema, con el token o la regla de SAMI que lo resuelve:

| Antes | Después | Por qué |
| --- | --- | --- |
| `color: #0652dd` | `color: var(--sami-accent-text)` | Valor suelto; además el texto de acento usa `-text` para mantener 4.5:1 |
| `padding: 15px` | `padding: var(--sami-space-4)` | Fuera de la escala de 4 |
| `transition: all .3s ease-in` | `transition: background-color var(--sami-duration-1) var(--sami-ease-out)` | Propiedad concreta, duración de SAMI, nunca `ease-in` |
| Badge rojo para «Premium» | `<sami-badge tone="accent">` | `danger` es solo para errores |

## Referencias

| Archivo | Cuándo leerlo |
|---|---|
| [references/tokens.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/tokens.md) | Valor exacto de cualquier token, en claro y oscuro (generado desde la librería). |
| [references/brand-theme.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/brand-theme.md) | Marca, tema completo, presets, colores propios, barra lateral, CSP. |
| [references/states.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/states.md) | Tonos, 27 estados semánticos, clases `sami-tone--*` y funciones. |
| [references/motion-a11y.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/motion-a11y.md) | Movimiento, foco, contraste, movimiento reducido, alto contraste, táctil. |
| [references/layout-css.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/layout-css.md) | Rejilla, tipografía, utilidades, tarjetas `sami-panel` y kit solo CSS. |
| [references/review.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-design/references/review.md) | Lista de comprobación y búsquedas para auditar un proyecto. |

Documentación completa: https://sami.jerssonarrivasplata.com · Diseño en vivo: https://sami.jerssonarrivasplata.com/demo/components-marca.html

---

# Guía 2 · SAMI · Componentes

SAMI son más de 180 Web Components estándar (`<sami-…>`), accesibles, en tres idiomas (es / en / pt) y sin Shadow DOM, hechos con Stencil 4. Funcionan en cualquier tecnología que pinte HTML. Toman su aspecto de los tokens de `sami.css`: para decisiones visuales usa también la skill `sami-design`.

## Antes de escribir código

1. **Comprueba si SAMI está instalado.** Busca `@jersson-arrivasplata-rojas/sami` en `package.json`, o `sami.css` / `sami.esm.js` en las plantillas. Si no está, instálalo (ver abajo) o pregunta si el proyecto prefiere el CDN.
2. **Busca el componente en el catálogo** ([references/catalog.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/catalog.md)) antes de crear uno propio. SAMI casi siempre ya lo tiene, y el suyo es accesible, traducido y sigue el tema.
3. **Lee la ficha de API** del componente (`references/api/<etiqueta>.md`) antes de escribir sus atributos. Trae sus props (con los valores válidos), eventos, métodos, slots y, al final, **los tipos de datos** de cada lista u objeto (`NavItem`, `DataTableColumn`, `ChartData`…). **No inventes props, eventos, slots ni campos.** Si el paquete está instalado, la fuente de verdad de la versión del proyecto es `node_modules/@jersson-arrivasplata-rojas/sami/dist/types/components.d.ts`.
4. **Elige la receta de tu framework** en [references/frameworks.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/frameworks.md).

## Instalar y cargar (una sola vez por página)

```bash
npm install @jersson-arrivasplata-rojas/sami
```

```js
// Con bundler (Vite, webpack, esbuild, Next, Nuxt…)
import '@jersson-arrivasplata-rojas/sami/dist/sami/sami.css';
import { defineCustomElements } from '@jersson-arrivasplata-rojas/sami/loader';
defineCustomElements();
```

```html
<!-- Sin bundler -->
<link rel="stylesheet" href="https://unpkg.com/@jersson-arrivasplata-rojas/sami/dist/sami/sami.css" />
<script type="module" src="https://unpkg.com/@jersson-arrivasplata-rojas/sami/dist/sami/sami.esm.js"></script>
```

- Sin `sami.css` no hay tokens, tipografía ni campos: los componentes no lo incluyen por su cuenta.
- `<body class="sami-body">` aplica fondo, tipografía, foco y scroll de SAMI (opcional).
- `<html lang="es|en|pt">` decide el idioma de los textos internos (paginación, validación, estados vacíos…).
- Con SSR (Next, Nuxt, SvelteKit, Astro…), `defineCustomElements()` solo en el cliente.

## Contrato de uso

| Qué | Cómo |
|---|---|
| Textos, números, booleanos | Atributos en kebab-case: `<sami-text-field label="Correo" maxlength="80" hide-label required>` |
| Listas y objetos (`items`, `rows`, `columns`, `options`, `data`…) | Propiedad por JS (`el.rows = filas`) o JSON en el atributo con comillas simples por fuera: `options='[{"value":"mes","label":"Mes"}]'` |
| Eventos | Todos empiezan por `sami` y llevan el dato en `event.detail`: `el.addEventListener('samiChange', e => e.detail)` |
| Métodos | Asíncronos: `await customElements.whenDefined('sami-modal'); await modal.show();` |
| Contenido | Slots (texto dentro de la etiqueta o `slot="actions"`, `slot="footer"`…). El texto importante dentro de la etiqueta lo ven también los buscadores. |
| Estado / severidad | Props `tone` con un tono o un estado semántico: `tone="completed"`, `tone="forbidden"` (ver `sami-design` → states). |
| Iconos | `icon="nombre"` en botones y campos, o `<sami-icon name="…">`. **Solo nombres de [references/icons.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/icons.md)**; uno inventado no pinta nada. Propios: `registerIcons({ nombre: '<path d="…"/>' })`. |

## Elegir componente

| Necesitas | Usa |
|---|---|
| Estructura de una app (barra lateral + barra superior + contenido) | `sami-app-shell` + `sami-app-sidebar` (con `sami-nav`) + `sami-topbar` |
| Título de página con migas y acciones | `sami-page-header` (uno por página) |
| Formulario con validación | `sami-form` + `sami-text-field`, `sami-select`, `sami-combobox`, `sami-checkbox`, `sami-radio-group`, `sami-switch`, `sami-date-picker`… |
| Formulario por pasos / cotización | `sami-wizard` |
| Tabla con búsqueda, orden y paginación | `sami-data-table` (simple y estática: clase `sami-tbl`) |
| Cifras clave (KPI) | `sami-stat` en `sami-grid-auto` |
| Gráficos | `sami-chart` (`type="line|bar|area|donut|gauge…"`), `sami-progress` |
| Resultado de una acción | `toast.success('Guardado')` (API JS, crea `sami-toaster` sola) |
| Aviso en la página / franja global | `sami-alert` / `sami-banner` |
| Confirmar algo destructivo | `confirmDialog({ title, message, tone: 'danger' })` |
| Tarea con foco protegido | `sami-modal`; panel lateral: `sami-drawer`; menú o contenido flotante: `sami-popover`; pista: `sami-tooltip` |
| Vacío / cargando | `sami-empty-state` / `sami-skeleton` (o la prop `loading` del componente) |
| Buscar y filtrar | `sami-search-bar`, `sami-search-button`, `sami-command-palette`, `sami-facet`, `sami-filter-pill` |
| Sitio web | `sami-navbar`, `sami-hero`, `sami-section-heading`, `sami-feature-card`, `sami-process`, `sami-pricing`, `sami-post-card`, `sami-accordion`, `sami-site-footer` |
| Comercio | `sami-product-card`, `sami-cart`, `sami-price-breakdown`, `sami-promo-code`, `sami-payment-card` |
| Idioma y tema | `sami-language-switcher`, `sami-theme-toggle`, `sami-theme-editor` |
| App móvil / híbrida | `sami-sheet`, `sami-action-sheet`, `sami-nav-stack`, `sami-toolbar`, `sami-bottom-nav`, `sami-refresher`… ([references/mobile.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/mobile.md)) |

Composiciones completas (panel CRUD, formulario, landing, ajustes…): [references/patterns.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/patterns.md).

## Reglas

1. **No reimplementes lo que SAMI trae.** Antes de escribir un componente o una función, revisa el [catálogo](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/catalog.md) y la [API de JavaScript](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/js-api.md): avisos, diálogos, formatos de número y fecha, validación (`PATTERNS`), exportación a CSV/XLSX/PDF, portapapeles, compartir, dispositivo, descargas, tema y marca, microfrontends… Las exportaciones `exportTable`, `toXlsx`, `toPdf`… solo están en `window.sami`.
2. **Nada de componentes deprecados v0** (`sami-card`, `sami-input`, `sami-header`, `sami-loader`, `sami-sidebar`, `sami-tag`…). La tabla de sustitutos está al final del catálogo. Si los encuentras, propón migrarlos.
3. **Todo campo tiene `label`** (con `hide-label` si el diseño no lo muestra). Todo botón solo con icono lleva `icon-only` y `label`. Los campos llevan `name`, `type` y `autocomplete` correctos.
4. **Errores de campo en el campo** (`error`, `pattern` + `pattern-message`, `required-message`), no en toasts. `sami-form` valida al enviar y enfoca el primer error.
5. **No toques los estilos internos.** Cambia el aspecto con tokens (`sami-design`). Un `style` en línea con colores fijos sobre un `<sami-…>` es un error.
6. **Seguridad:** nunca metas HTML de usuarios con `innerHTML`; usa `sanitizeHtml()` y `safeUrl()`. Los componentes ya sanean sus enlaces y contenido. CSP y reglas: [references/security.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/security.md).
7. **Un primario por grupo de acciones:** `variant="primary"` una vez; el resto `secondary` o `ghost`. Destructivas: `variant="danger"` con confirmación.
8. **Idiomas:** `<html lang>` siempre correcto; no traduzcas a mano los textos internos de SAMI (cambian con `<html lang>` o `setLocale()`). Los textos de tu app sí son tuyos. Con un framework de i18n: [references/i18n.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/i18n.md).
9. **Páginas públicas:** el texto importante en el HTML (atributos y slots), un `<h1>`, enlaces reales con `href`, `alt` en imágenes. Ver [references/seo.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/seo.md).
10. **Extiende, no bifurques:** configurar (props, slots, tokens) → registrar (`registerIcons`, `registerDictionary`, `registerStatus`…) → componer un elemento propio que use SAMI por dentro y reemita sus eventos.

## Verificación

Antes de dar el trabajo por terminado:

- [ ] `sami.css` y el cargador se cargan una sola vez.
- [ ] Cada atributo, valor, evento y campo de objeto usado existe en la ficha de API (incluidos sus tipos de datos).
- [ ] Cada icono está en `references/icons.md` y cada función importada en `references/js-api.md`.
- [ ] Listas y objetos llegan como propiedad o JSON válido (comillas simples por fuera, dobles por dentro).
- [ ] La pantalla funciona con teclado, en claro y oscuro, y a 360 px.
- [ ] No hay errores ni avisos de deprecación en la consola del navegador.

## Referencias

| Archivo | Cuándo leerlo |
|---|---|
| [references/catalog.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/catalog.md) | Encontrar el componente adecuado (generado; por categoría). |
| `references/api/<etiqueta>.md` | Props (con valores válidos), eventos, métodos, slots y tipos de datos de un componente (generado). |
| [references/js-api.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/js-api.md) | Funciones de SAMI con su firma: avisos, diálogos, formatos, validación, exportación, tema, dispositivo… y `window.sami` (generado). |
| [references/icons.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/icons.md) | Los nombres de icono válidos, por categoría (generado). |
| [references/frameworks.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/frameworks.md) | Integración en React, Vue, Angular, Svelte, Next, Nuxt, Astro, HTMX, Alpine, servidores… |
| [references/patterns.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/patterns.md) | Pantallas completas listas para adaptar. |
| [references/mobile.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/mobile.md) | Apps móviles e híbridas (Capacitor, Cordova, PWA). |
| [references/i18n.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/i18n.md) | Idioma de la página, cambio en vivo, frameworks de i18n, idiomas propios y formatos. |
| [references/security.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/security.md) | Qué protege SAMI, reglas para tu código y CSP. |
| [references/seo.md](https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/sami-skills/skills/sami-components/references/seo.md) | Páginas públicas: HTML rastreable, `<head>`, datos estructurados por componente. |

Documentación: https://sami.jerssonarrivasplata.com · Componentes con ejemplos: https://sami.jerssonarrivasplata.com/demo/componentes.html
