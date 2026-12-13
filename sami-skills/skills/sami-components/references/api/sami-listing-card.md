<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-listing-card>` — Tarjeta de resultado

**Listing card** · *Cartão de resultado* · Categoría: Tarjetas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-listing-card.html

Tarjeta de resultado para catálogos de reservas: tours, alojamientos,
alquileres, inmuebles, autos… Foto o carrusel de fotos, favorito,
insignia, categoría, título enlazado, valoración, características, precio
(«Desde S/ 420 por persona», precio anterior tachado) y acciones.

- `layout="horizontal"` pone la foto a la izquierda (listas con mapa); en
  anchos pequeños vuelve a vertical sola.
- Toda la tarjeta lleva al `href` del título; los botones de dentro siguen
  funcionando por separado.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `badge` | `badge` | `string` | — | Insignia sobre la foto (arriba a la izquierda): «Reservable», «Favorito de los viajeros»… |
| `badge-icon` | `badgeIcon` | `string` | — | Icono de la insignia. |
| `badge-tone` | `badgeTone` | `"accent" \| "danger" \| "dark" \| "success" \| "surface" \| "warning"` | `'accent'` | Tono de la insignia. |
| `currency` | `currency` | `string` | `'PEN'` | Moneda (ISO 4217). |
| `description` | `description` | `string` | — | Descripción corta (se corta a 2 líneas). |
| `eyebrow` | `eyebrow` | `string` | — | Línea pequeña sobre el título (categoría o tipo). |
| `eyebrow-icon` | `eyebrowIcon` | `string` | — | Icono de la línea pequeña. |
| `favorite` | `favorite` | `boolean` | `false` | Guardado en favoritos. |
| `heading` | `heading` | `string` | — | **Obligatoria.** Título. |
| `hide-favorite` | `hideFavorite` | `boolean` | `false` | Oculta el corazón. |
| `href` | `href` | `string` | — | Enlace del título (y de toda la tarjeta). |
| `image-tag` | `imageTag` | `string` | — | Etiqueta sobre la foto (abajo a la derecha), p. ej. la categoría. |
| `images` | `images` | `(string \| ListingImage)[] \| string` | `[]` | Fotos (array de `{ src, alt }` o de URLs, o JSON). |
| `layout` | `layout` | `"horizontal" \| "vertical"` | `'vertical'` | `vertical` (foto arriba) u `horizontal` (foto a la izquierda). |
| `location` | `location` | `string` | — | Ubicación (con icono de pin). |
| `meta` | `meta` | `(string \| ListingMeta)[] \| string` | `[]` | Características (array de textos o de `{ icon, label }`, JSON o separadas por «·»). |
| `old-price` | `oldPrice` | `number` | — | Precio anterior (tachado). |
| `placeholder-icon` | `placeholderIcon` | `string` | — | Sin fotos: icono (nombre de sami-icon) que ocupa su lugar, en el color de acento (p. ej. el de la categoría). |
| `price` | `price` | `number` | — | Precio. |
| `price-from` | `priceFrom` | `boolean` | `false` | Antepone «Desde». |
| `price-note` | `priceNote` | `string` | — | Nota bajo el precio («S/ 1.625 en total», «importe ilustrativo»). |
| `price-text` | `priceText` | `string` | — | Texto libre en lugar del precio («Consultar», «Gratis»). |
| `price-unit` | `priceUnit` | `string` | — | Unidad: «por persona», «por noche», «/ mes». |
| `rating` | `rating` | `number` | — | Valoración sobre 5. |
| `ratio` | `ratio` | `string` | `'4 / 3'` | Proporción de la foto en vertical. |
| `reviews` | `reviews` | `number` | — | Número de reseñas. |
| `tags` | `tags` | `string \| string[]` | `[]` | Etiquetas destacadas bajo la descripción («Cancelación gratis»). |
| `unavailable` | `unavailable` | `boolean` | `false` | No disponible (atenúa la tarjeta). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiFavorite` | `boolean` | Favorito marcado o desmarcado; detalle: marcado. |
| `samiSlide` | `number` | Cambió la foto visible; detalle: índice. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido extra bajo la descripción. |
| `actions` | Botones («Ver detalles», «Reservar», «+ Mi viaje»). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ListingImage`

```ts
export interface ListingImage {
  src: string;
  alt?: string;
}
```

### `ListingMeta`

```ts
export interface ListingMeta {
  icon?: string;
  label: string;
}
```

## Usa por dentro

`sami-icon`, `sami-favorite-button`
