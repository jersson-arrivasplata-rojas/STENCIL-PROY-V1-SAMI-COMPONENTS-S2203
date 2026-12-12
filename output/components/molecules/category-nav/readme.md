# sami-category-nav



<!-- Auto Generated Below -->


## Overview

Navegación por categorías con icono o ilustración: los mosaicos de
«Explora también» o la fila de categorías con icono de los buscadores
(Tours · Guías · Experiencias · Movilidad…).

- `variant="tiles"`: rejilla de mosaicos.
- `variant="tabs"`: fila desplazable con flechas; el elegido se subraya.
- Con `href` en los ítems son enlaces; sin él, botones de una sola opción
  (`aria-pressed`) que emiten `samiChange`.

## Properties

| Property       | Attribute      | Description                        | Type                       | Default     |
| -------------- | -------------- | ---------------------------------- | -------------------------- | ----------- |
| `deselectable` | `deselectable` | Pulsar la elegida la deselecciona. | `boolean`                  | `false`     |
| `items`        | `items`        | Categorías (array o JSON).         | `CategoryItem[] \| string` | `[]`        |
| `label`        | `label`        | Nombre accesible.                  | `string`                   | `undefined` |
| `minTile`      | `min-tile`     | Ancho mínimo de cada mosaico.      | `string`                   | `'120px'`   |
| `value`        | `value`        | Elegida.                           | `string`                   | `undefined` |
| `variant`      | `variant`      | Aspecto.                           | `"tabs" \| "tiles"`        | `'tiles'`   |


## Events

| Event        | Description                                           | Type                  |
| ------------ | ----------------------------------------------------- | --------------------- |
| `samiChange` | Al elegir; detalle: valor (vacío si se deselecciona). | `CustomEvent<string>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-category-nav --> sami-icon
  style sami-category-nav fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
