# Utilidades del navegador

SAMI trae funciones para tareas que se repiten en casi todas las apps: copiar al portapapeles, saber si el dispositivo es móvil, filtrar una lista, descargar una imagen, compartir un enlace y resaltar código. Son las mismas que usan los componentes (`sami-copy-button`, `sami-share`, `sami-code-snippet`…): úsalas en vez de escribir otra versión, y amplíalas con las funciones `register…` cuando necesites algo más.

- **Con bundler:** `import { copyText, isMobile, filterElements } from '@jersson-arrivasplata-rojas/sami';`
- **En HTML plano:** tras cargar SAMI, `window.sami.copyText(…)`, `window.sami.isMobile()`…
- **Para probarlas:** sección «Funciones JavaScript» de la galería (`demo/components-personalizar.html#sami-docs-functions`).

Ninguna añade dependencias. Todas comprueban que existan `window` y `document`, así que se pueden importar en el servidor (SSR) sin romper nada.

## Portapapeles

| Función | Qué hace |
|---|---|
| `copyText(text, opts?)` | Copia `text`. Usa la Clipboard API y, si no existe (http, navegadores antiguos), un `<textarea>` temporal con `execCommand('copy')`; después devuelve el foco a donde estaba. Devuelve `Promise<boolean>`. |
| `copyFrom(source, opts?)` | Copia el valor de un campo o el texto de un bloque. `source` es un selector (`'#ruc'`) o un elemento; también vale para `sami-text-field` y `sami-textarea`. |
| `readCopySource(el)` | El texto que se copiaría de un elemento, sin copiarlo. |
| `readClipboard()` | Lee el texto del portapapeles (el navegador pide permiso). Devuelve `''` si no se puede. |

Opciones: `toast` (`true` muestra «Copiado»; un texto muestra ese texto), `errorToast` y `description`.

```js
await copyText('20999000123', { toast: 'RUC copiado' });
await copyFrom('#api-key', { toast: true, errorToast: true });
```

## Dispositivo

| Función | Qué hace |
|---|---|
| `isMobile(ua?)` | Teléfono o tableta. Mira el user agent y, sin `ua`, también si es una pantalla táctil sin «hover». |
| `isTouch()` | Pantalla táctil. |
| `isIOS(ua?)` · `isAndroid(ua?)` | Sistema operativo. `isIOS` reconoce también el iPad que se presenta como Mac. |
| `isApple(ua?)` | Mac, iPhone o iPad: los atajos usan ⌘ en vez de Ctrl (lo usan `sami-kbd` y `sami-rich-text`). |
| `isStandalone()` | La web está instalada como app. |
| `prefersReducedMotion()` · `prefersDark()` | Preferencias del sistema. |
| `matches(query)` | `matchMedia` seguro. |
| `onMedia(query, cb)` | Avisa cada vez que cambia una media query (y una vez al empezar). Devuelve la función para dejar de escuchar. |
| `deviceInfo()` | Todo lo anterior en un objeto, más `width`, `height`, `pixelRatio` y `online`. |
| `browserName(ua)` · `osName(ua)` | Navegador con su versión («Edge 131») y sistema operativo a partir del user agent (`''` si no lo reconoce). Para mostrarlo, no para decidir qué funciona: para eso, detecta la función. |

Para decidir el diseño usa CSS (media queries). Estas funciones son para lo que el CSS no hace: abrir otra app, cambiar un atajo, decir «Toca» en vez de «Haz clic»…

**Ampliar:**

```js
registerMobilePattern(/NorteKiosk/);                                         // otro user agent que cuenta como móvil
registerDeviceCheck('kiosk', () => new URLSearchParams(location.search).has('kiosk'));
deviceInfo().kiosk;                                                          // true / false
```

## Hora y fechas

Las usan los widgets de hora (`sami-clock`, `sami-world-clock`, `sami-stopwatch`, `sami-time-progress`, `sami-system-status`).

| Función | Qué hace |
|---|---|
| `onTick(cb, 'second' \| 'minute')` | Llama a `cb(fecha)` cada segundo o cada minuto, alineado con el reloj y en pausa mientras la pestaña está oculta. Un solo temporizador para toda la página. Devuelve la función para dejar de escuchar. |
| `zoneTime(fecha, { zone, hour12, seconds, locale })` · `zoneDate(fecha, estilo, { zone })` | Hora o fecha en una zona IANA, en el idioma de la página. |
| `localTimeZone()` · `isTimeZone(zona)` · `zoneCity(zona)` · `zoneName(fecha, zona)` | Zona del sistema, validar una zona, su ciudad («Sao Paulo») y su nombre corto («GMT-5»). |
| `zoneParts(fecha, zona)` · `zoneOffset(fecha, zona)` · `zoneDiff(fecha, zona)` · `formatZoneDiff(min)` | Año, mes, día y hora en esa zona; desfase con UTC y con la hora local en minutos; «+6 h», «−3 h 30 min». |
| `isNight(fecha, zona)` | De 19:00 a 6:59 en esa zona. |
| `isoWeek(fecha)` · `dayOfYear(fecha)` · `isLeapYear(año)` · `daysInMonth(año, mes0)` | Semana ISO, día del año, año bisiesto y días del mes. |
| `periodProgress(fecha, 'day' \| 'week' \| 'month' \| 'quarter' \| 'year')` | Cuánto ha pasado del periodo (0 a 1), con su inicio y su fin. |
| `formatDuration(ms, décimas?)` | «01:05», «1:02:03» o «01:05.4». |

## Diagramas

Para llevar la pizarra a otras herramientas y traer diagramas de ellas (las usa `sami-whiteboard`):

| Función | Qué hace |
|---|---|
| `mermaidToElements(texto)` | Diagrama Mermaid (`flowchart`/`graph` con formas, etiquetas, líneas punteadas o gruesas, `subgraph`, `classDef`/`style`; y `stateDiagram`) → elementos de la pizarra, ya colocados y con las flechas enganchadas. Lanza `MermaidError` (`code`: `empty`, `unsupported`, `nothing`). |
| `toDrawio(elementos)` · `fromDrawio(xml)` | Pizarra ↔ draw.io / diagrams.net (`.drawio`; al importar también acepta archivos comprimidos). |
| `fromExcalidraw(datos)` | Archivo de Excalidraw → pizarra. |
| `toMermaid(elementos)` | Pizarra → diagrama de flujo Mermaid. |
| `embedInPng(png, elementos)` · `readPngState(png)` · `embedInSvg(svg, elementos)` · `readSvgState(svg)` | Guardan la pizarra dentro de la imagen exportada y la recuperan al abrirla. |

```js
const wb = document.querySelector('sami-whiteboard');
await wb.importText('graph LR\n  A[Pedido] --> B{¿Pagado?}\n  B -- Sí --> C[Enviar]');
const xml = await wb.exportDrawio();          // se abre en draw.io
const png = await wb.exportPng();             // imagen con la pizarra dentro
await wb.importFile(new File([png], 'pizarra.png', { type: 'image/png' })); // vuelve tal cual
```

## DOM y filtros

| Función | Qué hace |
|---|---|
| `byId(id, root?)` | `getElementById` con tipo; con `root`, busca dentro de un fragmento o shadow root. |
| `qs(selector, root?)` · `qsa(selector, root?)` | `querySelector` y `querySelectorAll`. `qsa` devuelve un array, con `map` y `filter`. |
| `cssEscape(value)` | Escapa un id o una clase para usarlo en un selector. |
| `normalizeText(value)` | Minúsculas y sin tildes: «Árbol Ñandú» → «arbol nandu». |
| `filterElements(selector, query, opts?)` | Muestra solo los elementos que coinciden con `query` y oculta el resto con `hidden`. Devuelve `{ shown, total, visible }`. |

Opciones de `filterElements`:

- **`by`:** de dónde sale el texto. Puede ser `text` (por defecto), `class`, el nombre de un atributo (`data-tags`) o una función `el => string`.
- **`target`:** qué se oculta. Puede ser `self` (por defecto), `parent`, un selector para `closest()` o una función.
- **`match`:** cómo se compara.
  - `includes`: por defecto.
  - `startsWith`.
  - `exact`.
  - `words`: todas las palabras, en cualquier orden.
  - `token`: palabras completas. Es el modo por defecto con `by: 'class'`, para que «te» no coincida con «item».
  - una función `(texto, consulta) => boolean`.
- **`exact`:** distingue tildes y mayúsculas.
- **`root`:** dónde buscar.

```js
const { shown } = filterElements('#productos li', buscador.value);
estado.textContent = `${shown} resultados`;
filterElements('.tarjeta', 'FORM', { by: 'class', target: 'parent' });
```

## Descargas e imágenes

| Función | Qué hace |
|---|---|
| `downloadBlob(blob, name)` | Descarga un Blob. Es la misma función que usan `sami-export-button` y `sami-file-converter`. |
| `downloadText(text, name, type?)` | Descarga texto como `.txt`, `.json`, `.csv`… |
| `downloadDataUrl(dataUrl, name)` · `dataUrlToBlob(dataUrl)` | Para trabajar con data URLs. |
| `canvasToBlob(canvas, { type, quality })` | Convierte un canvas en Blob, con respaldo si el navegador no tiene `toBlob`. |
| `downloadCanvas(canvas, name?, { type, quality })` | Descarga un canvas como PNG, JPG o WebP. |
| `timestampName(prefix, ext)` | Nombre con la fecha: `imagen_20261212-153045.png`. |
| `captureElement(el, opts?)` · `downloadElementImage(el, name?, opts?)` | Pinta un bloque HTML en un canvas y lo descarga. Necesita un motor de captura. |
| `registerCaptureRenderer(fn)` · `hasCaptureRenderer()` | Registran y comprueban el motor de captura. |

SAMI no incluye un motor para capturar HTML, porque pesa mucho. Regístralo una vez al iniciar la app:

```js
import html2canvas from 'html2canvas';
registerCaptureRenderer((el, o) => html2canvas(el, { scale: o.scale, backgroundColor: o.background }));

await downloadElementImage(document.querySelector('#recibo'), 'recibo.png', { scale: 3 });
```

Si `window.html2canvas` ya existe (por ejemplo, cargado con `<script>`), se usa sin registrarlo. Sin motor, `captureElement` lanza un error que explica qué falta.

## Compartir

| Función | Qué hace |
|---|---|
| `shareUrl(network, url, text?)` | Enlace para compartir en `whatsapp`, `facebook`, `x`, `linkedin`, `telegram`, `email` o una red registrada. |
| `openShare(network, url?, text?, opts?)` | Abre una ventana emergente centrada. WhatsApp se abre en una pestaña o en la app; `email` usa el programa de correo; `copy` copia el enlace con aviso. |
| `nativeShare(data, fallback?)` | Abre el menú de compartir del sistema. Si no existe, usa `fallback` (una red o `copy`). Devuelve `native`, `fallback`, `cancelled` o `unsupported`. |
| `canNativeShare(data?)` | Dice si hay menú del sistema (también comprueba si acepta archivos). |
| `registerShareNetwork(name, { label, icon, build })` · `shareNetworks()` | Añaden redes (o reemplazan una de serie) y las listan. |
| `whatsappUrl(phone, message?)` · `maskPhone(phone)` | Enlace de WhatsApp a un número y teléfono con dígitos ocultos. |

Las redes registradas también aparecen en `<sami-share networks="…">`:

```js
registerShareNetwork('nortesocial', {
  label: 'Norte Social',
  icon: 'globe',
  build: (url, text) => `https://social.norte.example/share?u=${encodeURIComponent(url)}&t=${encodeURIComponent(text)}`,
});
```

```html
<sami-share variant="buttons" networks="whatsapp,linkedin,nortesocial,copy"></sami-share>
```

## Código

| Función | Qué hace |
|---|---|
| `highlightAll(selector?, root?)` | Resalta los `pre > code` con `class="language-…"`, `lang-…` o `data-language`, como `hljs.highlightAll()`. Cada bloque se resalta una sola vez. Devuelve cuántos resaltó. |
| `highlightElement(el, language?)` · `highlight(code, language)` | Resaltan un elemento, o devuelven el HTML resaltado. |
| `tokenize(code, language)` · `dedent(code)` · `formatHtml(html)` | El motor de `sami-code-snippet`. |
| `registerLanguage(names, tokenizer)` | Añade un lenguaje. También lo usan `sami-code-snippet` y `highlightAll`. |

Lenguajes de serie:

- HTML, Vue, Angular, XML y SVG;
- JS, TS, JSX, TSX y React;
- CSS y SCSS;
- JSON;
- shell.

Todo el texto se escapa, así que un ejemplo con `<script>` se muestra pero no se ejecuta. Los colores son los tokens `--sami-code-*` de `component-tokens.scss`, y el bloque recibe las clases `sami-pre sami-pre--code`.

```js
registerLanguage(['sql', 'mysql'], code =>
  code.split(/(\bSELECT\b|\bFROM\b|\bWHERE\b)/i).map(text => ({ type: /^(select|from|where)$/i.test(text) ? 'keyword' : 'plain', text })),
);
highlightAll();
```

## Equivalencias con funciones habituales

| Si antes usabas… | En SAMI |
|---|---|
| `copyToClipboard(el)` con `execCommand` | `copyFrom(el, { toast: true })` |
| `isMobile()` con una expresión regular | `isMobile()` (y `isTouch()`, `deviceInfo()`) |
| `getById(id)` | `byId(id)` |
| Ocultar elementos que no contienen una palabra | `filterElements(selector, palabra, { by: 'class', target: 'parent' })` |
| html2canvas + enlace de descarga | `registerCaptureRenderer(html2canvas)` + `downloadElementImage(el)` |
| `canvas.toDataURL()` + enlace de descarga | `downloadCanvas(canvas, 'nombre.png')` |
| Enlaces de LinkedIn, Facebook o WhatsApp a mano | `shareUrl()` / `openShare()` (codifican la URL) |
| `hljs.highlightAll()` | `highlightAll()` |
| Alerta con temporizador (SweetAlert) | `toast.success('Hecho', { duration: 2000 })`, o `alertDialog()` si debe esperar a la persona |
