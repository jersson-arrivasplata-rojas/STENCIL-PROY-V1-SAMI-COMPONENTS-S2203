<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-pricing>` — Planes y precios

**Pricing plans** · *Planos e preços* · Categoría: Carrito, precios y pagos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-pricing.html

Tabla de planes y precios: facturación mensual o anual (con «Ahorra
40 %»), plan destacado, precio tachado, características incluidas y no
incluidas, nota, plazas para planes de equipo y botón por plan. El precio
anual se muestra por mes y con el total del año debajo.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `annual-note` | `annualNote` | `string` | — | Texto de ahorro junto a «Anual» («Ahorra 40 %»). |
| `billing` | `billing` | `"annual" \| "monthly"` | `'monthly'` | Facturación. |
| `currency` | `currency` | `string` | `'USD'` | Moneda por defecto. |
| `plans` | `plans` | `PricingPlan[] \| string` | `[]` | Planes (array o JSON). |
| `show-toggle` | `showToggle` | `boolean` | — | Muestra el selector mensual/anual (por defecto, si algún plan tiene los dos precios). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `"annual" \| "monthly"` | Al cambiar la facturación. |
| `samiSelect` | `{ plan: PricingPlan; billing: "monthly" \| "annual"; seats?: number; price: number; }` | Al elegir un plan. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `PricingPlan`

```ts
export interface PricingPlan {
  id: string;
  name: string;
  description?: string;
  /** Precio fijo, o `{ monthly, annual }` (anual = total del año). */
  price: number | { monthly?: number; annual?: number };
  /** Precio anterior (por mes) para tachar. */
  oldPrice?: number;
  currency?: string;
  /** Unidad del precio («por persona»). */
  unit?: string;
  badge?: string;
  /** Plan destacado (borde y botón de acento). */
  highlighted?: boolean;
  features?: Array<string | PlanFeature>;
  cta?: string;
  href?: string;
  /** Nota bajo el precio. */
  note?: string;
  /** Plazas: muestra un selector de cantidad. */
  seats?: { min: number; max: number; label?: string };
  /** Texto en lugar del precio («A medida», «Consultar»). */
  priceLabel?: string;
  /** Es el plan que la persona ya tiene: el botón queda desactivado. */
  current?: boolean;
}
```

## Usa por dentro

`sami-segmented`, `sami-quantity-stepper`, `sami-button`, `sami-icon`
