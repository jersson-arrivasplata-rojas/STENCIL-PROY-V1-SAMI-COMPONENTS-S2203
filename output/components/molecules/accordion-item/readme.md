# sami-accordion-item



<!-- Auto Generated Below -->


## Overview

Sección plegable. Úsala sola o dentro de <sami-accordion> (que puede
limitar a una sección abierta a la vez).
El título es un botón con aria-expanded dentro de un encabezado (h2–h6),
así se puede navegar por encabezados con un lector de pantalla.

## Properties

| Property      | Attribute     | Description                                       | Type      | Default     |
| ------------- | ------------- | ------------------------------------------------- | --------- | ----------- |
| `description` | `description` | Texto secundario bajo el título.                  | `string`  | `undefined` |
| `disabled`    | `disabled`    | Deshabilitada.                                    | `boolean` | `false`     |
| `heading`     | `heading`     | Título de la sección.                             | `string`  | `''`        |
| `icon`        | `icon`        | Icono a la izquierda del título.                  | `string`  | `undefined` |
| `level`       | `level`       | Nivel del encabezado que envuelve al botón (2–6). | `number`  | `3`         |
| `open`        | `open`        | Abierta.                                          | `boolean` | `false`     |


## Events

| Event        | Description                                                | Type                   |
| ------------ | ---------------------------------------------------------- | ---------------------- |
| `samiToggle` | Se emite al abrir o cerrar; el detalle es el nuevo estado. | `CustomEvent<boolean>` |


## Methods

### `toggle(force?: boolean) => Promise<void>`

Alterna la sección (o la fija si se pasa `force`).

#### Parameters

| Name    | Type      | Description |
| ------- | --------- | ----------- |
| `force` | `boolean` |             |

#### Returns

Type: `Promise<void>`




## Slots

| Slot     | Description                            |
| -------- | -------------------------------------- |
|          | Contenido de la sección.               |
| `"meta"` | Texto o badge a la derecha del título. |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-accordion-item --> sami-icon
  style sami-accordion-item fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
