# sami-nav-overflow



<!-- Auto Generated Below -->


## Overview

Navegación horizontal «Prioridad+»: muestra los enlaces que caben y mueve
el resto a un menú «Más». Recalcula al cambiar el ancho. El elemento actual
(`value`) y los marcados con `keep` siempre quedan a la vista.

## Properties

| Property    | Attribute    | Description                                        | Type                          | Default       |
| ----------- | ------------ | -------------------------------------------------- | ----------------------------- | ------------- |
| `items`     | `items`      | Elementos: array o JSON.                           | `NavOverflowItem[] \| string` | `[]`          |
| `label`     | `label`      | Nombre accesible del `nav`.                        | `string`                      | `undefined`   |
| `moreLabel` | `more-label` | Texto del botón de desborde (por defecto «Más»).   | `string`                      | `undefined`   |
| `value`     | `value`      | Id del elemento actual (`aria-current`).           | `string`                      | `undefined`   |
| `variant`   | `variant`    | Estilo: subrayado (pestañas de sección) o píldora. | `"pill" \| "underline"`       | `'underline'` |


## Events

| Event        | Description                                                                               | Type                           |
| ------------ | ----------------------------------------------------------------------------------------- | ------------------------------ |
| `samiSelect` | Clic en un elemento; detalle: el elemento. Cancelable para routers (evita la navegación). | `CustomEvent<NavOverflowItem>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-popover](../popover)
- [sami-menu-item](../menu-item)

### Graph
```mermaid
graph TD;
  sami-nav-overflow --> sami-icon
  sami-nav-overflow --> sami-popover
  sami-nav-overflow --> sami-menu-item
  sami-menu-item --> sami-icon
  style sami-nav-overflow fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
