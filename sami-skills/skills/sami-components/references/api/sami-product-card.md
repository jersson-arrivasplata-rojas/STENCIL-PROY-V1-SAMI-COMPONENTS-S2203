<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-product-card>` — Tarjeta de producto

**Product card** · *Cartão de produto* · Categoría: Tarjetas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-product-card.html

Tarjeta de producto para menús, tiendas y ofertas: foto, nombre,
descripción, precio con precio anterior y % de descuento, etiquetas
(vegetariano, picante…), vendidos, fin de la oferta y modos de entrega.
La acción puede ser un selector de cantidad (`action="stepper"`), un botón
o ninguna. Con `openable` (o `href`) toda la tarjeta abre el detalle.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `action` | `action` | `"button" \| "none" \| "stepper"` | `'stepper'` | Acción: selector de cantidad, botón o ninguna. |
| `action-label` | `actionLabel` | `string` | — | Texto del botón (con `action="button"`) o del «Agregar» del selector. |
| `badge` | `badge` | `string` | — | Insignia sobre la foto («Más vendido», «Nuevo»). |
| `currency` | `currency` | `string` | `'PEN'` | Moneda ISO 4217. |
| `description` | `description` | `string` | — | Descripción corta (se corta a 2 líneas). |
| `ends-at` | `endsAt` | `string` | — | Fin de la oferta (fecha ISO): muestra la cuenta atrás. |
| `fulfilment` | `fulfilment` | `Fulfilment[] \| string` | `[]` | Modos de entrega: `delivery`, `pickup`, `local` (array o lista). |
| `heading` | `heading` | `string` | — | **Obligatoria.** Nombre del producto. |
| `href` | `href` | `string` | — | Enlace al detalle. |
| `image` | `image` | `string` | — | Foto. |
| `image-alt` | `imageAlt` | `string` | `''` | Texto alternativo de la foto (por defecto, vacío: la foto es decorativa). |
| `layout` | `layout` | `"horizontal" \| "vertical"` | `'vertical'` | `vertical` (foto arriba) u `horizontal` (texto a la izquierda y foto a la derecha, para menús). |
| `max-quantity` | `maxQuantity` | `number` | `20` | Máximo por pedido. |
| `merchant` | `merchant` | `string` | — | Negocio o marca, encima del nombre. |
| `notify-label` | `notifyLabel` | `string` | — | Agotado: muestra este botón («Avísame») en lugar de la acción y emite `samiNotify`. |
| `old-price` | `oldPrice` | `number` | — | Precio anterior (tachado). Calcula el % de descuento. |
| `openable` | `openable` | `boolean` | `false` | Toda la tarjeta emite `samiOpen` (p. ej. para abrir las opciones en un modal). |
| `price` | `price` | `number` | — | Precio actual. |
| `price-from` | `priceFrom` | `boolean` | `false` | Antepone «Desde» al precio. |
| `quantity` | `quantity` | `number` | `0` | Cantidad en el carrito. |
| `rating` | `rating` | `number` | — | Valoración (0–5). |
| `rating-count` | `ratingCount` | `number` | — | Número de valoraciones. |
| `sold-count` | `soldCount` | `number` | — | Unidades vendidas. |
| `sold-out` | `soldOut` | `boolean` | `false` | Agotado: atenúa la tarjeta y desactiva la acción. |
| `tags` | `tags` | `string \| string[]` | `[]` | Etiquetas (array o lista separada por comas). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiAdd` | `void` | Al pulsar el botón (`action="button"`). |
| `samiNotify` | `void` | Al pedir aviso de un producto agotado (`notify-label`). |
| `samiOpen` | `void` | Al pulsar la tarjeta (con `openable`). |
| `samiQuantityChange` | `{ quantity: number; }` | Al cambiar la cantidad con el selector. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `Fulfilment`

```ts
export type Fulfilment = 'delivery' | 'pickup' | 'local';
```

## Usa por dentro

`sami-icon`, `sami-button`, `sami-quantity-stepper`
