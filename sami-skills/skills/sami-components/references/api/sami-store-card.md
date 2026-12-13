<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-store-card>` — Tarjeta de tienda

**Store card** · *Cartão de loja* · Categoría: Tarjetas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-store-card.html

Tarjeta de restaurante o tienda para apps de pedidos: portada, logo,
nombre, tipo de cocina, valoración, tiempo de entrega, costo de envío
(o «Envío gratis»), pedido mínimo, distancia y promoción. `status`
marca el local cerrado («Abre a las 18:00»), en pausa u ocupado.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `cuisine` | `cuisine` | `string` | — | Tipo de cocina o rubro («Peruana · Ceviches»). |
| `currency` | `currency` | `string` | `'PEN'` | Moneda ISO 4217. |
| `delivery-fee` | `deliveryFee` | `number` | — | Costo de envío; 0 muestra «Envío gratis». |
| `delivery-time` | `deliveryTime` | `string` | — | Tiempo de entrega («25–35 min»). |
| `distance` | `distance` | `string` | — | Distancia («1,2 km»). |
| `favorite` | `favorite` | `boolean` | `false` | Guardado en favoritos. |
| `heading` | `heading` | `string` | — | **Obligatoria.** Nombre del local. |
| `hide-favorite` | `hideFavorite` | `boolean` | `false` | Oculta el botón de favorito. |
| `href` | `href` | `string` | — | Enlace a la tienda. |
| `image` | `image` | `string` | — | Foto de portada. |
| `layout` | `layout` | `"horizontal" \| "vertical"` | `'vertical'` | `vertical` (portada arriba) u `horizontal` (fila compacta para listas). |
| `logo` | `logo` | `string` | — | Logo (si falta, iniciales). |
| `min-order` | `minOrder` | `number` | — | Pedido mínimo. |
| `opens-at` | `opensAt` | `string` | — | Hora de apertura, con `status="closed"`. |
| `promo` | `promo` | `string` | — | Promoción destacada («-20 % en ceviches»). |
| `rating` | `rating` | `number` | — | Valoración (0–5). |
| `rating-count` | `ratingCount` | `number` | — | Número de valoraciones. |
| `status` | `status` | `"busy" \| "closed" \| "open" \| "paused"` | `'open'` | Estado del local. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiFavorite` | `{ favorite: boolean; }` | Al marcar o desmarcar favorito. |

## Usa por dentro

`sami-icon`, `sami-favorite-button`
