# sami-item-sliding



<!-- Auto Generated Below -->


## Overview

Elemento de lista con acciones al deslizar (swipe), como en el correo del móvil:
hacia la izquierda muestra `end-actions` (archivar, eliminar) y hacia la derecha
`start-actions` (marcar, fijar). Deslizar del todo ejecuta la acción `expandable`.

Con teclado: Tab llega a las acciones y el elemento se abre solo; Esc lo cierra.
Funciona con el dedo y con el ratón. Al abrir uno, se cierran los demás.

## Properties

| Property       | Attribute       | Description                                                                  | Type                        | Default |
| -------------- | --------------- | ---------------------------------------------------------------------------- | --------------------------- | ------- |
| `disabled`     | `disabled`      | Desactiva el gesto.                                                          | `boolean`                   | `false` |
| `endActions`   | `end-actions`   | Acciones a la derecha (se ven al deslizar hacia la izquierda). JSON o array. | `SlidingAction[] \| string` | `[]`    |
| `startActions` | `start-actions` | Acciones a la izquierda (se ven al deslizar hacia la derecha). JSON o array. | `SlidingAction[] \| string` | `[]`    |


## Events

| Event            | Description                                                                 | Type                                                 |
| ---------------- | --------------------------------------------------------------------------- | ---------------------------------------------------- |
| `samiAction`     | Se emite al usar una acción: `{ value, side }`. El elemento se cierra solo. | `CustomEvent<{ value: string; side: SlidingSide; }>` |
| `samiOpenChange` | Se emite al abrir (`side`) o cerrar (`side: null`).                         | `CustomEvent<{ side: SlidingSide; }>`                |


## Methods

### `close() => Promise<void>`

Cierra el elemento.

#### Returns

Type: `Promise<void>`



### `open(side?: SlidingSide) => Promise<void>`

Abre un lado.

#### Parameters

| Name   | Type               | Description |
| ------ | ------------------ | ----------- |
| `side` | `"start" \| "end"` |             |

#### Returns

Type: `Promise<void>`




## Slots

| Slot | Description                                                   |
| ---- | ------------------------------------------------------------- |
|      | El contenido del elemento (texto, avatar, `sami-list-item`…). |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-item-sliding --> sami-icon
  style sami-item-sliding fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
