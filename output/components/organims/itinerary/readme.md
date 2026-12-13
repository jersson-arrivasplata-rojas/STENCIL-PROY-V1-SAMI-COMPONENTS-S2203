# sami-itinerary



<!-- Auto Generated Below -->


## Overview

Itinerario de viaje («Mi viaje»): días en una línea de tiempo, cada uno con
sus actividades (foto, hora, estado), un menú por actividad y «Agregar
actividad». Debajo, recuentos de lugares, servicios y reservas.

- `layout="board"`: los días como tarjetas en columnas (la vista «itinerario
  completo»); en anchos pequeños se apilan.
- `highlight` en una actividad la resalta como recién agregada.
El componente solo muestra y avisa: la página decide qué hacer con cada
evento (abrir un buscador, mover o quitar la actividad…).

## Properties

| Property    | Attribute    | Description                                                                         | Type                       | Default      |
| ----------- | ------------ | ----------------------------------------------------------------------------------- | -------------------------- | ------------ |
| `dates`     | `dates`      | Fechas del viaje («12 may – 15 may · 4 días»).                                      | `string`                   | `undefined`  |
| `days`      | `days`       | Días (array o JSON).                                                                | `ItineraryDay[] \| string` | `[]`         |
| `editable`  | `editable`   | Muestra «Agregar actividad», el menú de cada actividad y el botón de editar.        | `boolean`                  | `true`       |
| `emptyText` | `empty-text` | Texto cuando no hay días.                                                           | `string`                   | `undefined`  |
| `heading`   | `heading`    | Nombre del viaje («Viaje a Cusco»).                                                 | `string`                   | `undefined`  |
| `hideStats` | `hide-stats` | Oculta los recuentos.                                                               | `boolean`                  | `false`      |
| `layout`    | `layout`     | `timeline`: días en una línea de tiempo (barra lateral). `board`: días en columnas. | `"board" \| "timeline"`    | `'timeline'` |


## Events

| Event            | Description                                   | Type                            |
| ---------------- | --------------------------------------------- | ------------------------------- |
| `samiAdd`        | «Agregar actividad»; detalle: índice del día. | `CustomEvent<{ day: number; }>` |
| `samiEdit`       | Botón de editar el viaje (lápiz).             | `CustomEvent<void>`             |
| `samiItemAction` | Acción del menú de una actividad.             | `CustomEvent<ItineraryAction>`  |


## Slots

| Slot | Description                             |
| ---- | --------------------------------------- |
|      | Pie (p. ej. «Ver itinerario completo»). |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)
- [sami-badge](../../atoms/badge)
- [sami-popover](../../molecules/popover)
- [sami-menu-item](../../molecules/menu-item)

### Graph
```mermaid
graph TD;
  sami-itinerary --> sami-icon
  sami-itinerary --> sami-button
  sami-itinerary --> sami-badge
  sami-itinerary --> sami-popover
  sami-itinerary --> sami-menu-item
  sami-button --> sami-icon
  sami-badge --> sami-icon
  sami-menu-item --> sami-icon
  style sami-itinerary fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
