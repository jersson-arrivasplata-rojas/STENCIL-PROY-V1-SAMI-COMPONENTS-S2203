# sami-popover



<!-- Auto Generated Below -->


## Overview

Menú desplegable o panel flotante anclado a un disparador.
- Escapa de contenedores con overflow (position: fixed, se recoloca al hacer scroll).
- Se abre hacia arriba si no cabe abajo; transform-origin en el disparador.
- Teclado: Enter/Espacio/↓ abre, ↑↓ Home End recorren, Esc cierra y devuelve el foco, Tab cierra.
- Clic fuera cierra. Seleccionar un <sami-menu-item> cierra (close-on-select).

## Properties

| Property        | Attribute         | Description                                                                                                                                                                                                              | Type                                                                          | Default        |
| --------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- | -------------- |
| `anchor`        | `anchor`          | Selector de un ancestro al que alinear el panel en vez del disparador (p. ej. `sami-button-group` en un botón dividido). El panel mide al menos lo que él.                                                               | `string`                                                                      | `undefined`    |
| `closeOnSelect` | `close-on-select` | Cierra al elegir un ítem.                                                                                                                                                                                                | `boolean`                                                                     | `true`         |
| `kind`          | `kind`            | menu: lista de acciones (role=menu). dialog: panel con contenido libre (notificaciones).                                                                                                                                 | `"dialog" \| "menu"`                                                          | `'menu'`       |
| `label`         | `label`           | Nombre accesible del panel.                                                                                                                                                                                              | `string`                                                                      | `undefined`    |
| `open`          | `open`            | Abierto/cerrado.                                                                                                                                                                                                         | `boolean`                                                                     | `false`        |
| `placement`     | `placement`       | Alineación respecto al disparador. `top-*` abre hacia arriba (menú de usuario al pie de una barra lateral); `right-start` abre al lado (barra lateral contraída). Si no cabe en el lado pedido, se coloca en el opuesto. | `"bottom-end" \| "bottom-start" \| "right-start" \| "top-end" \| "top-start"` | `'bottom-end'` |
| `width`         | `width`           | Ancho del panel (CSS).                                                                                                                                                                                                   | `string`                                                                      | `'220px'`      |


## Events

| Event       | Description        | Type                |
| ----------- | ------------------ | ------------------- |
| `samiClose` | Se cerró el panel. | `CustomEvent<void>` |
| `samiOpen`  | Se abrió el panel. | `CustomEvent<void>` |


## Methods

### `hide(returnFocus?: boolean) => Promise<void>`

Cierra el panel.

#### Parameters

| Name          | Type      | Description |
| ------------- | --------- | ----------- |
| `returnFocus` | `boolean` |             |

#### Returns

Type: `Promise<void>`



### `show(focusFirst?: boolean) => Promise<void>`

Abre el panel.

#### Parameters

| Name         | Type      | Description |
| ------------ | --------- | ----------- |
| `focusFirst` | `boolean` |             |

#### Returns

Type: `Promise<void>`




## Slots

| Slot        | Description                                                                      |
| ----------- | -------------------------------------------------------------------------------- |
|             | Contenido del panel (<sami-menu-item>, .sami-menu-separator, .sami-menu-label…). |
| `"trigger"` | El disparador (normalmente un <sami-button>).                                    |


## Dependencies

### Used by

 - [sami-app-sidebar](../../organims/app-sidebar)
 - [sami-data-table](../../organims/data-table)
 - [sami-export-button](../export-button)
 - [sami-itinerary](../../organims/itinerary)
 - [sami-language-switcher](../language-switcher)
 - [sami-nav](../../organims/nav)
 - [sami-nav-overflow](../nav-overflow)
 - [sami-navbar](../../organims/navbar)
 - [sami-report-card](../report-card)
 - [sami-share](../share)
 - [sami-whiteboard](../../organims/whiteboard)

### Graph
```mermaid
graph TD;
  sami-app-sidebar --> sami-popover
  sami-data-table --> sami-popover
  sami-export-button --> sami-popover
  sami-itinerary --> sami-popover
  sami-language-switcher --> sami-popover
  sami-nav --> sami-popover
  sami-nav-overflow --> sami-popover
  sami-navbar --> sami-popover
  sami-report-card --> sami-popover
  sami-share --> sami-popover
  sami-whiteboard --> sami-popover
  style sami-popover fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
