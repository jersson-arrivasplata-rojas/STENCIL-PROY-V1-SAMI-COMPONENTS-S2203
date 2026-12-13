<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-report-card>` — Tarjeta de informe

**Report card** · *Cartão de relatório* · Categoría: Tarjetas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-report-card.html

Tarjeta de informe guardado: título enlazado (toda la tarjeta es clicable),
vista previa del gráfico, cifra principal, programación y menú de acciones.
Vista `card` (cuadrícula) o `list` (fila).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `change` | `change` | `string` | — | Variación para la cifra principal (p. ej. "+6,8 %"). |
| `change-tone` | `changeTone` | `"danger" \| "neutral" \| "success"` | `'neutral'` | Tono de la variación. |
| `chart-type` | `chartType` | `"area" \| "bar" \| "donut" \| "gauge" \| "heatmap" \| "line" \| "pie" \| "polar" \| "radar" \| "scatter"` | `'line'` | Tipo de la vista previa. |
| `data` | `data` | `ChartData \| string` | — | Datos de la vista previa (objeto o JSON). |
| `description` | `description` | `string` | — | Qué mide y cómo se divide. |
| `heading` | `heading` | `string` | `''` | Nombre del informe. |
| `href` | `href` | `string` | — | Enlace a la página completa. |
| `loading` | `loading` | `boolean` | `false` | Cargando (esqueleto). |
| `meta` | `meta` | `string` | — | Metadatos: "Actualizado hace 2 h · Abierto 34 veces". |
| `report-id` | `reportId` | `string` | — | Identificador que viaja en los eventos. |
| `schedule` | `schedule` | `string` | — | Programación de envío: "Lunes 8:00". |
| `stacked` | `stacked` | `boolean` | `false` | Barras apiladas en la vista previa. |
| `starred` | `starred` | `boolean` | `false` | Destacado. |
| `value` | `value` | `string` | — | Cifra principal ya formateada (p. ej. "$184,2 mil"). |
| `value-format` | `valueFormat` | `"compact" \| "currency" \| "decimal" \| "duration" \| "number" \| "percent" \| "time"` | `'number'` | Formato de valores. |
| `view` | `view` | `"card" \| "list"` | `'card'` | Disposición. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiAction` | `{ action: ReportAction; id?: string; heading: string; }` | Acción elegida en la tarjeta o en su menú. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ChartType`

```ts
export type ChartType = 'line' | 'area' | 'bar' | 'donut' | 'pie' | 'polar' | 'scatter' | 'gauge' | 'radar' | 'heatmap';
```

### `ChartData`

```ts
export interface ChartData {
  labels: string[];
  series: ChartSeries[];
}
```

### `ValueFormat`

```ts
export type ValueFormat = 'number' | 'compact' | 'currency' | 'percent' | 'decimal' | 'time' | 'duration';
```

### `ReportAction`

```ts
export type ReportAction = 'open' | 'star' | 'edit' | 'duplicate' | 'schedule' | 'share' | 'export';
```

## Usa por dentro

`sami-skeleton`, `sami-button`, `sami-popover`, `sami-menu-item`, `sami-chart`, `sami-badge`
