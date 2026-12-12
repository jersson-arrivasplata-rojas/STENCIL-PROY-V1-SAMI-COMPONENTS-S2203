# sami-pagination



<!-- Auto Generated Below -->


## Overview

Paginación con rango legible ("Mostrando 1–8 de 42"), anterior/siguiente
y páginas con elipsis. aria-current marca la página actual.

## Properties

| Property    | Attribute    | Description                 | Type      | Default |
| ----------- | ------------ | --------------------------- | --------- | ------- |
| `page`      | `page`       | Página actual (1-based).    | `number`  | `1`     |
| `pageSize`  | `page-size`  | Elementos por página.       | `number`  | `10`    |
| `showRange` | `show-range` | Muestra el texto del rango. | `boolean` | `true`  |
| `total`     | `total`      | Total de elementos.         | `number`  | `0`     |


## Events

| Event            | Description                   | Type                  |
| ---------------- | ----------------------------- | --------------------- |
| `samiPageChange` | Se emite con la nueva página. | `CustomEvent<number>` |


## Dependencies

### Used by

 - [sami-data-table](../../organims/data-table)

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-pagination --> sami-icon
  sami-data-table --> sami-pagination
  style sami-pagination fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
