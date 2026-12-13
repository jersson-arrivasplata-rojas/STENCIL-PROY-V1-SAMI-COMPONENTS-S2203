---
applyTo: "**/*.{html,htm,vue,svelte,astro,jsx,tsx,js,ts,php,erb,cshtml,razor,heex,twig,njk,liquid,md,mdx}"
description: "Úsala SIEMPRE que un proyecto use o vaya a usar SAMI (@jersson-arrivasplata-rojas/sami: sami.css, sami.esm.js, defineCustomElements o etiquetas <sami-…>) y vayas a crear o cambiar interfaz, aunque sea un cambio pequeño: una página o pantalla, un formulario, login, tabla, botón, icono, contador, barra superior o lateral, menú, modal, aviso, gráfico, indicador, hero o pie. Enseña a elegir el componente SAMI correcto entre más de 180, sus props, eventos sami*, tipos de datos e iconos exactos, la API de JavaScript (toast, confirmDialog, exportación a Excel/PDF, formatos), la integración en HTML, React, Vue, Angular, Svelte, Next.js, Nuxt, Astro, HTMX o apps móviles, y la migración de componentes deprecados. También para instalar SAMI. (web components, custom elements, UI library)"
---
<!-- Generado desde sami-skills/skills/*/SKILL.md (npm run skills:build). Fuente: https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/tree/master/sami-skills -->

# SAMI · Componentes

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
