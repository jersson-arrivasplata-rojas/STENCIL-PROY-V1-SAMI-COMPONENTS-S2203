<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-ticket-selector>` — Selector de entradas

**Ticket selector** · *Seletor de ingressos* · Categoría: Carrito, precios y pagos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-ticket-selector.html

Selector de entradas por tipo (general, VIP, preferencial, preventa):
precio, cargo por servicio, entradas restantes, agotado o próximamente,
cantidad con − y +, máximo por compra y total con cargos. El botón emite
`samiCheckout` con las líneas elegidas.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `checkout-label` | `checkoutLabel` | `string` | — | Texto del botón (vacío: sin botón). |
| `currency` | `currency` | `string` | `'PEN'` | Moneda ISO 4217. |
| `few-threshold` | `fewThreshold` | `number` | `20` | Muestra «Quedan N» por debajo de este número. |
| `heading` | `heading` | `string` | — | Título. |
| `max-total` | `maxTotal` | `number` | `10` | Máximo de entradas por compra (todas juntas). |
| `tickets` | `tickets` | `TicketType[] \| string` | `[]` | Tipos de entrada (array o JSON). |
| `value` | `value` | `number \| string` | `{}` | Cantidades: `{ id: n }` (objeto o JSON). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `{ value: Record<string, number>; lines: TicketLine[]; total: number; count: number; }` | Al cambiar cantidades. |
| `samiCheckout` | `{ value: Record<string, number>; lines: TicketLine[]; total: number; count: number; }` | Al pulsar el botón. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `TicketType`

```ts
export interface TicketType {
  id: string;
  name: string;
  description?: string;
  price: number;
  /** Cargo por servicio, por entrada. */
  fee?: number;
  /** Entradas que quedan (muestra «Quedan N» si son pocas). */
  available?: number;
  /** Máximo por compra de este tipo. */
  max?: number;
  /** `soldout`, `soon` (próximamente) o `ended` (venta terminada). */
  status?: 'available' | 'soldout' | 'soon' | 'ended';
  /** Texto del estado o fin de la venta («Hasta el 15 dic»). */
  note?: string;
}
```

### `TicketLine`

```ts
export interface TicketLine {
  ticket: TicketType;
  quantity: number;
  subtotal: number;
  fees: number;
}
```

## Usa por dentro

`sami-quantity-stepper`, `sami-icon`, `sami-button`
