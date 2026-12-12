# sami-empty-state



<!-- Auto Generated Below -->


## Overview

Estado vacío que enseña la interfaz: dice qué pasó y cuál es el siguiente paso.

## Properties

| Property      | Attribute     | Description                                             | Type                | Default     |
| ------------- | ------------- | ------------------------------------------------------- | ------------------- | ----------- |
| `description` | `description` | Explicación y siguiente paso.                           | `string`            | `undefined` |
| `heading`     | `heading`     | Titular corto.                                          | `string`            | `''`        |
| `icon`        | `icon`        | Icono.                                                  | `string`            | `'inbox'`   |
| `size`        | `size`        | compact: dentro de tablas, gráficos y paneles pequeños. | `"compact" \| "md"` | `'md'`      |


## Slots

| Slot | Description                                            |
| ---- | ------------------------------------------------------ |
|      | Acciones (p. ej. "Limpiar búsqueda", "Nuevo informe"). |


## Dependencies

### Used by

 - [sami-cart](../../organims/cart)
 - [sami-chart](../../organims/chart)
 - [sami-data-table](../../organims/data-table)

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-empty-state --> sami-icon
  sami-cart --> sami-empty-state
  sami-chart --> sami-empty-state
  sami-data-table --> sami-empty-state
  style sami-empty-state fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
