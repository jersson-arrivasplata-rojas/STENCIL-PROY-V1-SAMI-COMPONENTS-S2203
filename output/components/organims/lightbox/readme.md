# sami-lightbox



<!-- Auto Generated Below -->


## Overview

Galería de miniaturas que abre un visor a pantalla completa: flechas ←/→
(o deslizar en táctil) para pasar, Esc para cerrar. El foco queda atrapado
dentro y vuelve a la miniatura al cerrar.

## Properties

| Property     | Attribute     | Description                                                                    | Type                                    | Default       |
| ------------ | ------------- | ------------------------------------------------------------------------------ | --------------------------------------- | ------------- |
| `captions`   | `captions`    | Muestra el pie de foto (o el texto alternativo) sobre cada miniatura.          | `boolean`                               | `false`       |
| `columns`    | `columns`     | Columnas de la galería de miniaturas (0 = automático por ancho).               | `number`                                | `0`           |
| `images`     | `images`      | Imágenes: array o JSON `[{ "src": "…", "alt": "…", "caption": "…" }]`.         | `LightboxImage[] \| string`             | `[]`          |
| `label`      | `label`       | Nombre accesible de la galería.                                                | `string`                                | `undefined`   |
| `max`        | `max`         | Máximo de miniaturas visibles; la última muestra «+N» y abre el visor en ella. | `number`                                | `0`           |
| `ratio`      | `ratio`       | Proporción de las miniaturas.                                                  | `"landscape" \| "portrait" \| "square"` | `'landscape'` |
| `viewerOnly` | `viewer-only` | Oculta la galería y usa solo el visor (ábrelo con `show(index)`).              | `boolean`                               | `false`       |


## Events

| Event        | Description                                             | Type                  |
| ------------ | ------------------------------------------------------- | --------------------- |
| `samiChange` | Se emite al cambiar de imagen o abrir; detalle: índice. | `CustomEvent<number>` |
| `samiClose`  | Se emite al cerrar.                                     | `CustomEvent<void>`   |


## Methods

### `close() => Promise<void>`

Cierra el visor.

#### Returns

Type: `Promise<void>`



### `show(index?: number) => Promise<void>`

Abre el visor en la imagen `index`.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-lightbox --> sami-icon
  style sami-lightbox fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
