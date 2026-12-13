<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-order-tracker>` — Seguimiento de pedido

**Order tracker** · *Rastreamento de pedido* · Categoría: Carrito, precios y pagos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-order-tracker.html

Seguimiento de un pedido o envío: hora estimada de llegada, barra por
etapas, lista de pasos con su hora y tarjeta del repartidor con llamar y
escribir. `status="cancelled"` lo marca como cancelado. Cada cambio de paso
se anuncia a los lectores de pantalla.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `courier` | `courier` | `Courier \| string` | — | Repartidor (objeto o JSON). |
| `current` | `current` | `string` | `'received'` | Clave del paso actual. |
| `eta` | `eta` | `string` | — | Llegada estimada («12:40 – 12:50» o «15–25 min»). |
| `eta-label` | `etaLabel` | `string` | — | Rótulo de la llegada estimada. |
| `heading` | `heading` | `string` | — | Título (por defecto, el paso actual). |
| `order-id` | `orderId` | `string` | — | Número de pedido. |
| `status` | `status` | `"active" \| "cancelled"` | `'active'` | Estado general. |
| `steps` | `steps` | `TrackerStep[] \| string` | `[]` | Pasos (array o JSON). Por defecto: recibido, confirmado, en preparación, en camino y entregado. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiContact` | `{ channel: "call" \| "chat"; courier: Courier; }` | Al pulsar llamar o escribir al repartidor. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `Courier`

```ts
export interface Courier {
  name: string;
  avatar?: string;
  /** Vehículo («Moto»). */
  vehicle?: string;
  /** Placa. */
  plate?: string;
  rating?: number;
  phone?: string;
}
```

### `TrackerStep`

```ts
export interface TrackerStep {
  key: string;
  label: string;
  description?: string;
  /** Hora en que ocurrió («12:04»). */
  time?: string;
  icon?: string;
}
```

## Usa por dentro

`sami-icon`, `sami-button`
