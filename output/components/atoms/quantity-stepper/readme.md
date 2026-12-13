# sami-quantity-stepper



<!-- Auto Generated Below -->


## Overview

Cantidad con − y + para carritos, menús y entradas. Con `collapsible`
(por defecto) y cantidad 0 se ve como un botón «Agregar»; al pulsarlo pasa a
− 1 +, y en 1 el − se convierte en papelera. El foco sigue al control que
aparece, para no perderse con teclado.

## Properties

| Property      | Attribute     | Description                                                                        | Type                   | Default     |
| ------------- | ------------- | ---------------------------------------------------------------------------------- | ---------------------- | ----------- |
| `addLabel`    | `add-label`   | Texto del botón de agregar.                                                        | `string`               | `undefined` |
| `collapsible` | `collapsible` | Con cantidad 0 muestra un botón «Agregar» en lugar de − 0 +.                       | `boolean`              | `true`      |
| `disabled`    | `disabled`    | Deshabilitado (p. ej. producto agotado).                                           | `boolean`              | `false`     |
| `label`       | `label`       | Nombre accesible del grupo (por defecto «Cantidad de …» con `name`, o «Cantidad»). | `string`               | `undefined` |
| `max`         | `max`         | Máximo.                                                                            | `number`               | `99`        |
| `min`         | `min`         | Mínimo (con `collapsible`, 0 muestra el botón «Agregar»).                          | `number`               | `0`         |
| `name`        | `name`        | Nombre del producto, para los nombres accesibles («Quitar un Lomo saltado»).       | `string`               | `undefined` |
| `size`        | `size`        | Tamaño.                                                                            | `"md" \| "sm"`         | `'md'`      |
| `step`        | `step`        | Paso de cada pulsación.                                                            | `number`               | `1`         |
| `value`       | `value`       | Cantidad actual.                                                                   | `number`               | `0`         |
| `variant`     | `variant`     | `solid`: botón de acento; `outline`: borde.                                        | `"outline" \| "solid"` | `'solid'`   |


## Events

| Event        | Description             | Type                  |
| ------------ | ----------------------- | --------------------- |
| `samiChange` | Al cambiar la cantidad. | `CustomEvent<number>` |


## Methods

### `setFocus() => Promise<void>`

Lleva el foco al control visible.

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [sami-cart](../../organims/cart)
 - [sami-pricing](../../organims/pricing)
 - [sami-product-card](../../organims/product-card)
 - [sami-product-options](../../organims/product-options)
 - [sami-ticket-selector](../../organims/ticket-selector)

### Depends on

- [sami-icon](../icon)

### Graph
```mermaid
graph TD;
  sami-quantity-stepper --> sami-icon
  sami-cart --> sami-quantity-stepper
  sami-pricing --> sami-quantity-stepper
  sami-product-card --> sami-quantity-stepper
  sami-product-options --> sami-quantity-stepper
  sami-ticket-selector --> sami-quantity-stepper
  style sami-quantity-stepper fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
