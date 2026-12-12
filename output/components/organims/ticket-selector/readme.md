# sami-ticket-selector



<!-- Auto Generated Below -->


## Overview

Selector de entradas por tipo (general, VIP, preferencial, preventa):
precio, cargo por servicio, entradas restantes, agotado o próximamente,
cantidad con − y +, máximo por compra y total con cargos. El botón emite
`samiCheckout` con las líneas elegidas.

## Properties

| Property        | Attribute        | Description                                   | Type                                 | Default     |
| --------------- | ---------------- | --------------------------------------------- | ------------------------------------ | ----------- |
| `checkoutLabel` | `checkout-label` | Texto del botón (vacío: sin botón).           | `string`                             | `undefined` |
| `currency`      | `currency`       | Moneda ISO 4217.                              | `string`                             | `'PEN'`     |
| `fewThreshold`  | `few-threshold`  | Muestra «Quedan N» por debajo de este número. | `number`                             | `20`        |
| `heading`       | `heading`        | Título.                                       | `string`                             | `undefined` |
| `maxTotal`      | `max-total`      | Máximo de entradas por compra (todas juntas). | `number`                             | `10`        |
| `tickets`       | `tickets`        | Tipos de entrada (array o JSON).              | `TicketType[] \| string`             | `[]`        |
| `value`         | `value`          | Cantidades: `{ id: n }` (objeto o JSON).      | `string \| { [x: string]: number; }` | `{}`        |


## Events

| Event          | Description            | Type                                                                                                 |
| -------------- | ---------------------- | ---------------------------------------------------------------------------------------------------- |
| `samiChange`   | Al cambiar cantidades. | `CustomEvent<{ value: Record<string, number>; lines: TicketLine[]; total: number; count: number; }>` |
| `samiCheckout` | Al pulsar el botón.    | `CustomEvent<{ value: Record<string, number>; lines: TicketLine[]; total: number; count: number; }>` |


## Dependencies

### Depends on

- [sami-quantity-stepper](../../atoms/quantity-stepper)
- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-ticket-selector --> sami-quantity-stepper
  sami-ticket-selector --> sami-icon
  sami-ticket-selector --> sami-button
  sami-quantity-stepper --> sami-icon
  sami-button --> sami-icon
  style sami-ticket-selector fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
