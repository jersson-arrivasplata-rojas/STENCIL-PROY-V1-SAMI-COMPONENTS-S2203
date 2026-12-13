# sami-wheel-picker



<!-- Auto Generated Below -->


## Overview

Selector de rueda: una o varias columnas que se deslizan con el dedo y se detienen en
una opción, como el selector de fecha y hora del celular. Cada columna es una lista
(`role="listbox"`): con el foco, ↑ ↓ cambian de opción, Re Pág / Av Pág saltan 5,
Inicio y Fin van a los extremos, y escribir salta a la opción que empieza así.
Un toque en una opción la elige.

## Properties

| Property      | Attribute      | Description                                                    | Type                      | Default     |
| ------------- | -------------- | -------------------------------------------------------------- | ------------------------- | ----------- |
| `columns`     | `columns`      | Columnas: JSON o array de `{ name, label?, options, value? }`. | `WheelColumn[] \| string` | `[]`        |
| `label`       | `label`        | Nombre accesible del conjunto.                                 | `string`                  | `undefined` |
| `visibleRows` | `visible-rows` | Filas visibles (impar: la del centro es la elegida).           | `number`                  | `5`         |


## Events

| Event        | Description                                                      | Type                                                                            |
| ------------ | ---------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `samiChange` | Se emite al detenerse en otra opción: `{ name, value, values }`. | `CustomEvent<{ name: string; value: string; values: Record<string, string>; }>` |


## Methods

### `getValues() => Promise<Record<string, string>>`

Valores elegidos por columna.

#### Returns

Type: `Promise<Record<string, string>>`



### `setValue(name: string, value: string) => Promise<void>`

Elige un valor en una columna (sin emitir `samiChange`).

#### Parameters

| Name    | Type     | Description |
| ------- | -------- | ----------- |
| `name`  | `string` |             |
| `value` | `string` |             |

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [sami-datetime-button](../datetime-button)

### Graph
```mermaid
graph TD;
  sami-datetime-button --> sami-wheel-picker
  style sami-wheel-picker fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
