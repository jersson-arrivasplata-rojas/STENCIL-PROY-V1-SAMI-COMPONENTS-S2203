# Compatibilidad con navegadores

Hay cientos de navegadores, pero casi todos usan uno de unos pocos **motores de renderizado**. SAMI se prueba por motor y degrada con elegancia: en un navegador antiguo o limitado se ve más sencillo, pero sigue siendo usable.

## Cómo lo consigue

1. **Un build moderno.** SAMI se compila con Stencil 4: un solo build en módulos ES (`sami.esm.js`, `type="module"`). El soporte oficial de Stencil 4 es **Chrome y Edge 79+, Firefox 70+ y Safari 14+** (también en iOS). Stencil 4 ya no genera la versión ES5: los navegadores anteriores no cargan los componentes y muestran el HTML de la página y el `<noscript>`.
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
| **WebKit** | Safari (macOS, iOS y iPadOS), y **todos** los navegadores de iOS (Chrome, Firefox o Edge en iPhone usan WebKit), Orion, GNOME Web (Epiphany) | Completo desde Safari 15.4; funcional desde 14 con las degradaciones de abajo |
| **Goanna** | Pale Moon, Basilisk | Fuera del soporte de Stencil 4: según la versión, funcional o estático |
| **EdgeHTML** | Edge 12–18 (antiguo) | Estático: no carga los componentes |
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
| `gap` en flexbox (Safari 14.0) | Menos separación en algunos grupos. |

### Las demos

El código propio de las demos (menú del panel, traducción de la galería, laboratorio de marca) son módulos ES2018 sin `?.` ni `??`, así que corre en todos los navegadores que soporta Stencil 4. En los anteriores, la galería muestra el HTML de cada página; para ir de una a otra está el índice del paginador, al final de cada página.

## Los navegadores, uno por uno

Agrupados por el motor que usan por dentro, que es lo que decide cómo se ve SAMI.

- **Completo:** todos los componentes, animaciones y temas.
- **Funcional:** dentro del soporte de Stencil 4, con las simplificaciones de la tabla anterior.
- **Estático:** el HTML de la página, los enlaces, el índice de páginas y el `<noscript>`, sin componentes interactivos.

En iPhone y iPad **todos** los navegadores usan WebKit, así que allí cuentan como Safari.

| Motor | Navegadores | Nivel |
|---|---|---|
| **Blink** (Chromium) | Google Chrome, Microsoft Edge, Opera, Opera GX, Opera One, Opera Air, Brave, Vivaldi, Chromium, Samsung Internet, Yandex Browser, DuckDuckGo Browser (Windows), Arc, Maxthon, Ulaa, Ecosia Browser, Naver Whale, Cốc Cốc, JioSphere, Sidekick, Wavebox, Shift, Slimjet, Cent Browser, Thorium, Horse Browser, Norton Neo, Herond, Twinkstar, AOL Shield Pro, SRWare Iron, Epic Privacy Browser, Avast Secure Browser, AVG Secure Browser, Norton Private Browser, Comodo Dragon, ungoogled-chromium, Vanadium, Cromite, Helium, Trivalent, Quetta, Bromite, Kiwi Browser | Completo |
| **Blink** (navegadores con IA) | Perplexity Comet, Dia, ChatGPT Atlas, Opera Neon, Fellou, BrowserOS, Ace, Polar, Aside, Genspark AI Browser | Completo. Sus agentes leen la página como un usuario: el HTML semántico y los nombres accesibles de SAMI les ayudan a entenderla y usarla. |
| **Blink** (Android y TV, por WebView) | UC Browser, Huawei Browser, Mi Browser, Vivo Browser, OPPO Browser, Amazon Silk, Internet by Amazon, Dolphin, Via, Soul, XBrowser, Hermit, Stargon, Monument, Cake, Alook, Berry, FOSS Browser, Jelly, Web Video Cast, TV Bro, BrowseHere, JioPages TV, Aloha, Firefox Lite | Completo con un WebView actualizado (Android 7+). Con uno muy antiguo, funcional. |
| **Blink** (Qt WebEngine y Electron) | Falkon, QtWebEngine Browser, qutebrowser, Otter Browser, Angelfish, Morph Browser, Min, Agregore | Completo |
| **Blink + Trident** (doble motor) | 360 Secure Browser, 360 Extreme Browser, QQ Browser, Sogou Browser | Completo: las páginas llevan `<meta name="renderer" content="webkit">`, que les pide el motor moderno en lugar del de Internet Explorer. |
| **Blink en la nube** | Puffin | Completo: la página se ejecuta en un Chromium del servidor y llega como imagen. |
| **Gecko** | Mozilla Firefox, Firefox ESR, Beta, Developer Edition y Nightly, Zen Browser, Waterfox, Tor Browser, Mullvad Browser, LibreWolf, Floorp, IronFox, Mull, Ghostery Private Browser, Firefox Focus (Android), Iceraven, r3dfox, GNU IceCat, Midori (versiones actuales), Sailfish Browser, SeaMonkey | Completo; SeaMonkey e IceCat según la versión de Gecko que traigan |
| **Gecko sin JavaScript** | Tor Browser en nivel «Más seguro» | Estático |
| **Goanna / UXP** | Pale Moon, Basilisk, K-Meleon (actual), Arctic Fox | Fuera del soporte de Stencil 4: según la versión, funcional o estático |
| **WebKit** | Safari, Orion, GNOME Web (Epiphany), iCab, Luakit, Nyxt, Surf, BadWolf, Quiche Browser, Nook, Onion Browser y cualquier navegador en iOS | Completo desde Safari 15.4; funcional desde 14 |
| **WebKit antiguo** | OmniWeb, BlackBerry Browser, Nokia Browser | Funcional o estático, según la versión |
| **Motores nuevos** | Ladybird (LibWeb), Servo / servoshell, Flow | Siguen los estándares; en evolución |
| **Sin JavaScript o casi** | NetSurf, Dillo, IBrowse, AWeb, NetFront (antiguo), Opera Mini y UC Mini en modo ahorro | Estático |
| **Texto** | Lynx, Links, ELinks, w3m | Estático: encabezados, listas, enlaces y el índice de páginas se navegan con el teclado |
| **Texto sobre Firefox** | Browsh | Completo (usa Firefox por debajo y lo dibuja en la terminal) |
| **Históricos** | Internet Explorer, Microsoft Edge Legacy (12–15), Netscape Navigator, Mosaic, Camino, Flock, RockMelt, Mozilla Phoenix y Firebird, Opera Presto, Pocket Internet Explorer, Google Chrome Frame | Estático, también Edge Legacy 16–18. Las páginas llevan `<meta http-equiv="X-UA-Compatible" content="IE=edge">`, para que IE no use el modo de compatibilidad. |
| **Sin datos públicos del motor** | Heion, Hermes Browser, Amelinium, Startpage Browser | Si siguen los estándares, como Blink, Gecko o WebKit; si no, estático |

### Lo que se ve sin JavaScript

Cada página de la galería trae en el HTML, sin depender de scripts:

- un `<h1>` y la descripción de la página;
- los textos y títulos de cada sección y de cada tarjeta;
- el código de «Cómo usarlo»;
- un paginador con «Anterior», «Siguiente» y el **índice de todas las páginas**, para moverse sin la barra lateral;
- el `<noscript>` con la instalación.

Con JavaScript moderno, el paginador se cambia por el traducido y la barra lateral muestra la navegación completa.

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
- **Las pruebas unitarias** (`npx stencil test --spec`).

Los motores minoritarios de la tabla (Goanna, Presto, KHTML, Servo, LibWeb, NetSurf) y los navegadores de texto se cubren por diseño: HTML semántico y `<noscript>`. **No se probaron uno por uno.** Antes de comprometer soporte con un cliente concreto, haz una pasada en BrowserStack, LambdaTest o el dispositivo real.

## Recomendaciones para tu página

- Carga SAMI con `<script type="module">`, como en la [guía de inicio](getting-started.md). Desde Stencil 4 no hay versión `nomodule`.
- Incluye `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`.
- Pon un `<noscript>` con lo esencial (ver [SEO](seo.md)).
- No dependas solo del ratón: todos los componentes de SAMI funcionan con teclado, y tu contenido también debería.
