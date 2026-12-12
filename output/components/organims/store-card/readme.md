# sami-store-card



<!-- Auto Generated Below -->


## Overview

Tarjeta de restaurante o tienda para apps de pedidos: portada, logo,
nombre, tipo de cocina, valoración, tiempo de entrega, costo de envío
(o «Envío gratis»), pedido mínimo, distancia y promoción. `status`
marca el local cerrado («Abre a las 18:00»), en pausa u ocupado.

## Properties

| Property               | Attribute       | Description                                                             | Type                                       | Default      |
| ---------------------- | --------------- | ----------------------------------------------------------------------- | ------------------------------------------ | ------------ |
| `cuisine`              | `cuisine`       | Tipo de cocina o rubro («Peruana · Ceviches»).                          | `string`                                   | `undefined`  |
| `currency`             | `currency`      | Moneda ISO 4217.                                                        | `string`                                   | `'PEN'`      |
| `deliveryFee`          | `delivery-fee`  | Costo de envío; 0 muestra «Envío gratis».                               | `number`                                   | `undefined`  |
| `deliveryTime`         | `delivery-time` | Tiempo de entrega («25–35 min»).                                        | `string`                                   | `undefined`  |
| `distance`             | `distance`      | Distancia («1,2 km»).                                                   | `string`                                   | `undefined`  |
| `favorite`             | `favorite`      | Guardado en favoritos.                                                  | `boolean`                                  | `false`      |
| `heading` _(required)_ | `heading`       | Nombre del local.                                                       | `string`                                   | `undefined`  |
| `hideFavorite`         | `hide-favorite` | Oculta el botón de favorito.                                            | `boolean`                                  | `false`      |
| `href`                 | `href`          | Enlace a la tienda.                                                     | `string`                                   | `undefined`  |
| `image`                | `image`         | Foto de portada.                                                        | `string`                                   | `undefined`  |
| `layout`               | `layout`        | `vertical` (portada arriba) u `horizontal` (fila compacta para listas). | `"horizontal" \| "vertical"`               | `'vertical'` |
| `logo`                 | `logo`          | Logo (si falta, iniciales).                                             | `string`                                   | `undefined`  |
| `minOrder`             | `min-order`     | Pedido mínimo.                                                          | `number`                                   | `undefined`  |
| `opensAt`              | `opens-at`      | Hora de apertura, con `status="closed"`.                                | `string`                                   | `undefined`  |
| `promo`                | `promo`         | Promoción destacada («-20 % en ceviches»).                              | `string`                                   | `undefined`  |
| `rating`               | `rating`        | Valoración (0–5).                                                       | `number`                                   | `undefined`  |
| `ratingCount`          | `rating-count`  | Número de valoraciones.                                                 | `number`                                   | `undefined`  |
| `status`               | `status`        | Estado del local.                                                       | `"busy" \| "closed" \| "open" \| "paused"` | `'open'`     |


## Events

| Event          | Description                     | Type                                  |
| -------------- | ------------------------------- | ------------------------------------- |
| `samiFavorite` | Al marcar o desmarcar favorito. | `CustomEvent<{ favorite: boolean; }>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-favorite-button](../../atoms/favorite-button)

### Graph
```mermaid
graph TD;
  sami-store-card --> sami-icon
  sami-store-card --> sami-favorite-button
  style sami-store-card fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
