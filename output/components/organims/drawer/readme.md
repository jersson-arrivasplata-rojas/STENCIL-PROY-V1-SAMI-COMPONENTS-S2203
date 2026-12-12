# sami-drawer



<!-- Auto Generated Below -->


## Overview

Panel lateral modal (offcanvas) para detalles, filtros o formularios largos
sin salir de la página. Atrapa el foco, se cierra con Esc o con clic en el
fondo y devuelve el foco al elemento que lo abrió.
En móvil ocupa todo el ancho.

## Properties

| Property      | Attribute     | Description                                                                                | Type                                     | Default     |
| ------------- | ------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------- | ----------- |
| `description` | `description` | Texto bajo el título.                                                                      | `string`                                 | `undefined` |
| `heading`     | `heading`     | Título del panel.                                                                          | `string`                                 | `''`        |
| `open`        | `open`        | Abierto.                                                                                   | `boolean`                                | `false`     |
| `persistent`  | `persistent`  | No se cierra con clic en el fondo (sí con Esc y con el botón cerrar).                      | `boolean`                                | `false`     |
| `side`        | `side`        | Lado desde el que entra. top/bottom: hoja horizontal (filtros rápidos, acciones en móvil). | `"bottom" \| "left" \| "right" \| "top"` | `'right'`   |
| `size`        | `size`        | Ancho.                                                                                     | `"lg" \| "md" \| "sm"`                   | `'md'`      |


## Events

| Event       | Description         | Type                |
| ----------- | ------------------- | ------------------- |
| `samiClose` | Se emite al cerrar. | `CustomEvent<void>` |
| `samiOpen`  | Se emite al abrir.  | `CustomEvent<void>` |


## Methods

### `close() => Promise<void>`

Cierra el panel.

#### Returns

Type: `Promise<void>`



### `show() => Promise<void>`

Abre el panel.

#### Returns

Type: `Promise<void>`




## Slots

| Slot       | Description                              |
| ---------- | ---------------------------------------- |
|            | Contenido del panel (con scroll propio). |
| `"footer"` | Acciones fijas al pie.                   |


## Dependencies

### Used by

 - [sami-navbar](../navbar)

### Depends on

- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-drawer --> sami-button
  sami-button --> sami-icon
  sami-navbar --> sami-drawer
  style sami-drawer fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
