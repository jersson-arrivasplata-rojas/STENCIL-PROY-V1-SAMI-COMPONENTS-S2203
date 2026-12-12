# sami-payment-card



<!-- Auto Generated Below -->


## Overview

Tarjeta de pago dibujada: vista previa en el formulario de pago, tarjetas
guardadas o virtuales. Es una imagen (role="img") con un nombre que dice
marca, últimas cifras, titular y vencimiento; no muestra el número completo
salvo con `reveal`. `flipped` gira la tarjeta para enseñar el CVC.

## Properties

| Property  | Attribute | Description                                                | Type                                          | Default     |
| --------- | --------- | ---------------------------------------------------------- | --------------------------------------------- | ----------- |
| `bank`    | `bank`    | Banco o emisor (arriba a la izquierda).                    | `string`                                      | `undefined` |
| `brand`   | `brand`   | Marca.                                                     | `"amex" \| "mastercard" \| "other" \| "visa"` | `'visa'`    |
| `cvc`     | `cvc`     | CVC que se dibuja en el reverso (se enmascara con puntos). | `string`                                      | `undefined` |
| `expiry`  | `expiry`  | Vencimiento («MM/AA»).                                     | `string`                                      | `''`        |
| `flipped` | `flipped` | Muestra el reverso (banda y CVC).                          | `boolean`                                     | `false`     |
| `frozen`  | `frozen`  | Congelada: se ve apagada y lo dice en el nombre accesible. | `boolean`                                     | `false`     |
| `holder`  | `holder`  | Titular.                                                   | `string`                                      | `''`        |
| `label`   | `label`   | Nombre accesible propio (si no, se compone con los datos). | `string`                                      | `undefined` |
| `last4`   | `last4`   | Últimas 4 cifras.                                          | `string`                                      | `''`        |
| `number`  | `number`  | Número completo (solo se muestra con `reveal`).            | `string`                                      | `undefined` |
| `reveal`  | `reveal`  | Muestra el número completo en lugar de •••• 1234.          | `boolean`                                     | `false`     |
| `theme`   | `theme`   | Color.                                                     | `"blue" \| "dark" \| "green" \| "violet"`     | `'blue'`    |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-payment-card --> sami-icon
  style sami-payment-card fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
