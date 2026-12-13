<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-rich-text>` — Editor de texto enriquecido

**Rich text editor** · *Editor de texto rico* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-rich-text.html

Editor de texto enriquecido ligero: negrita, cursiva, subrayado, tachado,
título, listas, cita y enlaces. El valor es HTML saneado (solo etiquetas
básicas, sin estilos ni scripts), también al pegar desde Word o la web.

Teclado: Ctrl/⌘ + B, I, U, E (código), K (enlace), Z, Y. En la barra, ← →
recorren los botones y Tab vuelve al texto. Atajos Markdown al empezar una
línea: `# ` título, `- ` o `* ` lista, `1. ` lista numerada, `> ` cita,
` ``` ` + Intro bloque de código y `---` + Intro separador.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `error` | `error` | `string` | — | Mensaje de error; activa aria-invalid. |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta la etiqueta visible. |
| `hint` | `hint` | `string` | — | Ayuda bajo el campo. |
| `label` | `label` | `string` | — | Etiqueta. |
| `markdown-shortcuts` | `markdownShortcuts` | `boolean` | `true` | Atajos Markdown al principio de línea (`# `, `- `, `1. `, `> `…). |
| `maxlength` | `maxlength` | `number` | — | Máximo de caracteres (de texto, sin etiquetas). Muestra contador. |
| `name` | `name` | `string` | — | Nombre para formularios (se envía el HTML saneado). |
| `placeholder` | `placeholder` | `string` | — | Texto cuando está vacío. |
| `readonly` | `readonly` | `boolean` | `false` | Solo lectura: muestra el contenido con formato, sin barra ni edición. |
| `required` | `required` | `boolean` | `false` | Obligatorio. |
| `rows` | `rows` | `number` | `6` | Altura mínima en líneas. |
| `toolbar` | `toolbar` | `string` | `'bold italic underline strike code \| heading bulletList numberedList quote codeBlock hr \| link clear \| undo redo'` | Herramientas, separadas por espacios; `\|` agrupa. |
| `value` | `value` | `string` | `''` | Contenido HTML. Se sanea al asignarlo. |
| `word-count` | `wordCount` | `boolean` | `false` | Muestra el número de palabras en el pie. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string` | Al salir del editor si el contenido cambió. |
| `samiInput` | `string` | En cada cambio; detalle: HTML saneado. |

## Usa por dentro

`sami-icon`, `sami-button`
