<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-coupon>` — Cupón

**Coupon** · *Cupom* · Categoría: Carrito, precios y pagos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-coupon.html

Cupón con forma de vale: a la izquierda el beneficio («-20 %», «S/ 15»,
«2×1»), a la derecha el título, las condiciones, el vencimiento y el código
para copiar. `status` lo marca aplicado, usado o vencido; la acción emite
`samiApply`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `action-label` | `actionLabel` | `string` | — | Texto del botón (vacío: sin botón). |
| `code` | `code` | `string` | — | Código para copiar. |
| `description` | `description` | `string` | — | Condiciones («Pedido mínimo S/ 40. Solo delivery»). |
| `expires` | `expires` | `string` | — | Vencimiento (fecha ISO). |
| `heading` | `heading` | `string` | — | **Obligatoria.** Título. |
| `status` | `status` | `"applied" \| "available" \| "expired" \| "used"` | `'available'` | Estado. |
| `tone` | `tone` | `"accent" \| "danger" \| "success" \| "warning"` | `'accent'` | Tono de la parte izquierda. |
| `value` | `value` | `string` | — | **Obligatoria.** Beneficio en grande («-20 %», «S/ 15», «2×1»). |
| `value-label` | `valueLabel` | `string` | — | Texto bajo el beneficio («DSCTO», «de regalo»). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiApply` | `{ code?: string; }` | Al pulsar el botón. |

## Usa por dentro

`sami-icon`, `sami-copy-button`, `sami-button`
