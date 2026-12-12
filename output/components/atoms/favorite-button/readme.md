# sami-favorite-button



<!-- Auto Generated Below -->


## Overview

Botón «Guardar en favoritos» (corazón). Es un botón de alternar
(`aria-pressed`): al marcarlo, el corazón se rellena con un pequeño latido.
`overlay` lo prepara para ir sobre una foto (fondo translúcido).

## Properties

| Property    | Attribute    | Description                                                                                  | Type                   | Default     |
| ----------- | ------------ | -------------------------------------------------------------------------------------------- | ---------------------- | ----------- |
| `disabled`  | `disabled`   |                                                                                              | `boolean`              | `false`     |
| `label`     | `label`      | Nombre accesible (p. ej. «Guardar Tour a Machu Picchu»). Por defecto «Guardar en favoritos». | `string`               | `undefined` |
| `overlay`   | `overlay`    | Estilo para ir encima de una imagen.                                                         | `boolean`              | `false`     |
| `pressed`   | `pressed`    | Marcado.                                                                                     | `boolean`              | `false`     |
| `showLabel` | `show-label` | Muestra el texto junto al icono («Guardar» / «Guardado»).                                    | `boolean`              | `false`     |
| `size`      | `size`       | Tamaño.                                                                                      | `"lg" \| "md" \| "sm"` | `'md'`      |


## Events

| Event        | Description                   | Type                   |
| ------------ | ----------------------------- | ---------------------- |
| `samiChange` | Al cambiar; detalle: marcado. | `CustomEvent<boolean>` |


## Dependencies

### Used by

 - [sami-listing-card](../../organims/listing-card)
 - [sami-store-card](../../organims/store-card)

### Graph
```mermaid
graph TD;
  sami-listing-card --> sami-favorite-button
  sami-store-card --> sami-favorite-button
  style sami-favorite-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
