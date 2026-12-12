# sami-cart



<!-- Auto Generated Below -->


## Overview

Carrito o resumen del pedido: productos con foto, opciones y cantidad,
subtotal, descuento, envío (gratis desde un monto, con barra de progreso),
tarifa de servicio y total. Avisa si falta para el pedido mínimo y bloquea
el pago hasta alcanzarlo. Opcionalmente incluye el campo de cupón.

## Properties

| Property           | Attribute            | Description                                                                            | Type                                                    | Default     |
| ------------------ | -------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------- | ----------- |
| `checkoutLabel`    | `checkout-label`     | Texto del botón de pago.                                                               | `string`                                                | `undefined` |
| `currency`         | `currency`           | Moneda ISO 4217.                                                                       | `string`                                                | `'PEN'`     |
| `deliveryFee`      | `delivery-fee`       | Costo de envío (vacío: no se muestra).                                                 | `number`                                                | `undefined` |
| `discount`         | `discount`           | Descuento aplicado (positivo).                                                         | `number`                                                | `0`         |
| `discountLabel`    | `discount-label`     | Texto del descuento («Cupón BIENVENIDO»).                                              | `string`                                                | `undefined` |
| `editable`         | `editable`           | Permite cambiar cantidades y quitar productos.                                         | `boolean`                                               | `true`      |
| `freeDeliveryFrom` | `free-delivery-from` | Envío gratis desde este subtotal.                                                      | `number`                                                | `undefined` |
| `heading`          | `heading`            | Título.                                                                                | `string`                                                | `undefined` |
| `hideCheckout`     | `hide-checkout`      | Oculta el botón de pago (resumen de un pedido ya hecho).                               | `boolean`                                               | `false`     |
| `hideSummary`      | `hide-summary`       | Oculta el resumen de importes (cuando la página lo muestra aparte, p. ej. en el pago). | `boolean`                                               | `false`     |
| `items`            | `items`              | Productos (array o JSON).                                                              | `CartItem[] \| string`                                  | `[]`        |
| `merchant`         | `merchant`           | Negocio (segunda línea del título).                                                    | `string`                                                | `undefined` |
| `minOrder`         | `min-order`          | Pedido mínimo (subtotal).                                                              | `number`                                                | `undefined` |
| `promo`            | `promo`              | Muestra el campo de cupón.                                                             | `boolean`                                               | `false`     |
| `promoValidate`    | --                   | Validador del cupón (ver `sami-promo-code`).                                           | `(code: string) => PromoResult \| Promise<PromoResult>` | `undefined` |
| `serviceFee`       | `service-fee`        | Tarifa de servicio.                                                                    | `number`                                                | `undefined` |


## Events

| Event          | Description                        | Type                                                      |
| -------------- | ---------------------------------- | --------------------------------------------------------- |
| `samiChange`   | Al cambiar productos o cantidades. | `CustomEvent<{ items: CartItem[]; totals: CartTotals; }>` |
| `samiCheckout` | Al pulsar el botón de pago.        | `CustomEvent<{ items: CartItem[]; totals: CartTotals; }>` |
| `samiRemove`   | Al quitar un producto.             | `CustomEvent<{ item: CartItem; }>`                        |


## Dependencies

### Depends on

- [sami-empty-state](../../molecules/empty-state)
- [sami-icon](../../atoms/icon)
- [sami-quantity-stepper](../../atoms/quantity-stepper)
- [sami-promo-code](../../molecules/promo-code)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-cart --> sami-empty-state
  sami-cart --> sami-icon
  sami-cart --> sami-quantity-stepper
  sami-cart --> sami-promo-code
  sami-cart --> sami-button
  sami-empty-state --> sami-icon
  sami-quantity-stepper --> sami-icon
  sami-promo-code --> sami-icon
  sami-promo-code --> sami-button
  sami-button --> sami-icon
  style sami-cart fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
