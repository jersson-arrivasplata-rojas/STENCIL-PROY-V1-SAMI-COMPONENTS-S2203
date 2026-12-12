# sami-facet



<!-- Auto Generated Below -->


## Overview

Grupo de filtros plegable para un panel de «Filtros avanzados»: título,
opciones con su número de resultados («Tours y excursiones (18)») y
«Ver más» cuando hay muchas. Casillas (`multiple`) o una sola opción.
Las opciones con 0 resultados se atenúan.

## Properties

| Property               | Attribute     | Description                                           | Type                      | Default     |
| ---------------------- | ------------- | ----------------------------------------------------- | ------------------------- | ----------- |
| `collapsed`            | `collapsed`   | Plegado.                                              | `boolean`                 | `false`     |
| `collapsible`          | `collapsible` | Se puede plegar.                                      | `boolean`                 | `true`      |
| `heading` _(required)_ | `heading`     | Título del grupo.                                     | `string`                  | `undefined` |
| `hideCounts`           | `hide-counts` | Oculta los recuentos.                                 | `boolean`                 | `false`     |
| `icon`                 | `icon`        | Icono junto al título.                                | `string`                  | `undefined` |
| `limit`                | `limit`       | Opciones visibles antes de «Ver más» (0 = todas).     | `number`                  | `5`         |
| `multiple`             | `multiple`    | Varias opciones (casillas) o una (radio).             | `boolean`                 | `true`      |
| `options`              | `options`     | Opciones (array o JSON).                              | `FacetOption[] \| string` | `[]`        |
| `value`                | `value`       | Valores elegidos (array, JSON o separados por comas). | `string \| string[]`      | `[]`        |


## Events

| Event        | Description                            | Type                    |
| ------------ | -------------------------------------- | ----------------------- |
| `samiChange` | Al cambiar; detalle: valores elegidos. | `CustomEvent<string[]>` |


## Methods

### `clear() => Promise<void>`

Quita todo lo elegido.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-facet --> sami-icon
  style sami-facet fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
