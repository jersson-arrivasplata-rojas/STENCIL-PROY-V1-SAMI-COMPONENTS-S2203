# sami-kanban



<!-- Auto Generated Below -->


## Overview

Tablero kanban: columnas con recuento y total, tarjetas que se arrastran
entre columnas (ratón o táctil) y movimiento con teclado desde el asa de
cada tarjeta: Espacio levanta, ↑/↓ cambian el orden, ←/→ cambian de
columna, Espacio suelta y Esc cancela.

## Properties

| Property      | Attribute      | Description                                                                                | Type                                                                                    | Default      |
| ------------- | -------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- | ------------ |
| `addable`     | `addable`      | Muestra en cada columna el botón «Añadir tarjeta» (emite samiAddCard).                     | `boolean`                                                                               | `false`      |
| `cards`       | `cards`        | Tarjetas: array o JSON `[{ "id": "1", "column": "nuevo", "title": "…" }]`.                 | `KanbanCard[] \| string`                                                                | `[]`         |
| `columns`     | `columns`      | Columnas: array o JSON `[{ "id": "nuevo", "title": "Nuevo" }]`.                            | `KanbanColumn[] \| string`                                                              | `[]`         |
| `currency`    | `currency`     | Moneda para valueFormat="currency".                                                        | `string`                                                                                | `'USD'`      |
| `label`       | `label`        | Nombre accesible del tablero.                                                              | `string`                                                                                | `undefined`  |
| `pressDelay`  | `press-delay`  | En pantallas táctiles, milisegundos de pulsación antes de levantar el elemento (120–1500). | `number`                                                                                | `300`        |
| `valueFormat` | `value-format` | Formato de `value` en tarjetas y totales.                                                  | `"compact" \| "currency" \| "decimal" \| "duration" \| "number" \| "percent" \| "time"` | `'currency'` |


## Events

| Event           | Description                                          | Type                      |
| --------------- | ---------------------------------------------------- | ------------------------- |
| `samiAddCard`   | Clic en «Añadir tarjeta»; detalle: id de la columna. | `CustomEvent<string>`     |
| `samiCardClick` | Clic o Enter en una tarjeta; detalle: la tarjeta.    | `CustomEvent<KanbanCard>` |
| `samiCardMove`  | Se emite al mover una tarjeta.                       | `CustomEvent<KanbanMove>` |


## Dependencies

### Depends on

- [sami-badge](../../atoms/badge)
- [sami-icon](../../atoms/icon)
- [sami-avatar-group](../../molecules/avatar-group)

### Graph
```mermaid
graph TD;
  sami-kanban --> sami-badge
  sami-kanban --> sami-icon
  sami-kanban --> sami-avatar-group
  sami-badge --> sami-icon
  sami-avatar-group --> sami-avatar
  style sami-kanban fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
