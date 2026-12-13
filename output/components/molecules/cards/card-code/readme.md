# sami-card-code



<!-- Auto Generated Below -->


> **[DEPRECATED]** Se retirará en la próxima versión mayor. Usa `sami-code-snippet`.

## Overview

Componente de la primera versión (v0).

## Usage

### Angular

```html
<!-- Tag Card With Number -->
<sami-card-tag text="1"></sami-card-tag>
```



## Properties

| Property                  | Attribute                    | Description                                                     | Type      | Default     |
| ------------------------- | ---------------------------- | --------------------------------------------------------------- | --------- | ----------- |
| `author`                  | `author`                     | Nombre del autor.                                               | `string`  | `""`        |
| `authorEmail`             | `author-email`               | Correo del autor, mostrado al pie.                              | `string`  | `""`        |
| `authorFontSize`          | `author-font-size`           | Tamaño de fuente del autor (valor CSS).                         | `string`  | `""`        |
| `backgroundColor`         | `background-color`           | Color de fondo de la primera sección y del borde de la tarjeta. | `string`  | `"#ffffff"` |
| `backgroundImage`         | `background-image`           | URL de la imagen de la primera sección.                         | `string`  | `""`        |
| `box`                     | `box`                        | Resalta la tarjeta con el estilo activo (borde marcado).        | `boolean` | `false`     |
| `contentSubtitle`         | `content-subtitle`           | Subtítulo del contenido.                                        | `string`  | `""`        |
| `contentSubtitleFontSize` | `content-subtitle-font-size` | Tamaño de fuente del subtítulo del contenido (valor CSS).       | `string`  | `""`        |
| `contentTitle`            | `content-title`              | Título del contenido.                                           | `string`  | `""`        |
| `contentTitleFontSize`    | `content-title-font-size`    | Tamaño de fuente del título del contenido (valor CSS).          | `string`  | `""`        |
| `directionRight`          | `direction-right`            | Alinea la segunda sección a la derecha.                         | `boolean` | `false`     |
| `flexDirection`           | `flex-direction`             | Dirección flex del contenedor (valor CSS de flex-direction).    | `string`  | `undefined` |
| `identify`                | `identify`                   | Sufijo del id del contenedor: `sami-card-code___{identify}`.    | `string`  | `""`        |
| `marginTop`               | `margin-top`                 | Margen superior del contenido (valor CSS).                      | `string`  | `undefined` |
| `paddingLeft`             | `padding-left`               | Padding izquierdo del contenido (valor CSS).                    | `string`  | `undefined` |
| `paddingRight`            | `padding-right`              | Padding derecho del contenido (valor CSS).                      | `string`  | `undefined` |
| `preview`                 | `preview`                    | Muestra el slot `view-html` dentro de un marco de vista previa. | `boolean` | `false`     |
| `subtitleImage`           | `subtitle-image`             | Subtítulo que se muestra sobre la imagen.                       | `string`  | `""`        |
| `subtitleImageFontSize`   | `subtitle-image-font-size`   | Tamaño de fuente del subtítulo de la imagen (valor CSS).        | `string`  | `""`        |
| `titleImage`              | `title-image`                | Título que se muestra sobre la imagen.                          | `string`  | `""`        |
| `titleImageFontSize`      | `title-image-font-size`      | Tamaño de fuente del título de la imagen (valor CSS).           | `string`  | `""`        |
| `type`                    | `type`                       | Clase que se aplica a la imagen.                                | `string`  | `""`        |


## Slots

| Slot          | Description |
| ------------- | ----------- |
| `"counter"`   |             |
| `"view-html"` |             |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
