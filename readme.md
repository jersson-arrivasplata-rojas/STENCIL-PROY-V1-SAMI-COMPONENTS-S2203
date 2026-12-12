# SAMI Components

Librería de Web Components (Stencil 2) para construir paneles de operación y analítica: shell con rail y barra superior, navegación, filtros, cifras, gráficos, tablas, formularios, informes guardados, diálogos y notificaciones. Funciona con o sin framework, en navegadores actuales y antiguos.

Hay dos demos:

- `src/index.html`: un panel de **Informes** completo, hecho solo con estos componentes.
- `src/demo/components.html` (en el build: `www/demo/components.html`): galería de formularios, navegación, avisos y paneles.

## Empezar

```bash
npm install
npm start          # desarrollo con recarga: http://localhost:8017
npm run build      # dist/ (paquete) + www/ (demo estática)
npx stencil test --spec
```

## Uso

Carga **una vez** la hoja global y el loader. Desde la 0.1.0 los componentes ya no incluyen los estilos base por su cuenta: sin `sami.css` no hay tokens, ni tipografía, ni campos.

```html
<link rel="stylesheet" href="node_modules/@jersson-arrivasplata-rojas/sami/dist/sami/sami.css" />
<script type="module" src="node_modules/@jersson-arrivasplata-rojas/sami/dist/sami/sami.esm.js"></script>

<body class="sami-body">
  <sami-button variant="primary" icon="plus">Nuevo informe</sami-button>
</body>
```

- `class="sami-body"` en `<body>` aplica el fondo, la tipografía, el anillo de foco, la selección y las barras de scroll. Es opcional: los componentes funcionan sin ella.
- Idioma: los textos internos (paginación, búsqueda, estados vacíos…) siguen `<html lang>`. Se incluyen `es` (por defecto) y `en`.
- Las props que reciben listas (`data`, `columns`, `rows`, `items`, `options`) aceptan un array por JavaScript o JSON en el atributo HTML.

## Temas y tokens

Todo el estilo sale de variables CSS `--sami-*` (`src/global/tokens.scss`): color, superficies, texto, espaciado (`--sami-space-1…16`), radios, alturas de control, duraciones, sombras, capas z y la paleta de series de gráficos (`--sami-series-1…8`).

- **Claro / oscuro:** sigue `prefers-color-scheme`; se fuerza con `data-theme="light|dark"` en `<html>`. `<sami-theme-toggle>` lo alterna y lo recuerda en `localStorage`.
- **Marca:** redefine los tokens en tu CSS, por ejemplo `:root { --sami-accent: #6d28d9; }`.
- **Estado reservado:** `success`, `warning`, `danger` e `info` solo comunican estado. No los uses como colores de serie.

## Texturas

Las texturas son decorativas y opcionales. Usa **una por página** y en superficies sin datos (el rail de la demo lleva grano):

| Clase | Efecto |
|---|---|
| `sami-texture-grain` | Grano fino (ruido SVG) |
| `sami-texture-dots` | Trama de puntos |
| `sami-texture-grid` | Cuadrícula tenue |
| `sami-texture-hatch` | Rayado a 45°, para marcar datos estimados o pendientes |

Se desactivan solas con `prefers-reduced-transparency` y `forced-colors`. En gráficos, `<sami-chart texture>` añade patrones a las series para lectura en blanco y negro o con daltonismo.

## Catálogo

Cada componente documenta sus props, eventos y slots en `output/components/**/readme.md` (se generan en el build).

**Estructura**

| Componente | Para qué |
|---|---|
| `sami-app-shell` | Layout: rail lateral (slot `sidebar`), `topbar`, contenido y `footer`. Enlace "saltar al contenido" y rail en panel deslizante por debajo de 1024 px. |
| `sami-nav` | Navegación por grupos, con submenús, contadores y filtro "Ir a una página". |
| `sami-topbar` | Barra superior: botón de menú en móvil, disparador de búsqueda (⌘K / Ctrl K) y slot `actions`. |
| `sami-page-header` | Título, descripción y acciones de la página. |
| `sami-command-palette` | Paleta de comandos con búsqueda, grupos y teclado. Se abre con ⌘K / Ctrl K. |

**Datos**

| Componente | Para qué |
|---|---|
| `sami-stat` | Cifra clave con delta (mejor/peor, `invert` para métricas donde bajar es bueno), sparkline y esqueleto de carga. |
| `sami-chart` | Línea, área, barras (agrupadas, apiladas u horizontales con `horizontal`), anillo, circular (`pie`), dispersión (`scatter`, con `x-label`/`y-label`) e indicador semicircular (`gauge`, con `max` y `target`). Tooltip, teclado, leyenda, línea objetivo, comparación y vista de tabla. |
| `sami-data-table` | Tabla con orden, búsqueda sin acentos, paginación, tipos de celda (moneda, delta, badge, usuario, fecha), filas clicables y estados vacíos. `striped` y `bordered` para el estilo; `selectable` añade casillas por fila y "seleccionar todo" (`selected` + `samiSelectionChange`). |
| `sami-report-card` | Tarjeta de informe guardado: vista previa, cifra, programación, destacar y menú de acciones. |
| `sami-progress` | Barra con tamaños, `striped`, `animated`, `indeterminate` y `segments` (barra apilada con leyenda, p. ej. almacenamiento por tipo). |
| `sami-avatar-group` | Avatares superpuestos con `max`; el "+N" nombra a las personas ocultas para lectores de pantalla. |
| `sami-badge`, `sami-avatar`, `sami-skeleton`, `sami-empty-state` | Piezas de apoyo. `sami-badge` admite `shape="square"`. |

**Entrada y acciones**

| Componente | Para qué |
|---|---|
| `sami-button` | Variantes `primary`, `secondary`, `ghost`, `danger`, `danger-ghost`; tamaños, icono, solo-icono, carga y enlace. `shape="pill"` o `"circle"`. |
| `sami-button-group` | Agrupa botones con bordes unidos (`role="group"`), horizontal o vertical; sirve para barras de herramientas y botones divididos con `sami-popover`. |
| `sami-copy-button` | Copia un texto (`text`) o el contenido de otro elemento (`target`) al portapapeles y lo confirma en pantalla y para lectores de pantalla. |
| `sami-text-field`, `sami-select`, `sami-chips-input` | Campos con etiqueta, ayuda, error y estados. `sami-select` admite etiqueta en línea para barras de filtros. |
| `sami-segmented` | Selector segmentado (rangos de fecha, vistas). |
| `sami-popover` + `sami-menu-item` | Menús y paneles desplegables (`kind="menu"` o `kind="dialog"`), con slot `trigger`. |
| `sami-modal` | Diálogo con título, descripción, slot `footer` y cierre con Esc. Tamaños `sm` a `xl` y `fullscreen`. Usa `<dialog>` nativo y, si el navegador no lo tiene, una alternativa con fondo, foco atrapado y Esc. |
| `sami-toaster` | Notificaciones; se usa con la API `toast`. |
| `sami-theme-toggle`, `sami-kbd`, `sami-icon` | Tema, atajos de teclado e iconos. |

**Formularios**

| Componente | Para qué |
|---|---|
| `sami-checkbox` | Casilla con etiqueta, ayuda, error y estado `indeterminate` ("seleccionar todo"). `hide-label` deja la etiqueta solo para lectores de pantalla. |
| `sami-switch` | Interruptor (`role="switch"`) para ajustes que se aplican al momento. |
| `sami-radio-group` | Opciones excluyentes en `fieldset`/`legend`, vertical u horizontal, con ayuda por opción. |
| `sami-textarea` | Texto largo con contador (`maxlength`) y altura automática (`auto-resize`, `max-rows`). |
| `sami-file-upload` | Arrastrar y soltar o elegir desde el equipo; valida tipo (`accept`), tamaño (`max-size-mb`) y número (`max-files`) con mensajes claros. No sube nada: entrega los `File` en `samiChange` y `getFiles()`. |
| `sami-stepper` | Pasos de un formulario largo (horizontal o vertical); en móvil se resume como "Paso 2 de 4". |
| `sami-combobox` | Lista con búsqueda (sin acentos), grupos y opciones deshabilitadas. `multiple` muestra las elegidas como chips; `clearable` y `max`. Patrón combobox de ARIA 1.2. |
| `sami-date-picker` | Calendario desplegable con teclado completo (flechas, Re Pág/Av Pág para meses, Mayús para años). `range` elige un periodo (`"2026-12-01/2026-12-15"`), `min`/`max` y primer día de la semana. El valor es ISO. |
| `sami-range` | Deslizador nativo; `dual` elige un rango con dos tiradores que no se cruzan. Muestra el valor con formato (`value-format`, `currency`, `suffix`). |
| `sami-otp-input` | Código de un solo uso por casillas: pegar lo reparte, Retroceso vuelve, `samiComplete` al llenarse. Autocompletado del SMS en móviles (`one-time-code`). |
| `sami-chip-group` | Chips de filtro conmutables (uno o varios), con contador opcional. |

**Navegación y contenido**

| Componente | Para qué |
|---|---|
| `sami-tabs` | Pestañas accesibles (flechas, Inicio/Fin). Los paneles son hijos con `data-tab`; sin paneles sirven como filtro. Variantes `line` y `pill`; `orientation="vertical"` las pone en columna desde 768 px. |
| `sami-breadcrumbs` | Migas de pan; las rutas largas se colapsan con "…". `separator`: `chevron`, `slash`, `arrow`, `pipe` o `dot`. `samiNavigate` es cancelable para routers. |
| `sami-accordion` + `sami-accordion-item` | Secciones plegables (una o varias abiertas con `multiple`). |
| `sami-timeline` | Historial de actividad con fechas relativas, tonos e iconos o avatar. |
| `sami-bottom-nav` | Barra de navegación inferior para móvil (por debajo de 768 px, o siempre con `always`), con contadores y zona segura de iOS. |

**Tableros y aplicaciones**

| Componente | Para qué |
|---|---|
| `sami-sortable` | Lista reordenable arrastrando (ratón, táctil o lápiz) o con teclado: Espacio levanta, flechas mueven, Esc cancela. Listas con el mismo `group` intercambian elementos. |
| `sami-kanban` | Tablero por columnas: totales por columna (`value-format`), límite de tarjetas, prioridad, etiquetas, responsables y vencimiento. Arrastre entre columnas y teclado desde el asa. Emite `samiCardMove` con el nuevo orden. |
| `sami-calendar` | Calendario mensual con eventos de varios días, "+N más" por día y vista de agenda. En móvil los días muestran puntos y la agenda lista los eventos. |
| `sami-lightbox` | Galería de miniaturas y visor a pantalla completa: flechas, deslizar en táctil, pie de foto y contador. |
| `sami-chat` | Conversación agrupada por autor y día, con estado de lectura y cuadro de envío (Intro envía, Mayús+Intro salta de línea). `samiSend` es cancelable para enviar por tu API. |

**Avisos y capas**

| Componente | Para qué |
|---|---|
| `sami-alert` | Aviso en línea `info`, `success`, `warning`, `danger` o `neutral`, con título, acciones y cierre opcional. `variant`: `soft`, `outline` o `solid`. |
| `sami-tooltip` | Pista breve al pasar el ratón o enfocar; se enlaza con `aria-describedby` y se cierra con Esc. `placement`: arriba, abajo, izquierda o derecha (se voltea si no cabe). Solo para texto de apoyo: nada que haga falta para completar una tarea. |
| `sami-drawer` | Panel deslizante desde la izquierda, la derecha, arriba o abajo (hoja inferior en móvil), tres tamaños, slot `footer`. Mismo comportamiento de diálogo que `sami-modal`. |

Los componentes anteriores (`sami-card`, `sami-header`, `sami-sidebar`, `sami-grid`…) se mantienen por compatibilidad.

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

Sin bundler: `window.samiToast.success(...)`. Como máximo se muestran 3 a la vez; se pausan con el ratón o el foco encima, y los errores se anuncian como `assertive`.

### Iconos

`<sami-icon name="bar-chart">` incluye unos 85 iconos de trazo (derivados de Lucide, licencia ISC). Para añadir más:

```js
import { registerIcons } from '@jersson-arrivasplata-rojas/sami';
registerIcons({ rocket: '<path d="…" />' });
```

## Navegadores y dispositivos

El build genera dos versiones y el navegador elige la suya sola: `sami.esm.js` (módulos ES2017, `type="module"`) para los actuales y `sami.js` (ES5 con polyfills, `nomodule`) para los antiguos. Carga siempre las dos etiquetas `<script>`, como en [Uso](#uso).

| Navegador | Soporte |
|---|---|
| Chrome, Edge (Chromium), Firefox, Safari, Samsung Internet y Opera actuales | Completo |
| Safari 10.1+ / iOS 10.3+ | Funciona, con las degradaciones de abajo |
| Chrome 61+, Firefox 60+ | Funciona, con las degradaciones de abajo |
| Edge 16–18 (EdgeHTML) | Funciona con los ajustes de compatibilidad de Stencil; el aspecto se simplifica |
| Internet Explorer 11 | **No soportado.** Microsoft lo retiró en 2022 y el tema depende de variables CSS que IE no tiene |

Lo que se simplifica en navegadores antiguos (todo sigue siendo usable):

| Si falta… | Qué pasa |
|---|---|
| `<dialog>` (Safari < 15.4, Firefox < 98) | `sami-modal`, `sami-drawer`, `sami-lightbox` y `sami-command-palette` usan una alternativa con fondo, foco atrapado, Esc y devolución del foco. |
| `:focus-visible` (Safari < 15.4) | El anillo de foco aparece también al hacer clic, no solo con teclado. |
| `ResizeObserver` (Safari < 13.1) | Gráficos y segmentados se recalculan al cambiar el tamaño de la ventana. |
| `Intl.RelativeTimeFormat` (Safari < 14) | "hace 3 horas" pasa a fecha absoluta. |
| `gap` en flexbox (Safari < 14.1) | Algunos grupos quedan sin separación entre elementos. |
| Container queries (Chrome < 105, Safari < 16) | Las cifras de `sami-stat` usan un tamaño fijo en vez de adaptarse a la tarjeta. |
| `color-mix()` | Se usan los colores `*-soft` fijos de los tokens. |
| Pointer Events (Safari < 13) | Arrastrar en `sami-sortable` y `sami-kanban` no funciona; el teclado sigue moviendo los elementos. |

**Dispositivos.** Las pantallas se adaptan desde 320 px. Por debajo de 1024 px el rail lateral pasa a panel deslizante; en móvil, `sami-drawer` ocupa todo el ancho. Se respetan las zonas seguras de iOS (`viewport-fit=cover`), `prefers-reduced-motion`, `prefers-color-scheme` y `forced-colors` (alto contraste de Windows). Las demos se revisaron en Chrome actual a 390 px y a 1280–1440 px, en claro y oscuro. Las versiones antiguas de la tabla se apoyan en el build ES5, los polyfills de Stencil y las alternativas de arriba, pero no se han probado en esos navegadores reales: conviene una pasada en BrowserStack o en dispositivos antes de prometer soporte a un cliente.

## Integración con frameworks

Son Web Components estándar: funcionan en cualquier página que cargue `sami.css` y el loader. El build genera además envoltorios con tipos y enlace a formularios en `frameworks/`:

| Entorno | Cómo |
|---|---|
| HTML, PHP, Django, Rails, .NET, WordPress… | Las etiquetas `<link>` y `<script>` de [Uso](#uso). Las listas se pasan como JSON en el atributo o por JavaScript. |
| React 16–18 | `frameworks/react`: `<SamiButton>`, `<SamiTabs>`… con props tipadas y eventos como `onSamiChange`. Registra los componentes solo. |
| React 19 | Admite custom elements de forma nativa: puedes usar `<sami-button>` directamente o los envoltorios. |
| Angular | `frameworks/angular`: declara `DIRECTIVES` y los accesores `TextValueAccessor` (text-field, textarea), `SelectValueAccessor` (select, segmented, radio-group) y `BooleanValueAccessor` (checkbox, switch) en tu módulo. Combobox, date-picker, chip-group y range usan el accesor de selección; otp-input, el de texto, y llama a `defineCustomElements()` de `@jersson-arrivasplata-rojas/sami/loader`. Con eso funcionan `ngModel` y los formularios reactivos. |
| Vue 3 | `frameworks/vue`: componentes con `v-model` en los mismos campos (incluidos combobox, date-picker, range, chip-group y otp-input). Llama a `defineCustomElements()` al iniciar la app. |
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

### npm (registro público)

```bash
npm login --registry=https://registry.npmjs.org/ --scope=@jersson-arrivasplata-rojas
npm config set @jersson-arrivasplata-rojas:registry https://registry.npmjs.org/
npm run build
npm publish --access=public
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
| Forms: Field Types, Validation, Step Forms, File Uploads | text-field, textarea, select, combobox, chips-input, checkbox, radio-group, switch, range, otp-input, date-picker, stepper, file-upload | Editor de texto enriquecido, selector de color, valoración con estrellas y constructor de formularios |
| Date/Time Fields | `sami-date-picker` (fecha o rango); hora con `sami-text-field type="time"` | Selector de hora propio |
| Components (UI) | accordion, alert (3 variantes), avatar(-group), badge, breadcrumbs, button(-group), copy-button, chip-group, popover + menu-item, modal (hasta pantalla completa), drawer (4 lados), progress, tabs (horizontal y vertical), toaster, tooltip (4 lados), lightbox, sortable | Carrusel moderno (existe el `sami-slider` anterior), árbol, valoración y cuenta atrás |
| Tables | data-table (orden, búsqueda, paginación, tipos de celda, densidad, rayada, bordes, selección) | Columnas redimensionables, filas expandibles |
| Charts | `sami-chart`: línea, área, barras (verticales, apiladas, horizontales), anillo, circular, dispersión e indicador | Radar, polar, burbujas, mapas de calor y combinados barra + línea |
| Calendar, Bookings | `sami-calendar` (mes y agenda) + drawer para crear | Vista semanal y diaria por horas, arrastrar eventos |
| Work (kanban), Pipeline | `sami-kanban` + drawer, combobox, date-picker | — (la demo tiene `#/pipeline`) |
| Company Chat, Email | `sami-chat`, lista de conversaciones con data-table o nav | Adjuntos y emojis en el cuadro de envío |
| Sign-In Screens, Additional Screens | text-field, checkbox, button, alert, otp-input, empty-state | — (no hay páginas de ejemplo) |
| Mobile | app-shell, bottom-nav, drawer `side="bottom"` | — |
| Icons | `sami-icon` (unos 85) + `registerIcons()` | — |

## Limitaciones conocidas

- **Rutas del build www:** si el HTML carga el entry con ruta absoluta (`/build/sami.esm.js`), Stencil 2 lo reescribía a un archivo con hash que importa chunks inexistentes (visto en 2.15). Usa rutas relativas (`build/sami.esm.js`), como hacen las demos.
- **Arrastre táctil:** en `sami-kanban` y `sami-sortable`, deslizar una tarjeta en vertical desplaza la página (para no bloquear el scroll); para arrastrar en táctil se usa el asa ⠿.
- **Stencil 2.22:** es la última versión 2. Stencil 3 y 4 ya no generan la versión ES5, así que actualizar quitaría el soporte de navegadores antiguos de la tabla de arriba.
- Todos los componentes y las utilidades tienen specs (`npm run test.spec`): 59 suites, 176 pruebas.
