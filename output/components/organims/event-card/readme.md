# sami-event-card



<!-- Auto Generated Below -->


## Overview

Tarjeta de evento (concierto, teatro, deporte, taller): foto con el bloque
de fecha, categoría, título, lugar y ciudad, hora, «+N fechas», precio
desde y estado (agotado, últimas entradas, nuevo, cancelado,
reprogramado).

## Properties

| Property               | Attribute    | Description                          | Type                                                                       | Default       |
| ---------------------- | ------------ | ------------------------------------ | -------------------------------------------------------------------------- | ------------- |
| `category`             | `category`   | Categoría.                           | `string`                                                                   | `undefined`   |
| `city`                 | `city`       | Ciudad.                              | `string`                                                                   | `undefined`   |
| `currency`             | `currency`   | Moneda ISO 4217.                     | `string`                                                                   | `'PEN'`       |
| `date` _(required)_    | `date`       | Fecha y hora de inicio (ISO).        | `string`                                                                   | `undefined`   |
| `heading` _(required)_ | `heading`    | Nombre del evento.                   | `string`                                                                   | `undefined`   |
| `href`                 | `href`       | Enlace.                              | `string`                                                                   | `undefined`   |
| `image`                | `image`      | Foto.                                | `string`                                                                   | `undefined`   |
| `layout`               | `layout`     | `vertical` u `horizontal`.           | `"horizontal" \| "vertical"`                                               | `'vertical'`  |
| `moreDates`            | `more-dates` | Funciones adicionales («+3 fechas»). | `number`                                                                   | `0`           |
| `priceFrom`            | `price-from` | Precio desde.                        | `number`                                                                   | `undefined`   |
| `status`               | `status`     | Estado.                              | `"available" \| "cancelled" \| "few" \| "new" \| "postponed" \| "soldout"` | `'available'` |
| `venue`                | `venue`      | Lugar.                               | `string`                                                                   | `undefined`   |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-event-card --> sami-icon
  style sami-event-card fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
