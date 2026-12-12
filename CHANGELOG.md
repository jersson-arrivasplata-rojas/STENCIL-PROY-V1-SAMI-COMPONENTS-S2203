# Cambios

## Sin publicar

### Nuevo
- Campos: `sami-combobox` (búsqueda, grupos, selección múltiple con chips), `sami-date-picker` (fecha o rango, teclado completo), `sami-range` (simple o doble), `sami-otp-input` y `sami-chip-group`.
- Acciones: `sami-button-group`, `sami-copy-button` y `sami-avatar-group`.
- Tableros y aplicaciones: `sami-sortable` (listas reordenables, también entre listas), `sami-kanban`, `sami-calendar` (mes y agenda), `sami-lightbox`, `sami-chat` y `sami-bottom-nav`.
- Arrastre con Pointer Events compartido (`utils/drag`): ratón, táctil y lápiz, desplazamiento automático y alternativa completa con teclado.
- Utilidades `utils/date` (cuadrícula del mes, sumar días/meses sin desbordar, formato) y `utils/position` (paneles flotantes que se voltean si no caben).
- Variantes nuevas:
  - `sami-chart`: `pie`, `scatter`, `gauge` y barras `horizontal`, con títulos de eje.
  - `sami-data-table`: `striped`, `bordered` y `selectable` (con `samiSelectionChange`).
  - `sami-progress`: `size`, `striped`, `animated`, `indeterminate` y `segments`.
  - `sami-drawer`: `side="top"` y `"bottom"`. `sami-modal`: `size="xl"` y `"fullscreen"`.
  - `sami-tabs`: `orientation="vertical"`. `sami-breadcrumbs`: `separator`.
  - `sami-alert`: `variant` (`soft`, `outline`, `solid`). `sami-tooltip`: `placement` `left` y `right`.
  - `sami-button`: `shape` (`pill`, `circle`). `sami-badge`: `shape="square"`. `sami-checkbox`: `hide-label`.
- Enlace a formularios (`ngModel`, `v-model`) para combobox, date-picker, chip-group, range y otp-input.
- Unos 10 iconos más (grip-vertical, image, paperclip, phone, video, lock, columns…).
- Demo: páginas `#/pipeline` (kanban con alta y detalle de oportunidades) y `#/calendario`; el chat de `#/mensajes` usa `sami-chat`. La galería de componentes muestra todo lo nuevo.
- Specs: 59 suites, 176 pruebas.

### Arreglado
- Las etiquetas del eje X en barras horizontales estrechas ya no se superponen: se reducen o se alternan.
- Un texto oculto para lectores de pantalla dentro de tablas y tableros con scroll horizontal ensanchaba la página en móvil.

## 0.1.0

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
