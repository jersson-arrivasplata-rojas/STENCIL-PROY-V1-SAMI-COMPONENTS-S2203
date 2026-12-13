# sami-spinner



<!-- Auto Generated Below -->


## Overview

Indicador de carga para esperas cortas sin forma conocida (para contenido
con forma conocida usa sami-skeleton). Anuncia `label` a lectores de pantalla.

## Properties

| Property    | Attribute    | Description                                                | Type                               | Default     |
| ----------- | ------------ | ---------------------------------------------------------- | ---------------------------------- | ----------- |
| `label`     | `label`      | Texto para lectores de pantalla (por defecto «Cargando…»). | `string`                           | `undefined` |
| `showLabel` | `show-label` | Muestra `label` también en pantalla, junto al indicador.   | `boolean`                          | `false`     |
| `size`      | `size`       | Tamaño: sm 16px, md 24px, lg 40px o un número en píxeles.  | `"lg" \| "md" \| "sm" \| number`   | `'md'`      |
| `tone`      | `tone`       | Color: acento, el del texto que lo rodea o apagado.        | `"accent" \| "current" \| "muted"` | `'accent'`  |
| `variant`   | `variant`    | Forma: anillo que gira o tres puntos que laten.            | `"dots" \| "ring"`                 | `'ring'`    |


## Dependencies

### Used by

 - [sami-data-table](../../organims/data-table)
 - [sami-file-converter](../../organims/file-converter)
 - [sami-image-cropper](../../organims/image-cropper)
 - [sami-infinite-scroll](../../mobile/infinite-scroll)
 - [sami-loading](../../mobile/loading)
 - [sami-media-player](../../organims/media-player)
 - [sami-refresher](../../mobile/refresher)
 - [sami-tree](../../molecules/tree)

### Graph
```mermaid
graph TD;
  sami-data-table --> sami-spinner
  sami-file-converter --> sami-spinner
  sami-image-cropper --> sami-spinner
  sami-infinite-scroll --> sami-spinner
  sami-loading --> sami-spinner
  sami-media-player --> sami-spinner
  sami-refresher --> sami-spinner
  sami-tree --> sami-spinner
  style sami-spinner fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
