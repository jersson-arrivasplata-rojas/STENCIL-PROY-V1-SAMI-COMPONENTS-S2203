
<!-- Auto Generated Below -->


## Overview

Una escala del sistema de diseño dibujada con sus propios tokens: tamaños de letra (con un
texto de muestra), espacios (barras), radios o sombras (casillas). Lee los valores de la
página, así que enseña también tu tema y se actualiza si cambia.
- `kind`: text, space, radius o shadow. Sin `tokens`, la escala de SAMI.
- `tokens`: tus propios tokens (array, JSON o separados por comas), p. ej. `--mi-espacio-1, …`.

## Properties

| Property | Attribute | Description                                               | Type                                        | Default     |
| -------- | --------- | --------------------------------------------------------- | ------------------------------------------- | ----------- |
| `kind`   | `kind`    | Qué escala dibuja.                                        | `"radius" \| "shadow" \| "space" \| "text"` | `'space'`   |
| `label`  | `label`   | Nombre accesible de la lista.                             | `string`                                    | `undefined` |
| `sample` | `sample`  | Texto de muestra de la escala de letra.                   | `string`                                    | `'Aa'`      |
| `tokens` | `tokens`  | Tokens propios; si se omite, los de SAMI para ese `kind`. | `string \| string[]`                        | `undefined` |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
