<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-range>` — Deslizador

**Range slider** · *Controle deslizante* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-range.html

Deslizador sobre <input type="range"> nativo (teclado, táctil y lectores de
pantalla sin trabajo extra). Con `dual` elige un intervalo con dos tiradores.

Úsalo para valores aproximados (presupuesto, umbral); si el número exacto
importa, acompáñalo de un campo numérico.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `currency` | `currency` | `string` | `'USD'` | Moneda para valueFormat="currency". |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `dual` | `dual` | `boolean` | `false` | Dos tiradores para elegir un intervalo. |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta la etiqueta visualmente. |
| `hint` | `hint` | `string` | — | Texto de ayuda. |
| `label` | `label` | `string` | — | Etiqueta visible. |
| `max` | `max` | `number` | `100` | Máximo. |
| `min` | `min` | `number` | `0` | Mínimo. |
| `name` | `name` | `string` | — | name para formularios (con `dual` se envían `name` dos veces). |
| `show-limits` | `showLimits` | `boolean` | `true` | Muestra el mínimo y el máximo bajo la pista. |
| `show-value` | `showValue` | `boolean` | `true` | Muestra el valor actual junto a la etiqueta. |
| `step` | `step` | `number` | `1` | Paso. |
| `suffix` | `suffix` | `string` | `''` | Sufijo tras el valor (p. ej. " GB"). |
| `value` | `value` | `number \| number[] \| string` | `0` | Valor: número, o `[desde, hasta]` (array o JSON) con `dual`. |
| `value-format` | `valueFormat` | `"compact" \| "currency" \| "decimal" \| "duration" \| "number" \| "percent" \| "time"` | `'number'` | Formato del valor mostrado. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `number \| number[]` | Al soltar; detalle: número o [desde, hasta]. |
| `samiInput` | `number \| number[]` | Mientras se arrastra; detalle: número o [desde, hasta]. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ValueFormat`

```ts
export type ValueFormat = 'number' | 'compact' | 'currency' | 'percent' | 'decimal' | 'time' | 'duration';
```
