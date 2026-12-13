# sami-map



<!-- Auto Generated Below -->


## Overview

Mapa de teselas (OpenStreetMap por defecto) con marcadores, ficha al
pulsar, zoom con botones, teclado, doble clic, pellizco y Ctrl/⌘ + rueda
(la rueda sola desplaza la página, no el mapa). Sin dependencias.

Accesible: el mapa es una región enfocable (flechas mueven, + y − acercan,
Inicio vuelve a la vista inicial) y cada marcador es un botón con nombre.
Para listas largas de ubicaciones ofrece también una tabla o lista.

Los marcadores con `draggable` muestran sus coordenadas mientras se
arrastran y, al soltarlos, una ficha con latitud, longitud, grados/minutos/
segundos, copiar y abrir en OpenStreetMap (y la dirección, con `geocoder`).
Con `route-mode` se dibujan tramos: cada pulsación añade un punto, los puntos
se arrastran y el «+» de un tramo lo desvía; emite `samiRouteChange`.

Las teselas de OpenStreetMap exigen atribución y un uso moderado; para
producción con mucho tráfico usa tu propio servidor (`tile-url`).

## Properties

| Property          | Attribute          | Description                                                                                                      | Type                                                                    | Default                                            |
| ----------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------- |
| `attribution`     | `attribution`      | Atribución obligatoria del proveedor de teselas (texto).                                                         | `string`                                                                | `'© OpenStreetMap'`                                |
| `attributionHref` | `attribution-href` | Enlace de la atribución.                                                                                         | `string`                                                                | `'https://www.openstreetmap.org/copyright'`        |
| `center`          | `center`           | Centro: `"lat,lng"` o `[lat, lng]`.                                                                              | `number[] \| string`                                                    | `'-12.0464,-77.0428'`                              |
| `darkTiles`       | `dark-tiles`       | Atenúa e invierte las teselas en tema oscuro.                                                                    | `boolean`                                                               | `true`                                             |
| `expandable`      | `expandable`       | Botón de pantalla completa.                                                                                      | `boolean`                                                               | `false`                                            |
| `fitMarkers`      | `fit-markers`      | Encaja la vista para que se vean todos los marcadores al cargar.                                                 | `boolean`                                                               | `false`                                            |
| `geocoder`        | --                 | Función que devuelve la dirección de un punto (se llama al soltar un marcador).                                  | `(lat: number, lng: number) => Promise<string>`                         | `undefined`                                        |
| `height`          | `height`           | Alto del mapa (CSS).                                                                                             | `string`                                                                | `'360px'`                                          |
| `interactive`     | `interactive`      | Con `false`, mapa fijo (para tarjetas): sin controles, sin arrastre y sin foco.                                  | `boolean`                                                               | `true`                                             |
| `label`           | `label`            | Nombre accesible del mapa.                                                                                       | `string`                                                                | `undefined`                                        |
| `labels`          | `labels`           | Muestra el nombre de todos los marcadores junto al pin.                                                          | `boolean`                                                               | `false`                                            |
| `locate`          | `locate`           | Muestra el botón «Mi ubicación» (pide permiso de geolocalización).                                               | `boolean`                                                               | `false`                                            |
| `mapStyle`        | `map-style`        | Estilo de las teselas: `standard` (color), `gray` (gris, deja destacar los datos) o `muted` (suave).             | `"gray" \| "muted" \| "standard"`                                       | `'standard'`                                       |
| `markers`         | `markers`          | Marcadores: array o JSON.                                                                                        | `MapMarker[] \| string`                                                 | `[]`                                               |
| `maxZoom`         | `max-zoom`         | Zoom máximo permitido (el servidor de teselas suele llegar a 18–19).                                             | `number`                                                                | `18`                                               |
| `minZoom`         | `min-zoom`         | Zoom mínimo permitido.                                                                                           | `number`                                                                | `2`                                                |
| `pinMode`         | `pin-mode`         | Modo «poner pin»: cursor de mira; cada clic en el mapa emite `samiMapClick`.                                     | `boolean`                                                               | `false`                                            |
| `popup`           | `popup`            | Ficha del marcador: `float` sobre el pin o `dock` fija abajo, a lo ancho (con foto a la izquierda).              | `"dock" \| "float"`                                                     | `'float'`                                          |
| `route`           | `route`            | Puntos de la ruta `[[lat, lng], …]` (JSON o array). Se actualiza al editarla.                                    | `[number, number][] \| string`                                          | `[]`                                               |
| `routeMode`       | `route-mode`       | Modo ruta: pulsar el mapa (o Intro) añade un punto; los puntos se arrastran y el «+» de cada tramo inserta otro. | `boolean`                                                               | `false`                                            |
| `routeSpeed`      | `route-speed`      | Velocidad en km/h para estimar el tiempo de cada tramo (0 = sin tiempo).                                         | `number`                                                                | `0`                                                |
| `routeTone`       | `route-tone`       | Color de la ruta.                                                                                                | `"accent" \| "danger" \| "info" \| "neutral" \| "success" \| "warning"` | `'accent'`                                         |
| `selected`        | `selected`         | Id del marcador con la ficha abierta.                                                                            | `string`                                                                | `undefined`                                        |
| `shapes`          | `shapes`           | Rutas, zonas y radios: array o JSON (ver `MapShape`).                                                            | `MapShape[] \| string`                                                  | `[]`                                               |
| `showCoords`      | `show-coords`      | Muestra las coordenadas mientras se arrastra un marcador o un punto.                                             | `boolean`                                                               | `true`                                             |
| `showScale`       | `show-scale`       | Escala gráfica (m/km).                                                                                           | `boolean`                                                               | `true`                                             |
| `tileUrl`         | `tile-url`         | Plantilla de teselas: `{z}`, `{x}`, `{y}` y opcional `{s}` (a, b, c).                                            | `string`                                                                | `'https://tile.openstreetmap.org/{z}/{x}/{y}.png'` |
| `zoom`            | `zoom`             | Zoom (2 = continente, 12 = ciudad, 16 = calle).                                                                  | `number`                                                                | `12`                                               |


## Events

| Event             | Description                                                                                      | Type                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| `samiExpand`      | Entra (`true`) o sale (`false`) de pantalla completa.                                            | `CustomEvent<boolean>`                                     |
| `samiMapClick`    | Clic en un hueco del mapa (sin arrastrar); detalle: coordenadas. Úsalo para poner un pin.        | `CustomEvent<{ lat: number; lng: number; }>`               |
| `samiMarkerClick` | Clic o Intro en un marcador; detalle: el marcador.                                               | `CustomEvent<MapMarker>`                                   |
| `samiMarkerDrag`  | Mientras se arrastra un marcador (en cada movimiento).                                           | `CustomEvent<MapMarker>`                                   |
| `samiMarkerMove`  | Un marcador `draggable` se soltó en otro sitio; detalle: el marcador con sus nuevas coordenadas. | `CustomEvent<MapMarker>`                                   |
| `samiMove`        | Fin de un movimiento o zoom; detalle: centro y zoom.                                             | `CustomEvent<{ lat: number; lng: number; zoom: number; }>` |
| `samiRouteChange` | Al añadir, mover o quitar un punto de la ruta.                                                   | `CustomEvent<RouteSummary>`                                |
| `samiShapeClick`  | Clic en una ruta, zona o radio; detalle: la forma.                                               | `CustomEvent<MapShape>`                                    |


## Methods

### `clearRoute() => Promise<void>`

Borra la ruta.

#### Returns

Type: `Promise<void>`



### `fitToMarkers() => Promise<void>`

Encaja todos los marcadores.

#### Returns

Type: `Promise<void>`



### `flyTo(lat: number, lng: number, zoom?: number) => Promise<void>`

Centra en un punto (y zoom opcional).

#### Parameters

| Name   | Type     | Description |
| ------ | -------- | ----------- |
| `lat`  | `number` |             |
| `lng`  | `number` |             |
| `zoom` | `number` |             |

#### Returns

Type: `Promise<void>`



### `getRoute() => Promise<MapRoute>`

Ruta actual con tramos y distancias.

#### Returns

Type: `Promise<RouteSummary>`



### `toggleExpand(force?: boolean) => Promise<void>`

Entra o sale de pantalla completa (el mapa ocupa la ventana; Esc sale).

#### Parameters

| Name    | Type      | Description |
| ------- | --------- | ----------- |
| `force` | `boolean` |             |

#### Returns

Type: `Promise<void>`



### `undoRoute() => Promise<void>`

Quita el último punto de la ruta.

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
- [sami-copy-button](../../atoms/copy-button)
- [sami-button](../../atoms/button)
- [sami-close-button](../../atoms/close-button)

### Graph
```mermaid
graph TD;
  sami-map --> sami-icon
  sami-map --> sami-copy-button
  sami-map --> sami-button
  sami-map --> sami-close-button
  sami-copy-button --> sami-button
  sami-button --> sami-icon
  sami-close-button --> sami-icon
  style sami-map fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
