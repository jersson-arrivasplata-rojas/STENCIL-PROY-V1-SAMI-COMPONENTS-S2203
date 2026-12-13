<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-price-breakdown>` — Desglose de precio

**Price breakdown** · *Detalhamento de preço* · Categoría: Carrito, precios y pagos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-price-breakdown.html

Desglose de precio: líneas (precio × noches, tasas, descuentos, comisiones)
y total. Para la columna de reserva, el resumen del pago o el detalle de
cómo se reparte un cobro (adelanto, saldo pendiente…).
El total se calcula sumando las líneas que no son `info` (o se fija con `total`).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `collapsible` | `collapsible` | `boolean` | `false` | Las líneas se pliegan tras «Ver desglose» (el total siempre se ve). |
| `currency` | `currency` | `string` | `'PEN'` | Moneda (ISO 4217). |
| `due-amount` | `dueAmount` | `number` | — | Importe de la línea destacada. |
| `due-label` | `dueLabel` | `string` | — | Línea destacada tras el total («Pagas hoy», «Saldo pendiente»). |
| `heading` | `heading` | `string` | — | Título sobre las líneas. |
| `lines` | `lines` | `PriceLine[] \| string` | `[]` | Líneas (array o JSON). |
| `total` | `total` | `number` | — | Total (por defecto, la suma). |
| `total-label` | `totalLabel` | `string` | — | Etiqueta del total. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Nota o botón bajo el total. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `PriceLine`

```ts
export interface PriceLine {
  label: string;
  /** Importe (negativo para descuentos). */
  amount: number;
  /** Aclaración bajo la etiqueta («S/ 420 × 2 personas»). */
  hint?: string;
  /** `discount` en verde, `muted` en gris (p. ej. comisiones informativas). */
  tone?: 'default' | 'discount' | 'muted';
  /** Icono a la izquierda. */
  icon?: string;
  /** Línea informativa que no suma al total. */
  info?: boolean;
  /** Texto en lugar del importe («Gratis», «Se calcula después»). */
  value?: string;
}
```

## Usa por dentro

`sami-icon`
