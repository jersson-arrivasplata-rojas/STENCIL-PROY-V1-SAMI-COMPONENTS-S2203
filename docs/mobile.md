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

   **Todos los componentes en el celular.** En pantallas táctiles (`pointer: coarse`), los controles pequeños conservan su tamaño visual, pero su zona para tocar crece hasta `--sami-touch-target`: la «x» de los chips, el «…» de las migas de pan, el asa del kanban, los vértices del mapa y los iconos del horario semanal. La barra de progreso del reproductor también se hace más alta. Las 26 páginas de la galería y la app de ejemplo se revisan a 360 px de ancho con pantalla táctil: ningún componente se sale de la pantalla.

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

En HTML plano, las mismas funciones están en `window.sami`: `sami.applyPlatform()`, `sami.platformInfo()`, `sami.haptic()`, `sami.onBackButton()`, `sami.actionSheet()`, `sami.watchKeyboard()`, `sami.isNativeApp()`, `sami.nativePlugin()`.

## Empaquetar con Capacitor

```bash
npm i @capacitor/core @capacitor/app @capacitor/haptics @capacitor/keyboard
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
| `ion-alert` | `sami-alert-dialog`, `sami.confirm()`, `sami.alert()` | Hay · fase 2: estilo iOS centrado |
| `ion-badge` | `sami-badge` | Hay |
| `ion-breadcrumb(s)` | `sami-breadcrumbs` | Hay |
| `ion-button`, `ion-ripple-effect` | `sami-button` | Hay · fase 2: efecto de onda (`ripple`) en Material |
| `ion-card` (header, title, subtitle, content) | `sami-card` | Hay |
| `ion-checkbox` | `sami-checkbox` | Hay |
| `ion-chip` | `sami-tag`, `sami-chip-group` | Hay |
| `ion-app`, `ion-content` | `sami-app-shell` y el modo de plataforma | Ampliar · fase 2: `sami-content` con áreas seguras y eventos de scroll |
| `ion-datetime`, `ion-datetime-button` | `sami-date-picker`, `sami-time-picker`, `sami-calendar` | Ampliar · fase 2: botón que abre el selector en hoja |
| `ion-picker`, `ion-picker-column(-option)` | — | Nuevo · fase 2: `sami-wheel-picker` (rueda de iOS) |
| `ion-fab`, `ion-fab-button`, `ion-fab-list` | `sami-fab` (link, menú, volver arriba) | Hay |
| `ion-grid`, `ion-row`, `ion-col` | `sami-grid` y las clases de rejilla | Hay |
| `ion-icon` | `sami-icon` | Hay |
| `ion-infinite-scroll(-content)` | **`sami-infinite-scroll`** | Nuevo · fase 1 ✔ |
| `ion-input`, `ion-input-password-toggle`, `ion-input-otp`, `ion-textarea` | `sami-text-field`, `sami-password-field`, `sami-otp-input`, `sami-textarea` | Hay |
| `ion-item`, `ion-label`, `ion-note`, `ion-item-divider`, `ion-item-group` | `sami-list-item`, `sami-list`, `sami-list-group` | Hay |
| `ion-item-sliding`, `ion-item-options`, `ion-item-option` | **`sami-item-sliding`** | Nuevo · fase 1 ✔ |
| `ion-list`, `ion-list-header` | `sami-list`, `sami-list-group` | Hay |
| `ion-avatar`, `ion-img`, `ion-thumbnail` | `sami-avatar`, `sami-img` | Hay |
| `ion-menu`, `ion-menu-button`, `ion-menu-toggle`, `ion-split-pane` | `sami-drawer`, `sami-app-sidebar`, `sami-app-shell` | Hay · fase 2: deslizar desde el borde para abrir |
| `ion-modal` (y hoja con `breakpoints`), `ion-backdrop` | `sami-modal`, `sami-drawer side="bottom"` | Ampliar · fase 2: `sami-sheet` con alturas de parada y asa |
| `ion-nav`, `ion-nav-link` | — | Nuevo · fase 2: `sami-nav-stack` (apilar y volver, deslizar para volver) |
| `ion-popover` | `sami-popover`, `sami-dropdown` | Hay |
| `ion-loading`, `ion-progress-bar`, `ion-skeleton-text`, `ion-spinner` | `sami-loader`, `sami-progress`, `sami-skeleton`, `sami-spinner` | Hay · fase 2: `sami.loading()` a pantalla completa |
| `ion-radio`, `ion-radio-group` | `sami-radio-group` | Hay |
| `ion-range` | `sami-range` | Hay |
| `ion-refresher(-content)` | **`sami-refresher`** | Nuevo · fase 1 ✔ |
| `ion-reorder`, `ion-reorder-group` | `sami-sortable` (`press-delay`, `handle`) | Hay |
| `ion-router`, `ion-route`, `ion-router-outlet`, `ion-route-redirect`, `ion-router-link` | — | Nuevo · fase 2: router por hash con transición de pantallas, junto a `sami-nav-stack` |
| `ion-searchbar` | `sami-search-bar`, `sami-search-field` | Hay · fase 2: botón Cancelar de iOS |
| `ion-segment`, `ion-segment-button` | `sami-segmented`, `sami-tabs` | Hay |
| `ion-segment-view`, `ion-segment-content` | `sami-carousel` | Ampliar · fase 2: vistas que se deslizan unidas al segmento |
| `ion-select`, `ion-select-option` | `sami-select` (`native` usa el selector del sistema) | Ampliar · fase 2: `interface="action-sheet"` |
| `ion-tabs`, `ion-tab`, `ion-tab-bar`, `ion-tab-button` | `sami-bottom-nav`, `sami-tabs` | Hay |
| `ion-toast` | `sami-toaster`, `sami.toast()` | Ampliar · fase 2: deslizar para descartar y posición superior centrada |
| `ion-toggle` | `sami-switch` | Hay |
| `ion-toolbar`, `ion-header`, `ion-footer`, `ion-title`, `ion-buttons`, `ion-back-button` | `sami-header-mobile`, `sami-topbar` | Ampliar · fase 2: `sami-toolbar` con botón atrás y título grande que se encoge |
| `ion-text` | clases de texto (`sami-text-*`) | Hay |

## Fases

**Fase 1 (hecha).**
- Capa de plataforma: `applyPlatform`, `platformInfo`, `detectMode`, `nativePlatform`, `isNativeApp`, `nativePlugin`, `haptic`, `onBackButton`, `handleBackButton` y `watchKeyboard`.
- Tokens por modo y áreas seguras.
- Cuatro componentes nuevos: `sami-action-sheet` (y `sami.actionSheet()`), `sami-refresher`, `sami-infinite-scroll` y `sami-item-sliding`.
- La app de ejemplo, la página `#/movil` del dashboard y la categoría de la galería.

**Fase 2 (navegación y capas nativas).**
- `sami-sheet` con alturas de parada.
- `sami-wheel-picker` y el botón de fecha que abre el selector en hoja.
- `sami-nav-stack`, el router con transiciones y deslizar para volver.
- `sami-toolbar` con botón atrás y título grande, y `sami-content`.
- Vistas de segmento que se deslizan.
- `sami.loading()` y el efecto de onda en Material.
- `sami-select` con `interface="action-sheet"`.
- Avisos que se descartan deslizando.
- Alerta con estilo iOS.
- Abrir el menú lateral deslizando desde el borde.

**Fase 3 (extras de app).**
- Lector de códigos QR y de barras con la cámara.
- Firma con el dedo.
- Pantallas de bienvenida (onboarding).
- Aviso sin conexión.
- Banner para instalar la PWA.
- Compartir con `@capacitor/share`.
- Biometría con el plugin correspondiente.

## Reglas de los componentes móviles

- Objetivos táctiles de al menos `--sami-touch-target`. Los gestos siempre tienen una alternativa: botón o teclado. Por ejemplo, `refresh()` en el refresher, el botón «Cargar más» en el scroll infinito y Tab hasta las acciones en el elemento deslizable.
- Movimiento reducido: con `prefers-reduced-motion` se quitan las animaciones.
- El botón «atrás» de Android cierra primero la capa abierta más reciente (prioridad 100: hojas y modales), después los menús (50) y después la navegación (10).
- Hápticos breves y opcionales: `<html data-haptics="off">` los apaga.
- Sin colores fijos: todo sale de los tokens del tema (claro y oscuro).
