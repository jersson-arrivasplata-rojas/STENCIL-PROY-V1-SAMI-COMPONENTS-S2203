
<!-- Auto Generated Below -->


## Overview

Muestras de color de un grupo de tokens: el color y su valor en el tema claro y en el oscuro.
Lee los valores reales de la página, así que enseña también tu marca (applyBrand(), un tema
propio o tokens redefinidos) y se actualiza sola si cambian.
- `tokens`: nombres de variables CSS, como array, JSON o separados por comas.
- `themes="false"`: solo el valor del tema actual.

## Properties

| Property  | Attribute | Description                                                                       | Type                 | Default     |
| --------- | --------- | --------------------------------------------------------------------------------- | -------------------- | ----------- |
| `heading` | `heading` | Título del grupo («Superficies»).                                                 | `string`             | `undefined` |
| `themes`  | `themes`  | Muestra el valor del tema claro y el del oscuro (si no, solo el actual).          | `boolean`            | `true`      |
| `tokens`  | `tokens`  | Tokens a mostrar: `["--sami-bg","--sami-surface"]` o `--sami-bg, --sami-surface`. | `string \| string[]` | `[]`        |


## Methods

### `refresh() => Promise<void>`

Vuelve a leer los valores (p. ej. tras cambiar tokens desde JavaScript).

#### Returns

Type: `Promise<void>`




----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
