# sami-loan-calculator



<!-- Auto Generated Below -->


## Overview

Simulador de crédito hipotecario o vehicular: precio (en una o varias
monedas), cuota inicial (%), plazo (años), tasa efectiva anual y seguro de
desgravamen opcional. Muestra la cuota mensual, el monto financiado, los
intereses, la proporción capital/intereses y el cronograma por año.
Es un cálculo referencial (sistema francés).

## Properties

| Property        | Attribute        | Description                                                          | Type      | Default     |
| --------------- | ---------------- | -------------------------------------------------------------------- | --------- | ----------- |
| `currencies`    | `currencies`     | Monedas para elegir (lista separada por comas). Vacío: sin selector. | `string`  | `'PEN,USD'` |
| `currency`      | `currency`       | Moneda.                                                              | `string`  | `'PEN'`     |
| `disclaimer`    | `disclaimer`     | Nota legal bajo el resultado.                                        | `string`  | `undefined` |
| `downMax`       | `down-max`       | Cuota inicial máxima (%).                                            | `number`  | `50`        |
| `downMin`       | `down-min`       | Cuota inicial mínima (%).                                            | `number`  | `10`        |
| `downPayment`   | `down-payment`   | Cuota inicial (%).                                                   | `number`  | `20`        |
| `heading`       | `heading`        | Título.                                                              | `string`  | `undefined` |
| `insurance`     | `insurance`      | Incluye el seguro de desgravamen.                                    | `boolean` | `true`      |
| `insuranceRate` | `insurance-rate` | Seguro mensual, % del saldo.                                         | `number`  | `0.028`     |
| `price`         | `price`          | Precio del inmueble o bien.                                          | `number`  | `450000`    |
| `rate`          | `rate`           | Tasa efectiva anual (%).                                             | `number`  | `9.5`       |
| `years`         | `years`          | Plazo en años.                                                       | `number`  | `20`        |
| `yearsMax`      | `years-max`      | Plazo máximo (años).                                                 | `number`  | `30`        |
| `yearsMin`      | `years-min`      | Plazo mínimo (años).                                                 | `number`  | `5`         |


## Events

| Event        | Description                                       | Type                      |
| ------------ | ------------------------------------------------- | ------------------------- |
| `samiChange` | Al cambiar cualquier dato; detalle: el resultado. | `CustomEvent<LoanResult>` |


## Methods

### `getResult() => Promise<LoanResult>`

Resultado actual.

#### Returns

Type: `Promise<LoanResult>`




## Dependencies

### Depends on

- [sami-segmented](../../molecules/segmented)
- [sami-number-field](../../atoms/fields/number-field)
- [sami-range](../../atoms/fields/range)
- [sami-switch](../../atoms/fields/switch)
- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-loan-calculator --> sami-segmented
  sami-loan-calculator --> sami-number-field
  sami-loan-calculator --> sami-range
  sami-loan-calculator --> sami-switch
  sami-loan-calculator --> sami-icon
  sami-segmented --> sami-icon
  sami-number-field --> sami-icon
  style sami-loan-calculator fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
