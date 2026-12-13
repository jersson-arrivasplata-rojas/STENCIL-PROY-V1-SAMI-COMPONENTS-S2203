# Apps móviles e híbridas

Android e iOS con Capacitor, Cordova o PWA usan **los mismos componentes** de SAMI. El aspecto es el de SAMI en los dos sistemas (no se imita Material ni Cupertino); solo cambia la ergonomía que pide cada uno.

## Arranque

```html
<html lang="es" data-mode="auto">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <link rel="stylesheet" href="sami/sami.css" />
  <script type="module" src="sami/sami.esm.js"></script>
</head>
```

`data-mode="auto"` (o `applyPlatform()`) pone `ios` en iPhone/iPad y `md` en Android y el resto:

| Token | Android (`md`) | iOS |
|---|---|---|
| `--sami-touch-target` | 48 px | 44 px |
| `--sami-toolbar-height` | 56 px | 44 px |

Áreas seguras: `--sami-safe-top/right/bottom/left` y clases `.sami-safe-top`, `.sami-safe-bottom`, `.sami-safe-x`. Teclado: `--sami-keyboard-height` (lo actualiza `watchKeyboard()`) y `.sami-above-keyboard`.

## Componentes propios del móvil

| Componente | Para qué |
|---|---|
| `sami-sheet` | Hoja inferior con alturas de parada (`breakpoints="[0.4, 0.75, 1]"`), asa y pie fijo; `present()`. |
| `sami-action-sheet` / `actionSheet({ heading, buttons })` | Hoja de acciones; la función devuelve `{ value }`. |
| `sami-nav-stack` + `sami-toolbar` | Pantallas apiladas (`<section data-screen="…">`), `push('detalle')`, volver con «atrás» o deslizando desde el borde. |
| `sami-bottom-nav` | Navegación inferior (items `{ label, icon, href, badge }`). |
| `sami-wheel-picker`, `sami-datetime-button` | Ruedas de selección; fecha y hora en una hoja (valor ISO). |
| `sami-select interface="action-sheet"` | Opciones del select en una hoja de acciones. |
| `sami-refresher`, `sami-infinite-scroll` | Tirar para actualizar y cargar más (con alternativa por botón). |
| `sami-item-sliding` | Fila con acciones al deslizar (también accesibles con Tab). |
| `sami-loading` / `loading('Enviando…')` | Carga a pantalla completa que bloquea Esc y «atrás»; `.dismiss()`. |
| `sami-barcode-scanner` | QR y códigos de barras con la cámara, desde una foto o escritos a mano. |
| `sami-signature-pad` | Firma con dedo, lápiz o ratón; PNG o SVG. |
| `sami-onboarding` | Bienvenida; con `storage-key` solo la primera vez. |
| `sami-offline-banner`, `sami-install-banner` | Aviso sin red; invitación a instalar la PWA. |

```html
<sami-nav-stack id="pila">
  <section data-screen="lista"><sami-toolbar heading="Pedidos"></sami-toolbar>…</section>
  <section data-screen="detalle"><sami-toolbar heading="Pedido 0042" back></sami-toolbar>…</section>
</sami-nav-stack>

<sami-sheet id="filtros" heading="Filtros" breakpoints="[0.4, 0.75, 1]">
  …
  <div slot="footer"><sami-button variant="primary" label="Aplicar" block></sami-button></div>
</sami-sheet>
```

```js
import { applyPlatform, haptic, onBackButton, actionSheet } from '@jersson-arrivasplata-rojas/sami';

applyPlatform();
haptic('success');                                  // Haptics de Capacitor o navigator.vibrate
const off = onBackButton(() => cerrarMiPanel(), 100); // prioridad: capas 100, menús 50, navegación 10
const { value } = await actionSheet({ heading: 'Pedido 0042', buttons: [{ label: 'Compartir' }] });
document.getElementById('pila').push('detalle');
```

En HTML plano las mismas funciones están en `window.sami` (`sami.applyPlatform()`, `sami.haptic()`, `sami.loading()`, `sami.actionSheet()`…).

## Reglas

- Zonas tocables ≥ `--sami-touch-target`; los controles pequeños de SAMI ya amplían su zona táctil en `pointer: coarse`.
- Todo gesto tiene alternativa con botón o teclado.
- Sin dependencia de Capacitor: si están sus plugins (`App`, `Haptics`, `Network`, `BarcodeScanner`) SAMI los usa; si no, todo funciona en el navegador.
- Hápticos breves y opcionales (`<html data-haptics="off">`).
- Movimiento reducido quita las transiciones de hojas y pilas.
- Revisa cada pantalla a 360 px de ancho con pantalla táctil.

Guía completa (tabla por componente, Capacitor, equivalencias con Ionic): `node_modules/@jersson-arrivasplata-rojas/sami/docs/mobile.md`.
