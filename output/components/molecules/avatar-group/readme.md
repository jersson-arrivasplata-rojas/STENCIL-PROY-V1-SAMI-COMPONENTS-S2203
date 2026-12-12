# sami-avatar-group



<!-- Auto Generated Below -->


## Overview

Avatares apilados con un contador «+N» para el resto (equipo de un
proyecto, participantes). El contador lista los nombres ocultos en su
nombre accesible y en el tooltip nativo.

## Properties

| Property | Attribute | Description                                                      | Type                          | Default     |
| -------- | --------- | ---------------------------------------------------------------- | ----------------------------- | ----------- |
| `items`  | `items`   | Personas: array o JSON `[{ "name": "Ana Torres", "src": "…" }]`. | `AvatarGroupItem[] \| string` | `[]`        |
| `label`  | `label`   | Nombre accesible del grupo (p. ej. «Equipo del proyecto»).       | `string`                      | `undefined` |
| `max`    | `max`     | Máximo de avatares visibles antes del «+N».                      | `number`                      | `4`         |
| `shape`  | `shape`   | Forma de los avatares.                                           | `"circle" \| "square"`        | `'circle'`  |
| `size`   | `size`    | Tamaño en px.                                                    | `number`                      | `36`        |


## Dependencies

### Used by

 - [sami-calendar](../../organims/calendar)
 - [sami-kanban](../../organims/kanban)

### Depends on

- [sami-avatar](../../atoms/avatar)

### Graph
```mermaid
graph TD;
  sami-avatar-group --> sami-avatar
  sami-calendar --> sami-avatar-group
  sami-kanban --> sami-avatar-group
  style sami-avatar-group fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
