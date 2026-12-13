<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-payment-card>` — Tarjeta de pago

**Payment card** · *Cartão de pagamento* · Categoría: Tarjetas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-payment-card.html

Tarjeta de pago dibujada: vista previa en el formulario de pago, tarjetas
guardadas o virtuales. Es una imagen (role="img") con un nombre que dice
marca, últimas cifras, titular y vencimiento; no muestra el número completo
salvo con `reveal`. `flipped` gira la tarjeta para enseñar el CVC.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `bank` | `bank` | `string` | — | Banco o emisor (arriba a la izquierda). |
| `brand` | `brand` | `"amex" \| "mastercard" \| "other" \| "visa"` | `'visa'` | Marca. |
| `cvc` | `cvc` | `string` | — | CVC que se dibuja en el reverso (se enmascara con puntos). |
| `expiry` | `expiry` | `string` | `''` | Vencimiento («MM/AA»). |
| `flipped` | `flipped` | `boolean` | `false` | Muestra el reverso (banda y CVC). |
| `frozen` | `frozen` | `boolean` | `false` | Congelada: se ve apagada y lo dice en el nombre accesible. |
| `holder` | `holder` | `string` | `''` | Titular. |
| `label` | `label` | `string` | — | Nombre accesible propio (si no, se compone con los datos). |
| `last4` | `last4` | `string` | `''` | Últimas 4 cifras. |
| `number` | `number` | `string` | — | Número completo (solo se muestra con `reveal`). |
| `reveal` | `reveal` | `boolean` | `false` | Muestra el número completo en lugar de •••• 1234. |
| `theme` | `theme` | `"blue" \| "dark" \| "green" \| "violet"` | `'blue'` | Color. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `PaymentCardBrand`

```ts
export type PaymentCardBrand = 'visa' | 'mastercard' | 'amex' | 'other';
```

## Usa por dentro

`sami-icon`
