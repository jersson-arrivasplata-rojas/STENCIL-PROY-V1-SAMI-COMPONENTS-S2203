# sami-timeline



<!-- Auto Generated Below -->


## Overview

Línea de tiempo de actividad (historial de un pedido, auditoría, feed del equipo).
Las fechas recientes se muestran en relativo ("hace 3 horas") y, pasada una
semana, en absoluto; la fecha exacta queda en un <time datetime>.

## Properties

| Property    | Attribute    | Description                                             | Type                       | Default     |
| ----------- | ------------ | ------------------------------------------------------- | -------------------------- | ----------- |
| `compact`   | `compact`    | Variante compacta (menos espacio vertical).             | `boolean`                  | `false`     |
| `emptyText` | `empty-text` | Texto cuando no hay eventos.                            | `string`                   | `undefined` |
| `items`     | `items`      | Eventos: array o JSON, del más reciente al más antiguo. | `TimelineItem[] \| string` | `[]`        |


## Dependencies

### Depends on

- [sami-avatar](../../atoms/avatar)
- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-timeline --> sami-avatar
  sami-timeline --> sami-icon
  style sami-timeline fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
