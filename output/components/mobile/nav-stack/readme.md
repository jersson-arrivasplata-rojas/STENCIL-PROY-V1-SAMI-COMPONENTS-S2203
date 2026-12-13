# sami-nav-stack



<!-- Auto Generated Below -->


## Overview

Navegación por pantallas, como en una app: cada hijo con `data-screen="id"` es una
pantalla; `push('id')` entra con una transición y `pop()` vuelve. Se vuelve también
deslizando desde el borde izquierdo, con el botón «atrás» de Android, con el botón
atrás de `sami-toolbar` y, con `history`, con el atrás del navegador.
Cada pantalla conserva su scroll; el foco pasa al título de la pantalla nueva.

## Properties

| Property    | Attribute    | Description                                                                | Type      | Default     |
| ----------- | ------------ | -------------------------------------------------------------------------- | --------- | ----------- |
| `history`   | `history`    | Usa el historial del navegador: el atrás del navegador vuelve de pantalla. | `boolean` | `false`     |
| `root`      | `root`       | Pantalla raíz (por defecto, la primera).                                   | `string`  | `undefined` |
| `swipeBack` | `swipe-back` | Permite volver deslizando desde el borde izquierdo.                        | `boolean` | `true`      |


## Events

| Event           | Description                      | Type                     |
| --------------- | -------------------------------- | ------------------------ |
| `samiNavChange` | Se emite al cambiar de pantalla. | `CustomEvent<NavChange>` |


## Methods

### `canGoBack() => Promise<boolean>`

Hay pantalla a la que volver.

#### Returns

Type: `Promise<boolean>`



### `getStack() => Promise<string[]>`

Pila actual, de la raíz a la visible.

#### Returns

Type: `Promise<string[]>`



### `pop() => Promise<void>`

Vuelve a la pantalla anterior.

#### Returns

Type: `Promise<void>`



### `popToRoot() => Promise<void>`

Vuelve a la pantalla raíz.

#### Returns

Type: `Promise<void>`



### `push(id: string) => Promise<void>`

Entra en una pantalla.

#### Parameters

| Name | Type     | Description |
| ---- | -------- | ----------- |
| `id` | `string` |             |

#### Returns

Type: `Promise<void>`



### `setRoot(id: string) => Promise<void>`

Cambia la raíz y vacía la pila (pestañas de la barra inferior).

#### Parameters

| Name | Type     | Description |
| ---- | -------- | ----------- |
| `id` | `string` |             |

#### Returns

Type: `Promise<void>`




## Slots

| Slot | Description                                                       |
| ---- | ----------------------------------------------------------------- |
|      | Pantallas: elementos con `data-screen` (y `data-title` opcional). |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
