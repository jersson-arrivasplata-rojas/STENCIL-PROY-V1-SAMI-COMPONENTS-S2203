# sami-chips-input



<!-- Auto Generated Below -->


## Overview

Lista de destinatarios como chips. Enter o coma añaden, Retroceso en vacío
quita el último, pegar "a@x.com, b@y.com" añade varios. Valida correos
y explica el error junto al campo.

## Properties

| Property      | Attribute     | Description                                          | Type                 | Default     |
| ------------- | ------------- | ---------------------------------------------------- | -------------------- | ----------- |
| `error`       | `error`       | Error externo (p. ej. "Añade al menos una persona"). | `string`             | `undefined` |
| `hint`        | `hint`        | Ayuda bajo el campo.                                 | `string`             | `undefined` |
| `label`       | `label`       | Etiqueta visible.                                    | `string`             | `undefined` |
| `max`         | `max`         | Máximo de elementos.                                 | `number`             | `undefined` |
| `placeholder` | `placeholder` | Placeholder.                                         | `string`             | `undefined` |
| `type`        | `type`        | Valida cada entrada como correo.                     | `"email" \| "text"`  | `'email'`   |
| `value`       | `value`       | Valores (array o JSON).                              | `string \| string[]` | `[]`        |


## Events

| Event        | Description                                | Type                    |
| ------------ | ------------------------------------------ | ----------------------- |
| `samiChange` | Se emite con la lista completa al cambiar. | `CustomEvent<string[]>` |


## Methods

### `getValues() => Promise<string[]>`

Devuelve los valores actuales.

#### Returns

Type: `Promise<string[]>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-chips-input --> sami-icon
  style sami-chips-input fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
