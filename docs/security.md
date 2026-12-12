# Seguridad

SAMI se diseñó para que quien usa una página hecha con él pueda confiar en ella. Esta guía explica qué hace la librería por su cuenta y qué te toca a ti como integrador.

> SAMI protege la **interfaz**: lo que se pinta, se pega o se importa en el navegador. La validación definitiva de los datos, la autenticación y la autorización siempre van en tu servidor.

## Lo que SAMI hace por ti

### Enlaces e imágenes

Los componentes que reciben una URL la pasan por `safeUrl()` antes de pintarla. Eso abarca `href`, `src`, `logo` y los elementos de menú, migas, tarjetas, navegación, mapa, calendario, pizarra…

| Se permite | Se bloquea |
|---|---|
| Rutas relativas (`/ruta`, `./x`, `../x`, `?q=1`, `#ancla`) | `javascript:` y `vbscript:` |
| `http:` y `https:` | `data:` (salvo imágenes, ver abajo) |
| `mailto:` y `tel:` | Cualquier otro esquema |
| En imágenes: `blob:` y `data:image/png`, `jpeg`, `gif`, `webp`, `avif`, `bmp` y `svg+xml` | Variantes escondidas con espacios, tabulaciones o caracteres de control (`java\tscript:`) |

Si una URL se bloquea, el elemento se pinta sin enlace en lugar de romperse.

Los enlaces con `target="_blank"` reciben `rel="noopener noreferrer"` de forma automática (`relFor()`). Así la página abierta no puede controlar la tuya ni saber de dónde viene el visitante.

### HTML enriquecido

`sami-rich-text` pasa el HTML por `sanitizeHtml()` tanto al recibir `value` como al pegar:

- Se analiza en un **documento inerte**: no se cargan imágenes ni se disparan eventos como `onerror`.
- Solo sobrevive una lista cerrada de etiquetas de formato: párrafos, títulos, listas, negrita, cursiva, código, citas y enlaces.
- Se eliminan **todos** los atributos.
- Se descartan con su contenido `script`, `style`, `iframe`, `object`, `embed`, `svg`, `math`, `template` y los formularios y sus campos.
- Los enlaces se rehacen con una URL segura y `rel="noopener noreferrer nofollow"`.

`sami-file-converter` lee los archivos HTML con `DOMParser`, que también es inerte, y solo extrae texto y estructura (títulos, párrafos, listas, tablas).

El resto de componentes pinta el texto como texto, nunca con `innerHTML`. Por ejemplo, `sami-code-snippet` muestra código sin ejecutarlo.

### Importaciones y almacenamiento

- **`sami-whiteboard`** valida todo lo que llega de un archivo JSON, del portapapeles, de `localStorage` o de la propiedad `value`:
  - descarta tipos desconocidos y propiedades ajenas;
  - convierte coordenadas a números finitos y acota textos (5000 caracteres), puntos y elementos (5000);
  - limpia colores (rechaza `url(…)`) y solo acepta imágenes seguras;
  - rechaza archivos de más de 20 MB antes de leerlos.
- **`sami-file-upload`** y **`sami-file-converter`** comprueban el tipo (`accept` o los formatos que sabe convertir) y el tamaño (`max-size-mb`) también al soltar archivos, no solo en el diálogo del sistema.
- **Exportación a CSV**: las celdas que empiezan con `=`, `+`, `-`, `@`, tabulación o retorno de carro se prefijan con `'`. Así Excel o LibreOffice no las ejecutan como fórmulas (*CSV injection*).
- **Exportación a XLSX**: un texto que empieza con `=` se escribe como fórmula a propósito, para los totales. Si exportas datos escritos por usuarios, límpialos antes o expórtalos a CSV.
- **`localStorage`** solo guarda preferencias de interfaz (tema, idioma, ancho de la barra lateral, columnas visibles, consentimiento de cookies…). Nunca guarda contraseñas, tokens ni datos personales.

### Formularios

| Campo | Protección |
|---|---|
| `sami-password-field` | `autocomplete="new-password"` o `"current-password"`, sin autocorrección ni mayúsculas automáticas, `maxlength` 128 por defecto. El botón «mostrar» no envía nada. El medidor de fortaleza se calcula en el navegador. |
| `sami-text-field` | `maxlength`, `minlength`, `pattern` y `autocomplete` nativos. Con `type="email"`, `url`, `tel` o `password`, apaga el corrector y las mayúsculas automáticas y elige el teclado móvil adecuado (`inputmode`). |
| `sami-otp-input` | `autocomplete="one-time-code"` (el móvil sugiere el SMS), solo dígitos si `type="numeric"` y `mask` para ocultar. |
| `sami-promo-code`, `sami-search-field`, `sami-command-palette`, `sami-chips-input` | `autocomplete="off"` y longitud acotada. |
| `sami-event-form` | El contador de caracteres lee el HTML en un documento inerte. |

### Sin código dinámico

SAMI no usa `eval`, `new Function`, `document.write` ni `insertAdjacentHTML`. Los iconos son SVG propios del paquete. Si registras iconos tuyos con `registerIcons()`, usa solo SVG de confianza: se insertan tal cual.

## Lo que te toca a ti

1. **Valida en el servidor.** `required`, `pattern` y `maxlength` mejoran la experiencia, pero un atacante puede saltárselos.
2. **Política de seguridad de contenidos (CSP).** Las demos usan esta CSP en `<meta>`, que puedes tomar como base:
   ```html
   <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' ws: wss:; worker-src 'self' blob:; frame-src 'self' blob: data:; object-src 'none'; base-uri 'self'; form-action 'self'" />
   ```
   - `style-src 'unsafe-inline'` es necesario: los componentes fijan anchos y colores con `style`.
   - `script-src 'unsafe-inline'` solo hace falta para el pequeño script que aplica el tema y el idioma antes de pintar. Si lo mueves a un archivo, quítalo.
   - `frame-src blob:` permite las vistas previas de PDF e impresión.
   - En producción, envía la CSP como cabecera HTTP. Las cabeceras admiten también `frame-ancestors 'none'` contra el *clickjacking*; en `<meta>` no funciona.
3. **Cabeceras recomendadas:** `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` y `Permissions-Policy` según lo que uses (cámara, micrófono…).
4. **Cookies:** `sami-cookie-consent` recoge el consentimiento, pero cargar o no los scripts de analítica depende de ti. Escucha `samiConsent`.
5. **Datos de ejemplo:** las demos usan solo datos ficticios (Norte Labs S.A.C., RUC 20999000123). No pegues datos reales de clientes en demos públicas.

## Comprobar

```bash
npx stencil test --spec   # incluye las pruebas de safeUrl, sanitizeHtml y sanitizeElements
```

Las pruebas de `src/utils/sanitize.spec.ts`, `src/utils/whiteboard-sanitize.spec.ts` y `src/components/organims/app-sidebar/test/app-sidebar.spec.ts` cubren:

- `javascript:`, `vbscript:` y `data:text/html`;
- variantes escondidas con caracteres de control;
- colores con `url()`;
- límites de tamaño.

## Avisar de un problema

Si encuentras una vulnerabilidad, no abras un *issue* público: escribe al mantenedor del paquete por el canal privado que indique el repositorio. Incluye los pasos para reproducirla.
