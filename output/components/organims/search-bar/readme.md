# sami-search-field



<!-- Auto Generated Below -->


## Overview

Buscador de varios campos en una sola barra (destino · fechas · viajeros ·
servicio + «Buscar»), como el de los sitios de viajes, reservas o
inmobiliarias. Cada segmento es un `sami-search-field`.

- Solo un segmento abierto a la vez; el activo se resalta.
- Al elegir un destino o completar las fechas pasa solo al siguiente segmento.
- En pantallas estrechas los segmentos se apilan.
- Enviar (botón o Intro) emite `samiSearch` con `{ name: valor }` de cada segmento.

## Properties

| Property      | Attribute      | Description                                  | Type           | Default     |
| ------------- | -------------- | -------------------------------------------- | -------------- | ----------- |
| `autoAdvance` | `auto-advance` | Pasa al siguiente segmento al completar uno. | `boolean`      | `true`      |
| `iconOnly`    | `icon-only`    | Botón solo con icono (barra compacta).       | `boolean`      | `false`     |
| `label`       | `label`        | Nombre accesible del buscador.               | `string`       | `undefined` |
| `size`        | `size`         | Tamaño.                                      | `"lg" \| "md"` | `'lg'`      |
| `submitLabel` | `submit-label` | Texto del botón.                             | `string`       | `undefined` |


## Events

| Event        | Description                                                                           | Type                             |
| ------------ | ------------------------------------------------------------------------------------- | -------------------------------- |
| `samiSearch` | Enviaron la búsqueda; detalle: valores por `name` (y `data` si el segmento la tiene). | `CustomEvent<string \| unknown>` |


## Methods

### `getValues() => Promise<Record<string, unknown>>`

Valores actuales por `name`.

#### Returns

Type: `Promise<Record<string, unknown>>`




## Slots

| Slot | Description                    |
| ---- | ------------------------------ |
|      | Segmentos `sami-search-field`. |


## Dependencies

### Depends on

- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-search-bar --> sami-button
  sami-button --> sami-icon
  style sami-search-bar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
