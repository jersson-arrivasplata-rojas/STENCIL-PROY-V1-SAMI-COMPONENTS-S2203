# sami-image-zoom



<!-- Auto Generated Below -->


## Overview

Imagen de producto con lupa: al pasar el ratón amplía la zona bajo el cursor
y el botón «Ampliar» (o un clic) abre un visor a pantalla completa con zoom
(rueda, botones, doble clic, + / −), arrastre para moverse y flechas para
cambiar de foto. Con varias imágenes muestra miniaturas debajo o al lado.

## Properties

| Property  | Attribute  | Description                                                     | Type                            | Default     |
| --------- | ---------- | --------------------------------------------------------------- | ------------------------------- | ----------- |
| `alt`     | `alt`      | Texto alternativo de la imagen única.                           | `string`                        | `''`        |
| `images`  | `images`   | Varias imágenes: array o JSON `[{src, alt, zoomSrc?, thumb?}]`. | `ZoomImage[] \| string`         | `[]`        |
| `index`   | `index`    | Imagen visible.                                                 | `number`                        | `0`         |
| `label`   | `label`    | Etiqueta del conjunto (por ejemplo, el nombre del producto).    | `string`                        | `undefined` |
| `ratio`   | `ratio`    | Proporción del marco principal.                                 | `string`                        | `'1 / 1'`   |
| `src`     | `src`      | Imagen única (si no se usa `images`).                           | `string`                        | `undefined` |
| `thumbs`  | `thumbs`   | Posición de las miniaturas.                                     | `"bottom" \| "none" \| "start"` | `'bottom'`  |
| `zoom`    | `zoom`     | Aumento de la lupa al pasar el ratón (0 la desactiva).          | `number`                        | `2.5`       |
| `zoomSrc` | `zoom-src` | Versión grande de la imagen única.                              | `string`                        | `undefined` |


## Events

| Event        | Description                        | Type                  |
| ------------ | ---------------------------------- | --------------------- |
| `samiChange` | Cambio de imagen; detalle: índice. | `CustomEvent<number>` |
| `samiClose`  | Visor cerrado.                     | `CustomEvent<void>`   |
| `samiOpen`   | Visor abierto.                     | `CustomEvent<number>` |


## Methods

### `close() => Promise<void>`

Cierra el visor.

#### Returns

Type: `Promise<void>`



### `setZoom(scale: number) => Promise<void>`

Fija el zoom del visor (1–6).

#### Parameters

| Name    | Type     | Description |
| ------- | -------- | ----------- |
| `scale` | `number` |             |

#### Returns

Type: `Promise<void>`



### `show(index?: number) => Promise<void>`

Abre el visor a pantalla completa (opcionalmente en otra imagen).

#### Parameters

| Name    | Type     | Description |
| ------- | -------- | ----------- |
| `index` | `number` |             |

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-image-zoom --> sami-icon
  sami-image-zoom --> sami-button
  sami-button --> sami-icon
  style sami-image-zoom fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
