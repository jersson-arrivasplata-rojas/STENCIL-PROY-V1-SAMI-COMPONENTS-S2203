# Seguridad

SAMI protege la **interfaz** (lo que se pinta, se pega o se importa en el navegador). La validación definitiva, la autenticación y la autorización van siempre en el servidor.

## Lo que SAMI ya hace (no lo reimplementes)

- **URLs:** toda prop que recibe una URL (`href`, `src`, `logo`, ítems de menú, migas, tarjetas, mapa…) pasa por `safeUrl()`. Permite rutas relativas, `http(s)`, `mailto:`, `tel:` y, en imágenes, `blob:` y `data:image/…`. Bloquea `javascript:`, `vbscript:`, `data:` no gráfico y variantes con caracteres de control. Si se bloquea, el elemento se pinta sin enlace.
- **`target="_blank"`** recibe `rel="noopener noreferrer"` (`relFor()`).
- **HTML enriquecido:** `sami-rich-text` limpia con `sanitizeHtml()` (documento inerte, lista cerrada de etiquetas, sin atributos, sin `script`/`style`/`iframe`/`svg`/formularios).
- **Texto como texto:** el resto de componentes no usa `innerHTML`; `sami-code-snippet` muestra código sin ejecutarlo.
- **Archivos:** `sami-file-upload` y `sami-file-converter` comprueban tipo (`accept`) y tamaño (`max-size-mb`) también al soltar; `sami-whiteboard` valida todo lo importado.
- **CSV:** las celdas que empiezan por `=`, `+`, `-`, `@` se prefijan con `'` (sin inyección de fórmulas).
- **Campos:** `sami-password-field` (`autocomplete` correcto, sin autocorrección, `maxlength` 128), `sami-otp-input` (`one-time-code`), `sami-text-field` con `type="email|url|tel"` elige teclado y apaga el corrector.
- **Sin código dinámico:** nada de `eval`, `new Function` ni `document.write`.
- **`localStorage`** solo guarda preferencias de interfaz.

## Reglas para el código que escribas

1. **Nunca** pongas datos de usuarios con `innerHTML`, `insertAdjacentHTML`, `v-html`, `dangerouslySetInnerHTML` o `[innerHTML]`. Si de verdad necesitas mostrar HTML con formato (de un CMS, de Markdown): `el.innerHTML = sanitizeHtml(html)` dentro de un contenedor con la clase `sami-prose`. Para que la persona lo escriba: `sami-rich-text`.
2. URLs que vienen de datos (perfiles, CMS, parámetros): pásalas por `safeUrl(url)` antes de usarlas fuera de un componente SAMI.
3. JSON en atributos: genéralo con `JSON.stringify` y escápalo con el mecanismo de tu plantilla (no concatenes cadenas). En plantillas de servidor, prefiere asignar la propiedad por JS.
4. Valida otra vez en el servidor: `required`, `pattern` y `maxlength` son ayuda de interfaz.
5. `registerIcons()` inserta el SVG tal cual: solo iconos de confianza, nunca SVG de usuarios.
6. XLSX: un texto que empieza por `=` se escribe como fórmula. Si exportas datos escritos por usuarios, usa CSV o límpialos.
7. `sami-cookie-consent` solo recoge el consentimiento: carga la analítica tú, al recibir `samiConsent`.
8. En demos y ejemplos, datos ficticios (nunca clientes reales).

## CSP

Base que funciona con SAMI (envíala como cabecera HTTP en producción):

```text
default-src 'self'; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; font-src 'self' data:;
connect-src 'self' ws: wss:; worker-src 'self' blob:; frame-src 'self' blob: data:;
object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
```

- `style-src 'unsafe-inline'` es necesario (los componentes fijan anchos y colores con `style`).
- `script-src 'unsafe-inline'` solo para el pequeño script de tema/idioma en `<head>`; si lo mueves a un archivo, quítalo.
- Con CDN, añade su origen (`https://unpkg.com`) a `script-src` y `style-src`.
- `applyBrand()` / `applyTheme()` aceptan `{ nonce }`; o genera el CSS con `brandCss()` / `themeCss()` y ponlo en tu hoja.
- `frame-src blob:` permite vistas previas de PDF e impresión.

Cabeceras recomendadas: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` y `Permissions-Policy` según lo que uses (cámara para `sami-barcode-scanner`, etc.).
