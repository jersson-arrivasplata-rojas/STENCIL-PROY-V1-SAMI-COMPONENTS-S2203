# sami-product-card



<!-- Auto Generated Below -->


## Overview

Tarjeta de producto para menús, tiendas y ofertas: foto, nombre,
descripción, precio con precio anterior y % de descuento, etiquetas
(vegetariano, picante…), vendidos, fin de la oferta y modos de entrega.
La acción puede ser un selector de cantidad (`action="stepper"`), un botón
o ninguna. Con `openable` (o `href`) toda la tarjeta abre el detalle.

## Properties

| Property               | Attribute      | Description                                                                                     | Type                              | Default      |
| ---------------------- | -------------- | ----------------------------------------------------------------------------------------------- | --------------------------------- | ------------ |
| `action`               | `action`       | Acción: selector de cantidad, botón o ninguna.                                                  | `"button" \| "none" \| "stepper"` | `'stepper'`  |
| `actionLabel`          | `action-label` | Texto del botón (con `action="button"`) o del «Agregar» del selector.                           | `string`                          | `undefined`  |
| `badge`                | `badge`        | Insignia sobre la foto («Más vendido», «Nuevo»).                                                | `string`                          | `undefined`  |
| `currency`             | `currency`     | Moneda ISO 4217.                                                                                | `string`                          | `'PEN'`      |
| `description`          | `description`  | Descripción corta (se corta a 2 líneas).                                                        | `string`                          | `undefined`  |
| `endsAt`               | `ends-at`      | Fin de la oferta (fecha ISO): muestra la cuenta atrás.                                          | `string`                          | `undefined`  |
| `fulfilment`           | `fulfilment`   | Modos de entrega: `delivery`, `pickup`, `local` (array o lista).                                | `Fulfilment[] \| string`          | `[]`         |
| `heading` _(required)_ | `heading`      | Nombre del producto.                                                                            | `string`                          | `undefined`  |
| `href`                 | `href`         | Enlace al detalle.                                                                              | `string`                          | `undefined`  |
| `image`                | `image`        | Foto.                                                                                           | `string`                          | `undefined`  |
| `imageAlt`             | `image-alt`    | Texto alternativo de la foto (por defecto, vacío: la foto es decorativa).                       | `string`                          | `''`         |
| `layout`               | `layout`       | `vertical` (foto arriba) u `horizontal` (texto a la izquierda y foto a la derecha, para menús). | `"horizontal" \| "vertical"`      | `'vertical'` |
| `maxQuantity`          | `max-quantity` | Máximo por pedido.                                                                              | `number`                          | `20`         |
| `merchant`             | `merchant`     | Negocio o marca, encima del nombre.                                                             | `string`                          | `undefined`  |
| `notifyLabel`          | `notify-label` | Agotado: muestra este botón («Avísame») en lugar de la acción y emite `samiNotify`.             | `string`                          | `undefined`  |
| `oldPrice`             | `old-price`    | Precio anterior (tachado). Calcula el % de descuento.                                           | `number`                          | `undefined`  |
| `openable`             | `openable`     | Toda la tarjeta emite `samiOpen` (p. ej. para abrir las opciones en un modal).                  | `boolean`                         | `false`      |
| `price`                | `price`        | Precio actual.                                                                                  | `number`                          | `undefined`  |
| `priceFrom`            | `price-from`   | Antepone «Desde» al precio.                                                                     | `boolean`                         | `false`      |
| `quantity`             | `quantity`     | Cantidad en el carrito.                                                                         | `number`                          | `0`          |
| `rating`               | `rating`       | Valoración (0–5).                                                                               | `number`                          | `undefined`  |
| `ratingCount`          | `rating-count` | Número de valoraciones.                                                                         | `number`                          | `undefined`  |
| `soldCount`            | `sold-count`   | Unidades vendidas.                                                                              | `number`                          | `undefined`  |
| `soldOut`              | `sold-out`     | Agotado: atenúa la tarjeta y desactiva la acción.                                               | `boolean`                         | `false`      |
| `tags`                 | `tags`         | Etiquetas (array o lista separada por comas).                                                   | `string \| string[]`              | `[]`         |


## Events

| Event                | Description                                             | Type                                 |
| -------------------- | ------------------------------------------------------- | ------------------------------------ |
| `samiAdd`            | Al pulsar el botón (`action="button"`).                 | `CustomEvent<void>`                  |
| `samiNotify`         | Al pedir aviso de un producto agotado (`notify-label`). | `CustomEvent<void>`                  |
| `samiOpen`           | Al pulsar la tarjeta (con `openable`).                  | `CustomEvent<void>`                  |
| `samiQuantityChange` | Al cambiar la cantidad con el selector.                 | `CustomEvent<{ quantity: number; }>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)
- [sami-quantity-stepper](../../atoms/quantity-stepper)

### Graph
```mermaid
graph TD;
  sami-product-card --> sami-icon
  sami-product-card --> sami-button
  sami-product-card --> sami-quantity-stepper
  sami-button --> sami-icon
  sami-quantity-stepper --> sami-icon
  style sami-product-card fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
