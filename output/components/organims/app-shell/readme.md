# sami-app-shell



<!-- Auto Generated Below -->


## Overview

Estructura del dashboard: rail lateral + barra superior + contenido + pie.
- ≥ 1024px: rail fijo a la izquierda, con su propio scroll.
- < 1024px: el rail se abre como panel (off-canvas) con fondo, Esc y bloqueo de scroll;
  se cierra al elegir un enlace. Lo abre el botón de <sami-topbar>.
- Incluye "Saltar al contenido" como primer elemento enfocable.

## Properties

| Property      | Attribute      | Description                                                        | Type      | Default |
| ------------- | -------------- | ------------------------------------------------------------------ | --------- | ------- |
| `railTexture` | `rail-texture` | Aplica la textura de grano al rail (el único efecto de la página). | `boolean` | `true`  |


## Methods

### `toggleSidebar(force?: boolean) => Promise<void>`

Abre o cierra el rail en pantallas pequeñas.

#### Returns

Type: `Promise<void>`




## Slots

| Slot        | Description                                              |
| ----------- | -------------------------------------------------------- |
|             | Contenido principal de la página.                        |
| `"footer"`  | Pie de página.                                           |
| `"sidebar"` | Contenido del rail (marca, <sami-nav>, tarjeta de uso…). |
| `"topbar"`  | <sami-topbar>.                                           |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
