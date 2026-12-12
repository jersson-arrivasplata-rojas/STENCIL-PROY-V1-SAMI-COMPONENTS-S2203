# sami-product-options



<!-- Auto Generated Below -->


## Overview

Opciones de un producto (tamaño, acompañamientos, extras): grupos
obligatorios u opcionales con mínimo y máximo, precio adicional por
opción, cantidad, instrucciones especiales y total. Al enviar comprueba los
grupos obligatorios y lleva el foco al primero que falte.

## Properties

| Property       | Attribute       | Description                                                   | Type                                                 | Default     |
| -------------- | --------------- | ------------------------------------------------------------- | ---------------------------------------------------- | ----------- |
| `basePrice`    | `base-price`    | Precio base del producto.                                     | `number`                                             | `0`         |
| `currency`     | `currency`      | Moneda ISO 4217.                                              | `string`                                             | `'PEN'`     |
| `groups`       | `groups`        | Grupos (array o JSON).                                        | `ProductOptionGroup[] \| string`                     | `[]`        |
| `maxQuantity`  | `max-quantity`  | Máximo del producto por pedido.                               | `number`                                             | `20`        |
| `notes`        | `notes`         | Instrucciones especiales.                                     | `string`                                             | `''`        |
| `quantity`     | `quantity`      | Cantidad del producto.                                        | `number`                                             | `1`         |
| `showNotes`    | `show-notes`    | Muestra el campo de instrucciones especiales.                 | `boolean`                                            | `true`      |
| `showQuantity` | `show-quantity` | Muestra el selector de cantidad.                              | `boolean`                                            | `true`      |
| `showSubmit`   | `show-submit`   | Muestra el botón de enviar con el total.                      | `boolean`                                            | `true`      |
| `submitLabel`  | `submit-label`  | Texto del botón (`{n}` = cantidad, `{total}` = total).        | `string`                                             | `undefined` |
| `value`        | `value`         | Selección: `{ grupo: { opción: cantidad } }` (objeto o JSON). | `string \| { [x: string]: Record<string, number>; }` | `{}`        |


## Events

| Event        | Description                                | Type                                |
| ------------ | ------------------------------------------ | ----------------------------------- |
| `samiChange` | Al cambiar cualquier elección.             | `CustomEvent<ProductOptionsDetail>` |
| `samiSubmit` | Al enviar con todo lo obligatorio elegido. | `CustomEvent<ProductOptionsDetail>` |


## Methods

### `getDetail() => Promise<ProductOptionsDetail>`

Datos actuales (selección, total, resumen).

#### Returns

Type: `Promise<ProductOptionsDetail>`



### `validate() => Promise<boolean>`

Comprueba los grupos obligatorios; si falta alguno, muestra los errores y lleva el foco al primero.

#### Returns

Type: `Promise<boolean>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-quantity-stepper](../../atoms/quantity-stepper)
- [sami-textarea](../../atoms/fields/textarea)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-product-options --> sami-icon
  sami-product-options --> sami-quantity-stepper
  sami-product-options --> sami-textarea
  sami-product-options --> sami-button
  sami-quantity-stepper --> sami-icon
  sami-textarea --> sami-icon
  sami-button --> sami-icon
  style sami-product-options fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
