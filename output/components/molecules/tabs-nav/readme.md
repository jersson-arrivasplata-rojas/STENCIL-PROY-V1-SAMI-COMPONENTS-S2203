# sami-tabs



<!-- Auto Generated Below -->


## Overview

Pestañas accesibles (patrón WAI-ARIA Tabs).
Los paneles son hijos con `data-tab="<value>"`; el componente les asigna
role="tabpanel", los enlaza con su pestaña y oculta los inactivos.

Teclado: ← → cambian de pestaña, Inicio/Fin van a la primera/última.

## Properties

| Property      | Attribute     | Description                                                                                                           | Type                         | Default        |
| ------------- | ------------- | --------------------------------------------------------------------------------------------------------------------- | ---------------------------- | -------------- |
| `items`       | `items`       | Pestañas: array o JSON `[{ "value": "resumen", "label": "Resumen" }]`.                                                | `TabItem[] \| string`        | `[]`           |
| `label`       | `label`       | Nombre accesible de la lista de pestañas.                                                                             | `string`                     | `undefined`    |
| `orientation` | `orientation` | Disposición: pestañas arriba o en columna a la izquierda (ajustes, perfiles). En móvil la vertical pasa a horizontal. | `"horizontal" \| "vertical"` | `'horizontal'` |
| `value`       | `value`       | Pestaña activa. Por defecto, la primera habilitada.                                                                   | `string`                     | `undefined`    |
| `variant`     | `variant`     | Estilo: subrayado (`line`) o píldora (`pill`).                                                                        | `"line" \| "pill"`           | `'line'`       |


## Events

| Event        | Description                                             | Type                  |
| ------------ | ------------------------------------------------------- | --------------------- |
| `samiChange` | Se emite al cambiar de pestaña; el detalle es su value. | `CustomEvent<string>` |


## Slots

| Slot | Description                                 |
| ---- | ------------------------------------------- |
|      | Paneles: `<div data-tab="resumen">…</div>`. |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-tabs --> sami-icon
  style sami-tabs fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
