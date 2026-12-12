# sami-report-card



<!-- Auto Generated Below -->


## Overview

Tarjeta de informe guardado: título enlazado (toda la tarjeta es clicable),
vista previa del gráfico, cifra principal, programación y menú de acciones.
Vista `card` (cuadrícula) o `list` (fila).

## Properties

| Property      | Attribute      | Description                                           | Type                                                                                                       | Default     |
| ------------- | -------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------- |
| `change`      | `change`       | Variación para la cifra principal (p. ej. "+6,8 %").  | `string`                                                                                                   | `undefined` |
| `changeTone`  | `change-tone`  | Tono de la variación.                                 | `"danger" \| "neutral" \| "success"`                                                                       | `'neutral'` |
| `chartType`   | `chart-type`   | Tipo de la vista previa.                              | `"area" \| "bar" \| "donut" \| "gauge" \| "heatmap" \| "line" \| "pie" \| "polar" \| "radar" \| "scatter"` | `'line'`    |
| `data`        | `data`         | Datos de la vista previa (objeto o JSON).             | `ChartData \| string`                                                                                      | `undefined` |
| `description` | `description`  | Qué mide y cómo se divide.                            | `string`                                                                                                   | `undefined` |
| `heading`     | `heading`      | Nombre del informe.                                   | `string`                                                                                                   | `''`        |
| `href`        | `href`         | Enlace a la página completa.                          | `string`                                                                                                   | `undefined` |
| `loading`     | `loading`      | Cargando (esqueleto).                                 | `boolean`                                                                                                  | `false`     |
| `meta`        | `meta`         | Metadatos: "Actualizado hace 2 h · Abierto 34 veces". | `string`                                                                                                   | `undefined` |
| `reportId`    | `report-id`    | Identificador que viaja en los eventos.               | `string`                                                                                                   | `undefined` |
| `schedule`    | `schedule`     | Programación de envío: "Lunes 8:00".                  | `string`                                                                                                   | `undefined` |
| `stacked`     | `stacked`      | Barras apiladas en la vista previa.                   | `boolean`                                                                                                  | `false`     |
| `starred`     | `starred`      | Destacado.                                            | `boolean`                                                                                                  | `false`     |
| `value`       | `value`        | Cifra principal ya formateada (p. ej. "$184,2 mil").  | `string`                                                                                                   | `undefined` |
| `valueFormat` | `value-format` | Formato de valores.                                   | `"compact" \| "currency" \| "decimal" \| "duration" \| "number" \| "percent" \| "time"`                    | `'number'`  |
| `view`        | `view`         | Disposición.                                          | `"card" \| "list"`                                                                                         | `'card'`    |


## Events

| Event        | Description                                | Type                                                                   |
| ------------ | ------------------------------------------ | ---------------------------------------------------------------------- |
| `samiAction` | Acción elegida en la tarjeta o en su menú. | `CustomEvent<{ action: ReportAction; id?: string; heading: string; }>` |


## Dependencies

### Depends on

- [sami-skeleton](../../atoms/skeleton)
- [sami-button](../../atoms/button)
- [sami-popover](../popover)
- [sami-menu-item](../menu-item)
- [sami-chart](../../organims/chart)
- [sami-badge](../../atoms/badge)

### Graph
```mermaid
graph TD;
  sami-report-card --> sami-skeleton
  sami-report-card --> sami-button
  sami-report-card --> sami-popover
  sami-report-card --> sami-menu-item
  sami-report-card --> sami-chart
  sami-report-card --> sami-badge
  sami-button --> sami-icon
  sami-menu-item --> sami-icon
  sami-chart --> sami-skeleton
  sami-chart --> sami-empty-state
  sami-chart --> sami-button
  sami-empty-state --> sami-icon
  sami-badge --> sami-icon
  style sami-report-card fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
