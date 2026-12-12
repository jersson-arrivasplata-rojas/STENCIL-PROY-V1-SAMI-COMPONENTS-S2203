# sami-chart



<!-- Auto Generated Below -->


## Overview

Gráfico SVG sin dependencias, con las reglas de dataviz:
- Colores categóricos en orden fijo (--sami-series-1…8), validados para daltonismo.
- Marcas finas: líneas de 2px, barras ≤ 24px con extremo de dato redondeado (4px)
  y esquina recta en la base, 2px de hueco entre barras/segmentos, anillo de superficie en los puntos.
- Leyenda con ≥ 2 series; tooltip con crosshair (línea/área) o por banda (barras); mismo detalle con teclado.
- Vista de tabla siempre disponible; textura 45°/135° opcional (CVD, impresión).
- Al recargar (`loading`) conserva el render anterior con opacidad reducida: sin saltos.

Tipos: line, area, bar (vertical u `horizontal`, agrupadas o `stacked`), donut, pie,
scatter (series con `points: [[x, y], …]`) y gauge (un valor sobre `max`).

## Properties

| Property         | Attribute          | Description                                                                                             | Type                                                                                                       | Default     |
| ---------------- | ------------------ | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------- |
| `compact`        | `compact`          | Vista previa sin ejes, leyenda ni interacción (tarjetas).                                               | `boolean`                                                                                                  | `false`     |
| `currency`       | `currency`         | Moneda para valueFormat="currency".                                                                     | `string`                                                                                                   | `'USD'`     |
| `data`           | `data`             | Datos: { labels: string[], series: [{ name, values, slot?, comparison? }] } (objeto o JSON).            | `ChartData \| string`                                                                                      | `undefined` |
| `height`         | `height`           | Alto del área de dibujo en px.                                                                          | `number`                                                                                                   | `260`       |
| `horizontal`     | `horizontal`       | Barras horizontales (etiquetas largas o rankings). Solo type="bar".                                     | `boolean`                                                                                                  | `false`     |
| `label`          | `label`            | Nombre accesible del gráfico (y título de la tabla).                                                    | `string`                                                                                                   | `''`        |
| `legend`         | `legend`           | Leyenda: auto (≥ 2 series) o none.                                                                      | `"auto" \| "none"`                                                                                         | `'auto'`    |
| `loading`        | `loading`          | Recargando: mantiene el marco anterior atenuado.                                                        | `boolean`                                                                                                  | `false`     |
| `max`            | `max`              | Máximo de la escala del indicador (type="gauge").                                                       | `number`                                                                                                   | `100`       |
| `showValues`     | `show-values`      | Mapa de calor: escribe el valor dentro de cada celda (si cabe), con tinta que contrasta con el relleno. | `boolean`                                                                                                  | `false`     |
| `showViewToggle` | `show-view-toggle` | Muestra el botón para alternar gráfico / tabla.                                                         | `boolean`                                                                                                  | `true`      |
| `stacked`        | `stacked`          | Barras apiladas en lugar de agrupadas.                                                                  | `boolean`                                                                                                  | `false`     |
| `target`         | `target`           | Línea de referencia (objetivo, límite).                                                                 | `number`                                                                                                   | `undefined` |
| `targetLabel`    | `target-label`     | Nombre de la línea de referencia.                                                                       | `string`                                                                                                   | `undefined` |
| `texture`        | `texture`          | Activa la textura de rayas (canal de accesibilidad, no decorativo).                                     | `boolean`                                                                                                  | `false`     |
| `type`           | `type`             | Tipo de gráfico.                                                                                        | `"area" \| "bar" \| "donut" \| "gauge" \| "heatmap" \| "line" \| "pie" \| "polar" \| "radar" \| "scatter"` | `'line'`    |
| `valueFormat`    | `value-format`     | Formato de los valores.                                                                                 | `"compact" \| "currency" \| "decimal" \| "duration" \| "number" \| "percent" \| "time"`                    | `'number'`  |
| `view`           | `view`             | Vista actual.                                                                                           | `"chart" \| "table"`                                                                                       | `'chart'`   |
| `xFormat`        | `x-format`         | Formato de los valores del eje X (type="scatter").                                                      | `"compact" \| "currency" \| "decimal" \| "duration" \| "number" \| "percent" \| "time"`                    | `'number'`  |
| `xLabel`         | `x-label`          | Título del eje X (type="scatter").                                                                      | `string`                                                                                                   | `undefined` |
| `yLabel`         | `y-label`          | Título del eje Y (type="scatter").                                                                      | `string`                                                                                                   | `undefined` |


## Dependencies

### Used by

 - [sami-report-card](../../molecules/report-card)

### Depends on

- [sami-skeleton](../../atoms/skeleton)
- [sami-empty-state](../../molecules/empty-state)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-chart --> sami-skeleton
  sami-chart --> sami-empty-state
  sami-chart --> sami-button
  sami-empty-state --> sami-icon
  sami-button --> sami-icon
  sami-report-card --> sami-chart
  style sami-chart fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
