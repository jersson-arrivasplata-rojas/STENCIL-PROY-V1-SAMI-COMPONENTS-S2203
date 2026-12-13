# sami-sheet



<!-- Auto Generated Below -->


## Overview

Hoja inferior con alturas de parada (bottom sheet): sube desde abajo y se queda en
una de sus alturas (`breakpoints`, fracciones de la pantalla). Se arrastra por el asa
o la cabecera; al soltar va a la altura más cercana y, si se baja del todo, se cierra.
Con teclado, el asa es un botón: Enter cambia de altura y ↑ ↓ suben o bajan.
Se cierra con Esc, con el fondo, con el botón «atrás» de Android o con `dismiss()`.

## Properties

| Property            | Attribute            | Description                                                                                                                                                            | Type                 | Default     |
| ------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ----------- |
| `breakpoints`       | `breakpoints`        | Alturas de parada, de 0 a 1 (fracción del alto de la pantalla): JSON o array. `auto`: la hoja toma el alto de su contenido y solo se arrastra hacia abajo para cerrar. | `number[] \| string` | `[0.5, 1]`  |
| `closeButton`       | `close-button`       | Muestra el botón Cerrar en la cabecera.                                                                                                                                | `boolean`            | `true`      |
| `dismissible`       | `dismissible`        | Se puede cerrar con el fondo, Esc o arrastrando hacia abajo.                                                                                                           | `boolean`            | `true`      |
| `handle`            | `handle`             | Muestra el asa para arrastrar.                                                                                                                                         | `boolean`            | `true`      |
| `heading`           | `heading`            | Título de la hoja.                                                                                                                                                     | `string`             | `undefined` |
| `initialBreakpoint` | `initial-breakpoint` | Altura al abrir (una de `breakpoints`; por defecto la primera).                                                                                                        | `number`             | `undefined` |
| `open`              | `open`               | Abierta.                                                                                                                                                               | `boolean`            | `false`     |


## Events

| Event            | Description                                 | Type                              |
| ---------------- | ------------------------------------------- | --------------------------------- |
| `samiBreakpoint` | Se emite al cambiar de altura: `{ value }`. | `CustomEvent<{ value: number; }>` |
| `samiClose`      | Se emite al cerrar.                         | `CustomEvent<void>`               |
| `samiOpen`       | Se emite al abrir.                          | `CustomEvent<void>`               |


## Methods

### `dismiss() => Promise<void>`

Cierra la hoja.

#### Returns

Type: `Promise<void>`



### `getBreakpoint() => Promise<number>`

Altura actual (fracción de la pantalla).

#### Returns

Type: `Promise<number>`



### `present() => Promise<void>`

Abre la hoja.

#### Returns

Type: `Promise<void>`



### `setBreakpoint(value: number) => Promise<void>`

Lleva la hoja a una de sus alturas.

#### Parameters

| Name    | Type     | Description |
| ------- | -------- | ----------- |
| `value` | `number` |             |

#### Returns

Type: `Promise<void>`




## Slots

| Slot       | Description                                    |
| ---------- | ---------------------------------------------- |
|            | Contenido de la hoja (hace scroll si no cabe). |
| `"footer"` | Acciones fijas al pie (Cancelar, Listo…).      |


## Dependencies

### Used by

 - [sami-datetime-button](../datetime-button)

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-sheet --> sami-icon
  sami-datetime-button --> sami-sheet
  style sami-sheet fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
