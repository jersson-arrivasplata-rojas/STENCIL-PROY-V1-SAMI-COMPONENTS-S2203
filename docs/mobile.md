# Apps móviles e híbridas (Android e iOS)

SAMI se usa igual en una web de escritorio que dentro de una app híbrida. Una app híbrida es una web empaquetada como app nativa con **Capacitor**, **Cordova** o instalada como **PWA**. No hay una librería aparte: son los mismos componentes, más una **capa de plataforma** opcional y componentes pensados para el dedo.

- App de ejemplo: [`demo/movil.html`](../src/demo/movil.html). Pruébala con `?mode=ios` o `?mode=md`.
- En el dashboard: **Componentes › App móvil (Android · iOS)** (`index.html#/movil`). Muestra la app en un marco de teléfono, con cambio iOS/Android, un QR para abrirla en el celular y los pasos de Capacitor.
- En la galería: **Móvil e híbridas** (`demo/components-movil.html`).

## Cómo se trabaja

1. **Una sola librería.** Las apps móviles usan los 180+ componentes que ya existen: formularios, listas, tarjetas, gráficos, modales, etc. Todos son Light DOM, accesibles y responsivos. Lo que es propio del móvil se añade como componentes nuevos (`src/components/mobile/`) y utilidades (`src/utils/platform.ts`).
2. **El diseño es el de SAMI, en Android y en iOS.** No se imita el aspecto de cada sistema como hace Ionic. Colores, radios, sombras, tipografía y animaciones salen del design system de SAMI y del tema que elijas (claro, oscuro o el del editor de temas). Una app se ve igual en los dos celulares y en la web. `<html data-mode="auto">` (o `sami.applyPlatform()`) pone `data-mode="ios"` en iPhone y iPad, y `data-mode="md"` en Android y el resto. Ese modo solo ajusta la ergonomía que pide cada sistema:

   | Token | Android (`md`) | iOS |
   |---|---|---|
   | `--sami-touch-target` (área táctil mínima) | 48px | 44px |
   | `--sami-toolbar-height` (barra superior) | 56px | 44px |

   Los demás tokens móviles usan los de SAMI en los dos modos: `--sami-sheet-radius` es `--sami-radius-lg`, `--sami-mobile-ease` es `--sami-ease-out` y `--sami-action-height` es el área táctil. Cámbialos en tu tema si quieres otro aspecto.

   **Todos los componentes en el celular.** En pantallas táctiles (`pointer: coarse`), los controles pequeños conservan su tamaño visual, pero su zona para tocar crece hasta `--sami-touch-target`: la «x» de los chips, el «…» de las migas de pan, el asa del kanban, los vértices del mapa y los iconos del horario semanal. La barra de progreso del reproductor también se hace más alta. Las 28 páginas de la galería y la app de ejemplo se revisan a 360 px de ancho con pantalla táctil: ningún componente se sale de la pantalla.

   También hay tokens de áreas seguras: `--sami-safe-top`, `--sami-safe-right`, `--sami-safe-bottom` y `--sami-safe-left` (muesca, isla y barra de gestos). La altura del teclado va en `--sami-keyboard-height`. Las clases `.sami-safe-top`, `.sami-safe-bottom`, `.sami-safe-x` y `.sami-above-keyboard` aplican esos tokens.
3. **Sin dependencia de Capacitor.** Si la app corre en Capacitor y tiene instalados sus plugins, SAMI los usa: `App` para el botón «atrás» y `Haptics` para la vibración. Sin ellos todo funciona igual en el navegador o como PWA; la vibración usa `navigator.vibrate` cuando existe.

```html
<html lang="es" data-mode="auto">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <link rel="stylesheet" href="sami/sami.css" />
  <script type="module" src="sami/sami.esm.js"></script>
</head>
```

```js
import { applyPlatform, haptic, onBackButton, actionSheet } from '@jersson-arrivasplata-rojas/sami';

applyPlatform();                  // o <html data-mode="auto">
haptic('success');                // Haptics de Capacitor o navigator.vibrate
const off = onBackButton(() => cerrarMiPanel(), 100); // devuelve la función para quitarlo
const { value } = await actionSheet({ heading: 'Pedido 0042', buttons: [{ label: 'Compartir' }] });
```

En HTML plano, las mismas funciones están en `window.sami`: `sami.applyPlatform()`, `sami.platformInfo()`, `sami.haptic()`, `sami.onBackButton()`, `sami.actionSheet()`, `sami.loading()`, `sami.watchKeyboard()`, `sami.isNativeApp()`, `sami.nativePlugin()`.

## ¿Qué componentes funcionan en una app híbrida?

**Todos.** Una app híbrida es una vista web (WebView en Android, WKWebView en iOS) que carga tu misma página. Los componentes de SAMI son Web Components estándar, así que funcionan igual dentro de la app que en el navegador del celular. No hace falta una versión «móvil» de cada uno.

Lo que cambia es **cuánto se pensó cada componente para el dedo**. Hay tres grupos:

| Grupo | Qué son | Ejemplo en teléfono | ¿Se usan en la app? |
|---|---|---|---|
| **Hechos para el teléfono** | Los 15 de `src/components/mobile/`: gestos, hojas inferiores, pantallas apiladas, cámara, firma… | Sí: en la galería **Móvil e híbridas** y en la app de ejemplo | Sí. Es su sitio natural |
| **Usados en la app de ejemplo** | Componentes generales que la app ya usa: botones, avatares, barra inferior, interruptores, campos, avisos… | Sí: en la app de ejemplo | Sí |
| **Responsivos** | Todos los demás: tablas, gráficos, tarjetas, formularios, mapas, editores… | No tienen uno propio: se ven en su página de la galería | Sí. Se adaptan al ancho y se revisaron a 360 px con pantalla táctil |

«Sin ejemplo en teléfono» **no** significa «no sirve en móvil». Significa que su demostración está en su página de la galería. Esa página también se ve en el celular: ábrela en el teléfono o en el modo dispositivo del navegador. Algunos tienen **notas táctiles**: cosas que cambian con el dedo, como una zona para tocar más grande o mantener pulsado para arrastrar. Están en la última columna y salen del código, no de suposiciones.

Recomendaciones para los responsivos dentro de una app:

- Las tablas anchas (`sami-data-table`, `sami-invoice`) se desplazan en horizontal. En el teléfono muestra menos columnas o usa una lista (`sami-list`) con lo esencial.
- Las pistas (`sami-tooltip`) aparecen al tocar o al enfocar. No guardes en ellas información imprescindible: en el dedo no hay «pasar el ratón».
- Los modales grandes (`sami-modal`) funcionan, pero en el teléfono suele ser más cómodo `sami-sheet` o `sami-drawer side="bottom"`.
- Para elegir de una lista corta, `sami-select interface="action-sheet"` queda al alcance del pulgar.

### Todos los componentes

La tabla se genera con `node scripts/mobile-support.js`, que lee `src/components.d.ts`, las páginas de la galería y la app de ejemplo. Vuelve a ejecutarlo al añadir componentes. La misma tabla está al final de la página **Móvil e híbridas** de la galería.

<!-- mobile-support:start -->

201 componentes. **Todos funcionan en una app híbrida.** 25 tienen ejemplo en teléfono; el resto se ve en su página de la galería, que es responsiva y se revisó a 360 px de ancho.

| Componente | Dónde verlo | Ejemplo en teléfono | ¿En app híbrida? | Notas táctiles |
|---|---|---|---|---|
| `sami-accordion` | [Listas y árboles](../src/demo/components-listas.html) | No (responsivo) | Sí | — |
| `sami-accordion-item` | [Listas y árboles](../src/demo/components-listas.html) | No (responsivo) | Sí | — |
| `sami-account-button` | [Avatares, insignias y marca](../src/demo/components-identidad.html) | No (responsivo) | Sí | — |
| **`sami-action-sheet`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) | Sí | Hecho para el teléfono. |
| `sami-alert` | [Viajes y turismo](../src/demo/components-turismo.html) | No (responsivo) | Sí | — |
| `sami-alert-dialog` | [Alertas y avisos](../src/demo/components-alertas.html) | No (responsivo) | Sí | — |
| `sami-amenities` | [Listas y árboles](../src/demo/components-listas.html) | No (responsivo) | Sí | — |
| `sami-anatomy` | [Sitios de referencia](../src/demo/components-referencia.html) | No (responsivo) | Sí | — |
| `sami-app-shell` | [Documentación y componentes](../src/demo/components.html) | No (responsivo) | Sí | — |
| `sami-app-sidebar` | [Navegación](../src/demo/components-navegacion.html) | No (responsivo) | Sí | — |
| `sami-architecture` | [Sitios de referencia](../src/demo/components-referencia.html) | No (responsivo) | Sí | — |
| `sami-arrange` | [Diseño y rejilla](../src/demo/components-diseno.html) | No (responsivo) | Sí | — |
| `sami-auth-layout` | [Diseño y rejilla](../src/demo/components-diseno.html) | No (responsivo) | Sí | — |
| `sami-avatar` | [Avatares, insignias y marca](../src/demo/components-identidad.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | — |
| `sami-avatar-group` | [Avatares, insignias y marca](../src/demo/components-identidad.html) | No (responsivo) | Sí | — |
| `sami-badge` | [Viajes y turismo](../src/demo/components-turismo.html) | No (responsivo) | Sí | — |
| `sami-banner` | [Alertas y avisos](../src/demo/components-alertas.html) | No (responsivo) | Sí | — |
| **`sami-barcode-scanner`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono. |
| `sami-blueprint` | [Sitios de referencia](../src/demo/components-referencia.html) | No (responsivo) | Sí | — |
| `sami-bottom-nav` | [Navegación](../src/demo/components-navegacion.html) | [App de ejemplo](../src/demo/movil.html) | Sí | Barra inferior pensada para el teléfono; respeta la barra de gestos. |
| `sami-brand` | [Avatares, insignias y marca](../src/demo/components-identidad.html) | No (responsivo) | Sí | — |
| `sami-breadcrumbs` | [Diseño y rejilla](../src/demo/components-diseno.html) | No (responsivo) | Sí | Área táctil ampliada en pantallas táctiles. |
| `sami-button` | [Botones](../src/demo/components-botones.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | — |
| `sami-button-group` | [Botones](../src/demo/components-botones.html) | No (responsivo) | Sí | — |
| `sami-calculator` | [Herramientas](../src/demo/components-herramientas.html) | No (responsivo) | Sí | Toques rápidos, sin zoom por doble toque. |
| `sami-calendar` | [Fechas y horas](../src/demo/components-fechas.html) | No (responsivo) | Sí | — |
| `sami-card` | Sin demo: [su readme](../output/components/molecules/cards/card/readme.md) | No (responsivo) | Sí | — |
| `sami-card-code` | Sin demo: [su readme](../output/components/molecules/cards/card-code/readme.md) | No (responsivo) | Sí | — |
| `sami-card-image` | Sin demo: [su readme](../output/components/molecules/cards/card-image/readme.md) | No (responsivo) | Sí | — |
| `sami-carousel` | [Sitios de referencia](../src/demo/components-referencia.html) | No (responsivo) | Sí | — |
| `sami-cart` | [Carrito, precios y pagos](../src/demo/components-comercio.html) | No (responsivo) | Sí | — |
| `sami-category-nav` | [Viajes y turismo](../src/demo/components-turismo.html) | No (responsivo) | Sí | Si no cabe, se desplaza en horizontal. |
| `sami-chart` | [Gráficos e indicadores](../src/demo/components-graficos.html) | No (responsivo) | Sí | Toca un punto o una barra para ver su valor. |
| `sami-chat` | [Colaboración](../src/demo/components-colaboracion.html) | No (responsivo) | Sí | — |
| `sami-checkbox` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-chip-group` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-chips-input` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-clock` | [Widgets](../src/demo/components-widgets.html) | No (responsivo) | Sí | — |
| `sami-close-button` | [Botones](../src/demo/components-botones.html) | No (responsivo) | Sí | — |
| `sami-code-snippet` | [Documentación y componentes](../src/demo/components.html) | [Móvil e híbridas](../src/demo/components-movil.html) | Sí | — |
| `sami-collapse` | [Botones](../src/demo/components-botones.html) | No (responsivo) | Sí | — |
| `sami-color-picker` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | Se arrastra con el dedo dentro de su área. |
| `sami-combobox` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | Área táctil ampliada en pantallas táctiles. |
| `sami-command-palette` | [Búsqueda y filtros](../src/demo/components-busqueda.html) | No (responsivo) | Sí | — |
| `sami-comments` | [Colaboración](../src/demo/components-colaboracion.html) | No (responsivo) | Sí | — |
| `sami-compare-slider` | [Medios e imágenes](../src/demo/components-medios.html) | No (responsivo) | Sí | — |
| `sami-contact-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No (responsivo) | Sí | — |
| `sami-cookie-consent` | [Botones](../src/demo/components-botones.html) | No (responsivo) | Sí | — |
| `sami-copy-button` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-countdown` | [Widgets](../src/demo/components-widgets.html) | No (responsivo) | Sí | — |
| `sami-coupon` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-course-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No (responsivo) | Sí | — |
| `sami-cover-card` | [Viajes y turismo](../src/demo/components-turismo.html) | No (responsivo) | Sí | — |
| `sami-currency-converter` | [Carrito, precios y pagos](../src/demo/components-comercio.html) | No (responsivo) | Sí | — |
| `sami-curriculum` | [Listas y árboles](../src/demo/components-listas.html) | No (responsivo) | Sí | — |
| `sami-data-table` | [Tablas](../src/demo/components-tablas.html) | No (responsivo) | Sí | Si no cabe, se desplaza en horizontal. |
| `sami-date-picker` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| **`sami-datetime-button`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono. |
| `sami-divider` | [Diseño y rejilla](../src/demo/components-diseno.html) | No (responsivo) | Sí | — |
| `sami-drawer` | [Modales y capas](../src/demo/components-capas.html) | No (responsivo) | Sí | Con side="bottom" sube desde abajo, como una hoja. |
| `sami-dropdown` | Sin demo: [su readme](../output/components/molecules/dropdowns/dropdown/readme.md) | No (responsivo) | Sí | — |
| `sami-empty-state` | [Alertas y avisos](../src/demo/components-alertas.html) | No (responsivo) | Sí | — |
| `sami-event-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No (responsivo) | Sí | — |
| `sami-event-form` | [Fechas y horas](../src/demo/components-fechas.html) | No (responsivo) | Sí | — |
| `sami-export-button` | [Documentos y exportación](../src/demo/components-documentos.html) | No (responsivo) | Sí | — |
| `sami-fab` | [Sitios de referencia](../src/demo/components-referencia.html) | No (responsivo) | Sí | — |
| `sami-facet` | [Búsqueda y filtros](../src/demo/components-busqueda.html) | No (responsivo) | Sí | — |
| `sami-facts` | [Herramientas](../src/demo/components-herramientas.html) | No (responsivo) | Sí | — |
| `sami-favorite-button` | [Gráficos e indicadores](../src/demo/components-graficos.html) | No (responsivo) | Sí | — |
| `sami-feature-card` | [Viajes y turismo](../src/demo/components-turismo.html) | No (responsivo) | Sí | — |
| `sami-file-converter` | [Documentos y exportación](../src/demo/components-documentos.html) | No (responsivo) | Sí | — |
| `sami-file-upload` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-filter-pill` | [Búsqueda y filtros](../src/demo/components-busqueda.html) | No (responsivo) | Sí | — |
| `sami-footer` | Sin demo: [su readme](../output/components/atoms/footer/readme.md) | No (responsivo) | Sí | — |
| `sami-form` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-grid` | Sin demo: [su readme](../output/components/organims/grids/grid/readme.md) | No (responsivo) | Sí | — |
| `sami-guest-picker` | [Búsqueda y filtros](../src/demo/components-busqueda.html) | No (responsivo) | Sí | — |
| `sami-header` | Sin demo: [su readme](../output/components/organims/headers/header/readme.md) | No (responsivo) | Sí | — |
| `sami-header-mobile` | Sin demo: [su readme](../output/components/organims/headers/header-mobile/readme.md) | No (responsivo) | Sí | — |
| `sami-hero` | [Secciones de sitio web](../src/demo/components-sitios.html) | No (responsivo) | Sí | — |
| `sami-hyperlink` | Sin demo: [su readme](../output/components/atoms/hyperlinks/hyperlink/readme.md) | No (responsivo) | Sí | — |
| `sami-icon` | [Viajes y turismo](../src/demo/components-turismo.html) | [App de ejemplo](../src/demo/movil.html) | Sí | — |
| `sami-image-cropper` | [Medios e imágenes](../src/demo/components-medios.html) | No (responsivo) | Sí | Se arrastra con el dedo dentro de su área. |
| `sami-image-zoom` | [Medios e imágenes](../src/demo/components-medios.html) | No (responsivo) | Sí | Se arrastra con el dedo dentro de su área. |
| `sami-img` | Sin demo: [su readme](../output/components/atoms/img/readme.md) | No (responsivo) | Sí | — |
| **`sami-infinite-scroll`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono. |
| `sami-input` | Sin demo: [su readme](../output/components/atoms/inputs/input/readme.md) | No (responsivo) | Sí | — |
| **`sami-install-banner`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono. |
| `sami-invoice` | [Documentos y exportación](../src/demo/components-documentos.html) | No (responsivo) | Sí | Si no cabe, se desplaza en horizontal. |
| **`sami-item-sliding`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono. |
| `sami-itinerary` | [Viajes y turismo](../src/demo/components-turismo.html) | No (responsivo) | Sí | — |
| `sami-kanban` | [Colaboración](../src/demo/components-colaboracion.html) | No (responsivo) | Sí | Mantén pulsado (press-delay, 300 ms) para mover tarjetas. Área táctil ampliada en pantallas táctiles. |
| `sami-kbd` | [Búsqueda y filtros](../src/demo/components-busqueda.html) | No (responsivo) | Sí | — |
| `sami-language-switcher` | [Documentación y componentes](../src/demo/components.html) | No (responsivo) | Sí | — |
| `sami-lightbox` | [Medios e imágenes](../src/demo/components-medios.html) | No (responsivo) | Sí | — |
| `sami-list` | Sin demo: [su readme](../output/components/atoms/lists/list/readme.md) | No (responsivo) | Sí | — |
| `sami-list-group` | [Viajes y turismo](../src/demo/components-turismo.html) | No (responsivo) | Sí | — |
| `sami-list-item` | Sin demo: [su readme](../output/components/atoms/lists/list-item/readme.md) | No (responsivo) | Sí | — |
| `sami-listing-card` | [Viajes y turismo](../src/demo/components-turismo.html) | No (responsivo) | Sí | — |
| `sami-loader` | Sin demo: [su readme](../output/components/atoms/loaders/loader/readme.md) | No (responsivo) | Sí | — |
| **`sami-loading`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono. |
| `sami-loan-calculator` | [Herramientas](../src/demo/components-herramientas.html) | No (responsivo) | Sí | — |
| `sami-locale-picker` | [Navegación](../src/demo/components-navegacion.html) | No (responsivo) | Sí | — |
| `sami-main` | Sin demo: [su readme](../output/components/organims/mains/main/readme.md) | No (responsivo) | Sí | — |
| `sami-map` | [Mapas](../src/demo/components-mapas.html) | No (responsivo) | Sí | Se arrastra con el dedo dentro de su área. Área táctil ampliada en pantallas táctiles. |
| `sami-media-player` | [Medios e imágenes](../src/demo/components-medios.html) | No (responsivo) | Sí | Barra de avance más alta en pantallas táctiles. |
| `sami-menu-item` | [Botones](../src/demo/components-botones.html) | No (responsivo) | Sí | — |
| `sami-modal` | [Modales y capas](../src/demo/components-capas.html) | No (responsivo) | Sí | — |
| `sami-nav` | [Navegación](../src/demo/components-navegacion.html) | No (responsivo) | Sí | — |
| `sami-nav-overflow` | [Navegación](../src/demo/components-navegacion.html) | No (responsivo) | Sí | — |
| **`sami-nav-stack`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono. |
| `sami-navbar` | [Navegación](../src/demo/components-navegacion.html) | No (responsivo) | Sí | — |
| `sami-number-field` | [Fechas y horas](../src/demo/components-fechas.html) | No (responsivo) | Sí | Toques rápidos, sin zoom por doble toque. |
| **`sami-offline-banner`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono. |
| **`sami-onboarding`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono. |
| `sami-order-tracker` | [Carrito, precios y pagos](../src/demo/components-comercio.html) | No (responsivo) | Sí | — |
| `sami-otp-input` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-page-header` | [Diseño y rejilla](../src/demo/components-diseno.html) | No (responsivo) | Sí | — |
| `sami-pagination` | Sin demo: [su readme](../output/components/molecules/pagination/readme.md) | No (responsivo) | Sí | — |
| `sami-paragraph` | Sin demo: [su readme](../output/components/atoms/paragraph/readme.md) | No (responsivo) | Sí | — |
| `sami-password-field` | [Diseño y rejilla](../src/demo/components-diseno.html) | No (responsivo) | Sí | — |
| `sami-pay-info` | [Sitios de referencia](../src/demo/components-referencia.html) | No (responsivo) | Sí | — |
| `sami-payment-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No (responsivo) | Sí | — |
| `sami-pin-pad` | [Herramientas](../src/demo/components-herramientas.html) | No (responsivo) | Sí | Toques rápidos, sin zoom por doble toque. |
| `sami-popover` | [Botones](../src/demo/components-botones.html) | No (responsivo) | Sí | — |
| `sami-post-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No (responsivo) | Sí | — |
| `sami-preview-frame` | [Diseño y rejilla](../src/demo/components-diseno.html) | No (responsivo) | Sí | — |
| `sami-price-breakdown` | [Carrito, precios y pagos](../src/demo/components-comercio.html) | No (responsivo) | Sí | — |
| `sami-pricing` | [Carrito, precios y pagos](../src/demo/components-comercio.html) | No (responsivo) | Sí | — |
| `sami-process` | [Viajes y turismo](../src/demo/components-turismo.html) | No (responsivo) | Sí | — |
| `sami-product-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No (responsivo) | Sí | — |
| `sami-product-options` | [Carrito, precios y pagos](../src/demo/components-comercio.html) | No (responsivo) | Sí | — |
| `sami-progress` | [Diseño y rejilla](../src/demo/components-diseno.html) | No (responsivo) | Sí | — |
| `sami-promo-code` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-qr-code` | [Documentos y exportación](../src/demo/components-documentos.html) | No (responsivo) | Sí | — |
| `sami-quantity-stepper` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-quiz` | [Herramientas](../src/demo/components-herramientas.html) | No (responsivo) | Sí | — |
| `sami-radio-group` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-range` | [Avatares, insignias y marca](../src/demo/components-identidad.html) | No (responsivo) | Sí | — |
| `sami-range-calendar` | [Fechas y horas](../src/demo/components-fechas.html) | No (responsivo) | Sí | — |
| `sami-rating` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-rating-breakdown` | [Gráficos e indicadores](../src/demo/components-graficos.html) | No (responsivo) | Sí | — |
| **`sami-refresher`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono. |
| `sami-report-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No (responsivo) | Sí | — |
| `sami-review-score` | [Gráficos e indicadores](../src/demo/components-graficos.html) | No (responsivo) | Sí | — |
| `sami-rich-text` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-scrollspy` | [Navegación](../src/demo/components-navegacion.html) | No (responsivo) | Sí | — |
| `sami-seal` | [Sitios de referencia](../src/demo/components-referencia.html) | No (responsivo) | Sí | — |
| `sami-search-bar` | [Búsqueda y filtros](../src/demo/components-busqueda.html) | No (responsivo) | Sí | — |
| `sami-search-field` | [Búsqueda y filtros](../src/demo/components-busqueda.html) | No (responsivo) | Sí | — |
| `sami-seat-map` | [Mapas](../src/demo/components-mapas.html) | No (responsivo) | Sí | Si no cabe, se desplaza en horizontal. |
| `sami-section-heading` | [Secciones de sitio web](../src/demo/components-sitios.html) | No (responsivo) | Sí | — |
| `sami-segmented` | [Viajes y turismo](../src/demo/components-turismo.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Si no cabe, se desplaza en horizontal. |
| `sami-select` | [Viajes y turismo](../src/demo/components-turismo.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Con interface="action-sheet" abre una hoja de acciones; con native, el selector del sistema. |
| `sami-share` | [Tarjetas](../src/demo/components-tarjetas.html) | No (responsivo) | Sí | — |
| **`sami-sheet`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono. |
| `sami-sidebar` | Sin demo: [su readme](../output/components/organims/sidebars/sidebar/readme.md) | No (responsivo) | Sí | — |
| `sami-sidebar-dashboard` | Sin demo: [su readme](../output/components/organims/sidebars/sidebar-dashboard/readme.md) | No (responsivo) | Sí | — |
| **`sami-signature-pad`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono. |
| `sami-site-footer` | [Secciones de sitio web](../src/demo/components-sitios.html) | No (responsivo) | Sí | — |
| `sami-skeleton` | [Navegación](../src/demo/components-navegacion.html) | No (responsivo) | Sí | — |
| `sami-slider` | Sin demo: [su readme](../output/components/organims/sliders/slider/readme.md) | No (responsivo) | Sí | — |
| `sami-sortable` | [Listas y árboles](../src/demo/components-listas.html) | No (responsivo) | Sí | Mantén pulsado (press-delay, 300 ms) para arrastrar; la página sigue desplazándose. |
| `sami-span` | Sin demo: [su readme](../output/components/atoms/span/readme.md) | No (responsivo) | Sí | — |
| `sami-spinner` | [Botones](../src/demo/components-botones.html) | No (responsivo) | Sí | — |
| `sami-stat` | [Tarjetas](../src/demo/components-tarjetas.html) | No (responsivo) | Sí | — |
| `sami-stepper` | [Navegación](../src/demo/components-navegacion.html) | No (responsivo) | Sí | — |
| `sami-stopwatch` | [Widgets](../src/demo/components-widgets.html) | No (responsivo) | Sí | — |
| `sami-store-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No (responsivo) | Sí | — |
| `sami-subscriber` | Sin demo: [su readme](../output/components/organims/subscribers/subscriber/readme.md) | No (responsivo) | Sí | — |
| `sami-switch` | [Formularios y campos](../src/demo/components-formularios.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | — |
| `sami-system-status` | [Widgets](../src/demo/components-widgets.html) | No (responsivo) | Sí | — |
| `sami-tab` | Sin demo: [su readme](../output/components/molecules/tabs/tab/readme.md) | No (responsivo) | Sí | — |
| `sami-tabs` | [Navegación](../src/demo/components-navegacion.html) | No (responsivo) | Sí | Si no cabe, se desplaza en horizontal. |
| `sami-tag` | Sin demo: [su readme](../output/components/atoms/tag/readme.md) | No (responsivo) | Sí | — |
| `sami-text-field` | [Formularios y campos](../src/demo/components-formularios.html) | [App de ejemplo](../src/demo/movil.html) | Sí | — |
| `sami-textarea` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-theme-editor` | [Marca y diseño](../src/demo/components-marca.html) | No (responsivo) | Sí | — |
| `sami-theme-toggle` | [Documentación y componentes](../src/demo/components.html) | No (responsivo) | Sí | — |
| `sami-ticket` | [Tarjetas](../src/demo/components-tarjetas.html) | No (responsivo) | Sí | — |
| `sami-ticket-selector` | [Carrito, precios y pagos](../src/demo/components-comercio.html) | No (responsivo) | Sí | — |
| `sami-time-picker` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-time-progress` | [Widgets](../src/demo/components-widgets.html) | No (responsivo) | Sí | — |
| `sami-time-slots` | [Fechas y horas](../src/demo/components-fechas.html) | No (responsivo) | Sí | Si no cabe, se desplaza en horizontal. |
| `sami-timeline` | [Listas y árboles](../src/demo/components-listas.html) | No (responsivo) | Sí | — |
| `sami-toaster` | [Documentación y componentes](../src/demo/components.html) | [App de ejemplo](../src/demo/movil.html) | Sí | — |
| `sami-toggle-button` | [Botones](../src/demo/components-botones.html) | No (responsivo) | Sí | — |
| **`sami-toolbar`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono. |
| `sami-tooltip` | [Modales y capas](../src/demo/components-capas.html) | No (responsivo) | Sí | En táctil aparece al tocar o enfocar; no guardes en la pista nada imprescindible. |
| `sami-topbar` | [Documentación y componentes](../src/demo/components.html) | No (responsivo) | Sí | — |
| `sami-tour` | [Alertas y avisos](../src/demo/components-alertas.html) | No (responsivo) | Sí | — |
| `sami-transfer` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | — |
| `sami-tree` | [Listas y árboles](../src/demo/components-listas.html) | No (responsivo) | Sí | — |
| `sami-usage-card` | [Avatares, insignias y marca](../src/demo/components-identidad.html) | No (responsivo) | Sí | — |
| `sami-video-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No (responsivo) | Sí | — |
| `sami-virtual-keyboard` | [Herramientas](../src/demo/components-herramientas.html) | No (responsivo) | Sí | Toques rápidos, sin zoom por doble toque. |
| `sami-weekly-hours` | [Fechas y horas](../src/demo/components-fechas.html) | No (responsivo) | Sí | Área táctil ampliada en pantallas táctiles. |
| **`sami-wheel-picker`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) | Sí | Hecho para el teléfono. |
| `sami-whiteboard` | [Colaboración](../src/demo/components-colaboracion.html) | No (responsivo) | Sí | Se arrastra con el dedo dentro de su área. |
| `sami-wizard` | [Formularios y campos](../src/demo/components-formularios.html) | No (responsivo) | Sí | Si no cabe, se desplaza en horizontal. |
| `sami-world-clock` | [Widgets](../src/demo/components-widgets.html) | No (responsivo) | Sí | — |

<!-- mobile-support:end -->

## Componentes móviles de las fases 2 y 3

```html
<!-- Hoja inferior con alturas de parada (fracciones de la pantalla) y pie fijo -->
<sami-sheet id="filtros" heading="Filtros" breakpoints="[0.4, 0.75, 1]">
  …contenido…
  <div slot="footer"><sami-button variant="primary" label="Aplicar" block></sami-button></div>
</sami-sheet>
<script>document.getElementById('filtros').present();</script>

<!-- Fecha u hora en ruedas dentro de una hoja; el valor queda en ISO -->
<sami-datetime-button label="Entrega" type="date" value="2026-03-09" name="entrega"></sami-datetime-button>
<sami-datetime-button label="Hora" type="time" minute-step="15"></sami-datetime-button>

<!-- Pantallas que se apilan; se vuelve con el botón atrás, el «atrás» de Android o deslizando desde el borde -->
<sami-nav-stack id="pila">
  <section data-screen="lista"><sami-toolbar heading="Pedidos"></sami-toolbar>…</section>
  <section data-screen="detalle"><sami-toolbar heading="Pedido 0042" back></sami-toolbar>…</section>
</sami-nav-stack>
<script>document.getElementById('pila').push('detalle');</script>

<!-- Select con sus opciones en una hoja de acciones -->
<sami-select label="Sede" interface="action-sheet" options='["Norte Centro","Norte Sur"]'></sami-select>

<!-- Lector de códigos, firma, aviso sin conexión y banner para instalar -->
<sami-barcode-scanner label="Guía de envío"></sami-barcode-scanner>
<sami-signature-pad label="Firma del cliente" name="firma" required></sami-signature-pad>
<sami-offline-banner position="top"></sami-offline-banner>
<sami-install-banner heading="Norte Pedidos" storage-key="norte-install"></sami-install-banner>
```

```js
// Carga a pantalla completa
const l = sami.loading('Enviando pedido…');
await enviar();
l.dismiss();

// Bienvenida que sale solo la primera vez
const tour = document.createElement('sami-onboarding');
tour.storageKey = 'norte-bienvenida';
tour.slides = [{ title: 'Pedidos al instante', text: 'Crea un pedido en segundos.', icon: 'zap' }];
document.body.append(tour);
```

| Componente | Qué hace | En una app (Capacitor) | Sin plugin |
|---|---|---|---|
| `sami-sheet` | Hoja inferior con alturas de parada, asa que se arrastra, pie fijo y cierre con «atrás» | — | Igual |
| `sami-wheel-picker` | Columnas en rueda con scroll y teclado | `Haptics` al cambiar | Igual |
| `sami-datetime-button` | Campo que abre fecha y hora en ruedas dentro de una hoja | — | Igual |
| `sami-nav-stack` | Pila de pantallas con transición y deslizar desde el borde para volver; `history` usa el historial del navegador | Botón «atrás» de Android (`App`) | Igual |
| `sami-toolbar` | Barra superior con botón atrás, título y acciones | — | Igual |
| `sami-loading`, `sami.loading()` | Carga a pantalla completa que bloquea Esc y «atrás» | — | Igual |
| `sami-select interface="action-sheet"` | Opciones del select en una hoja de acciones | — | Igual |
| `sami-barcode-scanner` | QR y códigos de barras con la cámara; también desde una foto o escrito a mano | Plugin `BarcodeScanner` (por ejemplo `@capacitor-mlkit/barcode-scanning`) | `BarcodeDetector` y `getUserMedia` (Chrome y Edge en Android); si no hay, foto o texto |
| `sami-signature-pad` | Firma con el dedo, lápiz o ratón, o con el nombre escrito; PNG o SVG | — | Igual |
| `sami-onboarding` | Pantallas de bienvenida; con `storage-key`, solo la primera vez | — | Igual |
| `sami-offline-banner` | Aviso al perder la red y al recuperarla | `@capacitor/network` | Eventos `online` y `offline` |
| `sami-install-banner` | Invita a instalar la PWA | No sale dentro de la app | `beforeinstallprompt` en Chrome y Edge; instrucciones en iPhone |

## Empaquetar con Capacitor

```bash
npm i @capacitor/core @capacitor/app @capacitor/haptics @capacitor/keyboard
npm i @capacitor/network                       # opcional: sami-offline-banner
npm i @capacitor-mlkit/barcode-scanning        # opcional: sami-barcode-scanner
npm i -D @capacitor/cli
npx cap init "Norte Mensajes" com.nortelabs.mensajes --web-dir www
npm run build
npx cap add android
npx cap add ios          # en macOS, con Xcode
npx cap sync             # tras cada build
npx cap open android     # Android Studio
npx cap open ios         # Xcode
```

- **Cordova** funciona igual: `isNativeApp()` reconoce `window.cordova`. El botón «atrás» se conecta con `document.addEventListener('backbutton', () => sami.handleBackButton())`.
- **PWA**: con `manifest.webmanifest` y `display: standalone`, SAMI añade la clase `sami-standalone` a `<html>`.
- **Otros envoltorios** (Tauri móvil, React Native WebView, Flutter `webview_flutter`, flet-webview): cargan la misma web. Si tienen su propio botón «atrás», llaman a `sami.handleBackButton()`, que devuelve `false` cuando nadie lo atendió.

## Equivalencias con Ionic

Se revisó la lista de componentes de Ionic ([ionicframework.com/docs/components](https://ionicframework.com/docs/components)) como mínimo de referencia. **Hay** significa que el componente de SAMI ya cubre ese caso. **Ampliar** significa que existe pero le falta el comportamiento móvil. **Nuevo** es un componente nuevo. La fase indica cuándo llega.

| Ionic | SAMI | Estado |
|---|---|---|
| `ion-accordion`, `ion-accordion-group` | `sami-accordion` | Hay |
| `ion-action-sheet` | **`sami-action-sheet`** y `sami.actionSheet()` | Nuevo · fase 1 ✔ |
| `ion-alert` | `sami-alert-dialog`, `sami.confirm()`, `sami.alert()` | Hay |
| `ion-badge` | `sami-badge` | Hay |
| `ion-breadcrumb(s)` | `sami-breadcrumbs` | Hay |
| `ion-button`, `ion-ripple-effect` | `sami-button` | Hay (sin efecto de onda: el diseño es el de SAMI) |
| `ion-card` (header, title, subtitle, content) | `sami-card` | Hay |
| `ion-checkbox` | `sami-checkbox` | Hay |
| `ion-chip` | `sami-tag`, `sami-chip-group` | Hay |
| `ion-app`, `ion-content` | `sami-app-shell`, el modo de plataforma y las pantallas de `sami-nav-stack` (cada una con su scroll) | Hay · pendiente: eventos de scroll |
| `ion-datetime`, `ion-datetime-button` | `sami-date-picker`, `sami-time-picker`, `sami-calendar` y **`sami-datetime-button`** (abre ruedas en una hoja) | Nuevo · fase 2 ✔ |
| `ion-picker`, `ion-picker-column(-option)` | **`sami-wheel-picker`** | Nuevo · fase 2 ✔ |
| `ion-fab`, `ion-fab-button`, `ion-fab-list` | `sami-fab` (link, menú, volver arriba) | Hay |
| `ion-grid`, `ion-row`, `ion-col` | `sami-grid` y las clases de rejilla | Hay |
| `ion-icon` | `sami-icon` | Hay |
| `ion-infinite-scroll(-content)` | **`sami-infinite-scroll`** | Nuevo · fase 1 ✔ |
| `ion-input`, `ion-input-password-toggle`, `ion-input-otp`, `ion-textarea` | `sami-text-field`, `sami-password-field`, `sami-otp-input`, `sami-textarea` | Hay |
| `ion-item`, `ion-label`, `ion-note`, `ion-item-divider`, `ion-item-group` | `sami-list-item`, `sami-list`, `sami-list-group` | Hay |
| `ion-item-sliding`, `ion-item-options`, `ion-item-option` | **`sami-item-sliding`** | Nuevo · fase 1 ✔ |
| `ion-list`, `ion-list-header` | `sami-list`, `sami-list-group` | Hay |
| `ion-avatar`, `ion-img`, `ion-thumbnail` | `sami-avatar`, `sami-img` | Hay |
| `ion-menu`, `ion-menu-button`, `ion-menu-toggle`, `ion-split-pane` | `sami-drawer`, `sami-app-sidebar`, `sami-app-shell` | Hay · pendiente: deslizar desde el borde para abrir |
| `ion-modal` (y hoja con `breakpoints`), `ion-backdrop` | `sami-modal`, `sami-drawer side="bottom"` y **`sami-sheet`** (alturas de parada y asa) | Nuevo · fase 2 ✔ |
| `ion-nav`, `ion-nav-link` | **`sami-nav-stack`** (apilar y volver, deslizar para volver) | Nuevo · fase 2 ✔ |
| `ion-popover` | `sami-popover`, `sami-dropdown` | Hay |
| `ion-loading`, `ion-progress-bar`, `ion-skeleton-text`, `ion-spinner` | **`sami-loading`** y `sami.loading()`, `sami-loader`, `sami-progress`, `sami-skeleton`, `sami-spinner` | Nuevo · fase 2 ✔ |
| `ion-radio`, `ion-radio-group` | `sami-radio-group` | Hay |
| `ion-range` | `sami-range` | Hay |
| `ion-refresher(-content)` | **`sami-refresher`** | Nuevo · fase 1 ✔ |
| `ion-reorder`, `ion-reorder-group` | `sami-sortable` (`press-delay`, `handle`) | Hay |
| `ion-router`, `ion-route`, `ion-router-outlet`, `ion-route-redirect`, `ion-router-link` | `sami-nav-stack history` (el atrás del navegador vuelve de pantalla) | Ampliar · pendiente: rutas por hash |
| `ion-searchbar` | `sami-search-bar`, `sami-search-field` | Hay |
| `ion-segment`, `ion-segment-button` | `sami-segmented`, `sami-tabs` | Hay |
| `ion-segment-view`, `ion-segment-content` | `sami-carousel` | Ampliar · pendiente: vistas que se deslizan unidas al segmento |
| `ion-select`, `ion-select-option` | `sami-select` (`native` usa el selector del sistema; **`interface="action-sheet"`** abre una hoja de acciones) | Ampliado · fase 2 ✔ |
| `ion-tabs`, `ion-tab`, `ion-tab-bar`, `ion-tab-button` | `sami-bottom-nav`, `sami-tabs` | Hay |
| `ion-toast` | `sami-toaster`, `sami.toast()` | Hay · pendiente: deslizar para descartar |
| `ion-toggle` | `sami-switch` | Hay |
| `ion-toolbar`, `ion-header`, `ion-footer`, `ion-title`, `ion-buttons`, `ion-back-button` | **`sami-toolbar`** (botón atrás, título y acciones), `sami-header-mobile`, `sami-topbar` | Nuevo · fase 2 ✔ |
| `ion-text` | clases de texto (`sami-text-*`) | Hay |

Ionic no tiene equivalente para lo de la fase 3. SAMI lo añade: `sami-barcode-scanner`, `sami-signature-pad`, `sami-onboarding`, `sami-offline-banner` y `sami-install-banner`.

## Fases

**Fase 1 (hecha).**
- Capa de plataforma: `applyPlatform`, `platformInfo`, `detectMode`, `nativePlatform`, `isNativeApp`, `nativePlugin`, `haptic`, `onBackButton`, `handleBackButton` y `watchKeyboard`.
- Tokens por modo y áreas seguras.
- Cuatro componentes nuevos: `sami-action-sheet` (y `sami.actionSheet()`), `sami-refresher`, `sami-infinite-scroll` y `sami-item-sliding`.
- La app de ejemplo, la página `#/movil` del dashboard y la categoría de la galería.

**Fase 2 (hecha): navegación y capas.**
- `sami-sheet`: hoja inferior con alturas de parada, asa que se arrastra o se maneja con teclado, y pie fijo.
- `sami-wheel-picker` y `sami-datetime-button`, que abre la fecha y la hora en ruedas dentro de una hoja.
- `sami-nav-stack`: pantallas apiladas con transición, deslizar desde el borde para volver, botón «atrás» de Android e historial opcional.
- `sami-toolbar`: barra superior con botón atrás, título y acciones.
- `sami-loading` y `sami.loading()`: carga a pantalla completa.
- `sami-select interface="action-sheet"`.

**Fase 3 (hecha): extras de app.**
- `sami-barcode-scanner`: QR y códigos de barras con la cámara, desde una foto o escritos a mano.
- `sami-signature-pad`: firma con el dedo o con el nombre escrito.
- `sami-onboarding`: pantallas de bienvenida.
- `sami-offline-banner`: aviso sin conexión.
- `sami-install-banner`: banner para instalar la PWA.

**Pendiente.**
- Eventos de scroll para las pantallas y rutas por hash junto a `sami-nav-stack`.
- Vistas de segmento que se deslizan.
- Avisos que se descartan deslizando.
- Abrir el menú lateral deslizando desde el borde.
- Biometría con el plugin correspondiente.

## Reglas de los componentes móviles

- Objetivos táctiles de al menos `--sami-touch-target`. Los gestos siempre tienen una alternativa: botón o teclado. Por ejemplo, `refresh()` en el refresher, el botón «Cargar más» en el scroll infinito y Tab hasta las acciones en el elemento deslizable.
- Movimiento reducido: con `prefers-reduced-motion` se quitan las animaciones.
- El botón «atrás» de Android cierra primero la capa abierta más reciente (prioridad 100: hojas y modales), después los menús (50) y después la navegación (10).
- Hápticos breves y opcionales: `<html data-haptics="off">` los apaga.
- Sin colores fijos: todo sale de los tokens del tema (claro y oscuro).
