<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-currency-converter>` — Conversor de moneda

**Currency converter** · *Conversor de moeda* · Categoría: Carrito, precios y pagos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-currency-converter.html

Calculadora de cambio de moneda para casas de cambio en línea: tipo de
compra y venta, «Envías» y «Recibes» (los dos se pueden escribir), botón
para invertir la operación, ahorro frente al banco, cupón de tipo de cambio
preferencial y aviso de actualización (con cuenta atrás opcional).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `action-label` | `actionLabel` | `string` | — | Texto del botón (vacío: sin botón). |
| `amount` | `amount` | `number` | `1000` | Monto que se envía. |
| `bank-buy` | `bankBuy` | `number` | — | Compra del banco (para calcular el ahorro). |
| `bank-sell` | `bankSell` | `number` | — | Venta del banco (para calcular el ahorro). |
| `base` | `base` | `string` | `'USD'` | Moneda base (la que se compra o vende). |
| `bonus` | `bonus` | `number` | `0` | Ajuste del tipo de cambio con cupón (se suma a la compra y se resta a la venta). |
| `buy` | `buy` | `number` | `3.712` | Compra: lo que se paga por 1 unidad de la base cuando el cliente la vende. |
| `coupon` | `coupon` | `boolean` | `false` | Muestra el campo de cupón. |
| — (solo JS) | `couponValidate` | `(code: string) => (PromoResult & { bonus?: number; }) \| Promise<PromoResult & { bonus?: number; }>` | — | Valida el cupón; si es válido y devuelve `bonus`, se aplica. |
| `direction` | `direction` | `"buy-base" \| "sell-base"` | `'buy-base'` | Operación. |
| `quote` | `quote` | `string` | `'PEN'` | Moneda cotizada (en la que se expresa el tipo de cambio). |
| `refresh` | `refresh` | `number` | `0` | Segundos hasta refrescar la cotización (0: sin cuenta atrás). Al llegar a 0 emite `samiRefresh`. |
| `sell` | `sell` | `number` | `3.745` | Venta: lo que cuesta 1 unidad de la base cuando el cliente la compra. |
| `updated-at` | `updatedAt` | `string` | — | Fecha de la cotización (ISO); muestra «Actualizado hace 2 min». |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `ConversionDetail` | Al cambiar montos u operación. |
| `samiRefresh` | `void` | Cuando termina la cuenta atrás de `refresh`. |
| `samiSubmit` | `ConversionDetail` | Al pulsar el botón. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-currency-converter')`.

| Método | Firma | Descripción |
|---|---|---|
| `getDetail` | `getDetail() => Promise<ConversionDetail>` | Resultado actual. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `PromoResult`

```ts
export interface PromoResult {
  ok: boolean;
  /** Texto bajo el campo («−S/ 10.00 en tu pedido» o el motivo del rechazo). */
  message?: string;
}
```

### `ConversionDetail`

```ts
export interface ConversionDetail {
  /** `buy-base`: el cliente compra la moneda base (envía la otra). `sell-base`: la vende. */
  direction: 'buy-base' | 'sell-base';
  send: number;
  sendCurrency: string;
  receive: number;
  receiveCurrency: string;
  /** Tipo de cambio usado. */
  rate: number;
  /** Ahorro frente al banco, en la moneda cotizada (0 si no se conocen las tasas del banco). */
  savings: number;
}
```

## Usa por dentro

`sami-segmented`, `sami-icon`, `sami-promo-code`, `sami-button`
