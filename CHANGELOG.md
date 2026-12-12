# Cambios

## Sin publicar

### Cambio de comportamiento
- `sami-segmented` puede encoger dentro de filas flexibles (`min-width: 0`): los botones se desplazan dentro en vez de ensanchar la página.
- `sami-tbl-wrap` es `position: relative`, así lo posicionado de la tabla (etiquetas ocultas de casillas…) no desborda la página.
- `sami-select` ya no usa el `<select>` nativo: abre una lista propia con el estilo de SAMI (igual en todos los navegadores y en tema oscuro), con teclado completo (flechas, Inicio/Fin, Re Pág/Av Pág, escribir para saltar, Esc) y el patrón «combobox de solo selección» de WAI-ARIA. Las opciones admiten `description` e `icon`. Para volver al nativo, `native`. Nuevo método `setFocus()`.
- `sami-calendar`: `start-hour` y `end-hour` pasan de 7/21 a 0/24 por defecto (la rejilla abre desplazada al horario laboral). Pásalos explícitamente para conservar la rejilla corta.

### Nuevo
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
