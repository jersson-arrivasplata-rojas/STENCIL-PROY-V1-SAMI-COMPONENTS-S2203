<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-code-snippet>` — Bloque de código

**Code block** · *Bloco de código* · Categoría: Documentos y exportación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-code-snippet.html

Cuadro de código para copiar y pegar: «Cómo usarlo» en la documentación,
la galería y las demos. Resalta HTML, JS/TS, CSS, JSON y comandos sin usar
`innerHTML` (el código se pinta siempre como texto).

El código sale de `code` o de hijos `<script type="text/plain">` (uno por
pestaña, con `data-label` y `data-language`): así el HTML de ejemplo se escribe
tal cual, sin escapar, y no se ejecuta ni se pinta.

```html
<sami-code-snippet>
  <script type="text/plain" data-language="html">
    <sami-button label="Guardar"></sami-button>
  </script>
</sami-code-snippet>
```

Dentro de esos `<script>`, escribe `<\/script>` para mostrar un cierre de script.

Con `collapsible` va plegado en un `<details>` (por defecto en la galería).

Como ventana de editor (portadas de portafolio, tutoriales): `hide-heading`
quita la cabecera y deja las pestañas de archivo; `runnable` añade «Ejecutar»,
que emite `samiRun` y muestra el panel de salida (`slot="output"`).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `code` | `code` | `string` | — | Código (si no se usan hijos `<script type="text/plain">`). |
| `collapsible` | `collapsible` | `boolean` | `false` | Plegable (`<details>`). |
| `format` | `format` | `boolean` | `false` | Ordena el HTML (una etiqueta por línea): útil con HTML generado por código. |
| `heading` | `heading` | `string` | — | Título. Por defecto «Cómo usarlo». |
| `hide-heading` | `hideHeading` | `boolean` | `false` | Sin cabecera: solo la barra (lenguaje o pestañas de archivo) y el código. |
| `language` | `language` | `string` | `'html'` | Lenguaje de `code`. |
| `line-numbers` | `lineNumbers` | `boolean` | `false` | Números de línea. |
| `max-height` | `maxHeight` | `string` | `'360px'` | Alto máximo del código antes de desplazarse (CSS). |
| `open` | `open` | `boolean` | `false` | Abierto, si es plegable. |
| `output-label` | `outputLabel` | `string` | — | Título del panel de salida. Por defecto «Salida». |
| `output-open` | `outputOpen` | `boolean` | `false` | Panel de salida visible. |
| `run-label` | `runLabel` | `string` | — | Texto del botón de ejecutar. Por defecto «Ejecutar». |
| `runnable` | `runnable` | `boolean` | `false` | Muestra el botón «Ejecutar» (emite `samiRun` y abre la salida). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiCopy` | `string` | Al copiar; detalle: el código copiado. |
| `samiRun` | `CodeSource` | Al pulsar «Ejecutar»; detalle: pestaña visible (`label`, `language`, `code`). |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-code-snippet')`.

| Método | Firma | Descripción |
|---|---|---|
| `getCode` | `getCode() => Promise<string>` | Código de la pestaña visible. |
| `refresh` | `refresh() => Promise<void>` | Vuelve a leer los `<script type="text/plain">` hijos (si cambian). |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | The default slot |
| `output` | Resultado que aparece al pulsar «Ejecutar» (o desde el inicio con `output-open`). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `CodeSource`

```ts
export interface CodeSource {
  /** Nombre de la pestaña («HTML», «JavaScript», «React»…). */
  label: string;
  /** Lenguaje para el resaltado: html, js, ts, css, json, shell o text. */
  language: string;
  code: string;
}
```

## Usa por dentro

`sami-icon`, `sami-copy-button`
