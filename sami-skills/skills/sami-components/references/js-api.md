<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# API de JavaScript de SAMI

Funciones que trae SAMI. **Úsalas en vez de reescribirlas**: son las mismas que usan los componentes, están traducidas y son accesibles. Firmas leídas del código fuente.

- **Con bundler:** `import { toast, confirmDialog, formatValue } from '@jersson-arrivasplata-rojas/sami';`
- **HTML sin bundler:** las de la sección [window.sami](#windowsami) están en `window.sami` cuando se carga `sami.esm.js` (por ejemplo `sami.toast.success('Guardado')`).
- Los tipos de las props de cada componente están en su ficha `api/<etiqueta>.md`.

## Índice

[Avisos emergentes](#toast) · [Diálogos](#dialogs) · [Estados y severidad](#status) · [Formatos](#format) · [Idiomas](#i18n) · [Importes en letras](#words) · [Horas](#time) · [Hora y fechas](#clock) · [Validación con `pattern`](#pattern) · [Validación de campos](#validation) · [Contraseñas](#password) · [Marca](#brand) · [Tema completo](#theme) · [Color y contraste](#color) · [Iconos](#icons) · [Seguridad](#sanitize) · [Portapapeles](#clipboard) · [Dispositivo](#device) · [DOM y filtros](#dom) · [Descargas e imágenes](#download) · [Compartir](#links) · [Código](#code) · [Microfrontends](#bus) · [Idioma y tema compartidos](#sync-document) · [Móvil e híbridas](#platform) · [Hoja de acciones](#action-sheet) · [Carga a pantalla completa](#loading) · [Memoria del menú](#nav-memory) · [Calculadora](#calc) · [Conversión de archivos](#convert) · [Mermaid](#mermaid) · [Diagramas](#diagram-io) · [window.sami](#windowsami) · [Tipos](#tipos)

<a id="toast"></a>

## Avisos emergentes

Resultado de una acción: `toast.success()`, `toast.loading()` + `toast.update()`. Fuente: `src/utils/toast.ts`.

- `toast(title: string, extra?: Extra): Promise<number>`
- `showToast(opts: ToastOptions): Promise<number>` — Muestra un aviso; la promesa da su id (para `toast.update` o `toast.dismiss`).

<a id="dialogs"></a>

## Diálogos

Confirmar o avisar con un modal accesible, sin escribir el `<sami-modal>`. Fuente: `src/utils/dialogs.ts`.

- `confirmDialog(opts: ConfirmOptions): Promise<boolean>` — Pide confirmación. Resuelve true si se acepta, false si se cancela o se cierra.
- `alertDialog(opts: Omit<ConfirmOptions, "cancelLabel">): Promise<boolean>` — Aviso con un solo botón. Resuelve al cerrarse.

<a id="status"></a>

## Estados y severidad

Tonos, estados semánticos y estados propios para las props `tone`. Fuente: `src/utils/status.ts`.

- `BASE_TONES` — `BaseTone[]`
- `STATUS_CATEGORIES` — `Record<StatusCategory, SamiStatus[]>`. Estados de cada categoría, en el orden en que se muestran.
- `statusDef(name?: string): StatusDef` — Definición de un estado (o de un tono base usado como estado); undefined si no existe.
- `isStatus(name?: string): boolean` — true si el valor es un estado registrado (no solo un tono como `accent`).
- `resolveTone(value?: string, fallback?: BaseTone, allowed?: readonly string[]): BaseTone` — Tono base de un tono o estado. Con `allowed`, si el componente no tiene ese tono se usa el más cercano (critical → danger, discovery → accent → info, neutral) y, si tampoco, `fallback`.
- `statusIcon(name?: string): string` — Icono del estado o tono (undefined para `accent`).
- `statusLabel(name?: string): string` — Nombre traducido del estado (o el propio valor si no es un estado).
- `statusUrgent(name?: string): boolean` — ¿Se anuncia como alerta (role="alert")?
- `statusBusy(name?: string): boolean` — ¿Está en curso (muestra un indicador de carga)?
- `statusList(category?: string): string[]` — Lista de estados, de una categoría o todos.
- `registerStatus(name: string, def: Partial<StatusDef> & { tone: BaseTone; }): void` — Registra un estado propio o cambia uno existente. Desde entonces lo aceptan todas las props `tone` de SAMI. registerStatus('borrador', { tone: 'neutral', icon: 'pencil', label: 'Borrador', category: 'operation' });

<a id="format"></a>

## Formatos

Números, monedas, deltas, iniciales, plurales y tiempo relativo según el idioma. Fuente: `src/utils/format.ts`.

- `formatValue(value: number, format?: ValueFormat, opts?: FormatOptions): string` — Da formato a un número según el rol del dato. - number: 1.284 - compact: 12,9 mil / 4,2 M - currency: US$ 4.210 - percent: 12,4 % (el valor llega en puntos porcentuales) - time: 570 → 09:30 (minutos desde medianoche; 1440 = 24:00) - duration: 90 → 1 h 30 min (minutos)
- `formatDelta(value: number, suffix?: string, locale?: string): string` — Delta con signo: +12,4 % / −3,1 % (usa el signo menos tipográfico)
- `initials(name?: string): string` — Iniciales para avatares: "Ana Torres" => "AT"
- `plural(n: number, one: string, other: string, locale?: string): string` — Pluraliza con Intl.PluralRules: plural(3, 'informe', 'informes') => "3 informes"
- `relativeTime(date: string | number | Date, now?: Date, locale?: string): string` — Tiempo relativo para fechas recientes y fecha absoluta pasada una semana.

<a id="i18n"></a>

## Idiomas

Idioma activo, cambio en vivo y diccionarios propios. Fuente: `src/utils/i18n.ts`.

- `t(key: string, vars?: Record<string, string | number>): string`
- `getLocale(): string`
- `setLocale(lang: string): void` — Cambia el idioma de la página (`<html lang>`) y vuelve a pintar todos los componentes de SAMI para que sus textos internos usen el nuevo idioma.
- `registerDictionary(lang: string, entries: Record<string, string>, name?: string): void` — Añade un idioma o reemplaza textos de uno existente. Las claves que falten caen al español. Ejemplo: `registerDictionary('fr', { searchPlaceholder: 'Rechercher…' }, 'Français')`. El tercer argumento es el nombre que muestra sami-language-switcher. Llama luego a `setLocale()` para volver a pintar los componentes.
- `availableLocales(): string[]` — Idiomas con diccionario cargado (los tres de serie más los registrados).
- `LOCALES` — `string[]`. Idiomas con diccionario completo.
- `LOCALE_NAMES` — `Record<string, string>`. Nombre de cada idioma en su propio idioma (para selectores).

<a id="words"></a>

## Importes en letras

Facturas y comprobantes. Fuente: `src/utils/words.ts`.

- `amountInWords(amount: number, currency?: string, lang?: string): string` — Importe en letras con céntimos en fracción: amountInWords(3068, 'SOLES') → «TRES MIL SESENTA Y OCHO CON 00/100 SOLES». En inglés: «… AND 00/100 DOLLARS»; en portugués: «… E 00/100 REAIS».
- `numberToWords(n: number, lang?: string): string` — Entero no negativo en letras (mayúsculas).

<a id="time"></a>

## Horas

Leer horas escritas a mano. Fuente: `src/utils/time.ts`.

- `parseTime(raw: string): number` — Interpreta lo que escribe la persona: «9», «930», «9:30», «9.30», «21h», «9:30 pm», «9 p. m.». Devuelve minutos desde medianoche o null.

<a id="clock"></a>

## Hora y fechas

Zonas horarias, semanas ISO, avance del periodo y duraciones (widgets de reloj). Fuente: `src/utils/clock.ts`.

- `onTick(fn: TickFn, every?: "second" | "minute"): () => void` — Llama a `fn` en cada cambio de segundo (o de minuto, con `every: 'minute'`). Un solo temporizador para todos; se pausa con la pestaña oculta. Devuelve la función para dejar de escuchar.
- `isTimeZone(zone?: string): boolean` — ¿Es una zona horaria IANA válida en este navegador?
- `localTimeZone(): string` — Zona horaria del sistema («America/Lima»).
- `zoneParts(d: Date, zone?: string): { year: number; month: number; day: number; hour: number; minute: number; second: number; weekday: number; }` — Partes de la fecha y hora en una zona (año, mes 1–12, día, hora 0–23, minuto, segundo, día de la semana 0–6).
- `zoneOffset(d: Date, zone?: string): number` — Minutos que una zona va por delante de UTC en ese momento (Lima: −300).
- `zoneDiff(d: Date, zone: string): number` — Diferencia con la hora local, en minutos (Madrid visto desde Lima: +360 en invierno).
- `formatZoneDiff(min: number, same?: string): string` — «+6 h», «−3 h 30 min» o «misma hora» (en el idioma de la página).
- `zoneName(d: Date, zone?: string, locale?: string): string` — Nombre corto de la zona («GMT−5», «CET»).
- `zoneCity(zone: string): string` — Ciudad de una zona IANA («America/Argentina/Buenos_Aires» → «Buenos Aires»).
- `zoneTime(d: Date, opts?: TimeFormatOptions): string` — Hora en el formato del idioma («14:05», «2:05 p. m.»).
- `zoneDate(d: Date, style?: "full" | "long" | "medium" | "short", opts?: { zone?: string; locale?: string; }): string` — Fecha en el formato del idioma; `full` incluye el día de la semana.
- `isNight(d: Date, zone?: string): boolean` — ¿Es de noche en esa zona? (de 19:00 a 6:59).
- `isoWeek(d: Date): number` — Número de semana ISO 8601 (la semana empieza el lunes; la 1 tiene el primer jueves).
- `dayOfYear(d: Date): number` — Día del año (1 de enero = 1).
- `isLeapYear(y: number): boolean`
- `daysInMonth(y: number, m0: number): number`
- `periodProgress(d: Date, period: TimePeriod): { value: number; start: Date; end: Date; }` — Cuánto ha pasado del periodo (0 a 1), con su inicio y su fin (hora local; la semana empieza el lunes).
- `formatDuration(ms: number, tenths?: boolean): string` — Milisegundos → «01:02:03.4» (horas solo si hacen falta; décimas con `tenths`).

<a id="pattern"></a>

## Validación con `pattern`

Expresiones listas (`PATTERNS`) y comprobación. Fuente: `src/utils/pattern.ts`.

- `matchesPattern(value: string, pattern?: string): boolean` — ¿El valor cumple el patrón? Un valor vacío o un patrón inválido no cuentan como error.
- `patternError(value: string, pattern?: string, message?: string): string` — Mensaje de error si `value` no cumple `pattern` (o `undefined`).
- `PATTERNS` — claves: `digits`, `letters`, `alphanumeric`, `code`, `phone`, `email`, `url`, `slug`, `hexColor`, `postalCode`, `dni`, `ruc`, `time24`. Patrones listos para usar: `pattern={PATTERNS.ruc}` o, en HTML, su valor literal. Son orientativos: valida también en el servidor.

<a id="validation"></a>

## Validación de campos

Validar varios campos SAMI desde código. Fuente: `src/utils/validation.ts`.

- `fieldError(r: FieldRules): string` — Primer error del valor según sus reglas, o `undefined` si es válido.
- `invalidFields(root: Element, focusFirst?: boolean): Promise<HTMLElement[]>` — Valida todos los campos SAMI de `root` y enfoca el primero con error. Devuelve los campos que no son válidos (vacío si todo está bien).
- `validateFields(root: Element, focusFirst?: boolean): Promise<boolean>` — Como `invalidFields`, pero devuelve si todos son válidos.
- `validationMode(host: Element, own?: string): ValidationMode` — Modo del campo: el suyo, el del contenedor más cercano con `validation` o proactivo.
- `shouldValidate(mode: ValidationMode, moment: "input" | "change", touched: boolean): boolean` — ¿Hay que volver a validar ahora? - `input`: al escribir (solo proactivo y si ya se validó antes); - `change`: al salir del campo o confirmar (solo proactivo).

<a id="password"></a>

## Contraseñas

Fortaleza de una contraseña. Fuente: `src/utils/password.ts`.

- `passwordStrength(value: string): number`

<a id="brand"></a>

## Marca

Un color → todos los tokens del acento. Fuente: `src/utils/brand.ts`.

- `applyBrand(color: string, options?: ApplyBrandOptions): BrandTokens` — Aplica la marca en la página: crea (o reemplaza) un `<style id="sami-brand">` al final de `<head>`, después de sami.css. Devuelve los tokens calculados.
- `resetBrand(id?: string, doc?: Document): void` — Quita la marca aplicada con applyBrand() y vuelve al azul SAMI.
- `brandCss(color: string, options?: BrandCssOptions): string` — CSS con los tokens de marca. Con el selector por defecto (`:root`) cambia todo el sistema; con otro (`.mi-promo`) solo ese bloque y lo que contiene.
- `brandTokens(color: string): BrandTokens` — Tokens de acento para un color de marca. Lanza un error si el color no es hexadecimal.

<a id="theme"></a>

## Tema completo

Marca, neutros, tipografía, radios, densidad, sombras y movimiento. Fuente: `src/utils/theme.ts`.

- `applyTheme(config?: ThemeConfig, opts?: ApplyThemeOptions): string` — Aplica el tema: crea (o reemplaza) un `<style id="sami-theme">` al final de `<head>`. Devuelve el CSS.
- `resetTheme(id?: string, persist?: string, doc?: Document): void` — Quita el tema aplicado (y lo olvida si se guardó con `persist`).
- `themeCss(config?: ThemeConfig, opts?: ThemeCssOptions): string` — CSS del tema (después de sami.css). Devuelve '' si no hay nada que cambiar.
- `themeJs(config?: ThemeConfig, opts?: { full?: boolean; }): string` — Código JavaScript para aplicar el tema en otro proyecto.
- `themeTokens(config?: ThemeConfig, opts?: { full?: boolean; }): ThemeTokens` — Tokens de un tema. Sin `full`, solo los que cambian respecto a SAMI; con `full`, todos los que controla el tema (los no cambiados con su valor de SAMI).
- `inkTokens(ink: string, neutral?: ThemeNeutral): { light: TokenMap; dark: TokenMap; }` — Textos a partir de un color: principal (7:1), secundario y apagado (4,5:1) y sutil (3:1) sobre los fondos del tono elegido. En oscuro se usa una versión clara del mismo color.
- `THEME_INKS` — `Record<ThemeNeutral, string>`. Color de texto de cada tono de fondos (el que se usa si no eliges uno).
- `diffTheme(config?: ThemeConfig): ThemeConfig` — Solo lo que difiere de SAMI (lo que irá en «Solo lo que cambiaste»).
- `normalizeTheme(config?: ThemeConfig): ThemeConfig` — Configuración limpia: colores normalizados, números dentro de rango, solo claves conocidas.
- `saveTheme(key: string, config: ThemeConfig, css?: string): void` — Guarda el tema (y su CSS, para aplicarlo antes de que cargue JavaScript).
- `loadTheme(key: string): ThemeConfig` — Tema guardado con `saveTheme` / `applyTheme({ persist })`, o `null`.
- `restoreTheme(key: string, opts?: Omit<ApplyThemeOptions, "persist">): ThemeConfig` — Aplica el tema guardado (si hay). Devuelve la configuración aplicada.
- `THEME_DEFAULTS` — claves: `brand`, `neutral`, `ink`, `success`, `warning`, `danger`, `info`, `critical`, `discovery`, `rail`, `font`, `fontHeading`, `fontSize`, `leading`, `radius`, `border`, `shadow`, `density`, `motion`. Valores de SAMI.
- `THEME_PRESETS` — `Record<string, ThemeConfig>`. Temas de ejemplo para empezar.
- `THEME_FONTS` — `Record<string, string>`. Familias listas (pilas de sistema: no descargan nada).

<a id="color"></a>

## Color y contraste

Contraste WCAG y tinta legible sobre un fondo. Fuente: `src/utils/color.ts`.

- `normalizeHex(v?: string): string` — "#abc", "abc", "#AABBCC" → "#aabbcc". Devuelve null si no es un hexadecimal válido.
- `contrastRatio(a: string, b: string): number` — Contraste WCAG entre dos colores (1–21).
- `readableInk(hex?: string): string` — Tinta legible sobre un color: blanco o casi negro, la de mayor contraste.

<a id="icons"></a>

## Iconos

Iconos propios y lista de los disponibles. Fuente: `src/utils/icons.ts`.

- `registerIcons(map: Record<string, string>): void`
- `iconNames(): string[]`

<a id="sanitize"></a>

## Seguridad

HTML y URLs seguros. Fuente: `src/utils/sanitize.ts`.

- `sanitizeHtml(html: string): string` — Devuelve el HTML saneado.
- `safeUrl(url?: string, opts?: { images?: boolean; }): string` — URL segura para `href` o `src` de componentes: admite rutas relativas, anclas (`#…`), http(s), mailto y tel; con `images`, también `data:image/…` y `blob:`. Bloquea `javascript:`, `vbscript:`, `data:` (salvo imágenes) y esquemas desconocidos, incluso escondidos con espacios o caracteres de control.
- `relFor(target?: string, rel?: string): string` — `rel` para un enlace que abre otra pestaña o va a otro sitio.

<a id="clipboard"></a>

## Portapapeles

Copiar y leer, con alternativa para navegadores antiguos. Fuente: `src/utils/clipboard.ts`.

- `copyText(text: string, opts?: CopyOptions): Promise<boolean>` — Copia `text` al portapapeles. Devuelve `true` si se copió.
- `copyFrom(source: string | Element, opts?: CopyOptions): Promise<boolean>` — Copia el valor o el texto de un elemento (o de un selector CSS como `#api-key`).
- `readCopySource(el: Element): string` — Texto que se copiaría de un elemento: el `value` si es un campo (también dentro de sami-text-field o sami-textarea) o su texto visible.
- `readClipboard(): Promise<string>` — Lee el texto del portapapeles (pide permiso al navegador). Devuelve '' si no se puede.

<a id="device"></a>

## Dispositivo

Móvil, táctil, sistema, navegador y preferencias del usuario. Fuente: `src/utils/device.ts`.

- `isMobile(ua?: string): boolean` — Teléfono o tableta. Con `ua` solo mira el user agent; sin él, además cuenta un puntero grueso sin «hover» (táctil puro), útil cuando el navegador oculta el modelo.
- `isTouch(): boolean` — Pantalla táctil (dedo como puntero principal o puntos táctiles).
- `isIOS(ua?: string): boolean` — iPhone, iPad o iPod (también el iPad que se presenta como Mac).
- `isAndroid(ua?: string): boolean` — Android.
- `isApple(ua?: string): boolean` — Mac, iPhone o iPad: los atajos usan ⌘ en vez de Ctrl.
- `isStandalone(): boolean` — La web está instalada (abierta como app, sin barra del navegador).
- `prefersReducedMotion(): boolean` — El usuario pidió menos animaciones.
- `prefersDark(): boolean` — El sistema usa tema oscuro.
- `matches(query: string): boolean` — `matchMedia` seguro (false si no existe).
- `onMedia(query: string, callback: (matches: boolean) => void): () => void` — Avisa cada vez que cambia una media query (y una vez al empezar). Devuelve la función para dejar de escuchar.
- `deviceInfo(): DeviceInfo` — Foto del dispositivo en este momento.
- `registerDeviceCheck(name: string, check: () => unknown): void` — Añade un dato propio a `deviceInfo()` (p. ej. `registerDeviceCheck('kiosk', () => location.search.includes('kiosk'))`).
- `registerMobilePattern(pattern: RegExp): void` — Añade un patrón de user agent que también cuenta como móvil (p. ej. un quiosco o una TV).
- `browserName(ua: string): string` — Navegador a partir del agente de usuario («Edge 131»). Devuelve '' si no lo reconoce.
- `osName(ua: string): string` — Sistema operativo a partir del agente de usuario.

<a id="dom"></a>

## DOM y filtros

Selectores cortos y filtrar listas por texto. Fuente: `src/utils/dom.ts`.

- `byId<T extends HTMLElement = HTMLElement>(id: string, root?: Root): T` — `document.getElementById` con tipo. También busca dentro de un shadow root o fragmento.
- `qs<T extends Element = HTMLElement>(selector: string, root?: Root): T` — Primer elemento que coincide con el selector.
- `qsa<T extends Element = HTMLElement>(selector: string, root?: Root): T[]` — Todos los elementos que coinciden, como array (con map, filter…).
- `cssEscape(value: string): string` — Escapa un id o clase para usarlo en un selector.
- `normalizeText(value: unknown): string` — Minúsculas y sin tildes: «Árbol Ñandú» → «arbol nandu». Para comparar búsquedas.
- `filterElements(selector: string, query: string, opts?: FilterOptions): FilterResult` — Muestra solo los elementos de `selector` cuyo texto (o clase, o atributo) contiene `query`; con `query` vacío los muestra todos.

<a id="download"></a>

## Descargas e imágenes

Descargar texto, blobs, canvas o capturar un elemento como imagen. Fuente: `src/utils/download.ts`.

- `downloadBlob(blob: Blob, name: string): void` — Descarga un Blob con un nombre (crea y suelta un enlace temporal).
- `downloadText(text: string, name: string, type?: string): void` — Descarga texto como archivo (`.txt`, `.json`, `.csv`…).
- `downloadDataUrl(dataUrl: string, name: string): void` — Descarga un data URL con un nombre.
- `dataUrlToBlob(dataUrl: string): Blob` — Convierte un data URL (`data:image/png;base64,…`) en Blob.
- `canvasToBlob(canvas: HTMLCanvasElement, opts?: ImageOptions): Promise<Blob>` — Canvas → Blob (con respaldo para navegadores sin `toBlob`).
- `downloadCanvas(canvas: HTMLCanvasElement, name?: string, opts?: ImageOptions): Promise<void>` — Descarga un canvas como imagen.
- `timestampName(prefix?: string, ext?: string, date?: Date): string` — Nombre con fecha: `imagen_20261212-153045.png`.
- `captureElement(el: HTMLElement, opts?: CaptureOptions): Promise<HTMLCanvasElement>` — Pinta un elemento en un canvas con el motor registrado.
- `downloadElementImage(el: HTMLElement, name?: string, opts?: CaptureOptions & ImageOptions): Promise<HTMLCanvasElement>` — Captura un elemento y lo descarga como imagen. Devuelve el canvas por si se quiere reutilizar.
- `registerCaptureRenderer(renderer: CaptureRenderer): void` — Registra el motor de captura (una vez, al iniciar la app).
- `hasCaptureRenderer(): boolean` — ¿Hay un motor de captura disponible?

<a id="links"></a>

## Compartir

Enlaces para redes, WhatsApp y Web Share. Fuente: `src/utils/links.ts`.

- `shareUrl(net: string, url: string, text?: string): string` — Enlace para compartir en cada red.
- `whatsappUrl(phone: string, message?: string): string` — Enlace de WhatsApp con el mensaje ya escrito.
- `maskPhone(phone: string, visible?: number): string` — Oculta los últimos dígitos: «+51 900 000 123» → «+51 900 0•• •••».
- `openShare(net: string, url?: string, text?: string, opts?: OpenShareOptions): Promise<boolean>` — Comparte en una red: abre una ventana emergente centrada (correo y WhatsApp en la app), o copia el enlace con `copy`. Devuelve `true` si se abrió o copió.
- `nativeShare(data?: NativeShareData, fallback?: string): Promise<"cancelled" | "native" | "fallback" | "unsupported">` — Menú de compartir del sistema; si no existe, usa `fallback` (una red o `copy`). Devuelve `native`, `fallback`, `cancelled` (el usuario lo cerró) o `unsupported`.
- `canNativeShare(data?: NativeShareData): boolean` — ¿El navegador tiene menú de compartir del sistema (y acepta estos datos)?
- `registerShareNetwork(name: string, def: ShareNetworkDef): void` — Añade una red (o reemplaza una de serie) para shareUrl, openShare y sami-share.
- `shareNetworks(): string[]` — Redes disponibles: las de serie y las registradas.

<a id="code"></a>

## Código

Resaltado de sintaxis (lo usa `sami-code-snippet`). Fuente: `src/utils/code.ts`.

- `tokenize(code: string, language?: string): CodeToken[]` — Fragmentos con tipo para `code` en `language`.
- `dedent(code: string): string` — Quita la sangría común y las líneas vacías de los extremos.
- `formatHtml(html: string, indent?: string): string` — Ordena HTML generado (plantillas, innerHTML) con una etiqueta por línea y sangría de dos espacios. Un elemento con solo texto corto queda en una línea. No cambia atributos ni texto (salvo espacios en blanco entre etiquetas).
- `highlight(code: string, language?: string): string` — Código resaltado como HTML seguro: todo el texto va escapado y cada fragmento en `<span class="sami-tk sami-tk--tipo">`. Los colores están en el CSS global de SAMI.
- `highlightElement(el: HTMLElement, language?: string): string` — Resalta un `<code>` (o `<pre>`) en su sitio. Devuelve el lenguaje usado.
- `highlightAll(selector?: string, root?: Element | Document): number` — Resalta todos los bloques de código de la página (como `hljs.highlightAll()`): por defecto `pre code[class*="language-"]` y `pre code[data-language]` que aún no se resaltaron. Devuelve cuántos resaltó.
- `registerLanguage(name: string | string[], tokenizer: (code: string) => CodeToken[]): void` — Añade (o reemplaza) un lenguaje: una función que divide el código en fragmentos con tipo. Lo usan sami-code-snippet, highlight() y highlightAll(). registerLanguage('sql', code => [{ type: 'plain', text: code }]);

<a id="bus"></a>

## Microfrontends

Bus de eventos entre apps, pestañas e iframes. Fuente: `src/utils/bus.ts`.

- `createBus(name?: string, options?: BusOptions): SamiBus` — Crea (o se une a) un bus con nombre. Todas las apps que usen el mismo nombre se oyen.

<a id="sync-document"></a>

## Idioma y tema compartidos

Sincroniza `<html lang>` y `data-theme` por el bus. Fuente: `src/utils/sync-document.ts`.

- `syncDocument(bus: SamiBus, options?: SyncDocumentOptions): () => void` — Une el idioma y el tema de este documento a los de las demás apps del bus. Devuelve la función para dejar de hacerlo.
- `LANG_TOPIC` — `"sami:lang"`
- `THEME_TOPIC` — `"sami:theme"`
- `DOCUMENT_TOPIC` — `"sami:document"`

<a id="platform"></a>

## Móvil e híbridas

Modo iOS/Android, hápticos, botón atrás y teclado (Capacitor, Cordova, PWA). Fuente: `src/utils/platform.ts`.

- `applyPlatform(opts?: { mode?: SamiMode | "auto"; root?: HTMLElement; keyboard?: boolean; }): PlatformInfo` — Marca <html> con el modo y la plataforma, y vigila el teclado. Devuelve lo aplicado. `mode`: `'auto'` (por defecto: según el sistema o `?mode=` en la URL), `'ios'` o `'md'`.
- `platformInfo(): PlatformInfo` — Estado actual de la plataforma.
- `detectMode(ua?: string): SamiMode` — Modo de estilo que corresponde al sistema: `ios` en iPhone y iPad, `md` en el resto.
- `nativePlatform(ua?: string): SamiPlatform` — Sistema donde corre la página.
- `isNativeApp(): boolean` — Dentro de una app nativa: Capacitor o Cordova.
- `nativePlugin(name: string): any` — Un plugin de Capacitor (Haptics, App, Keyboard…) si está instalado.
- `haptic(kind?: HapticKind): void` — Respuesta táctil breve. Usa Haptics de Capacitor si está; si no, `navigator.vibrate` (Android). En iOS Safari no hay vibración web: no hace nada. Se desactiva con `<html data-haptics="off">`.
- `onBackButton(handler: () => boolean | void, priority?: number): () => void` — Atiende el botón «atrás». Los manejadores con más prioridad (y, a igual prioridad, el más reciente) van primero; si uno devuelve `false`, pasa al siguiente. Devuelve la función para quitarlo. Prioridades sugeridas: 100 capas (hojas, modales), 50 menús, 10 navegación.
- `handleBackButton(): boolean` — Ejecuta el «atrás» (lo llama el plugin nativo; útil también en pruebas). Devuelve si alguien lo atendió.
- `watchKeyboard(root?: HTMLElement): () => void` — Publica la altura del teclado en pantalla en `--sami-keyboard-height` y añade la clase `sami-keyboard-open` a <html> mientras está abierto (con `visualViewport`). Los pies fijos y las hojas inferiores la usan para no quedar tapados.
- `resetPlatform(): void` — Para pruebas: olvida los manejadores del botón atrás.

<a id="action-sheet"></a>

## Hoja de acciones

Elegir una acción en una hoja inferior. Fuente: `src/utils/action-sheet.ts`.

- `actionSheet(opts: ActionSheetOptions): Promise<ActionSheetResult>`

<a id="loading"></a>

## Carga a pantalla completa

Bloquea la interfaz mientras termina una tarea. Fuente: `src/utils/loading.ts`.

- `loading(message?: string, opts?: { duration?: number; }): LoadingController`

<a id="nav-memory"></a>

## Memoria del menú

Conserva el scroll y el foco del menú lateral entre páginas. Fuente: `src/utils/nav-memory.ts`.

- `rememberNav(root: HTMLElement, opts?: RememberNavOptions): NavMemory`
- `scrollContainer(el: HTMLElement): HTMLElement` — Primer antecesor (o el propio elemento) que se desplaza en vertical.

<a id="calc"></a>

## Calculadora

El motor de `sami-calculator`, sin el componente. Fuente: `src/utils/calc.ts`.

- `calcEvaluate(tokens: CalcToken[]): number` — Evalúa la expresión. Un operador al final se ignora. Devuelve `null` si no hay números y `NaN` en errores (división por cero).
- `calcPress(tokens: CalcToken[], key: string): CalcToken[]` — Aplica una tecla a la expresión. Devuelve la lista nueva (no muta la de entrada).

<a id="convert"></a>

## Conversión de archivos

El motor de `sami-file-converter`, sin el componente. Fuente: `src/utils/convert.ts`.

- `convertFile(file: File, to: TargetFormat, opts?: ConvertOptions): Promise<ConvertResult[]>` — Convierte un archivo. Puede devolver varios (p. ej. una imagen por página de un PDF).
- `detectKind(file: { name: string; type?: string; }): FileKind` — Tipo de archivo por extensión y MIME.
- `targetsFor(kind: FileKind): TargetFormat[]` — Formatos a los que se puede convertir un tipo.
- `registerConverter(from: string, to: string, fn: Converter): void` — Añade (o sustituye) una conversión: `registerConverter('pptx', 'pdf', fn)`.
- `registerPdfEngine(engine: any): void` — Motor para leer PDF (el objeto `pdfjsLib` de pdf.js).
- `hasPdfEngine(): boolean` — ¿Hay motor de PDF disponible?
- `imagesToPdf(images: PdfImage[], opts?: ConvertOptions): Uint8Array<ArrayBufferLike>` — PDF con una imagen JPEG por página.
- `mergeImagesToPdf(files: File[], opts?: ConvertOptions, name?: string): Promise<ConvertResult>` — Varias imágenes en un solo PDF.
- `class ConvertError`

<a id="mermaid"></a>

## Mermaid

Diagramas Mermaid → pizarra. Fuente: `src/utils/mermaid.ts`.

- `class MermaidError` — Error con el motivo: `empty`, `unsupported` (otro tipo de diagrama) o `nothing` (sin nodos).
- `extractMermaid(text: string): string` — Saca el código de un bloque ```mermaid de Markdown (o devuelve el texto tal cual).
- `looksLikeMermaid(text: string): boolean` — ¿Parece un diagrama Mermaid? (para reconocerlo al pegar o al soltar un archivo).
- `parseMermaid(text: string): MGraph` — Lee el texto Mermaid (sin colocar nada).
- `mermaidToElements(text: string, opts?: MermaidOptions): WbElement[]` — Elementos de pizarra listos para insertar, colocados a partir de (0, 0).

<a id="diagram-io"></a>

## Diagramas

draw.io, Excalidraw y la pizarra guardada dentro de PNG/SVG. Fuente: `src/utils/diagram-io.ts`.

- `wbDocument(elements: WbElement[]): WbDocument`
- `embedInSvg(svg: string, elements: WbElement[]): string` — SVG con la pizarra dentro (en `<metadata>`, en base64): se ve igual y se puede volver a abrir.
- `readSvgState(svg: string): WbElement[]` — Pizarra guardada dentro de un SVG exportado por SAMI (o `null`).
- `embedInPng(png: Uint8Array<ArrayBufferLike>, elements: WbElement[]): Uint8Array<ArrayBufferLike>` — PNG con la pizarra dentro.
- `readPngState(png: Uint8Array<ArrayBufferLike>): WbElement[]` — Pizarra guardada dentro de un PNG exportado por SAMI (o `null`).
- `toDrawio(els: WbElement[], opts?: DrawioExportOptions): string` — Pizarra → archivo `.drawio` (XML sin comprimir, se abre en draw.io / diagrams.net).
- `fromDrawio(xml: string, newId: () => string): Promise<WbElement[]>` — XML de draw.io (archivo `.drawio`, `<mxGraphModel>` suelto o comprimido) → elementos.
- `parseDrawioStyle(style: string): Record<string, string>` — Estilo de draw.io (`clave=valor;forma;`) → objeto.
- `looksLikeDrawio(text: string): boolean` — ¿Es un XML de draw.io?
- `looksLikeExcalidraw(data: any): boolean` — ¿Es un archivo de Excalidraw?
- `fromExcalidraw(data: any, newId: () => string): WbElement[]` — Archivo de Excalidraw (`.excalidraw`, JSON) → elementos.
- `toMermaid(els: WbElement[]): string` — Pizarra → diagrama de flujo Mermaid (figuras con su texto y las flechas entre ellas).

<a id="windowsami"></a>

## window.sami (HTML sin bundler)

Disponible cuando la página carga `sami.esm.js`. Mismas funciones que el paquete, con estos nombres:

`toast`, `confirm`, `alert`, `registerIcons`, `iconNames`, `formatValue`, `formatDelta`, `initials`, `plural`, `relativeTime`, `passwordStrength`, `sanitizeHtml`, `parseTime`, `contrastRatio`, `readableInk`, `getLocale`, `exportTable`, `exportDocument`, `toXlsx`, `toDocx`, `toPdf`, `toCsv`, `toJson`, `toHtml`, `toMarkdown`, `htmlToBlocks`, `fileName`, `amountInWords`, `numberToWords`, `encodeQr`, `copyText`, `copyFrom`, `isMobile`, `isTouch`, `isIOS`, `isAndroid`, `deviceInfo`, `browserName`, `osName`, `onMedia`, `zoneTime`, `zoneDate`, `localTimeZone`, `isoWeek`, `periodProgress`, `formatDuration`, `byId`, `qs`, `qsa`, `normalizeText`, `filterElements`, `downloadBlob`, `downloadText`, `downloadDataUrl`, `canvasToBlob`, `downloadCanvas`, `captureElement`, `downloadElementImage`, `registerCaptureRenderer`, `hasCaptureRenderer`, `shareUrl`, `openShare`, `nativeShare`, `registerShareNetwork`, `highlight`, `highlightAll`, `registerLanguage`, `applyTheme`, `registerStatus`, `resolveTone`, `statusDef`, `statusLabel`, `statusList`, `resetTheme`, `restoreTheme`, `themeCss`, `applyPlatform`, `platformInfo`, `detectMode`, `nativePlatform`, `isNativeApp`, `nativePlugin`, `haptic`, `onBackButton`, `handleBackButton`, `watchKeyboard`, `actionSheet`, `loading`, `rememberNav`.

Con otro nombre: `sami.confirm` = `confirmDialog`, `sami.alert` = `alertDialog`.

Atajos globales: `window.samiToast` = `toast`, `window.samiRegisterIcons` = `registerIcons`, `window.samiConfirm` = `confirmDialog`, `window.samiAlert` = `alertDialog`.

### Solo en window.sami

No se exportan desde el paquete (se cargan bajo demanda). En proyectos con bundler, úsalas a través de `window.sami` una vez cargado SAMI.

- `sami.exportTable(format: ExportFormat, o: ExportTableOptions): Blob` — Genera el archivo de una tabla en el formato pedido.
- `sami.exportDocument(format: ExportFormat, doc: ExportDocument, opts?: { separator?: string; sheetName?: string; }): Blob` — Genera el archivo de un documento (en xlsx, csv y json se exportan sus tablas).
- `sami.toXlsx(sheets: ExportSheet[], meta?: { title?: string; author?: string; }): Uint8Array<ArrayBufferLike>` — Libro de Excel (.xlsx) con una hoja por elemento.
- `sami.toDocx(doc: ExportDocument): Uint8Array<ArrayBufferLike>` — Documento de Word (.docx).
- `sami.toPdf(doc: ExportDocument): Uint8Array<ArrayBufferLike>` — PDF (A4) con texto real seleccionable: títulos, párrafos, listas, tablas y barras.
- `sami.toCsv(columns: ExportColumn[], rows: Record<string, unknown>[], opts?: { separator?: string; decimal?: string; bom?: boolean; }): string`
- `sami.toJson(columns: ExportColumn[], rows: Record<string, unknown>[]): string`
- `sami.toHtml(doc: ExportDocument): string`
- `sami.toMarkdown(doc: ExportDocument): string`
- `sami.htmlToBlocks(html: string): ExportBlock[]` — Convierte HTML (p. ej. el de `sami-rich-text`) en bloques exportables. Solo en el navegador.
- `sami.fileName(base: string, format: ExportFormat): string` — Nombre de archivo seguro con extensión.
- `sami.encodeQr(text: string, opts?: QrOptions): QrMatrix` — Genera la matriz de un QR con `text` (UTF-8, modo byte). Lanza un error si no cabe en la versión 40.

<a id="tipos"></a>

## Tipos

Tipos de las opciones de estas funciones. Impórtalos con `import type { … } from '@jersson-arrivasplata-rojas/sami'`.

### `ConfirmOptions`

```ts
export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** `danger`: botón rojo, icono de aviso y role="alertdialog". */
  /** `danger` o `critical` para acciones destructivas; acepta también los estados de utils/status. */
  tone?: 'default' | 'danger' | 'warning' | 'critical' | (string & {});
  /** Icono propio junto al título. */
  icon?: string;
}
```

### `ToastOptions`

```ts
export interface ToastOptions {
  title: string;
  description?: string;
  tone?: ToastTone;
  /** ms; 0 = no se cierra solo. Por defecto 4000 (6000 en errores; 0 en estados en curso). */
  duration?: number;
  action?: { label: string; onClick: () => void };
}
```

### `ToastTone`

```ts
export type ToastTone = 'neutral' | 'success' | 'danger' | 'warning' | 'info' | 'critical' | ToneOrStatus;
```

### `ValueFormat`

```ts
export type ValueFormat = 'number' | 'compact' | 'currency' | 'percent' | 'decimal' | 'time' | 'duration';
```

### `ChartData`

```ts
export interface ChartData {
  labels: string[];
  series: ChartSeries[];
}
```

### `ChartSeries`

```ts
export interface ChartSeries {
  name: string;
  values: Array<number | null>;
  /** Fuerza el color de la serie: índice de slot 1–8 (el color sigue a la entidad, no a su posición). */
  slot?: number;
  /** Serie de comparación (periodo anterior): línea discontinua en tono neutro. */
  comparison?: boolean;
  /** Solo type="scatter": pares [x, y]. */
  points?: Array<[number, number]>;
  /** Solo type="bar": `line` dibuja esta serie como línea sobre las barras, en el mismo eje (gráfico combinado). */
  type?: 'bar' | 'line';
}
```

### `CopyOptions`

```ts
export interface CopyOptions {
  /** Aviso al copiar: `true` muestra «Copiado»; un texto, ese texto. */
  toast?: boolean | string;
  /** Aviso si falla: `true` muestra «No se pudo copiar»; un texto, ese texto. Por defecto, igual que `toast`. */
  errorToast?: boolean | string;
  /** Descripción del aviso (p. ej. el valor copiado). */
  description?: string;
}
```

### `DeviceInfo`

```ts
export interface DeviceInfo {
  mobile: boolean;
  touch: boolean;
  ios: boolean;
  android: boolean;
  apple: boolean;
  standalone: boolean;
  reducedMotion: boolean;
  dark: boolean;
  online: boolean;
  width: number;
  height: number;
  pixelRatio: number;
  /** Resultados de las comprobaciones registradas con `registerDeviceCheck()`. */
  [check: string]: boolean | number | string | unknown;
}
```

### `FilterOptions`

```ts
export interface FilterOptions {
  /** De dónde sale el texto: `text` (por defecto), `class`, el nombre de un atributo (`data-tags`) o una función. */
  by?: FilterSource;
  /** Qué se oculta: el propio elemento (por defecto), `parent`, un selector para `closest()` o una función. */
  target?: FilterTarget;
  /**
   * Cómo se compara: `includes` (por defecto), `startsWith`, `exact`, `words` (todas las palabras, en cualquier orden),
   * `token` (palabras completas: «te» no coincide con «item»; por defecto con `by: 'class'`) o una función.
   */
  match?: FilterMatch;
  /** Dónde buscar (por defecto, el documento). */
  root?: Root;
  /** Distingue tildes y mayúsculas. */
  exact?: boolean;
}
```

### `FilterResult`

```ts
export interface FilterResult {
  shown: number;
  total: number;
  /** Elementos que siguen visibles. */
  visible: HTMLElement[];
}
```

### `FilterSource`

```ts
export type FilterSource = 'text' | 'class' | string | ((el: HTMLElement) => string);
```

### `FilterTarget`

```ts
export type FilterTarget = 'self' | 'parent' | string | ((el: HTMLElement) => HTMLElement | null);
```

### `FilterMatch`

```ts
export type FilterMatch = 'includes' | 'startsWith' | 'exact' | 'words' | 'token' | ((haystack: string, query: string) => boolean);
```

### `ImageOptions`

```ts
export interface ImageOptions {
  /** `image/png` (por defecto), `image/jpeg` o `image/webp`. */
  type?: string;
  /** Calidad de 0 a 1 (solo jpeg y webp). */
  quality?: number;
}
```

### `CaptureOptions`

```ts
export interface CaptureOptions {
  /** Escala (nitidez): 2 por defecto; 3 para imprimir. */
  scale?: number;
  /** Color de fondo (por defecto, el de la superficie de SAMI). `null` = transparente. */
  background?: string | null;
  /** Motor solo para esta captura (en vez del registrado). */
  renderer?: CaptureRenderer;
}
```

### `CaptureRenderer`

```ts
export type CaptureRenderer = (el: HTMLElement, opts: { scale: number; background: string | null }) => Promise<HTMLCanvasElement>;
```

### `ShareNetwork`

```ts
export type ShareNetwork = 'whatsapp' | 'facebook' | 'x' | 'linkedin' | 'telegram' | 'email' | 'copy';
```

### `ShareNetworkDef`

```ts
export interface ShareNetworkDef {
  /** Nombre visible (en sami-share). */
  label: string;
  /** Icono de sami-icon. */
  icon?: string;
  /** Arma el enlace a partir de la dirección y el texto. */
  build: (url: string, text: string) => string;
}
```

### `OpenShareOptions`

```ts
export interface OpenShareOptions {
  /** Tamaño de la ventana emergente. */
  width?: number;
  height?: number;
  /** Abre en una pestaña nueva en vez de una ventana emergente. */
  tab?: boolean;
  /** Con `copy`: aviso al copiar (por defecto, sí). */
  toast?: boolean | string;
}
```

### `NativeShareData`

```ts
export interface NativeShareData {
  url?: string;
  title?: string;
  text?: string;
  files?: File[];
}
```

### `CodeToken`

```ts
export interface CodeToken {
  type: CodeTokenType;
  text: string;
}
```

### `CodeTokenType`

```ts
export type CodeTokenType = 'plain' | 'tag' | 'attr' | 'string' | 'comment' | 'keyword' | 'number' | 'punct' | 'prop';
```

### `BrandTokens`

```ts
export interface BrandTokens {
  /** Color de partida normalizado (#rrggbb). */
  base: string;
  light: BrandTokenMap;
  dark: BrandTokenMap;
}
```

### `BrandTokenMap`

```ts
export type BrandTokenMap = Record<string, string>;
```

### `BrandCssOptions`

```ts
export interface BrandCssOptions {
  /** Dónde aplicar los tokens. Por defecto `:root` (todo el sistema). */
  selector?: string;
  /** Incluir el tema oscuro (por defecto, sí). */
  dark?: boolean;
}
```

### `ApplyBrandOptions`

```ts
export interface ApplyBrandOptions extends BrandCssOptions {
  /** id del `<style>` que se crea o reemplaza. Por defecto `sami-brand`. */
  id?: string;
  /** nonce para páginas con CSP estricta sin 'unsafe-inline' en style-src. */
  nonce?: string;
  /** Documento donde inyectar (por defecto, `document`). */
  doc?: Document;
}
```

### `ThemeConfig`

```ts
export interface ThemeConfig {
  /** Color de marca (acento). */
  brand?: string;
  /** Tono de fondos, textos y líneas: `cool` (SAMI, azulado), `neutral` (gris) o `warm` (cálido). */
  neutral?: ThemeNeutral;
  /**
   * Color del texto. Sin él, sale de `neutral`. Con él, se calculan el texto
   * principal, el secundario y el apagado, en claro y en oscuro, con contraste comprobado.
   */
  ink?: string;
  /** Colores de estado (el tono sólido; texto y fondo suave se calculan). */
  success?: string;
  warning?: string;
  danger?: string;
  info?: string;
  /** Crítico: más grave que error. */
  critical?: string;
  /** Descubrimiento: experimental o beta. */
  discovery?: string;
  /** Fondo de la barra lateral oscura (rail). */
  rail?: string;
  /** Letra del texto: pila CSS o clave de THEME_FONTS ('humanist', 'serif'…). */
  font?: string;
  /** Letra de los títulos (igual que `font` si se omite). */
  fontHeading?: string;
  /** Tamaño base en px (SAMI: 14); escala toda la tipografía. */
  fontSize?: number;
  /** Interlineado (SAMI: 1.5). */
  leading?: number;
  /** Radio medio en px (SAMI: 10); los demás radios se escalan. */
  radius?: number;
  /** Grosor de bordes en px (SAMI: 1). */
  border?: number;
  /** Intensidad de las sombras. */
  shadow?: ThemeShadow;
  /** Densidad: multiplica espacios y alto de controles (SAMI: 1). */
  density?: number;
  /** Velocidad de las animaciones: `none` (sin movimiento), `fast`, `default` (SAMI) o `slow`. */
  motion?: ThemeMotion;
  /** Tokens sueltos (`{ '--sami-topbar-height': '64px' }`), en claro y oscuro. */
  tokens?: TokenMap;
}
```

### `ThemeTokens`

```ts
export interface ThemeTokens {
  /** Tokens que no dependen del tema (tipografía, espacios, radios…). */
  root: TokenMap;
  light: TokenMap;
  dark: TokenMap;
}
```

### `ThemeCssOptions`

```ts
export interface ThemeCssOptions {
  /** Dónde aplicar: `:root` (por defecto, toda la página) o un selector (solo ese bloque). */
  selector?: string;
  /** Todos los tokens que controla el tema, no solo los que cambian. */
  full?: boolean;
}
```

### `ApplyThemeOptions`

```ts
export interface ApplyThemeOptions extends ThemeCssOptions {
  /** id del `<style>` (por defecto `sami-theme`). */
  id?: string;
  /** Guarda el tema en localStorage con esta clave (ver `restoreTheme`). */
  persist?: string;
  nonce?: string;
  doc?: Document;
}
```

### `ThemeNeutral`

```ts
export type ThemeNeutral = 'cool' | 'neutral' | 'warm';
```

### `ThemeShadow`

```ts
export type ThemeShadow = 'none' | 'soft' | 'default' | 'strong';
```

### `ThemeMotion`

```ts
export type ThemeMotion = 'none' | 'fast' | 'default' | 'slow';
```

### `TokenMap`

```ts
export type TokenMap = Record<string, string>;
```

### `BaseTone`

```ts
export type BaseTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'critical' | 'discovery';
```

### `SamiStatus`

```ts
export type SamiStatus = SeverityStatus | OperationStatus | InteractionStatus | AvailabilityStatus | NoveltyStatus | SecurityStatus;
```

### `SeverityStatus`

```ts
export type SeverityStatus = 'success' | 'warning' | 'danger' | 'error' | 'info' | 'critical' | 'neutral';
```

### `OperationStatus`

```ts
export type OperationStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
```

### `InteractionStatus`

```ts
export type InteractionStatus = 'confirmation' | 'loading' | 'disabled';
```

### `AvailabilityStatus`

```ts
export type AvailabilityStatus = 'online' | 'offline' | 'maintenance' | 'degraded';
```

### `NoveltyStatus`

```ts
export type NoveltyStatus = 'new' | 'updated' | 'deprecated' | 'experimental';
```

### `SecurityStatus`

```ts
export type SecurityStatus = 'secure' | 'unauthorized' | 'forbidden' | 'expired';
```

### `StatusCategory`

```ts
export type StatusCategory = 'severity' | 'operation' | 'interaction' | 'availability' | 'novelty' | 'security';
```

### `StatusDef`

```ts
export interface StatusDef {
  /** Tono base que da el color. */
  tone: BaseTone;
  /** Icono de <sami-icon>. */
  icon: string;
  /** Clave de idioma (o texto literal) del nombre. */
  label: string;
  category: StatusCategory | string;
  /** En curso: los componentes muestran un indicador de carga en vez del icono. */
  busy?: boolean;
  /** Urgente: se anuncia con role="alert" y se queda más tiempo en pantalla. */
  urgent?: boolean;
  /** Atenuado (p. ej. `disabled`, `cancelled`). */
  muted?: boolean;
}
```

### `ToneOrStatus`

```ts
export type ToneOrStatus = BaseTone | SamiStatus | (string & {});
```

### `SamiBus`

```ts
export interface SamiBus extends SamiBusApi {
  readonly name: string;
  /** Reenvía un evento DOM (p. ej. `samiChange` de un componente) como tema del bus. */
  forward(target: EventTarget, eventName: string, topic: string): () => void;
  /** Conecta un iframe (o la ventana padre) por postMessage. */
  connectFrame(win: Window, origin: string): () => void;
  destroy(): void;
}
```

### `SamiBusApi`

```ts
export interface SamiBusApi {
  emit<T = any>(topic: string, detail?: T): void;
  on<T = any>(topic: string, handler: BusHandler<T>, options?: OnOptions): () => void;
  once<T = any>(topic: string, handler: BusHandler<T>): () => void;
  /** Último valor emitido de un tema (o `undefined`). */
  last<T = any>(topic: string): T | undefined;
  /**
   * Pide algo a otra app y espera su respuesta (la primera que llegue). Se rechaza si
   * nadie contesta a tiempo o si quien contesta lanza un error.
   */
  request<R = any, T = any>(topic: string, detail?: T, options?: RequestOptions): Promise<R>;
  /** Contesta las peticiones de un tema. Devuelve la función para dejar de contestar. */
  reply<T = any, R = any>(topic: string, handler: ReplyHandler<T, R>): () => void;
  /** La misma API con los temas bajo «prefijo/…». */
  scope(prefix: string): SamiBusApi;
}
```

### `BusHandler`

```ts
export type BusHandler<T = any> = (detail: T, meta: BusMeta) => void;
```

### `BusMeta`

```ts
export interface BusMeta {
  topic: string;
  /** Quién lo emitió (`source` de createBus) o «frame» / «tab». */
  source: string;
  /** Momento de la emisión (ms). */
  time: number;
  id: string;
}
```

### `BusOptions`

```ts
export interface BusOptions {
  /** Nombre de quien emite (para depurar y para ignorar los propios). */
  source?: string;
  /** También entre pestañas del mismo origen (BroadcastChannel). */
  crossTab?: boolean;
}
```

### `OnOptions`

```ts
export interface OnOptions {
  /** Recibe enseguida el último valor emitido de ese tema, si lo hay. */
  replay?: boolean;
  /** Ignora los mensajes que emitió este mismo bus. */
  ignoreSelf?: boolean;
}
```

### `RequestOptions`

```ts
export interface RequestOptions {
  /** Milisegundos de espera antes de rechazar la promesa (5000 por defecto). */
  timeout?: number;
}
```

### `ReplyHandler`

```ts
export type ReplyHandler<T = any, R = any> = (detail: T, meta: BusMeta) => R | Promise<R>;
```

### `SyncDocumentOptions`

```ts
export interface SyncDocumentOptions {
  /** Sincroniza `<html lang>` con setLocale (por defecto, sí). */
  lang?: boolean;
  /** Sincroniza `<html data-theme>` (por defecto, sí). */
  theme?: boolean;
  /** Esta app manda al arrancar (el shell): contesta con su idioma y su tema a quien lo pida. */
  announce?: boolean;
  /** Espera de la petición inicial de las apps que no anuncian, en ms (2000). */
  timeout?: number;
  /** Avisa de cada cambio que llega de otra app (p. ej. para tu router o tu i18n). */
  onChange?: (kind: 'lang' | 'theme', value: string) => void;
}
```

### `ValidationMode`

```ts
export type ValidationMode = 'proactive' | 'reactive';
```

### `FieldRules`

```ts
export interface FieldRules {
  value?: string | number | null;
  /** Para casillas: si está marcada (sustituye a `value`). */
  checked?: boolean;
  required?: boolean;
  /** Mensaje si falta el valor. Por defecto, según el tipo de campo. */
  requiredMessage?: string;
  /** Tipo nativo: email, url, number, date, month, time… */
  type?: string;
  minlength?: number;
  min?: string | number | null;
  max?: string | number | null;
  pattern?: string;
  patternMessage?: string;
  /** Qué es el campo, para el mensaje por defecto de `required`. */
  kind?: 'text' | 'choice' | 'check';
}
```

### `CalcToken`

```ts
export type CalcToken = CalcNum | CalcOperator;
```

### `FileKind`

```ts
export type FileKind = 'image' | 'svg' | 'pdf' | 'docx' | 'xlsx' | 'csv' | 'tsv' | 'json' | 'txt' | 'md' | 'html' | 'unknown';
```

### `TargetFormat`

```ts
export type TargetFormat = 'png' | 'jpg' | 'webp' | 'pdf' | 'docx' | 'xlsx' | 'csv' | 'json' | 'html' | 'md' | 'txt';
```

### `ConvertOptions`

```ts
export interface ConvertOptions {
  /** Calidad de JPG y WebP (0–1). */
  quality?: number;
  /** Tamaño de página al pasar imágenes a PDF. */
  pageSize?: 'a4' | 'letter' | 'fit';
  /** Margen en mm (imágenes a PDF). */
  margin?: number;
  /** Escala al pasar PDF a imagen (1 = 72 ppp; 2 = 144 ppp). */
  scale?: number;
  /** Ancho máximo en px al convertir imágenes (0 = sin cambio). */
  maxWidth?: number;
  /** Progreso (0–1) de conversiones largas. */
  onProgress?: (p: number) => void;
}
```

### `ConvertResult`

```ts
export interface ConvertResult {
  name: string;
  blob: Blob;
  /** Nota para el usuario (p. ej. «Se extrajeron 3 fotos: falta pdf.js para las páginas»). */
  note?: string;
}
```

### `TimeFormatOptions`

```ts
export interface TimeFormatOptions {
  zone?: string;
  /** Reloj de 12 horas; por defecto, el del idioma. */
  hour12?: boolean;
  seconds?: boolean;
  locale?: string;
}
```

### `TimePeriod`

```ts
export type TimePeriod = 'day' | 'week' | 'month' | 'quarter' | 'year';
```

### `MermaidDirection`

```ts
export type MermaidDirection = 'TB' | 'BT' | 'LR' | 'RL';
```

### `MermaidOptions`

```ts
export interface MermaidOptions {
  /** Genera los ids de los elementos (por defecto `mm-1`, `mm-2`…). */
  newId?: () => string;
  /** Recorrido de las flechas (por defecto `elbow`, en ángulo). */
  route?: 'straight' | 'elbow' | 'curve';
}
```

### `WbDocument`

```ts
export interface WbDocument {
  type: 'sami-whiteboard';
  version: number;
  elements: WbElement[];
}
```

### `DrawioExportOptions`

```ts
export interface DrawioExportOptions {
  /** Color CSS real (hex o rgb) de una clave de la paleta o de un token. */
  resolve?: (key: string) => string;
  /** SVG de un icono de SAMI (para exportarlo como imagen). */
  iconSvg?: (name: string, color: string) => string;
  /** Nombre de la página. */
  name?: string;
}
```

### `SamiMode`

```ts
export type SamiMode = 'ios' | 'md';
```

### `SamiPlatform`

```ts
export type SamiPlatform = 'ios' | 'android' | 'web';
```

### `HapticKind`

```ts
export type HapticKind = 'light' | 'medium' | 'heavy' | 'selection' | 'success' | 'warning' | 'error';
```

### `PlatformInfo`

```ts
export interface PlatformInfo {
  /** Estilo: `ios` (iPhone, iPad) o `md` (Android y el resto). */
  mode: SamiMode;
  /** Sistema donde corre: `ios`, `android` o `web` (escritorio u otro). */
  platform: SamiPlatform;
  /** Dentro de una app nativa (Capacitor o Cordova). */
  native: boolean;
  /** Instalada como PWA (pantalla de inicio). */
  standalone: boolean;
}
```

### `ActionSheetOptions`

```ts
export interface ActionSheetOptions {
  heading?: string;
  description?: string;
  buttons: ActionSheetButton[];
  /** Texto de Cancelar; vacío para quitarlo. */
  cancelLabel?: string;
}
```

### `RememberNavOptions`

```ts
export interface RememberNavOptions {
  /** Clave en sessionStorage. Usa una por menú si hay varios. */
  key?: string;
  /** Devuelve el foco al enlace activo en la página nueva (por defecto, sí). */
  focus?: boolean;
  /** Cómo encontrar el enlace activo (por defecto `[aria-current="page"]` o el que apunta a esta página). */
  activeSelector?: string;
  /** Segundos que vale lo guardado (por defecto 30): si la página tarda más, no se restaura. */
  maxAge?: number;
}
```

### `NavMemory`

```ts
export interface NavMemory {
  /** Restaura scroll y foco si se llegó desde un enlace de este menú. Devuelve true si restauró. */
  restore(): boolean;
  /** Deja de escuchar los clics. */
  destroy(): void;
}
```

### `LoadingController`

```ts
export interface LoadingController {
  /** Cambia el mensaje. */
  update(message: string): void;
  /** Quita la carga (y el elemento). */
  dismiss(): void;
  /** Se cumple al quitarse. */
  closed: Promise<void>;
}
```

Tipos de datos de componentes (detalle en la ficha de cada componente): `Components`, `JSX`, `NavGroup`, `NavItem`, `PinPadShuffle`, `VirtualKeyboardLayout`, `VirtualKeyboardShuffle`, `SidebarVariant`, `SidebarWidth`, `SidebarMenuItem`, `SidebarWorkspace`, `SidebarState`, `DataTableColumn`, `DataTableRow`, `CommandItem`, `SelectOption`, `SegmentedOption`, `RadioOption`, `TabItem`, `BreadcrumbItem`, `StepItem`, `TimelineItem`, `ComboboxOption`, `ChipOption`, `AvatarGroupItem`, `SortableItem`, `SortableChange`, `KanbanColumn`, `KanbanCard`, `KanbanMove`, `CalendarEvent`, `CalendarChange`, `LightboxImage`, `ChatMessage`, `BottomNavItem`, `ColorSwatch`, `TreeItem`, `ListGroupItem`, `NavOverflowItem`, `ScrollspyItem`, `NavbarLink`, `NavbarSublink`, `HeroStat`, `ProcessStep`, `FooterLink`, `FooterColumn`, `WizardStepChange`, `WizardSubmit`, `MapMarker`, `ThemeChangeDetail`, `ThemeExportScope`, `ThemeExportFormat`, `CalculatorDetail`, `CalculatorShuffle`, `CartItem`, `CartTotals`, `ProductOptionGroup`, `ProductOption`, `ProductOptionsDetail`, `PromoResult`, `TrackerStep`, `Courier`, `PricingPlan`, `PlanFeature`, `FactItem`, `FabAction`, `CookieCategory`, `CookieConsentValue`, `LoanResult`, `ConversionDetail`, `CurriculumModule`, `Lesson`, `QuizQuestion`, `QuizResult`, `CommentItem`, `CommentUser`, `SeatZone`, `SeatRow`, `TicketType`, `WbElement`, `WbExportFormat`, `WbRoute`, `WbSide`, `WorldClockZone`, `StopwatchLap`, `SystemStatusItem`, `ActionSheetButton`, `ActionSheetResult`, `SlidingAction`, `SlidingSide`, `WheelColumn`, `WheelOption`, `NavChange`, `ScanResult`, `OnboardingSlide`.
