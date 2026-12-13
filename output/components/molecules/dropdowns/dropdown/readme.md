# sami-dropdown



<!-- Auto Generated Below -->


> **[DEPRECATED]** Se retirará en la próxima versión mayor. Usa `sami-popover`.

## Overview

Componente de la primera versión (v0).

## Usage

### Angular

```html
<!-- Tag Card With Number -->
<sami-card-tag text="1"></sami-card-tag>
```



## Properties

| Property | Attribute | Description                                                     | Type                     | Default     |
| -------- | --------- | --------------------------------------------------------------- | ------------------------ | ----------- |
| `border` | `border`  | Muestra un borde decorativo sobre el desplegable.               | `boolean`                | `false`     |
| `data`   | `data`    | Grupos de la lista, como array o JSON.                          | `IListGroup[] \| string` | `undefined` |
| `right`  | `right`   | Desplazamiento derecho del contenido (valor CSS de `right`).    | `string`                 | `""`        |
| `text`   | `text`    | Texto del encabezado (reservado; no se renderiza actualmente).  | `string`                 | `""`        |
| `width`  | `width`   | Ancho del desplegable (reservado; no se renderiza actualmente). | `string`                 | `""`        |


## Dependencies

### Depends on

- [sami-list-group](../../list-group)

### Graph
```mermaid
graph TD;
  sami-dropdown --> sami-list-group
  sami-list-group --> sami-avatar
  sami-list-group --> sami-icon
  sami-list-group --> sami-badge
  sami-badge --> sami-icon
  style sami-dropdown fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
