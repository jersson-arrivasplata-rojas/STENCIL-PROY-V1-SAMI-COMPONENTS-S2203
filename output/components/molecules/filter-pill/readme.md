# sami-filter-pill



<!-- Auto Generated Below -->


## Overview

Filtro rápido en forma de píldora («Precio ▾», «Duración ▾») que abre un
panel con cualquier control dentro (casillas, rango, radio…). Si está
activo se rellena y muestra el resumen o el número de opciones elegidas.
Una fila de píldoras + `sami-facet` en un lateral es el patrón de
filtros «rápidos + avanzados» de los buscadores de viajes o inmuebles.

Sin panel (`toggle`), es un filtro de un toque («Wifi», «Piscina»).

## Properties

| Property             | Attribute     | Description                                                             | Type               | Default     |
| -------------------- | ------------- | ----------------------------------------------------------------------- | ------------------ | ----------- |
| `actions`            | `actions`     | Pie con «Borrar» y «Aplicar».                                           | `boolean`          | `false`     |
| `active`             | `active`      | Activo (relleno). Por defecto: hay `summary` o `count`.                 | `boolean`          | `undefined` |
| `align`              | `align`       | Alineación del panel.                                                   | `"end" \| "start"` | `'start'`   |
| `applyLabel`         | `apply-label` | Texto del botón de aplicar (p. ej. «Mostrar 36 resultados»).            | `string`           | `undefined` |
| `count`              | `count`       | Número de opciones elegidas (se muestra como contador).                 | `number`           | `0`         |
| `icon`               | `icon`        | Icono a la izquierda.                                                   | `string`           | `undefined` |
| `label` _(required)_ | `label`       | Texto de la píldora.                                                    | `string`           | `undefined` |
| `open`               | `open`        | Abierto.                                                                | `boolean`          | `false`     |
| `panelWidth`         | `panel-width` | Ancho del panel.                                                        | `string`           | `'320px'`   |
| `summary`            | `summary`     | Resumen cuando está activo («S/ 50 – S/ 300»). Sustituye a la etiqueta. | `string`           | `undefined` |
| `toggle`             | `toggle`      | Píldora de un toque, sin panel: alterna `active`.                       | `boolean`          | `false`     |


## Events

| Event        | Description                                        | Type                   |
| ------------ | -------------------------------------------------- | ---------------------- |
| `samiApply`  | «Aplicar» (y cierra).                              | `CustomEvent<void>`    |
| `samiClear`  | «Borrar».                                          | `CustomEvent<void>`    |
| `samiClose`  |                                                    | `CustomEvent<void>`    |
| `samiOpen`   | Abierto o cerrado.                                 | `CustomEvent<void>`    |
| `samiToggle` | Cambió `active` en modo `toggle`; detalle: activo. | `CustomEvent<boolean>` |


## Methods

### `hide() => Promise<void>`

Cierra el panel.

#### Returns

Type: `Promise<void>`



### `show() => Promise<void>`

Abre el panel.

#### Returns

Type: `Promise<void>`




## Slots

| Slot | Description          |
| ---- | -------------------- |
|      | Contenido del panel. |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-filter-pill --> sami-icon
  sami-filter-pill --> sami-button
  sami-button --> sami-icon
  style sami-filter-pill fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
