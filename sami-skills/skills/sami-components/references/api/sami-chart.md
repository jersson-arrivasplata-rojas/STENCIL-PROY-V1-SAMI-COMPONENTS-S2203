<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-chart>` — Gráfico

**Chart** · *Gráfico* · Categoría: Gráficos e indicadores · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-chart.html

Gráfico SVG sin dependencias, con las reglas de dataviz:
- Colores categóricos en orden fijo (--sami-series-1…8), validados para daltonismo.
- Marcas finas: líneas de 2px, barras ≤ 24px con extremo de dato redondeado (4px)
  y esquina recta en la base, 2px de hueco entre barras/segmentos, anillo de superficie en los puntos.
- Leyenda con ≥ 2 series; tooltip con crosshair (línea/área) o por banda (barras); mismo detalle con teclado.
- Vista de tabla siempre disponible; textura 45°/135° opcional (CVD, impresión).
- Al recargar (`loading`) conserva el render anterior con opacidad reducida: sin saltos.

Tipos: line, area, bar (vertical u `horizontal`, agrupadas o `stacked`), donut, pie,
scatter (series con `points: [[x, y], …]`) y gauge (un valor sobre `max`).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `compact` | `compact` | `boolean` | `false` | Vista previa sin ejes, leyenda ni interacción (tarjetas). |
| `currency` | `currency` | `string` | `'USD'` | Moneda para valueFormat="currency". |
| `data` | `data` | `ChartData \| string` | — | Datos: { labels: string[], series: [{ name, values, slot?, comparison? }] } (objeto o JSON). |
| `height` | `height` | `number` | `260` | Alto del área de dibujo en px. |
| `horizontal` | `horizontal` | `boolean` | `false` | Barras horizontales (etiquetas largas o rankings). Solo type="bar". |
| `label` | `label` | `string` | `''` | Nombre accesible del gráfico (y título de la tabla). |
| `legend` | `legend` | `"auto" \| "none"` | `'auto'` | Leyenda: auto (≥ 2 series) o none. |
| `loading` | `loading` | `boolean` | `false` | Recargando: mantiene el marco anterior atenuado. |
| `max` | `max` | `number` | `100` | Máximo de la escala del indicador (type="gauge"). |
| `show-values` | `showValues` | `boolean` | `false` | Mapa de calor: escribe el valor dentro de cada celda (si cabe), con tinta que contrasta con el relleno. |
| `show-view-toggle` | `showViewToggle` | `boolean` | `true` | Muestra el botón para alternar gráfico / tabla. |
| `stacked` | `stacked` | `boolean` | `false` | Barras apiladas en lugar de agrupadas. |
| `target` | `target` | `number` | — | Línea de referencia (objetivo, límite). |
| `target-label` | `targetLabel` | `string` | — | Nombre de la línea de referencia. |
| `texture` | `texture` | `boolean` | `false` | Activa la textura de rayas (canal de accesibilidad, no decorativo). |
| `type` | `type` | `"area" \| "bar" \| "donut" \| "gauge" \| "heatmap" \| "line" \| "pie" \| "polar" \| "radar" \| "scatter"` | `'line'` | Tipo de gráfico. |
| `value-format` | `valueFormat` | `"compact" \| "currency" \| "decimal" \| "duration" \| "number" \| "percent" \| "time"` | `'number'` | Formato de los valores. |
| `view` | `view` | `"chart" \| "table"` | `'chart'` | Vista actual. |
| `x-format` | `xFormat` | `"compact" \| "currency" \| "decimal" \| "duration" \| "number" \| "percent" \| "time"` | `'number'` | Formato de los valores del eje X (type="scatter"). |
| `x-label` | `xLabel` | `string` | — | Título del eje X (type="scatter"). |
| `y-label` | `yLabel` | `string` | — | Título del eje Y (type="scatter"). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ChartData`

```ts
export interface ChartData {
  labels: string[];
  series: ChartSeries[];
}
```

### `ChartType`

```ts
export type ChartType = 'line' | 'area' | 'bar' | 'donut' | 'pie' | 'polar' | 'scatter' | 'gauge' | 'radar' | 'heatmap';
```

### `ValueFormat`

```ts
export type ValueFormat = 'number' | 'compact' | 'currency' | 'percent' | 'decimal' | 'time' | 'duration';
```

## Usa por dentro

`sami-skeleton`, `sami-empty-state`, `sami-button`
