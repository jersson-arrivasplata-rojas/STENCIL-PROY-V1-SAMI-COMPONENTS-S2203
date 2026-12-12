# sami-order-tracker



<!-- Auto Generated Below -->


## Overview

Seguimiento de un pedido o envío: hora estimada de llegada, barra por
etapas, lista de pasos con su hora y tarjeta del repartidor con llamar y
escribir. `status="cancelled"` lo marca como cancelado. Cada cambio de paso
se anuncia a los lectores de pantalla.

## Properties

| Property   | Attribute   | Description                                                                                     | Type                      | Default      |
| ---------- | ----------- | ----------------------------------------------------------------------------------------------- | ------------------------- | ------------ |
| `courier`  | `courier`   | Repartidor (objeto o JSON).                                                                     | `Courier \| string`       | `undefined`  |
| `current`  | `current`   | Clave del paso actual.                                                                          | `string`                  | `'received'` |
| `eta`      | `eta`       | Llegada estimada («12:40 – 12:50» o «15–25 min»).                                               | `string`                  | `undefined`  |
| `etaLabel` | `eta-label` | Rótulo de la llegada estimada.                                                                  | `string`                  | `undefined`  |
| `heading`  | `heading`   | Título (por defecto, el paso actual).                                                           | `string`                  | `undefined`  |
| `orderId`  | `order-id`  | Número de pedido.                                                                               | `string`                  | `undefined`  |
| `status`   | `status`    | Estado general.                                                                                 | `"active" \| "cancelled"` | `'active'`   |
| `steps`    | `steps`     | Pasos (array o JSON). Por defecto: recibido, confirmado, en preparación, en camino y entregado. | `TrackerStep[] \| string` | `[]`         |


## Events

| Event         | Description                                | Type                                                            |
| ------------- | ------------------------------------------ | --------------------------------------------------------------- |
| `samiContact` | Al pulsar llamar o escribir al repartidor. | `CustomEvent<{ channel: "call" \| "chat"; courier: Courier; }>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-order-tracker --> sami-icon
  sami-order-tracker --> sami-button
  sami-button --> sami-icon
  style sami-order-tracker fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
