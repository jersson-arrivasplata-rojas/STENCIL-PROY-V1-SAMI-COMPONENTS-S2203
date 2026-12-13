
<!-- Auto Generated Below -->


## Overview

Tarjeta de portada: foto a todo el ancho con el nombre encima, sobre un
degradado oscuro. Para destinos («Cusco», «Puno»), ciudades, colecciones o
categorías destacadas. Con `href` toda la tarjeta es un enlace y muestra una
flecha; el texto sigue siendo el nombre del enlace.

## Properties

| Property               | Attribute     | Description                                                         | Type          | Default     |
| ---------------------- | ------------- | ------------------------------------------------------------------- | ------------- | ----------- |
| `arrow`                | `arrow`       | Muestra la flecha cuando hay enlace.                                | `boolean`     | `true`      |
| `description`          | `description` | Línea bajo el nombre («36 servicios · 74 lugares»).                 | `string`      | `undefined` |
| `eyebrow`              | `eyebrow`     | Línea pequeña sobre el nombre («Región sur»).                       | `string`      | `undefined` |
| `heading` _(required)_ | `heading`     | Nombre («Cusco»).                                                   | `string`      | `undefined` |
| `href`                 | `href`        | Enlace de toda la tarjeta.                                          | `string`      | `undefined` |
| `icon`                 | `icon`        | Icono antes del nombre (p. ej. `map-pin`).                          | `string`      | `undefined` |
| `image`                | `image`       | Foto de fondo.                                                      | `string`      | `undefined` |
| `imageAlt`             | `image-alt`   | Texto alternativo de la foto; vacía si es decorativa (por defecto). | `string`      | `''`        |
| `level`                | `level`       | Nivel del título.                                                   | `2 \| 3 \| 4` | `3`         |
| `ratio`                | `ratio`       | Proporción de la foto.                                              | `string`      | `'4 / 3'`   |


## Slots

| Slot | Description                                                 |
| ---- | ----------------------------------------------------------- |
|      | Contenido extra sobre la foto, arriba (insignias, «Nuevo»). |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-cover-card --> sami-icon
  style sami-cover-card fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
