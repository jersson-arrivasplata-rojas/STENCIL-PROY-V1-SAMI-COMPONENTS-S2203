<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-progress>` — Barra de progreso

**Progress bar** · *Barra de progresso* · Categoría: Gráficos e indicadores · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-progress.html

Medidor: el relleno lleva la severidad y la pista es un paso más claro
de la misma rampa, así el estado se lee en toda la barra.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `animated` | `animated` | `boolean` | `false` | Rayas en movimiento (implica `striped`; se detiene con «reducir movimiento»). |
| `indeterminate` | `indeterminate` | `boolean` | `false` | Progreso sin valor conocido (carga en curso). |
| `label` | `label` | `string` | — | Etiqueta visible (y nombre accesible). |
| `max` | `max` | `number` | `100` | Valor máximo. |
| `segments` | `segments` | `string \| { label: string; value: number; }[]` | — | Varios tramos en la misma barra (p. ej. almacenamiento por tipo): array o JSON `[{ "label": "Fotos", "value": 30 }]`. Colores de serie en orden; muestra leyenda. |
| `show-value` | `showValue` | `boolean` | `true` | Muestra el porcentaje a la derecha de la etiqueta. |
| `size` | `size` | `"lg" \| "md" \| "sm"` | `'md'` | Grosor de la barra. |
| `striped` | `striped` | `boolean` | `false` | Relleno con rayas diagonales. |
| `tone` | `tone` | `"accent" \| "auto" \| "cancelled" \| "completed" \| "confirmation" \| "critical" \| "danger" \| "degraded" \| "deprecated" \| "disabled" \| "discovery" \| "error" \| "experimental" \| "expired" \| "failed" \| "forbidden" \| "info" \| "loading" \| "maintenance" \| "neutral" \| "new" \| "offline" \| "online" \| "pending" \| "processing" \| "secure" \| "success" \| "unauthorized" \| "updated" \| "warning" \| string & {}` | `'accent'` | Tono o estado (`processing`, `completed`, `failed`, `degraded`, `critical`…). `auto` pasa a warning ≥ 80 % y a danger ≥ 95 %. |
| `value` | `value` | `number` | `0` | Valor actual. |
| `value-text` | `valueText` | `string` | — | Texto alternativo del valor (p. ej. "6.800 de 10.000 créditos"). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ToneOrStatus`

```ts
export type ToneOrStatus = BaseTone | SamiStatus | (string & {});
```
