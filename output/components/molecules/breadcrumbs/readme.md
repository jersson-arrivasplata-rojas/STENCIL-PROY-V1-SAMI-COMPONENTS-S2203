# sami-breadcrumbs



<!-- Auto Generated Below -->


## Overview

Ruta de navegación. El último elemento es la página actual (aria-current="page").
Con más de `maxItems` elementos, los intermedios se pliegan en "…" (se despliegan al pulsar).

## Properties

| Property    | Attribute   | Description                                                                              | Type                                                 | Default     |
| ----------- | ----------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------- | ----------- |
| `items`     | `items`     | Elementos: array o JSON `[{ "label": "Inicio", "href": "/" }, { "label": "Informes" }]`. | `BreadcrumbItem[] \| string`                         | `[]`        |
| `label`     | `label`     | Nombre accesible de la navegación (por defecto «Ruta de navegación»).                    | `string`                                             | `undefined` |
| `maxItems`  | `max-items` | A partir de cuántos elementos se pliegan los intermedios.                                | `number`                                             | `4`         |
| `separator` | `separator` | Separador entre elementos.                                                               | `"arrow" \| "chevron" \| "dot" \| "pipe" \| "slash"` | `'chevron'` |


## Events

| Event          | Description                                                           | Type                                                                |
| -------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `samiNavigate` | Se emite al pulsar un enlace (cancelable para usar un router propio). | `CustomEvent<{ item: BreadcrumbItem; originalEvent: MouseEvent; }>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-breadcrumbs --> sami-icon
  style sami-breadcrumbs fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
