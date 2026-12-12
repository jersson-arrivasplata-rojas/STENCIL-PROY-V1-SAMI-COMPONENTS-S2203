# sami-chips-input



<!-- Auto Generated Below -->


## Overview

Lista de destinatarios como chips. Enter o coma añaden, Retroceso en vacío
quita el último, pegar "a@x.com, b@y.com" añade varios. Valida correos
y explica el error junto al campo.

## Properties

| Property         | Attribute         | Description                                                                                                                      | Type                            | Default     |
| ---------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | ----------- |
| `error`          | `error`           | Error externo (p. ej. "Añade al menos una persona").                                                                             | `string`                        | `undefined` |
| `hideLabel`      | `hide-label`      | Oculta la etiqueta (sigue disponible para lectores de pantalla).                                                                 | `boolean`                       | `false`     |
| `hint`           | `hint`            | Ayuda bajo el campo.                                                                                                             | `string`                        | `undefined` |
| `label`          | `label`           | Etiqueta visible.                                                                                                                | `string`                        | `undefined` |
| `max`            | `max`             | Máximo de elementos.                                                                                                             | `number`                        | `undefined` |
| `options`        | `options`         | Sugerencias mientras se escribe (array o JSON). Con `type="person"`, el chip muestra el nombre y guarda el `value`.              | `ChipsOption[] \| string`       | `[]`        |
| `pattern`        | `pattern`         | Patrón que debe cumplir cada valor (expresión regular sin `/`), p. ej. `[A-Z]{3}-[0-9]{3}`.                                      | `string`                        | `undefined` |
| `patternMessage` | `pattern-message` | Mensaje si un valor no cumple `pattern`. `{v}` es el valor.                                                                      | `string`                        | `undefined` |
| `placeholder`    | `placeholder`     | Placeholder.                                                                                                                     | `string`                        | `undefined` |
| `type`           | `type`            | Valida cada entrada como correo (`email`), la acepta tal cual (`text`) o acepta una persona de `options` o un correo (`person`). | `"email" \| "person" \| "text"` | `'email'`   |
| `value`          | `value`           | Valores (array o JSON).                                                                                                          | `string \| string[]`            | `[]`        |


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

### Used by

 - [sami-event-form](../../organims/event-form)

### Depends on

- [sami-avatar](../../atoms/avatar)
- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-chips-input --> sami-avatar
  sami-chips-input --> sami-icon
  sami-event-form --> sami-chips-input
  style sami-chips-input fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
