# sami-promo-code



<!-- Auto Generated Below -->


## Overview

Campo de cupón o código de descuento: escribir, «Aplicar», comprobando,
aplicado (con quitar) o error. Con `validate` (función que devuelve
`{ ok, message }` o una promesa) el componente resuelve solo; sin ella,
el código se acepta y la página escucha `samiApply`.
`collapsed` lo esconde tras el enlace «¿Tienes un cupón?».

## Properties

| Property         | Attribute         | Description                                                                                                | Type                                                    | Default     |
| ---------------- | ----------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ----------- |
| `applyLabel`     | `apply-label`     | Texto del botón.                                                                                           | `string`                                                | `undefined` |
| `collapsed`      | `collapsed`       | Oculto tras un enlace hasta que se pulsa.                                                                  | `boolean`                                               | `false`     |
| `label`          | `label`           | Etiqueta del campo.                                                                                        | `string`                                                | `undefined` |
| `message`        | `message`         | Mensaje de éxito o de error.                                                                               | `string`                                                | `undefined` |
| `pattern`        | `pattern`         | Formato del código (expresión regular sin `/`), p. ej. `[A-Z0-9]{6,12}`. Se comprueba antes de `validate`. | `string`                                                | `undefined` |
| `patternMessage` | `pattern-message` | Mensaje si el código no cumple `pattern`.                                                                  | `string`                                                | `undefined` |
| `placeholder`    | `placeholder`     | Texto de ejemplo.                                                                                          | `string`                                                | `undefined` |
| `status`         | `status`          | Estado.                                                                                                    | `"applied" \| "error" \| "idle" \| "loading"`           | `'idle'`    |
| `uppercase`      | `uppercase`       | Convierte el código a mayúsculas al escribir.                                                              | `boolean`                                               | `true`      |
| `validate`       | --                | Valida el código: `(code) => ({ ok, message })` o una promesa.                                             | `(code: string) => PromoResult \| Promise<PromoResult>` | `undefined` |
| `value`          | `value`           | Código (el aplicado, si `status="applied"`).                                                               | `string`                                                | `''`        |


## Events

| Event        | Description                                                               | Type                             |
| ------------ | ------------------------------------------------------------------------- | -------------------------------- |
| `samiApply`  | Al aplicar un código válido (o al pulsar «Aplicar» si no hay `validate`). | `CustomEvent<{ code: string; }>` |
| `samiRemove` | Al quitar el código aplicado.                                             | `CustomEvent<{ code: string; }>` |


## Methods

### `clear() => Promise<void>`

Quita el código aplicado.

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [sami-cart](../../organims/cart)
 - [sami-currency-converter](../../organims/currency-converter)

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-promo-code --> sami-icon
  sami-promo-code --> sami-button
  sami-button --> sami-icon
  sami-cart --> sami-promo-code
  sami-currency-converter --> sami-promo-code
  style sami-promo-code fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
