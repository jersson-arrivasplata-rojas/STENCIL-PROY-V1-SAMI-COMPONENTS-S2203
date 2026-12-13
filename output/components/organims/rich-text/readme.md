# sami-rich-text



<!-- Auto Generated Below -->


## Overview

Editor de texto enriquecido ligero: negrita, cursiva, subrayado, tachado,
título, listas, cita y enlaces. El valor es HTML saneado (solo etiquetas
básicas, sin estilos ni scripts), también al pegar desde Word o la web.

Teclado: Ctrl/⌘ + B, I, U, E (código), K (enlace), Z, Y. En la barra, ← →
recorren los botones y Tab vuelve al texto. Atajos Markdown al empezar una
línea: `# ` título, `- ` o `* ` lista, `1. ` lista numerada, `> ` cita,
` ``` ` + Intro bloque de código y `---` + Intro separador.

## Properties

| Property            | Attribute            | Description                                                           | Type      | Default                                                                                                                |
| ------------------- | -------------------- | --------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------- |
| `disabled`          | `disabled`           | Deshabilitado.                                                        | `boolean` | `false`                                                                                                                |
| `error`             | `error`              | Mensaje de error; activa aria-invalid.                                | `string`  | `undefined`                                                                                                            |
| `hideLabel`         | `hide-label`         | Oculta la etiqueta visible.                                           | `boolean` | `false`                                                                                                                |
| `hint`              | `hint`               | Ayuda bajo el campo.                                                  | `string`  | `undefined`                                                                                                            |
| `label`             | `label`              | Etiqueta.                                                             | `string`  | `undefined`                                                                                                            |
| `markdownShortcuts` | `markdown-shortcuts` | Atajos Markdown al principio de línea (`# `, `- `, `1. `, `> `…).     | `boolean` | `true`                                                                                                                 |
| `maxlength`         | `maxlength`          | Máximo de caracteres (de texto, sin etiquetas). Muestra contador.     | `number`  | `undefined`                                                                                                            |
| `name`              | `name`               | Nombre para formularios (se envía el HTML saneado).                   | `string`  | `undefined`                                                                                                            |
| `placeholder`       | `placeholder`        | Texto cuando está vacío.                                              | `string`  | `undefined`                                                                                                            |
| `readonly`          | `readonly`           | Solo lectura: muestra el contenido con formato, sin barra ni edición. | `boolean` | `false`                                                                                                                |
| `required`          | `required`           | Obligatorio.                                                          | `boolean` | `false`                                                                                                                |
| `rows`              | `rows`               | Altura mínima en líneas.                                              | `number`  | `6`                                                                                                                    |
| `toolbar`           | `toolbar`            | Herramientas, separadas por espacios; `\|` agrupa.                    | `string`  | `'bold italic underline strike code \| heading bulletList numberedList quote codeBlock hr \| link clear \| undo redo'` |
| `value`             | `value`              | Contenido HTML. Se sanea al asignarlo.                                | `string`  | `''`                                                                                                                   |
| `wordCount`         | `word-count`         | Muestra el número de palabras en el pie.                              | `boolean` | `false`                                                                                                                |


## Events

| Event        | Description                                 | Type                  |
| ------------ | ------------------------------------------- | --------------------- |
| `samiChange` | Al salir del editor si el contenido cambió. | `CustomEvent<string>` |
| `samiInput`  | En cada cambio; detalle: HTML saneado.      | `CustomEvent<string>` |


## Dependencies

### Used by

 - [sami-event-form](../event-form)

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-rich-text --> sami-icon
  sami-rich-text --> sami-button
  sami-button --> sami-icon
  sami-event-form --> sami-rich-text
  style sami-rich-text fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
