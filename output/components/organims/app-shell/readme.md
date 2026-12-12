# sami-app-shell



<!-- Auto Generated Below -->


## Overview

Estructura del dashboard: rail lateral + barra superior + contenido + pie.
- ≥ 1024px: rail fijo a la izquierda, con su propio scroll.
- < 1024px: el rail se abre como panel (off-canvas) con fondo, Esc y bloqueo de scroll;
  se cierra al elegir un enlace. Lo abre el botón de <sami-topbar>.
- Incluye "Saltar al contenido" como primer elemento enfocable.
- `collapsed` (solo ≥ 1024px) reduce el rail a iconos (64px). Si el rail lleva una
  barra `.sami-sidebar`, el shell le pone `.is-collapsed` y `collapsed` a sus
  <sami-nav>. Un botón con `data-shell-collapse` dentro del rail lo alterna
  (el shell actualiza su `aria-expanded`, su nombre y el icono panel-left-*).
  Con `storage-key` recuerda la elección.
- Con <sami-app-sidebar slot="sidebar"> el shell sigue su ancho (sm/md/lg/xl,
  redimensionable), su variante clara u oscura y su estado contraído; en móvil
  le activa `drawer` (panel siempre expandido).

## Properties

| Property      | Attribute      | Description                                                        | Type      | Default     |
| ------------- | -------------- | ------------------------------------------------------------------ | --------- | ----------- |
| `collapsed`   | `collapsed`    | Rail contraído a iconos en escritorio.                             | `boolean` | `false`     |
| `railTexture` | `rail-texture` | Aplica la textura de grano al rail (el único efecto de la página). | `boolean` | `true`      |
| `storageKey`  | `storage-key`  | Guarda en `localStorage` si el rail está contraído.                | `string`  | `undefined` |


## Events

| Event          | Description                     | Type                                   |
| -------------- | ------------------------------- | -------------------------------------- |
| `samiCollapse` | Al contraer o expandir el rail. | `CustomEvent<{ collapsed: boolean; }>` |


## Methods

### `toggleCollapsed(force?: boolean) => Promise<void>`

Contrae o expande el rail (escritorio).

#### Returns

Type: `Promise<void>`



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
