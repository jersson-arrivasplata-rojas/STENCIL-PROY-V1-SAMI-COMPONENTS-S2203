# sami-seat-map



<!-- Auto Generated Below -->


## Overview

Mapa de asientos para teatros, cines, conciertos y transporte: escenario,
filas con pasillos, zonas con precio y color, asientos ocupados y
accesibles, máximo por compra, resumen con total y quitar. Se maneja con
ratón, táctil y teclado (flechas entre asientos, Intro o Espacio para
elegir) y cada asiento se anuncia con fila, número, zona y precio.

## Properties

| Property      | Attribute      | Description                                                           | Type                   | Default     |
| ------------- | -------------- | --------------------------------------------------------------------- | ---------------------- | ----------- |
| `accessible`  | `accessible`   | Asientos accesibles (silla de ruedas).                                | `string \| string[]`   | `[]`        |
| `currency`    | `currency`     | Moneda ISO 4217.                                                      | `string`               | `'PEN'`     |
| `hideSummary` | `hide-summary` | Oculta el resumen de la selección.                                    | `boolean`              | `false`     |
| `label`       | `label`        | Nombre accesible.                                                     | `string`               | `undefined` |
| `max`         | `max`          | Máximo por compra.                                                    | `number`               | `8`         |
| `rows`        | `rows`         | Filas, de la más cercana al escenario a la más lejana (array o JSON). | `SeatRow[] \| string`  | `[]`        |
| `stage`       | `stage`        | Texto del escenario (vacío: sin escenario).                           | `string`               | `undefined` |
| `taken`       | `taken`        | Asientos ocupados (ids «A5», array o lista separada por comas).       | `string \| string[]`   | `[]`        |
| `value`       | `value`        | Asientos elegidos.                                                    | `string \| string[]`   | `[]`        |
| `zones`       | `zones`        | Zonas (array o JSON).                                                 | `SeatZone[] \| string` | `[]`        |


## Events

| Event        | Description              | Type                                                                  |
| ------------ | ------------------------ | --------------------------------------------------------------------- |
| `samiChange` | Al cambiar la selección. | `CustomEvent<{ value: string[]; seats: SeatInfo[]; total: number; }>` |


## Methods

### `getSelection() => Promise<{ value: string[]; seats: SeatInfo[]; total: number; }>`

Asientos elegidos con su información.

#### Returns

Type: `Promise<{ value: string[]; seats: SeatInfo[]; total: number; }>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-seat-map --> sami-icon
  style sami-seat-map fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
