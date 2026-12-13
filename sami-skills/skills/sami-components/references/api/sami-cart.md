<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-cart>` — Carrito

**Cart** · *Carrinho* · Categoría: Carrito, precios y pagos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-cart.html

Carrito o resumen del pedido: productos con foto, opciones y cantidad,
subtotal, descuento, envío (gratis desde un monto, con barra de progreso),
tarifa de servicio y total. Avisa si falta para el pedido mínimo y bloquea
el pago hasta alcanzarlo. Opcionalmente incluye el campo de cupón.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `checkout-label` | `checkoutLabel` | `string` | — | Texto del botón de pago. |
| `currency` | `currency` | `string` | `'PEN'` | Moneda ISO 4217. |
| `delivery-fee` | `deliveryFee` | `number` | — | Costo de envío (vacío: no se muestra). |
| `discount` | `discount` | `number` | `0` | Descuento aplicado (positivo). |
| `discount-label` | `discountLabel` | `string` | — | Texto del descuento («Cupón BIENVENIDO»). |
| `editable` | `editable` | `boolean` | `true` | Permite cambiar cantidades y quitar productos. |
| `free-delivery-from` | `freeDeliveryFrom` | `number` | — | Envío gratis desde este subtotal. |
| `heading` | `heading` | `string` | — | Título. |
| `hide-checkout` | `hideCheckout` | `boolean` | `false` | Oculta el botón de pago (resumen de un pedido ya hecho). |
| `hide-summary` | `hideSummary` | `boolean` | `false` | Oculta el resumen de importes (cuando la página lo muestra aparte, p. ej. en el pago). |
| `items` | `items` | `CartItem[] \| string` | `[]` | Productos (array o JSON). |
| `merchant` | `merchant` | `string` | — | Negocio (segunda línea del título). |
| `min-order` | `minOrder` | `number` | — | Pedido mínimo (subtotal). |
| `promo` | `promo` | `boolean` | `false` | Muestra el campo de cupón. |
| — (solo JS) | `promoValidate` | `(code: string) => PromoResult \| Promise<PromoResult>` | — | Validador del cupón (ver `sami-promo-code`). |
| `service-fee` | `serviceFee` | `number` | — | Tarifa de servicio. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `{ items: CartItem[]; totals: CartTotals; }` | Al cambiar productos o cantidades. |
| `samiCheckout` | `{ items: CartItem[]; totals: CartTotals; }` | Al pulsar el botón de pago. |
| `samiRemove` | `{ item: CartItem; }` | Al quitar un producto. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `CartItem`

```ts
export interface CartItem {
  id: string;
  name: string;
  image?: string;
  /** Resumen de opciones («Grande, Papas fritas»). */
  options?: string;
  /** Nota del cliente. */
  note?: string;
  /** Precio unitario. */
  price: number;
  /** Precio unitario anterior (tachado). */
  oldPrice?: number;
  quantity: number;
  max?: number;
}
```

### `PromoResult`

```ts
export interface PromoResult {
  ok: boolean;
  /** Texto bajo el campo («−S/ 10.00 en tu pedido» o el motivo del rechazo). */
  message?: string;
}
```

### `CartTotals`

```ts
export interface CartTotals {
  count: number;
  subtotal: number;
  discount: number;
  delivery: number;
  service: number;
  total: number;
  /** Lo que falta para el pedido mínimo (0 si ya se alcanzó). */
  missingForMin: number;
}
```

## Usa por dentro

`sami-empty-state`, `sami-icon`, `sami-quantity-stepper`, `sami-promo-code`, `sami-button`
