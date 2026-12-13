<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-usage-card>` — Tarjeta de consumo

**Usage card** · *Cartão de consumo* · Categoría: Avatares, insignias y marca · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-usage-card.html

Bloque de consumo de un plan o una cuota: créditos, almacenamiento, usuarios.
Título, segunda línea, barra de progreso y un enlace para ampliar. Pensado
para el pie de la barra lateral (toma sus colores) y también para paneles.
`compact` lo reduce a un anillo con el porcentaje (barra lateral contraída):
el nombre y la cifra quedan en el texto accesible y en el tooltip.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `compact` | `compact` | `boolean` | `false` | Versión mínima: anillo con el porcentaje (p. ej. en la barra lateral contraída). |
| `description` | `description` | `string` | — | Segunda línea («Se renuevan el 1 de enero»). |
| `heading` | `heading` | `string` | — | **Obligatoria.** Qué se consume («Créditos de análisis», «Almacenamiento»). |
| `href` | `href` | `string` | — | Enlace para ampliar o gestionar el plan. |
| `label` | `label` | `string` | — | Etiqueta de la barra. Por defecto «Usado». |
| `link-label` | `linkLabel` | `string` | — | Texto del enlace. Por defecto «Ampliar el plan». |
| `max` | `max` | `number` | `100` | Límite. |
| `tone` | `tone` | `"accent" \| "auto" \| "cancelled" \| "completed" \| "confirmation" \| "critical" \| "danger" \| "degraded" \| "deprecated" \| "disabled" \| "discovery" \| "error" \| "experimental" \| "expired" \| "failed" \| "forbidden" \| "info" \| "loading" \| "maintenance" \| "neutral" \| "new" \| "offline" \| "online" \| "pending" \| "processing" \| "secure" \| "success" \| "unauthorized" \| "updated" \| "warning" \| string & {}` | `'auto'` | Tono o estado (`degraded`, `critical`…); `auto` según el porcentaje. |
| `value` | `value` | `number` | `0` | Consumo actual. |
| `value-text` | `valueText` | `string` | — | Texto de la cifra («6.800 de 10.000»). Por defecto, el porcentaje. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido extra bajo la barra (un botón, una nota). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ToneOrStatus`

```ts
export type ToneOrStatus = BaseTone | SamiStatus | (string & {});
```

## Usa por dentro

`sami-progress`
