# sami-close-button



<!-- Auto Generated Below -->


## Overview

Botón de cerrar (×) para paneles, avisos o chips propios. Solo icono, con
nombre accesible y área táctil de 32px como mínimo. El clic es el nativo.

## Properties

| Property   | Attribute  | Description                                                                      | Type                   | Default     |
| ---------- | ---------- | -------------------------------------------------------------------------------- | ---------------------- | ----------- |
| `disabled` | `disabled` | Deshabilitado.                                                                   | `boolean`              | `false`     |
| `inverse`  | `inverse`  | Para fondos oscuros o de acento.                                                 | `boolean`              | `false`     |
| `label`    | `label`    | Nombre accesible (por defecto «Cerrar»). Concreta si hay varios: «Cerrar aviso». | `string`               | `undefined` |
| `size`     | `size`     | Tamaño.                                                                          | `"lg" \| "md" \| "sm"` | `'md'`      |


## Dependencies

### Used by

 - [sami-banner](../../molecules/banner)
 - [sami-calendar](../../organims/calendar)
 - [sami-map](../../organims/map)
 - [sami-tour](../../organims/tour)

### Depends on

- [sami-icon](../icon)

### Graph
```mermaid
graph TD;
  sami-close-button --> sami-icon
  sami-banner --> sami-close-button
  sami-calendar --> sami-close-button
  sami-map --> sami-close-button
  sami-tour --> sami-close-button
  style sami-close-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
