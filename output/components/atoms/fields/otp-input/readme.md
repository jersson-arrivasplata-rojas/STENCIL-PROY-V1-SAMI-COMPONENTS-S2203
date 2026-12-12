# sami-otp-input



<!-- Auto Generated Below -->


## Overview

Código de verificación (OTP) en casillas: avanza solo al escribir, Retroceso
vuelve atrás, flechas se mueven y pegar el código completo lo reparte.
Usa autocomplete="one-time-code" para que el móvil sugiera el SMS.

## Properties

| Property   | Attribute  | Description                                                                                                      | Type                          | Default     |
| ---------- | ---------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------- | ----------- |
| `disabled` | `disabled` | Deshabilitado.                                                                                                   | `boolean`                     | `false`     |
| `error`    | `error`    | Mensaje de error.                                                                                                | `string`                      | `undefined` |
| `hint`     | `hint`     | Texto de ayuda.                                                                                                  | `string`                      | `undefined` |
| `label`    | `label`    | Etiqueta del grupo.                                                                                              | `string`                      | `undefined` |
| `length`   | `length`   | Número de casillas.                                                                                              | `number`                      | `6`         |
| `mask`     | `mask`     | Oculta los caracteres (como una contraseña).                                                                     | `boolean`                     | `false`     |
| `name`     | `name`     | name para formularios (input oculto con el código completo).                                                     | `string`                      | `undefined` |
| `pattern`  | `pattern`  | Caracteres permitidos en cada casilla (patrón de UN carácter), p. ej. `[0-9A-F]`. Sustituye al filtro de `type`. | `string`                      | `undefined` |
| `type`     | `type`     | Solo dígitos (teclado numérico en móvil) o alfanumérico.                                                         | `"alphanumeric" \| "numeric"` | `'numeric'` |
| `value`    | `value`    | Valor actual.                                                                                                    | `string`                      | `''`        |


## Events

| Event          | Description                                                   | Type                  |
| -------------- | ------------------------------------------------------------- | --------------------- |
| `samiComplete` | Se emite cuando están todas las casillas; detalle: el código. | `CustomEvent<string>` |
| `samiInput`    | Cada cambio; detalle: el valor parcial.                       | `CustomEvent<string>` |


## Methods

### `setFocus() => Promise<void>`

Enfoca la primera casilla vacía.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../icon)

### Graph
```mermaid
graph TD;
  sami-otp-input --> sami-icon
  style sami-otp-input fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
