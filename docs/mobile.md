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
| **Responsivos** | Todos los demás: tablas, gráficos, tarjetas, formularios, mapas, editores… | En la documentación, el botón **Vista móvil** de cada ejemplo lo muestra a 390 px | Sí, salvo los 5 marcados **Solo escritorio o tableta** (abajo) |

«Sin ejemplo en teléfono» **no** significa «no sirve en móvil». Cada componente tiene en la tabla de abajo la columna **En el teléfono**, con uno de estos cinco valores:

1. **Hecho para el teléfono**: los de `src/components/mobile/` y la barra inferior.
2. **Se adapta al teléfono**: la mayoría. No hace falta nada; se midieron a 390 px sin desbordes.
3. **Cambia de forma en el teléfono**: en pantallas estrechas pasan a otra forma (la barra de navegación a un panel lateral, el menú de categorías a pantalla completa por niveles, el rail del dashboard a un panel…).
4. **Se desplaza en horizontal**: conservan su ancho (tablas, comprobantes A4, vistas de semana del calendario, pestañas largas) y se desplazan dentro de su caja.
5. **Solo escritorio o tableta**: funcionan, pero **no los uses en teléfonos**. Cada uno trae su alternativa.

La página de cada componente en la documentación repite esta información en el bloque **En el teléfono**, y cada ejemplo tiene el botón **Vista móvil**, que lo dibuja a 390 px dentro de un marco de teléfono. La columna **Notas** recoge también lo que cambia con el dedo (zona para tocar más grande, mantener pulsado para arrastrar…); sale del código, no de suposiciones. La clasificación está en `scripts/mobile-info.js`.

Recomendaciones para los responsivos dentro de una app:

- Las tablas anchas (`sami-data-table`, `sami-invoice`) se desplazan en horizontal. En el teléfono muestra menos columnas o usa una lista (`sami-list-group`) con lo esencial.
- Las pistas (`sami-tooltip`) aparecen al tocar o al enfocar. No guardes en ellas información imprescindible: en el dedo no hay «pasar el ratón».
- Los modales grandes (`sami-modal`) funcionan, pero en el teléfono suele ser más cómodo `sami-sheet` o `sami-drawer side="bottom"`.
- Para elegir de una lista corta, `sami-select interface="action-sheet"` queda al alcance del pulgar.

### Tabla por componente

La tabla se genera con `node scripts/mobile-support.js`, que lee `src/components.d.ts`, `scripts/mobile-info.js`, las páginas de la galería y la app de ejemplo. Vuelve a ejecutarlo al añadir componentes. La misma tabla está al final de la página **Móvil e híbridas** de la galería.

<!-- mobile-support:start -->

208 componentes. **Todos funcionan en una app híbrida**: son Web Components y la app es una vista web con la misma página. 33 tienen ejemplo en teléfono; en la documentación, cada ejemplo tiene además el botón **Vista móvil**, que lo muestra a 390 px.

Qué pasa en el teléfono con cada uno (columna «En el teléfono»):

- **Hecho para el teléfono** (16): diseñados para la pantalla táctil.
- **Se adapta al teléfono** (166): no hace falta nada; se revisaron a 390 px sin desbordes.
- **Cambia de forma en el teléfono** (11): en pantallas estrechas pasan a panel, pantalla completa o una columna (la nota dice cómo).
- **Se desplaza en horizontal** (10): conservan su ancho y se desplazan dentro de su caja; la nota dice qué usar si molesta.
- **Solo escritorio o tableta** (5): funcionan, pero **no los uses en teléfonos**; la nota da la alternativa.

### No usar en teléfonos

| Componente | Por qué | Alternativa en el teléfono |
|---|---|---|
| `sami-kbd` | Muestra atajos de teclado y en el teléfono no hay teclado físico. | Ocúltalo en pantallas táctiles, por ejemplo con @media (hover: none). |
| `sami-preview-frame` | Simula un navegador de escritorio o un móvil dentro de la página: en un teléfono queda una pantalla dentro de otra, muy pequeña. | En el teléfono enseña la pantalla directamente, sin marco. |
| `sami-theme-editor` | Tiene decenas de controles y una vista previa al lado: es una herramienta para diseñar en escritorio. | En el teléfono ofrece solo sami-theme-toggle (claro/oscuro). |
| `sami-virtual-keyboard` | El teléfono ya tiene su teclado: dos teclados a la vez confunden y tapan la pantalla. | Úsalo en quioscos, cajas y tabletas. En el teléfono usa sami-text-field con inputmode o sami-pin-pad para claves. |
| `sami-whiteboard` | Es una herramienta de diagramado con lienzo grande y muchas herramientas: en el teléfono funciona, pero es incómoda. | En el teléfono muestra el resultado como imagen o, para firmar o dibujar algo corto, usa sami-signature-pad. |

### Todos los componentes

| Componente | Dónde verlo | Ejemplo en teléfono | ¿En app híbrida? | En el teléfono | Notas |
|---|---|---|---|---|---|
| `sami-accordion` | [Listas y árboles](../src/demo/components-listas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-accordion-item` | [Listas y árboles](../src/demo/components-listas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-account-button` | [Avatares, insignias y marca](../src/demo/components-identidad.html) | No | Sí | Se adapta al teléfono | — |
| **`sami-action-sheet`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) | Sí | Hecho para el teléfono | — |
| `sami-alert` | [Viajes y turismo](../src/demo/components-turismo.html) | No | Sí | Se adapta al teléfono | — |
| `sami-alert-dialog` | [Avisos y estados](../src/demo/components-alertas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-amenities` | [Listas y árboles](../src/demo/components-listas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-anatomy` | [Sitios de referencia](../src/demo/components-referencia.html) | No | Sí | Se adapta al teléfono | — |
| `sami-app-shell` | [Navegación](../src/demo/components-navegacion.html) | No | Sí | Cambia de forma en el teléfono | Por debajo de `breakpoint` (1024 px) el rail lateral pasa a un panel que se abre con el botón de menú de sami-topbar. |
| `sami-app-sidebar` | [Navegación](../src/demo/components-navegacion.html) | No | Sí | Cambia de forma en el teléfono | Dentro de sami-app-shell, en el teléfono se abre como panel deslizante y siempre expandida. |
| `sami-architecture` | [Sitios de referencia](../src/demo/components-referencia.html) | No | Sí | Cambia de forma en el teléfono | Con poco ancho los carriles se apilan de arriba abajo. |
| `sami-arrange` | [Diseño y rejilla](../src/demo/components-diseno.html) | No | Sí | Se adapta al teléfono | — |
| `sami-auth-layout` | [Diseño y rejilla](../src/demo/components-diseno.html) | No | Sí | Se adapta al teléfono | — |
| `sami-avatar` | [Navegación](../src/demo/components-navegacion.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Se adapta al teléfono | — |
| `sami-avatar-group` | [Avatares, insignias y marca](../src/demo/components-identidad.html) | No | Sí | Se adapta al teléfono | — |
| `sami-badge` | [Viajes y turismo](../src/demo/components-turismo.html) | No | Sí | Se adapta al teléfono | — |
| `sami-banner` | [Avisos y estados](../src/demo/components-alertas.html) | No | Sí | Se adapta al teléfono | — |
| **`sami-barcode-scanner`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono | — |
| `sami-blueprint` | [Sitios de referencia](../src/demo/components-referencia.html) | No | Sí | Se adapta al teléfono | — |
| **`sami-bottom-nav`** | [Navegación](../src/demo/components-navegacion.html) | [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono | Barra inferior pensada para el teléfono; respeta la barra de gestos. |
| `sami-brand` | [Avatares, insignias y marca](../src/demo/components-identidad.html) | No | Sí | Se adapta al teléfono | — |
| `sami-breadcrumbs` | [Navegación](../src/demo/components-navegacion.html) | No | Sí | Se adapta al teléfono | Área táctil ampliada en pantallas táctiles. |
| `sami-button` | [Botones](../src/demo/components-botones.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Se adapta al teléfono | — |
| `sami-button-group` | [Botones](../src/demo/components-botones.html) | No | Sí | Se adapta al teléfono | — |
| `sami-calculator` | [Herramientas](../src/demo/components-herramientas.html) | No | Sí | Se adapta al teléfono | Toques rápidos, sin zoom por doble toque. |
| `sami-calendar` | [Fechas y horas](../src/demo/components-fechas.html) | No | Sí | Se desplaza en horizontal | Las vistas de semana conservan 640 px y se desplazan en horizontal; en el teléfono usa la vista de día, mes o agenda. |
| `sami-card` | Sin demo: [su readme](../output/components/molecules/cards/card/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-card-code` | Sin demo: [su readme](../output/components/molecules/cards/card-code/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-card-image` | Sin demo: [su readme](../output/components/molecules/cards/card-image/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-carousel` | [Sitios de referencia](../src/demo/components-referencia.html) | No | Sí | Se adapta al teléfono | — |
| `sami-cart` | [Carrito, precios y pagos](../src/demo/components-comercio.html) | No | Sí | Se adapta al teléfono | — |
| `sami-category-menu` | [Navegación](../src/demo/components-navegacion.html) | No | Sí | Cambia de forma en el teléfono | Por debajo de `breakpoint` (1024 px) se abre a pantalla completa y se navega por niveles: categorías → enlaces, con «Volver». |
| `sami-category-nav` | [Viajes y turismo](../src/demo/components-turismo.html) | No | Sí | Se desplaza en horizontal | Si no cabe, se desplaza en horizontal. |
| `sami-chart` | [Gráficos e indicadores](../src/demo/components-graficos.html) | No | Sí | Se adapta al teléfono | Toca un punto o una barra para ver su valor. |
| `sami-chat` | [Colaboración](../src/demo/components-colaboracion.html) | No | Sí | Se adapta al teléfono | — |
| `sami-checkbox` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-chip-group` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-chips-input` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-clock` | [Widgets](../src/demo/components-widgets.html) | No | Sí | Se adapta al teléfono | — |
| `sami-close-button` | [Botones](../src/demo/components-botones.html) | No | Sí | Se adapta al teléfono | — |
| `sami-code-snippet` | [Documentación y componentes](../src/demo/components.html) | [Móvil e híbridas](../src/demo/components-movil.html) | Sí | Se adapta al teléfono | — |
| `sami-collapse` | [Botones](../src/demo/components-botones.html) | No | Sí | Se adapta al teléfono | — |
| `sami-color-picker` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | Se arrastra con el dedo dentro de su área. |
| `sami-combobox` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | Área táctil ampliada en pantallas táctiles. |
| `sami-command-palette` | [Búsqueda y filtros](../src/demo/components-busqueda.html) | [Móvil e híbridas](../src/demo/components-movil.html) | Sí | Cambia de forma en el teléfono | En el teléfono oculta la ayuda de teclado: ábrela con un botón o con el buscador de sami-topbar (no hay Ctrl K). |
| `sami-comments` | [Colaboración](../src/demo/components-colaboracion.html) | No | Sí | Se adapta al teléfono | — |
| `sami-compare-slider` | [Medios e imágenes](../src/demo/components-medios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-contact-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-cookie-consent` | [Avisos y estados](../src/demo/components-alertas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-copy-button` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-countdown` | [Widgets](../src/demo/components-widgets.html) | No | Sí | Se adapta al teléfono | — |
| `sami-coupon` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-course-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-cover-card` | [Viajes y turismo](../src/demo/components-turismo.html) | No | Sí | Se adapta al teléfono | — |
| `sami-currency-converter` | [Carrito, precios y pagos](../src/demo/components-comercio.html) | No | Sí | Se adapta al teléfono | — |
| `sami-curriculum` | [Listas y árboles](../src/demo/components-listas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-data-table` | [Tablas](../src/demo/components-tablas.html) | No | Sí | Se desplaza en horizontal | Las columnas se desplazan en horizontal; deja pocas columnas o usa sami-list-group en el teléfono. |
| `sami-date-picker` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | — |
| **`sami-datetime-button`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono | — |
| `sami-divider` | [Diseño y rejilla](../src/demo/components-diseno.html) | No | Sí | Se adapta al teléfono | — |
| `sami-drawer` | [Modales y capas](../src/demo/components-capas.html) | No | Sí | Cambia de forma en el teléfono | Con side="bottom" sube desde abajo, como una hoja. |
| `sami-dropdown` | Sin demo: [su readme](../output/components/molecules/dropdowns/dropdown/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-empty-state` | [Diseño y rejilla](../src/demo/components-diseno.html) | No | Sí | Se adapta al teléfono | — |
| `sami-event-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-event-form` | [Fechas y horas](../src/demo/components-fechas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-export-button` | [Documentos y exportación](../src/demo/components-documentos.html) | No | Sí | Se adapta al teléfono | — |
| `sami-fab` | [Sitios de referencia](../src/demo/components-referencia.html) | No | Sí | Se adapta al teléfono | — |
| `sami-facet` | [Búsqueda y filtros](../src/demo/components-busqueda.html) | No | Sí | Se adapta al teléfono | — |
| `sami-facts` | [Herramientas](../src/demo/components-herramientas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-favorite-button` | [Gráficos e indicadores](../src/demo/components-graficos.html) | No | Sí | Se adapta al teléfono | — |
| `sami-feature-card` | [Viajes y turismo](../src/demo/components-turismo.html) | No | Sí | Se adapta al teléfono | — |
| `sami-feedback-form` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-file-converter` | [Documentos y exportación](../src/demo/components-documentos.html) | No | Sí | Se adapta al teléfono | — |
| `sami-file-upload` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-filter-pill` | [Búsqueda y filtros](../src/demo/components-busqueda.html) | No | Sí | Se adapta al teléfono | — |
| `sami-footer` | Sin demo: [su readme](../output/components/atoms/footer/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-form` | [Formularios y campos](../src/demo/components-formularios.html) | [Móvil e híbridas](../src/demo/components-movil.html) | Sí | Se adapta al teléfono | — |
| `sami-grid` | Sin demo: [su readme](../output/components/organims/grids/grid/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-guest-picker` | [Carrito, precios y pagos](../src/demo/components-comercio.html) | No | Sí | Se adapta al teléfono | — |
| `sami-header` | Sin demo: [su readme](../output/components/organims/headers/header/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-header-mobile` | Sin demo: [su readme](../output/components/organims/headers/header-mobile/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-hero` | [Secciones de sitio web](../src/demo/components-sitios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-hyperlink` | Sin demo: [su readme](../output/components/atoms/hyperlinks/hyperlink/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-icon` | [Avatares, insignias y marca](../src/demo/components-identidad.html) | [App de ejemplo](../src/demo/movil.html) | Sí | Se adapta al teléfono | — |
| `sami-image-cropper` | [Medios e imágenes](../src/demo/components-medios.html) | No | Sí | Se adapta al teléfono | Se arrastra con el dedo dentro de su área. |
| `sami-image-zoom` | [Medios e imágenes](../src/demo/components-medios.html) | No | Sí | Se adapta al teléfono | Se arrastra con el dedo dentro de su área. |
| `sami-img` | Sin demo: [su readme](../output/components/atoms/img/readme.md) | No | Sí | Se adapta al teléfono | — |
| **`sami-infinite-scroll`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono | — |
| `sami-input` | Sin demo: [su readme](../output/components/atoms/inputs/input/readme.md) | No | Sí | Se adapta al teléfono | — |
| **`sami-install-banner`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono | — |
| `sami-invoice` | [Documentos y exportación](../src/demo/components-documentos.html) | No | Sí | Se desplaza en horizontal | El comprobante A4 se desplaza en horizontal; para verlo entero, descárgalo o imprímelo. |
| **`sami-item-sliding`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono | — |
| `sami-itinerary` | [Viajes y turismo](../src/demo/components-turismo.html) | No | Sí | Se adapta al teléfono | — |
| `sami-kanban` | [Colaboración](../src/demo/components-colaboracion.html) | No | Sí | Se desplaza en horizontal | Las columnas se desplazan en horizontal y se ajustan una a una. Mantén pulsado (press-delay, 300 ms) para mover tarjetas. |
| `sami-kbd` | [Búsqueda y filtros](../src/demo/components-busqueda.html) | No | Sí | **Solo escritorio o tableta** | Muestra atajos de teclado y en el teléfono no hay teclado físico. Alternativa: Ocúltalo en pantallas táctiles, por ejemplo con @media (hover: none). |
| `sami-language-switcher` | [Navegación](../src/demo/components-navegacion.html) | No | Sí | Se adapta al teléfono | — |
| `sami-lightbox` | [Medios e imágenes](../src/demo/components-medios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-list` | Sin demo: [su readme](../output/components/atoms/lists/list/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-list-group` | [Viajes y turismo](../src/demo/components-turismo.html) | [Móvil e híbridas](../src/demo/components-movil.html) | Sí | Se adapta al teléfono | — |
| `sami-list-item` | Sin demo: [su readme](../output/components/atoms/lists/list-item/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-listing-card` | [Viajes y turismo](../src/demo/components-turismo.html) | No | Sí | Se adapta al teléfono | — |
| `sami-loader` | Sin demo: [su readme](../output/components/atoms/loaders/loader/readme.md) | No | Sí | Se adapta al teléfono | — |
| **`sami-loading`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono | — |
| `sami-loan-calculator` | [Herramientas](../src/demo/components-herramientas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-locale-picker` | [Navegación](../src/demo/components-navegacion.html) | No | Sí | Se adapta al teléfono | — |
| `sami-main` | Sin demo: [su readme](../output/components/organims/mains/main/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-map` | [Mapas](../src/demo/components-mapas.html) | No | Sí | Se adapta al teléfono | Se arrastra con el dedo dentro de su área. Área táctil ampliada en pantallas táctiles. |
| `sami-media-player` | [Medios e imágenes](../src/demo/components-medios.html) | No | Sí | Se adapta al teléfono | Barra de avance más alta en pantallas táctiles. |
| `sami-menu-item` | [Botones](../src/demo/components-botones.html) | No | Sí | Se adapta al teléfono | — |
| `sami-modal` | [Modales y capas](../src/demo/components-capas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-nav` | [Navegación](../src/demo/components-navegacion.html) | No | Sí | Se adapta al teléfono | — |
| `sami-nav-overflow` | [Navegación](../src/demo/components-navegacion.html) | No | Sí | Se adapta al teléfono | — |
| **`sami-nav-stack`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono | — |
| `sami-navbar` | [Navegación](../src/demo/components-navegacion.html) | No | Sí | Cambia de forma en el teléfono | Por debajo de `expand` los enlaces pasan a un panel lateral que se abre con el botón de menú; con buscador, el buscador baja a su propia fila. |
| `sami-number-field` | [Fechas y horas](../src/demo/components-fechas.html) | No | Sí | Se adapta al teléfono | Toques rápidos, sin zoom por doble toque. |
| **`sami-offline-banner`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono | — |
| **`sami-onboarding`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono | — |
| `sami-order-tracker` | [Carrito, precios y pagos](../src/demo/components-comercio.html) | [Móvil e híbridas](../src/demo/components-movil.html) | Sí | Se adapta al teléfono | — |
| `sami-otp-input` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-page-header` | [Diseño y rejilla](../src/demo/components-diseno.html) | [Móvil e híbridas](../src/demo/components-movil.html) | Sí | Se adapta al teléfono | — |
| `sami-page-loader` | [Avisos y estados](../src/demo/components-alertas.html) | [App de ejemplo](../src/demo/movil.html) | Sí | Se adapta al teléfono | — |
| `sami-pager` | [Navegación](../src/demo/components-navegacion.html) | No | Sí | Se adapta al teléfono | — |
| `sami-pagination` | [Tablas](../src/demo/components-tablas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-paragraph` | Sin demo: [su readme](../output/components/atoms/paragraph/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-password-field` | [Diseño y rejilla](../src/demo/components-diseno.html) | No | Sí | Se adapta al teléfono | — |
| `sami-pay-info` | [Sitios de referencia](../src/demo/components-referencia.html) | No | Sí | Se adapta al teléfono | — |
| `sami-payment-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-pin-pad` | [Herramientas](../src/demo/components-herramientas.html) | No | Sí | Se adapta al teléfono | Toques rápidos, sin zoom por doble toque. |
| `sami-popover` | [Botones](../src/demo/components-botones.html) | No | Sí | Se adapta al teléfono | — |
| `sami-post-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-preview-frame` | [Diseño y rejilla](../src/demo/components-diseno.html) | No | Sí | **Solo escritorio o tableta** | Simula un navegador de escritorio o un móvil dentro de la página: en un teléfono queda una pantalla dentro de otra, muy pequeña. Alternativa: En el teléfono enseña la pantalla directamente, sin marco. |
| `sami-price-breakdown` | [Carrito, precios y pagos](../src/demo/components-comercio.html) | No | Sí | Se adapta al teléfono | — |
| `sami-pricing` | [Carrito, precios y pagos](../src/demo/components-comercio.html) | No | Sí | Se adapta al teléfono | — |
| `sami-process` | [Viajes y turismo](../src/demo/components-turismo.html) | No | Sí | Se adapta al teléfono | — |
| `sami-product-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-product-options` | [Carrito, precios y pagos](../src/demo/components-comercio.html) | No | Sí | Se adapta al teléfono | — |
| `sami-progress` | [Diseño y rejilla](../src/demo/components-diseno.html) | No | Sí | Se adapta al teléfono | — |
| `sami-promo-code` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-qr-code` | [Documentos y exportación](../src/demo/components-documentos.html) | No | Sí | Se adapta al teléfono | — |
| `sami-quantity-stepper` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-quiz` | [Herramientas](../src/demo/components-herramientas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-radio-group` | [Formularios y campos](../src/demo/components-formularios.html) | [Móvil e híbridas](../src/demo/components-movil.html) | Sí | Se adapta al teléfono | — |
| `sami-range` | [Avatares, insignias y marca](../src/demo/components-identidad.html) | No | Sí | Se adapta al teléfono | — |
| `sami-range-calendar` | [Fechas y horas](../src/demo/components-fechas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-rating` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-rating-breakdown` | [Gráficos e indicadores](../src/demo/components-graficos.html) | No | Sí | Se adapta al teléfono | — |
| **`sami-refresher`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono | — |
| `sami-report-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-review-score` | [Gráficos e indicadores](../src/demo/components-graficos.html) | No | Sí | Se adapta al teléfono | — |
| `sami-rich-text` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-scrollspy` | [Navegación](../src/demo/components-navegacion.html) | No | Sí | Se adapta al teléfono | — |
| `sami-seal` | [Sitios de referencia](../src/demo/components-referencia.html) | No | Sí | Se adapta al teléfono | — |
| `sami-search-bar` | [Búsqueda y filtros](../src/demo/components-busqueda.html) | No | Sí | Se adapta al teléfono | — |
| `sami-search-button` | [Búsqueda y filtros](../src/demo/components-busqueda.html) | No | Sí | Se adapta al teléfono | — |
| `sami-search-field` | [Búsqueda y filtros](../src/demo/components-busqueda.html) | No | Sí | Se adapta al teléfono | — |
| `sami-seat-map` | [Mapas](../src/demo/components-mapas.html) | No | Sí | Se desplaza en horizontal | Si no cabe, se desplaza en horizontal. |
| `sami-section-heading` | [Secciones de sitio web](../src/demo/components-sitios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-segmented` | [Avisos y estados](../src/demo/components-alertas.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Se desplaza en horizontal | Si no cabe, se desplaza en horizontal. |
| `sami-select` | [Formularios y campos](../src/demo/components-formularios.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Cambia de forma en el teléfono | Con interface="action-sheet" abre una hoja de acciones; con native, el selector del sistema. |
| `sami-share` | [Tarjetas](../src/demo/components-tarjetas.html) | No | Sí | Se adapta al teléfono | — |
| **`sami-sheet`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono | — |
| `sami-sidebar` | Sin demo: [su readme](../output/components/organims/sidebars/sidebar/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-sidebar-dashboard` | Sin demo: [su readme](../output/components/organims/sidebars/sidebar-dashboard/readme.md) | No | Sí | Se adapta al teléfono | — |
| **`sami-signature-pad`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono | — |
| `sami-site-footer` | [Secciones de sitio web](../src/demo/components-sitios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-skeleton` | [Navegación](../src/demo/components-navegacion.html) | No | Sí | Se adapta al teléfono | — |
| `sami-slider` | Sin demo: [su readme](../output/components/organims/sliders/slider/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-sortable` | [Listas y árboles](../src/demo/components-listas.html) | No | Sí | Se adapta al teléfono | Mantén pulsado (press-delay, 300 ms) para arrastrar; la página sigue desplazándose. |
| `sami-span` | Sin demo: [su readme](../output/components/atoms/span/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-spinner` | [Botones](../src/demo/components-botones.html) | No | Sí | Se adapta al teléfono | — |
| `sami-stat` | [Tarjetas](../src/demo/components-tarjetas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-stepper` | [Navegación](../src/demo/components-navegacion.html) | No | Sí | Se adapta al teléfono | — |
| `sami-stopwatch` | [Widgets](../src/demo/components-widgets.html) | No | Sí | Se adapta al teléfono | — |
| `sami-store-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-subscriber` | Sin demo: [su readme](../output/components/organims/subscribers/subscriber/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-switch` | [Formularios y campos](../src/demo/components-formularios.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Se adapta al teléfono | — |
| `sami-system-status` | [Widgets](../src/demo/components-widgets.html) | No | Sí | Se adapta al teléfono | — |
| `sami-tab` | Sin demo: [su readme](../output/components/molecules/tabs/tab/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-tabs` | [Navegación](../src/demo/components-navegacion.html) | No | Sí | Se desplaza en horizontal | Si no cabe, se desplaza en horizontal. |
| `sami-tag` | Sin demo: [su readme](../output/components/atoms/tag/readme.md) | No | Sí | Se adapta al teléfono | — |
| `sami-text-field` | [Formularios y campos](../src/demo/components-formularios.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Se adapta al teléfono | — |
| `sami-textarea` | [Modales y capas](../src/demo/components-capas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-theme-editor` | [Herramientas](../src/demo/components-herramientas.html) | No | Sí | **Solo escritorio o tableta** | Tiene decenas de controles y una vista previa al lado: es una herramienta para diseñar en escritorio. Alternativa: En el teléfono ofrece solo sami-theme-toggle (claro/oscuro). |
| `sami-theme-toggle` | [Botones](../src/demo/components-botones.html) | No | Sí | Se adapta al teléfono | — |
| `sami-ticket` | [Tarjetas](../src/demo/components-tarjetas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-ticket-selector` | [Carrito, precios y pagos](../src/demo/components-comercio.html) | No | Sí | Se adapta al teléfono | — |
| `sami-time-picker` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se adapta al teléfono | — |
| `sami-time-progress` | [Widgets](../src/demo/components-widgets.html) | No | Sí | Se adapta al teléfono | — |
| `sami-time-slots` | [Fechas y horas](../src/demo/components-fechas.html) | No | Sí | Se desplaza en horizontal | Si no cabe, se desplaza en horizontal. |
| `sami-timeline` | [Listas y árboles](../src/demo/components-listas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-toaster` | [Avisos y estados](../src/demo/components-alertas.html) | [App de ejemplo](../src/demo/movil.html) | Sí | Se adapta al teléfono | — |
| `sami-toggle-button` | [Botones](../src/demo/components-botones.html) | [Móvil e híbridas](../src/demo/components-movil.html) | Sí | Se adapta al teléfono | — |
| `sami-token-scale` | [Diseño y rejilla](../src/demo/components-diseno.html) | No | Sí | Se adapta al teléfono | — |
| `sami-token-swatches` | [Diseño y rejilla](../src/demo/components-diseno.html) | No | Sí | Se adapta al teléfono | — |
| **`sami-toolbar`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) · [App de ejemplo](../src/demo/movil.html) | Sí | Hecho para el teléfono | — |
| `sami-tooltip` | [Modales y capas](../src/demo/components-capas.html) | No | Sí | Se adapta al teléfono | En táctil aparece al tocar o enfocar; no guardes en la pista nada imprescindible. |
| `sami-topbar` | [Navegación](../src/demo/components-navegacion.html) | No | Sí | Cambia de forma en el teléfono | En el teléfono muestra el botón que abre el menú lateral; `mobile-only` la oculta en escritorio. |
| `sami-tour` | [Avisos y estados](../src/demo/components-alertas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-transfer` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Cambia de forma en el teléfono | Con menos de 520 px de ancho las dos listas se apilan. |
| `sami-tree` | [Listas y árboles](../src/demo/components-listas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-usage-card` | [Avatares, insignias y marca](../src/demo/components-identidad.html) | No | Sí | Se adapta al teléfono | — |
| `sami-video-card` | [Tarjetas](../src/demo/components-tarjetas.html) | No | Sí | Se adapta al teléfono | — |
| `sami-virtual-keyboard` | [Herramientas](../src/demo/components-herramientas.html) | No | Sí | **Solo escritorio o tableta** | El teléfono ya tiene su teclado: dos teclados a la vez confunden y tapan la pantalla. Alternativa: Úsalo en quioscos, cajas y tabletas. En el teléfono usa sami-text-field con inputmode o sami-pin-pad para claves. Toques rápidos, sin zoom por doble toque. |
| `sami-weekly-hours` | [Fechas y horas](../src/demo/components-fechas.html) | No | Sí | Cambia de forma en el teléfono | Por debajo de 480 px cada día pasa a una sola columna. Área táctil ampliada en pantallas táctiles. |
| **`sami-wheel-picker`** | [Móvil e híbridas](../src/demo/components-movil.html) | [Móvil e híbridas](../src/demo/components-movil.html) | Sí | Hecho para el teléfono | — |
| `sami-whiteboard` | [Colaboración](../src/demo/components-colaboracion.html) | No | Sí | **Solo escritorio o tableta** | Es una herramienta de diagramado con lienzo grande y muchas herramientas: en el teléfono funciona, pero es incómoda. Alternativa: En el teléfono muestra el resultado como imagen o, para firmar o dibujar algo corto, usa sami-signature-pad. Se arrastra con el dedo dentro de su área. |
| `sami-wizard` | [Formularios y campos](../src/demo/components-formularios.html) | No | Sí | Se desplaza en horizontal | Si no cabe, se desplaza en horizontal. |
| `sami-world-clock` | [Widgets](../src/demo/components-widgets.html) | No | Sí | Se adapta al teléfono | — |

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
