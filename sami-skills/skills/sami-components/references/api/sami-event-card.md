<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-event-card>` — Tarjeta de evento

**Event card** · *Cartão de evento* · Categoría: Tarjetas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-event-card.html

Tarjeta de evento (concierto, teatro, deporte, taller): foto con el bloque
de fecha, categoría, título, lugar y ciudad, hora, «+N fechas», precio
desde y estado (agotado, últimas entradas, nuevo, cancelado,
reprogramado).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `category` | `category` | `string` | — | Categoría. |
| `city` | `city` | `string` | — | Ciudad. |
| `currency` | `currency` | `string` | `'PEN'` | Moneda ISO 4217. |
| `date` | `date` | `string` | — | **Obligatoria.** Fecha y hora de inicio (ISO). |
| `heading` | `heading` | `string` | — | **Obligatoria.** Nombre del evento. |
| `href` | `href` | `string` | — | Enlace. |
| `image` | `image` | `string` | — | Foto. |
| `layout` | `layout` | `"horizontal" \| "vertical"` | `'vertical'` | `vertical` u `horizontal`. |
| `more-dates` | `moreDates` | `number` | `0` | Funciones adicionales («+3 fechas»). |
| `price-from` | `priceFrom` | `number` | — | Precio desde. |
| `status` | `status` | `"available" \| "cancelled" \| "few" \| "new" \| "postponed" \| "soldout"` | `'available'` | Estado. |
| `venue` | `venue` | `string` | — | Lugar. |

## Usa por dentro

`sami-icon`
