# sami-hyperlink



<!-- Auto Generated Below -->


> **[DEPRECATED]** Se retirará en la próxima versión mayor. Usa el elemento HTML nativo con las clases de SAMI.

## Overview

Componente de la primera versión (v0).

## Usage

### Angular

```html
<!-- Tag Card With Number -->
<sami-card-tag text="1"></sami-card-tag>
```



## Properties

| Property        | Attribute        | Description                                           | Type      | Default      |
| --------------- | ---------------- | ----------------------------------------------------- | --------- | ------------ |
| `background`    | `background`     | Color de fondo (nombre del enum de colores de SAMI).  | `string`  | `''`         |
| `borderStyle`   | `border-style`   | Estilo de borde (`solid`, `dashed`…).                 | `string`  | `''`         |
| `borderWidth`   | `border-width`   | Grosor de borde en px (número).                       | `string`  | `''`         |
| `color`         | `color`          | Color del texto (nombre del enum de colores de SAMI). | `string`  | `''`         |
| `decoration`    | `decoration`     | Decoración del texto (`none`, `underline`…).          | `string`  | `''`         |
| `hyperlinkType` | `hyperlink-type` | Variante: `back` u `outline-danger`.                  | `string`  | `''`         |
| `onlyDesktop`   | `only-desktop`   | Solo se muestra en escritorio.                        | `boolean` | `false`      |
| `position`      | `position`       | Posición CSS del enlace.                              | `string`  | `'relative'` |


## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | The default slot |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
