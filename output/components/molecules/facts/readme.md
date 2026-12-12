# sami-facts



<!-- Auto Generated Below -->


## Overview

Datos clave de un inmueble, producto, curso o evento: «120 m² · 3 dorm. ·
2 baños · 1 estac.». `inline` los pone en una línea, `tiles` en casillas
con icono y `list` como lista de características (clave: valor) en
columnas. Usa `<dl>` para que se lean como pares.

## Properties

| Property  | Attribute | Description                               | Type                            | Default     |
| --------- | --------- | ----------------------------------------- | ------------------------------- | ----------- |
| `columns` | `columns` | Columnas en `list` (en pantallas anchas). | `number`                        | `2`         |
| `items`   | `items`   | Datos (array o JSON).                     | `FactItem[] \| string`          | `[]`        |
| `label`   | `label`   | Nombre accesible del grupo.               | `string`                        | `undefined` |
| `variant` | `variant` | Presentación.                             | `"inline" \| "list" \| "tiles"` | `'inline'`  |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-facts --> sami-icon
  style sami-facts fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
