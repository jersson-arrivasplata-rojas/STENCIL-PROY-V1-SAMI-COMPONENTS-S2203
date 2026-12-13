# sami-time-progress



<!-- Auto Generated Below -->


## Overview

Cuánto ha pasado del día, la semana, el mes, el trimestre y el año, con lo que
queda: «Día 346 de 365 · semana 50». Se actualiza cada minuto.

## Properties

| Property   | Attribute  | Description                                                              | Type               | Default                 |
| ---------- | ---------- | ------------------------------------------------------------------------ | ------------------ | ----------------------- |
| `at`       | `at`       | Fecha fija (ISO o milisegundos), para capturas y pruebas.                | `number \| string` | `undefined`             |
| `decimals` | `decimals` | Decimales del porcentaje.                                                | `number`           | `1`                     |
| `label`    | `label`    | Título.                                                                  | `string`           | `undefined`             |
| `periods`  | `periods`  | Periodos, separados por coma: `day`, `week`, `month`, `quarter`, `year`. | `string`           | `'day,week,month,year'` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-progress](../../atoms/progress)

### Graph
```mermaid
graph TD;
  sami-time-progress --> sami-icon
  sami-time-progress --> sami-progress
  style sami-time-progress fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
