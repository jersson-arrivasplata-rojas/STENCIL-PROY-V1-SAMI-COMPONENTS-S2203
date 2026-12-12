# sami-chip-group



<!-- Auto Generated Below -->


## Overview

Chips de filtro que se activan y desactivan (botones con aria-pressed).
Con `multiple` se combinan; sin él, uno a la vez (y se puede desmarcar).

Para valores que escribe el usuario (correos, etiquetas) usa sami-chips-input.

## Properties

| Property    | Attribute    | Description                                                             | Type                                 | Default     |
| ----------- | ------------ | ----------------------------------------------------------------------- | ------------------------------------ | ----------- |
| `label`     | `label`      | Nombre accesible del grupo.                                             | `string`                             | `undefined` |
| `multiple`  | `multiple`   | Permite varias activas.                                                 | `boolean`                            | `false`     |
| `options`   | `options`    | Opciones: array o JSON `[{ "value": "a", "label": "A", "count": 12 }]`. | `(string \| ChipOption)[] \| string` | `[]`        |
| `showLabel` | `show-label` | Muestra el nombre como título visible.                                  | `boolean`                            | `false`     |
| `size`      | `size`       | Tamaño.                                                                 | `"md" \| "sm"`                       | `'md'`      |
| `value`     | `value`      | Valor: string, o array/JSON con `multiple`.                             | `string \| string[]`                 | `''`        |


## Events

| Event        | Description                                             | Type                              |
| ------------ | ------------------------------------------------------- | --------------------------------- |
| `samiChange` | Se emite al cambiar: string, o string[] con `multiple`. | `CustomEvent<string \| string[]>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-chip-group --> sami-icon
  style sami-chip-group fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
