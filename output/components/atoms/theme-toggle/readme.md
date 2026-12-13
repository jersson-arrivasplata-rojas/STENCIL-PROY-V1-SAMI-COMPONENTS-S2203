# sami-theme-toggle



<!-- Auto Generated Below -->


## Overview

Alterna entre tema claro y oscuro escribiendo <html data-theme>.
La elección se guarda en localStorage; sin elección se sigue al sistema.
Si otra parte cambia `data-theme` (syncDocument, otra microapp), el botón lo sigue.

## Properties

| Property | Attribute | Description       | Type           | Default |
| -------- | --------- | ----------------- | -------------- | ------- |
| `size`   | `size`    | Tamaño del botón. | `"md" \| "sm"` | `'md'`  |


## Events

| Event             | Description                  | Type                             |
| ----------------- | ---------------------------- | -------------------------------- |
| `samiThemeChange` | Se emite al cambiar el tema. | `CustomEvent<"dark" \| "light">` |


## Dependencies

### Depends on

- [sami-button](../button)

### Graph
```mermaid
graph TD;
  sami-theme-toggle --> sami-button
  sami-button --> sami-icon
  style sami-theme-toggle fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
