# sami-listing-card



<!-- Auto Generated Below -->


## Overview

Tarjeta de resultado para catálogos de reservas: tours, alojamientos,
alquileres, inmuebles, autos… Foto o carrusel de fotos, favorito,
insignia, categoría, título enlazado, valoración, características, precio
(«Desde S/ 420 por persona», precio anterior tachado) y acciones.

- `layout="horizontal"` pone la foto a la izquierda (listas con mapa); en
  anchos pequeños vuelve a vertical sola.
- Toda la tarjeta lleva al `href` del título; los botones de dentro siguen
  funcionando por separado.

## Properties

| Property               | Attribute          | Description                                                                                                   | Type                                                                    | Default      |
| ---------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------ |
| `badge`                | `badge`            | Insignia sobre la foto (arriba a la izquierda): «Reservable», «Favorito de los viajeros»…                     | `string`                                                                | `undefined`  |
| `badgeIcon`            | `badge-icon`       | Icono de la insignia.                                                                                         | `string`                                                                | `undefined`  |
| `badgeTone`            | `badge-tone`       | Tono de la insignia.                                                                                          | `"accent" \| "danger" \| "dark" \| "success" \| "surface" \| "warning"` | `'accent'`   |
| `currency`             | `currency`         | Moneda (ISO 4217).                                                                                            | `string`                                                                | `'PEN'`      |
| `description`          | `description`      | Descripción corta (se corta a 2 líneas).                                                                      | `string`                                                                | `undefined`  |
| `eyebrow`              | `eyebrow`          | Línea pequeña sobre el título (categoría o tipo).                                                             | `string`                                                                | `undefined`  |
| `eyebrowIcon`          | `eyebrow-icon`     | Icono de la línea pequeña.                                                                                    | `string`                                                                | `undefined`  |
| `favorite`             | `favorite`         | Guardado en favoritos.                                                                                        | `boolean`                                                               | `false`      |
| `heading` _(required)_ | `heading`          | Título.                                                                                                       | `string`                                                                | `undefined`  |
| `hideFavorite`         | `hide-favorite`    | Oculta el corazón.                                                                                            | `boolean`                                                               | `false`      |
| `href`                 | `href`             | Enlace del título (y de toda la tarjeta).                                                                     | `string`                                                                | `undefined`  |
| `imageTag`             | `image-tag`        | Etiqueta sobre la foto (abajo a la derecha), p. ej. la categoría.                                             | `string`                                                                | `undefined`  |
| `images`               | `images`           | Fotos (array de `{ src, alt }` o de URLs, o JSON).                                                            | `(string \| ListingImage)[] \| string`                                  | `[]`         |
| `layout`               | `layout`           | `vertical` (foto arriba) u `horizontal` (foto a la izquierda).                                                | `"horizontal" \| "vertical"`                                            | `'vertical'` |
| `location`             | `location`         | Ubicación (con icono de pin).                                                                                 | `string`                                                                | `undefined`  |
| `meta`                 | `meta`             | Características (array de textos o de `{ icon, label }`, JSON o separadas por «·»).                           | `(string \| ListingMeta)[] \| string`                                   | `[]`         |
| `oldPrice`             | `old-price`        | Precio anterior (tachado).                                                                                    | `number`                                                                | `undefined`  |
| `placeholderIcon`      | `placeholder-icon` | Sin fotos: icono (nombre de sami-icon) que ocupa su lugar, en el color de acento (p. ej. el de la categoría). | `string`                                                                | `undefined`  |
| `price`                | `price`            | Precio.                                                                                                       | `number`                                                                | `undefined`  |
| `priceFrom`            | `price-from`       | Antepone «Desde».                                                                                             | `boolean`                                                               | `false`      |
| `priceNote`            | `price-note`       | Nota bajo el precio («S/ 1.625 en total», «importe ilustrativo»).                                             | `string`                                                                | `undefined`  |
| `priceText`            | `price-text`       | Texto libre en lugar del precio («Consultar», «Gratis»).                                                      | `string`                                                                | `undefined`  |
| `priceUnit`            | `price-unit`       | Unidad: «por persona», «por noche», «/ mes».                                                                  | `string`                                                                | `undefined`  |
| `rating`               | `rating`           | Valoración sobre 5.                                                                                           | `number`                                                                | `undefined`  |
| `ratio`                | `ratio`            | Proporción de la foto en vertical.                                                                            | `string`                                                                | `'4 / 3'`    |
| `reviews`              | `reviews`          | Número de reseñas.                                                                                            | `number`                                                                | `undefined`  |
| `tags`                 | `tags`             | Etiquetas destacadas bajo la descripción («Cancelación gratis»).                                              | `string \| string[]`                                                    | `[]`         |
| `unavailable`          | `unavailable`      | No disponible (atenúa la tarjeta).                                                                            | `boolean`                                                               | `false`      |


## Events

| Event          | Description                                      | Type                   |
| -------------- | ------------------------------------------------ | ---------------------- |
| `samiFavorite` | Favorito marcado o desmarcado; detalle: marcado. | `CustomEvent<boolean>` |
| `samiSlide`    | Cambió la foto visible; detalle: índice.         | `CustomEvent<number>`  |


## Slots

| Slot        | Description                                         |
| ----------- | --------------------------------------------------- |
|             | Contenido extra bajo la descripción.                |
| `"actions"` | Botones («Ver detalles», «Reservar», «+ Mi viaje»). |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-favorite-button](../../atoms/favorite-button)

### Graph
```mermaid
graph TD;
  sami-listing-card --> sami-icon
  sami-listing-card --> sami-favorite-button
  style sami-listing-card fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
