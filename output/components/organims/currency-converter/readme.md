# sami-currency-converter



<!-- Auto Generated Below -->


## Overview

Calculadora de cambio de moneda para casas de cambio en línea: tipo de
compra y venta, «Envías» y «Recibes» (los dos se pueden escribir), botón
para invertir la operación, ahorro frente al banco, cupón de tipo de cambio
preferencial y aviso de actualización (con cuenta atrás opcional).

## Properties

| Property         | Attribute      | Description                                                                                      | Type                                                                                                  | Default      |
| ---------------- | -------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- | ------------ |
| `actionLabel`    | `action-label` | Texto del botón (vacío: sin botón).                                                              | `string`                                                                                              | `undefined`  |
| `amount`         | `amount`       | Monto que se envía.                                                                              | `number`                                                                                              | `1000`       |
| `bankBuy`        | `bank-buy`     | Compra del banco (para calcular el ahorro).                                                      | `number`                                                                                              | `undefined`  |
| `bankSell`       | `bank-sell`    | Venta del banco (para calcular el ahorro).                                                       | `number`                                                                                              | `undefined`  |
| `base`           | `base`         | Moneda base (la que se compra o vende).                                                          | `string`                                                                                              | `'USD'`      |
| `bonus`          | `bonus`        | Ajuste del tipo de cambio con cupón (se suma a la compra y se resta a la venta).                 | `number`                                                                                              | `0`          |
| `buy`            | `buy`          | Compra: lo que se paga por 1 unidad de la base cuando el cliente la vende.                       | `number`                                                                                              | `3.712`      |
| `coupon`         | `coupon`       | Muestra el campo de cupón.                                                                       | `boolean`                                                                                             | `false`      |
| `couponValidate` | --             | Valida el cupón; si es válido y devuelve `bonus`, se aplica.                                     | `(code: string) => (PromoResult & { bonus?: number; }) \| Promise<PromoResult & { bonus?: number; }>` | `undefined`  |
| `direction`      | `direction`    | Operación.                                                                                       | `"buy-base" \| "sell-base"`                                                                           | `'buy-base'` |
| `quote`          | `quote`        | Moneda cotizada (en la que se expresa el tipo de cambio).                                        | `string`                                                                                              | `'PEN'`      |
| `refresh`        | `refresh`      | Segundos hasta refrescar la cotización (0: sin cuenta atrás). Al llegar a 0 emite `samiRefresh`. | `number`                                                                                              | `0`          |
| `sell`           | `sell`         | Venta: lo que cuesta 1 unidad de la base cuando el cliente la compra.                            | `number`                                                                                              | `3.745`      |
| `updatedAt`      | `updated-at`   | Fecha de la cotización (ISO); muestra «Actualizado hace 2 min».                                  | `string`                                                                                              | `undefined`  |


## Events

| Event         | Description                                  | Type                            |
| ------------- | -------------------------------------------- | ------------------------------- |
| `samiChange`  | Al cambiar montos u operación.               | `CustomEvent<ConversionDetail>` |
| `samiRefresh` | Cuando termina la cuenta atrás de `refresh`. | `CustomEvent<void>`             |
| `samiSubmit`  | Al pulsar el botón.                          | `CustomEvent<ConversionDetail>` |


## Methods

### `getDetail() => Promise<ConversionDetail>`

Resultado actual.

#### Returns

Type: `Promise<ConversionDetail>`




## Dependencies

### Depends on

- [sami-segmented](../../molecules/segmented)
- [sami-icon](../../atoms/icon)
- [sami-promo-code](../../molecules/promo-code)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-currency-converter --> sami-segmented
  sami-currency-converter --> sami-icon
  sami-currency-converter --> sami-promo-code
  sami-currency-converter --> sami-button
  sami-segmented --> sami-icon
  sami-promo-code --> sami-icon
  sami-promo-code --> sami-button
  sami-button --> sami-icon
  style sami-currency-converter fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
