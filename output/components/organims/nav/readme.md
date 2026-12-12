# sami-nav



<!-- Auto Generated Below -->


## Overview

Navegación lateral agrupada: secciones, ítems con icono y contador,
subgrupos plegables (aria-expanded) y filtro "Ir a una página".
El grupo que contiene el ítem activo se abre solo; aria-current="page" en el activo.
Pensada para el rail oscuro de <sami-app-shell> (tokens --sami-rail-*);
`variant="light"` la adapta a una barra lateral clara sobre la superficie.
`collapsed` la reduce a iconos: cada ítem muestra su nombre en un tooltip y los
subgrupos se abren en un menú lateral (sami-popover placement="right-start").

## Properties

| Property     | Attribute    | Description                                                                    | Type                   | Default     |
| ------------ | ------------ | ------------------------------------------------------------------------------ | ---------------------- | ----------- |
| `collapsed`  | `collapsed`  | Solo iconos (barra lateral contraída). El contenedor decide el ancho (~64 px). | `boolean`              | `false`     |
| `data`       | `data`       | Grupos de navegación (array o JSON).                                           | `NavGroup[] \| string` | `[]`        |
| `filterable` | `filterable` | Muestra el filtro de páginas.                                                  | `boolean`              | `false`     |
| `label`      | `label`      | Nombre accesible del <nav>.                                                    | `string`               | `undefined` |
| `variant`    | `variant`    | rail: fondo oscuro de la app (por defecto). light: barra lateral clara.        | `"light" \| "rail"`    | `'rail'`    |


## Events

| Event          | Description                                                             | Type                                                         |
| -------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------ |
| `samiNavigate` | Se emite al activar un ítem (útil en SPA: haz preventDefault y navega). | `CustomEvent<{ item: NavItem; originalEvent: MouseEvent; }>` |


## Dependencies

### Depends on

- [sami-tooltip](../../molecules/tooltip)
- [sami-icon](../../atoms/icon)
- [sami-popover](../../molecules/popover)
- [sami-menu-item](../../molecules/menu-item)

### Graph
```mermaid
graph TD;
  sami-nav --> sami-tooltip
  sami-nav --> sami-icon
  sami-nav --> sami-popover
  sami-nav --> sami-menu-item
  sami-menu-item --> sami-icon
  style sami-nav fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
