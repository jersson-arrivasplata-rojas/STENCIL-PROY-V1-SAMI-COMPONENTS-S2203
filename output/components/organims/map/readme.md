# sami-map



<!-- Auto Generated Below -->


## Overview

Mapa de teselas (OpenStreetMap por defecto) con marcadores, ficha al
pulsar, zoom con botones, teclado, doble clic, pellizco y Ctrl/⌘ + rueda
(la rueda sola desplaza la página, no el mapa). Sin dependencias.

Accesible: el mapa es una región enfocable (flechas mueven, + y − acercan,
Inicio vuelve a la vista inicial) y cada marcador es un botón con nombre.
Para listas largas de ubicaciones ofrece también una tabla o lista.

Las teselas de OpenStreetMap exigen atribución y un uso moderado; para
producción con mucho tráfico usa tu propio servidor (`tile-url`).

## Properties

| Property          | Attribute          | Description                                                           | Type                    | Default                                            |
| ----------------- | ------------------ | --------------------------------------------------------------------- | ----------------------- | -------------------------------------------------- |
| `attribution`     | `attribution`      | Atribución obligatoria del proveedor de teselas (texto).              | `string`                | `'© OpenStreetMap'`                                |
| `attributionHref` | `attribution-href` | Enlace de la atribución.                                              | `string`                | `'https://www.openstreetmap.org/copyright'`        |
| `center`          | `center`           | Centro: `"lat,lng"` o `[lat, lng]`.                                   | `number[] \| string`    | `'-12.0464,-77.0428'`                              |
| `darkTiles`       | `dark-tiles`       | Atenúa e invierte las teselas en tema oscuro.                         | `boolean`               | `true`                                             |
| `fitMarkers`      | `fit-markers`      | Encaja la vista para que se vean todos los marcadores al cargar.      | `boolean`               | `false`                                            |
| `height`          | `height`           | Alto del mapa (CSS).                                                  | `string`                | `'360px'`                                          |
| `label`           | `label`            | Nombre accesible del mapa.                                            | `string`                | `undefined`                                        |
| `locate`          | `locate`           | Muestra el botón «Mi ubicación» (pide permiso de geolocalización).    | `boolean`               | `false`                                            |
| `markers`         | `markers`          | Marcadores: array o JSON.                                             | `MapMarker[] \| string` | `[]`                                               |
| `maxZoom`         | `max-zoom`         | Zoom máximo permitido (el servidor de teselas suele llegar a 18–19).  | `number`                | `18`                                               |
| `minZoom`         | `min-zoom`         | Zoom mínimo permitido.                                                | `number`                | `2`                                                |
| `selected`        | `selected`         | Id del marcador con la ficha abierta.                                 | `string`                | `undefined`                                        |
| `showScale`       | `show-scale`       | Escala gráfica (m/km).                                                | `boolean`               | `true`                                             |
| `tileUrl`         | `tile-url`         | Plantilla de teselas: `{z}`, `{x}`, `{y}` y opcional `{s}` (a, b, c). | `string`                | `'https://tile.openstreetmap.org/{z}/{x}/{y}.png'` |
| `zoom`            | `zoom`             | Zoom (2 = continente, 12 = ciudad, 16 = calle).                       | `number`                | `12`                                               |


## Events

| Event             | Description                                          | Type                                                       |
| ----------------- | ---------------------------------------------------- | ---------------------------------------------------------- |
| `samiMarkerClick` | Clic o Intro en un marcador; detalle: el marcador.   | `CustomEvent<MapMarker>`                                   |
| `samiMove`        | Fin de un movimiento o zoom; detalle: centro y zoom. | `CustomEvent<{ lat: number; lng: number; zoom: number; }>` |


## Methods

### `fitToMarkers() => Promise<void>`

Encaja todos los marcadores.

#### Returns

Type: `Promise<void>`



### `flyTo(lat: number, lng: number, zoom?: number) => Promise<void>`

Centra en un punto (y zoom opcional).

#### Returns

Type: `Promise<void>`



### `zoomIn() => Promise<void>`

Acerca un nivel.

#### Returns

Type: `Promise<void>`



### `zoomOut() => Promise<void>`

Aleja un nivel.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-close-button](../../atoms/close-button)

### Graph
```mermaid
graph TD;
  sami-map --> sami-icon
  sami-map --> sami-close-button
  sami-close-button --> sami-icon
  style sami-map fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
