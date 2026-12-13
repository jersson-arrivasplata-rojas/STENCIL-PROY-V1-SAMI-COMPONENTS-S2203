<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-map>` — Mapa

**Map** · *Mapa* · Categoría: Mapas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-map.html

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

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `attribution` | `attribution` | `string` | `'© OpenStreetMap'` | Atribución obligatoria del proveedor de teselas (texto). |
| `attribution-href` | `attributionHref` | `string` | `'https://www.openstreetmap.org/copyright'` | Enlace de la atribución. |
| `center` | `center` | `number[] \| string` | `'-12.0464,-77.0428'` | Centro: `"lat,lng"` o `[lat, lng]`. |
| `dark-tiles` | `darkTiles` | `boolean` | `true` | Atenúa e invierte las teselas en tema oscuro. |
| `expandable` | `expandable` | `boolean` | `false` | Botón de pantalla completa. |
| `fit-markers` | `fitMarkers` | `boolean` | `false` | Encaja la vista para que se vean todos los marcadores al cargar. |
| — (solo JS) | `geocoder` | `(lat: number, lng: number) => Promise<string>` | — | Función que devuelve la dirección de un punto (se llama al soltar un marcador). |
| `height` | `height` | `string` | `'360px'` | Alto del mapa (CSS). |
| `interactive` | `interactive` | `boolean` | `true` | Con `false`, mapa fijo (para tarjetas): sin controles, sin arrastre y sin foco. |
| `label` | `label` | `string` | — | Nombre accesible del mapa. |
| `labels` | `labels` | `boolean` | `false` | Muestra el nombre de todos los marcadores junto al pin. |
| `locate` | `locate` | `boolean` | `false` | Muestra el botón «Mi ubicación» (pide permiso de geolocalización). |
| `map-style` | `mapStyle` | `"gray" \| "muted" \| "standard"` | `'standard'` | Estilo de las teselas: `standard` (color), `gray` (gris, deja destacar los datos) o `muted` (suave). |
| `markers` | `markers` | `MapMarker[] \| string` | `[]` | Marcadores: array o JSON. |
| `max-zoom` | `maxZoom` | `number` | `18` | Zoom máximo permitido (el servidor de teselas suele llegar a 18–19). |
| `min-zoom` | `minZoom` | `number` | `2` | Zoom mínimo permitido. |
| `pin-mode` | `pinMode` | `boolean` | `false` | Modo «poner pin»: cursor de mira; cada clic en el mapa emite `samiMapClick`. |
| `popup` | `popup` | `"dock" \| "float"` | `'float'` | Ficha del marcador: `float` sobre el pin o `dock` fija abajo, a lo ancho (con foto a la izquierda). |
| `route` | `route` | `[number, number][] \| string` | `[]` | Puntos de la ruta `[[lat, lng], …]` (JSON o array). Se actualiza al editarla. |
| `route-mode` | `routeMode` | `boolean` | `false` | Modo ruta: pulsar el mapa (o Intro) añade un punto; los puntos se arrastran y el «+» de cada tramo inserta otro. |
| `route-speed` | `routeSpeed` | `number` | `0` | Velocidad en km/h para estimar el tiempo de cada tramo (0 = sin tiempo). |
| `route-tone` | `routeTone` | `"accent" \| "danger" \| "info" \| "neutral" \| "success" \| "warning"` | `'accent'` | Color de la ruta. |
| `selected` | `selected` | `string` | — | Id del marcador con la ficha abierta. |
| `shapes` | `shapes` | `MapShape[] \| string` | `[]` | Rutas, zonas y radios: array o JSON (ver `MapShape`). |
| `show-coords` | `showCoords` | `boolean` | `true` | Muestra las coordenadas mientras se arrastra un marcador o un punto. |
| `show-scale` | `showScale` | `boolean` | `true` | Escala gráfica (m/km). |
| `tile-url` | `tileUrl` | `string` | `'https://tile.openstreetmap.org/{z}/{x}/{y}.png'` | Plantilla de teselas: `{z}`, `{x}`, `{y}` y opcional `{s}` (a, b, c). |
| `zoom` | `zoom` | `number` | `12` | Zoom (2 = continente, 12 = ciudad, 16 = calle). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiExpand` | `boolean` | Entra (`true`) o sale (`false`) de pantalla completa. |
| `samiMapClick` | `{ lat: number; lng: number; }` | Clic en un hueco del mapa (sin arrastrar); detalle: coordenadas. Úsalo para poner un pin. |
| `samiMarkerClick` | `MapMarker` | Clic o Intro en un marcador; detalle: el marcador. |
| `samiMarkerDrag` | `MapMarker` | Mientras se arrastra un marcador (en cada movimiento). |
| `samiMarkerMove` | `MapMarker` | Un marcador `draggable` se soltó en otro sitio; detalle: el marcador con sus nuevas coordenadas. |
| `samiMove` | `{ lat: number; lng: number; zoom: number; }` | Fin de un movimiento o zoom; detalle: centro y zoom. |
| `samiRouteChange` | `RouteSummary` | Al añadir, mover o quitar un punto de la ruta. |
| `samiShapeClick` | `MapShape` | Clic en una ruta, zona o radio; detalle: la forma. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-map')`.

| Método | Firma | Descripción |
|---|---|---|
| `clearRoute` | `clearRoute() => Promise<void>` | Borra la ruta. |
| `fitToMarkers` | `fitToMarkers() => Promise<void>` | Encaja todos los marcadores. |
| `flyTo` | `flyTo(lat: number, lng: number, zoom?: number) => Promise<void>` | Centra en un punto (y zoom opcional). |
| `getRoute` | `getRoute() => Promise<MapRoute>` | Ruta actual con tramos y distancias. |
| `toggleExpand` | `toggleExpand(force?: boolean) => Promise<void>` | Entra o sale de pantalla completa (el mapa ocupa la ventana; Esc sale). |
| `undoRoute` | `undoRoute() => Promise<void>` | Quita el último punto de la ruta. |
| `zoomIn` | `zoomIn() => Promise<void>` | Acerca un nivel. |
| `zoomOut` | `zoomOut() => Promise<void>` | Aleja un nivel. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `MapGeocoder`

```ts
(lat: number, lng: number) => Promise<string>
```

### `MapMarker`

```ts
export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  /** Nombre (y nombre accesible del marcador). */
  label: string;
  description?: string;
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  /** Enlace «Ver detalle» en la ficha. */
  href?: string;
  /** Texto corto dentro del marcador (número, inicial; en `pill`, el precio). */
  text?: string;
  /** `pin` (gota, por defecto) o `pill`: etiqueta con texto, como los precios de un mapa de alojamientos. */
  variant?: 'pin' | 'pill';
  /** Se puede arrastrar (o mover con Alt + flechas); emite `samiMarkerMove`. */
  draggable?: boolean;
  /** Icono (nombre de sami-icon) dentro del pin, en lugar de `text`. */
  icon?: string;
  /** Muestra el nombre junto al pin siempre (también con `labels` en el mapa). */
  showLabel?: boolean;
  /** Foto para la ficha. */
  image?: string;
  /** Dato destacado en la ficha («Desde S/ 420», «★ 4.9 (2 345)»). */
  meta?: string;
}
```

### `MapShape`

```ts
export interface MapShape {
  id: string;
  type: 'line' | 'polygon' | 'circle';
  /** Puntos `[lat, lng]` de la línea o del polígono. */
  points?: Array<[number, number]>;
  /** Centro `[lat, lng]` del círculo. */
  center?: [number, number];
  /** Radio del círculo, en metros. */
  radius?: number;
  /** Nombre (ficha y lista accesible). */
  label?: string;
  description?: string;
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  /** Trazo discontinuo (tramo previsto, límite aproximado). */
  dashed?: boolean;
}
```

### `MapRoute`

```ts
export interface RouteSummary {
  points: Array<[number, number]>;
  legs: RouteLeg[];
  /** Metros en total. */
  distance: number;
  /** Minutos en total (si hay velocidad). */
  duration?: number;
}
```

### `RouteSummary`

```ts
export interface RouteSummary {
  points: Array<[number, number]>;
  legs: RouteLeg[];
  /** Metros en total. */
  distance: number;
  /** Minutos en total (si hay velocidad). */
  duration?: number;
}
```

## Usa por dentro

`sami-icon`, `sami-copy-button`, `sami-button`, `sami-close-button`
