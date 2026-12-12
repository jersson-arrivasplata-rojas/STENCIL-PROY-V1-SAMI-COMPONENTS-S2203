# sami-bottom-nav



<!-- Auto Generated Below -->


## Overview

Barra de navegación inferior para móvil (3–5 destinos principales).
Fija al pie, respeta la zona segura del iPhone y marca la página actual con
aria-current. Por defecto solo se ve por debajo de `breakpoint`.

## Properties

| Property | Attribute | Description                                                                     | Type                        | Default     |
| -------- | --------- | ------------------------------------------------------------------------------- | --------------------------- | ----------- |
| `active` | `active`  | href del destino actual.                                                        | `string`                    | `undefined` |
| `always` | `always`  | Visible siempre (no solo en móvil).                                             | `boolean`                   | `false`     |
| `items`  | `items`   | Destinos: array o JSON `[{ "label": "Inicio", "icon": "home", "href": "#/" }]`. | `BottomNavItem[] \| string` | `[]`        |
| `label`  | `label`   | Nombre accesible.                                                               | `string`                    | `undefined` |


## Events

| Event          | Description                                                                 | Type                         |
| -------------- | --------------------------------------------------------------------------- | ---------------------------- |
| `samiNavigate` | Al pulsar un destino; detalle: el destino. Cancelable para routers propios. | `CustomEvent<BottomNavItem>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-bottom-nav --> sami-icon
  style sami-bottom-nav fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
