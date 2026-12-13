# Compatibilidad con navegadores

Hay cientos de navegadores, pero casi todos usan uno de unos pocos **motores de renderizado**. SAMI se prueba por motor y degrada con elegancia: en un navegador antiguo o limitado se ve más sencillo, pero sigue siendo usable.

## Cómo lo consigue

1. **Dos builds.** `sami.esm.js` (ES2017, `type="module"`) para navegadores actuales y `sami.js` (ES5 con *polyfills*, `nomodule`) para los antiguos. El navegador carga solo la que entiende.
2. **CSS con respaldo.** Cada propiedad moderna lleva antes una alternativa que entienden los antiguos:
   - `color-mix()` → color sólido del token;
   - `inset` → `top/right/bottom/left`;
   - `dvh` → `vh`;
   - `rgb(r g b / a)` → `rgba(r, g, b, a)` (la sintaxis con espacios no existe antes de Chrome 65 y Safari 12.1);
   - `:has()`, `@container` y `backdrop-filter` → dentro de `@supports`.
3. **Light DOM y HTML real.** Sin Shadow DOM, los enlaces son `<a href>` y los formularios son `<form>`, `<input>` y `<button>` nativos. Un navegador que no ejecuta JavaScript ve el contenido estático y el `<noscript>`.
4. **Marca sin CSS moderno.** `applyBrand()` y `brandCss()` generan los tokens del acento en hexadecimal y `rgba()` con comas, sin `color-mix()`: el cambio de marca se ve igual en navegadores antiguos.
5. **Preferencias del sistema.** SAMI respeta `prefers-color-scheme`, `prefers-reduced-motion`, `forced-colors` (alto contraste de Windows) y `print`.

## Por motor

| Motor | Navegadores (ejemplos) | Nivel |
|---|---|---|
| **Blink** (Chromium) | Chrome, Edge, Opera, Brave, Vivaldi, Samsung Internet, Yandex, UC, Arc, Whale y la mayoría de navegadores Android | Completo |
| **Gecko** | Firefox, Firefox ESR, Tor Browser, LibreWolf, Waterfox, Floorp, Mull | Completo |
| **WebKit** | Safari (macOS, iOS y iPadOS), y **todos** los navegadores de iOS (Chrome, Firefox o Edge en iPhone usan WebKit), Orion, GNOME Web (Epiphany) | Completo desde Safari 15.4; funcional desde 10.1 con las degradaciones de abajo |
| **Goanna** | Pale Moon, Basilisk | Funcional (build ES5); el aspecto se simplifica |
| **EdgeHTML** | Edge 12–18 (antiguo) | Funcional desde Edge 16 (build ES5) |
| **Presto** | Opera ≤ 12, Opera Mini (modo extremo) | Contenido estático y `<noscript>`; sin componentes interactivos |
| **Trident** | Internet Explorer 11 y anteriores | **No soportado**: no tiene variables CSS. Se ve el `<noscript>` y el HTML base |
| **KHTML** | Konqueror (antiguo) | Contenido estático |
| **Servo**, **LibWeb** (Ladybird), **Flow** | Motores nuevos o experimentales | Siguen los estándares; sin pruebas formales |
| **NetSurf** | NetSurf | Sin JavaScript moderno: contenido estático y `<noscript>` |
| **Texto** | Lynx, w3m, Links, ELinks, Browsh | Contenido estático, enlaces y `<noscript>`; las páginas usan encabezados y listas reales, así que se navegan bien |

### Qué se simplifica en navegadores antiguos

| Si falta… | Qué pasa |
|---|---|
| `<dialog>` (Safari < 15.4, Firefox < 98) | Los modales usan una alternativa con fondo, foco atrapado, Esc y devolución del foco. |
| `color-mix()` (Safari < 16.2, Chrome < 111, Firefox < 113) | Se usan colores sólidos de los tokens: los tonos suaves son algo menos sutiles. |
| `:has()` (Firefox < 121, Safari < 15.4) | Algunos detalles visuales que dependen del contenido (resaltar el grupo que tiene el foco, ajustes de espaciado) no se aplican; el funcionamiento no cambia. |
| Container queries (Chrome < 105, Safari < 16) | Las cifras de `sami-stat` usan tamaño fijo. |
| `dvh` (Safari < 15.4) | Las hojas a pantalla completa usan `vh`. En iOS antiguo pueden quedar bajo la barra del navegador. |
| `gap` en flexbox (Safari < 14.1) | Menos separación en algunos grupos. |
| `ResizeObserver` (Safari < 13.1) | Gráficos y barra lateral se recalculan al cambiar el tamaño de la ventana. |
| Pointer Events (Safari < 13) | Arrastrar no funciona en `sami-sortable`, `sami-kanban` ni en el borde de `sami-app-sidebar`; el teclado sí. |

### Las demos

Los componentes funcionan en las dos builds. El código propio de las demos (menú del panel, traducción de la galería, laboratorio de marca) son módulos ES2018 sin `?.` ni `??`, así que corre en todo navegador que carga `type="module"` (Chrome 61+, Firefox 60+, Safari 11.1+, Edge 79+). En los que solo cargan la build ES5, la galería muestra los componentes en español pero sin el menú lateral ni el cambio de idioma.

## Cómo se probó

Esta versión se verificó sobre la demo (`www/`) con:

- **Chrome** (Blink) a 1440 px y a 390 px, en claro y oscuro. Pruebas automáticas de:
  - la barra lateral (anchos, contraer, arrastrar, móvil);
  - la galería con 80 bloques de código;
  - los tres idiomas;
  - los flujos de pedidos, viajes, multimedia y pizarra;
  - las exportaciones.
- **Microsoft Edge** (Blink): panel en español, panel en portugués a 390 px y galería en inglés. Sin errores de consola y sin desplazamiento horizontal.
- **Firefox** (Gecko): capturas del panel y de la galería con los componentes cargados.
- **605 pruebas unitarias** (`npx stencil test --spec`).

Los motores minoritarios de la tabla (Goanna, Presto, KHTML, Servo, LibWeb, NetSurf) y los navegadores de texto se cubren por diseño: HTML semántico, `<noscript>` y build ES5. **No se probaron uno por uno.** Antes de comprometer soporte con un cliente concreto, haz una pasada en BrowserStack, LambdaTest o el dispositivo real.

## Recomendaciones para tu página

- Carga siempre las dos etiquetas `<script>`, la `type="module"` y la `nomodule`, como en la [guía de inicio](getting-started.md).
- Incluye `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`.
- Pon un `<noscript>` con lo esencial (ver [SEO](seo.md)).
- No dependas solo del ratón: todos los componentes de SAMI funcionan con teclado, y tu contenido también debería.
