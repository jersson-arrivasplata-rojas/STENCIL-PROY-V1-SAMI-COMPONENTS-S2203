# sami-nav



<!-- Auto Generated Below -->


## Overview

Navegación lateral agrupada: secciones, ítems con icono y contador,
subgrupos plegables (aria-expanded) y filtro "Ir a una página".
El grupo que contiene el ítem activo se abre solo; aria-current="page" en el activo.
Pensada para el rail oscuro de <sami-app-shell> (tokens --sami-rail-*).

## Properties

| Property     | Attribute    | Description                          | Type                   | Default     |
| ------------ | ------------ | ------------------------------------ | ---------------------- | ----------- |
| `data`       | `data`       | Grupos de navegación (array o JSON). | `NavGroup[] \| string` | `[]`        |
| `filterable` | `filterable` | Muestra el filtro de páginas.        | `boolean`              | `false`     |
| `label`      | `label`      | Nombre accesible del <nav>.          | `string`               | `undefined` |


## Events

| Event          | Description                                                             | Type                                                         |
| -------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------ |
| `samiNavigate` | Se emite al activar un ítem (útil en SPA: haz preventDefault y navega). | `CustomEvent<{ item: NavItem; originalEvent: MouseEvent; }>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-nav --> sami-icon
  style sami-nav fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
