# sami-price-breakdown



<!-- Auto Generated Below -->


## Overview

Desglose de precio: líneas (precio × noches, tasas, descuentos, comisiones)
y total. Para la columna de reserva, el resumen del pago o el detalle de
cómo se reparte un cobro (adelanto, saldo pendiente…).
El total se calcula sumando las líneas que no son `info` (o se fija con `total`).

## Properties

| Property      | Attribute     | Description                                                         | Type                    | Default     |
| ------------- | ------------- | ------------------------------------------------------------------- | ----------------------- | ----------- |
| `collapsible` | `collapsible` | Las líneas se pliegan tras «Ver desglose» (el total siempre se ve). | `boolean`               | `false`     |
| `currency`    | `currency`    | Moneda (ISO 4217).                                                  | `string`                | `'PEN'`     |
| `dueAmount`   | `due-amount`  | Importe de la línea destacada.                                      | `number`                | `undefined` |
| `dueLabel`    | `due-label`   | Línea destacada tras el total («Pagas hoy», «Saldo pendiente»).     | `string`                | `undefined` |
| `heading`     | `heading`     | Título sobre las líneas.                                            | `string`                | `undefined` |
| `lines`       | `lines`       | Líneas (array o JSON).                                              | `PriceLine[] \| string` | `[]`        |
| `total`       | `total`       | Total (por defecto, la suma).                                       | `number`                | `undefined` |
| `totalLabel`  | `total-label` | Etiqueta del total.                                                 | `string`                | `undefined` |


## Slots

| Slot | Description                 |
| ---- | --------------------------- |
|      | Nota o botón bajo el total. |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-price-breakdown --> sami-icon
  style sami-price-breakdown fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
