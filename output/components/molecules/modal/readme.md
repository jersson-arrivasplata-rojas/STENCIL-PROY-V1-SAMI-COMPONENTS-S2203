# sami-modal



<!-- Auto Generated Below -->


## Overview

Diálogo modal sobre <dialog> nativo: foco atrapado, Esc, capa superior y
devolución del foco al cerrar. Úsalo solo cuando la tarea necesite foco
protegido (crear, programar, compartir); lo demás va en línea.

## Properties

| Property      | Attribute     | Description                                                              | Type                                           | Default     |
| ------------- | ------------- | ------------------------------------------------------------------------ | ---------------------------------------------- | ----------- |
| `description` | `description` | Descripción bajo el título.                                              | `string`                                       | `undefined` |
| `heading`     | `heading`     | Título del diálogo (nombre accesible).                                   | `string`                                       | `''`        |
| `open`        | `open`        | Abierto/cerrado.                                                         | `boolean`                                      | `false`     |
| `persistent`  | `persistent`  | Si true, el clic en el fondo no cierra (formularios largos con cambios). | `boolean`                                      | `false`     |
| `size`        | `size`        | Ancho: sm 420px, md 560px, lg 760px.                                     | `"fullscreen" \| "lg" \| "md" \| "sm" \| "xl"` | `'md'`      |


## Events

| Event       | Description                                         | Type                |
| ----------- | --------------------------------------------------- | ------------------- |
| `samiClose` | Se emite al cerrar (Esc, fondo, botón X o close()). | `CustomEvent<void>` |
| `samiOpen`  | Se emite al abrir.                                  | `CustomEvent<void>` |


## Methods

### `close() => Promise<void>`

Cierra el diálogo.

#### Returns

Type: `Promise<void>`



### `show() => Promise<void>`

Abre el diálogo.

#### Returns

Type: `Promise<void>`




## Slots

| Slot       | Description                           |
| ---------- | ------------------------------------- |
|            | Cuerpo del diálogo.                   |
| `"footer"` | Acciones (la principal a la derecha). |


## Dependencies

### Depends on

- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-modal --> sami-button
  sami-button --> sami-icon
  style sami-modal fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
