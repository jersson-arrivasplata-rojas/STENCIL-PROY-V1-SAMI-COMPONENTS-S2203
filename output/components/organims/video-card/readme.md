# sami-video-card



<!-- Auto Generated Below -->


## Overview

Tarjeta de vídeo para listas y recomendados: miniatura con duración,
barra de lo ya visto y «EN VIVO», título (2 líneas), canal con avatar y
verificado, vistas y fecha relativa. `layout="horizontal"` para la
columna de «a continuación»; `layout="short"` para vídeos verticales 9:16
(reels, shorts, TikTok): el título va sobre la imagen y la insignia arriba
(la red: «Instagram», «TikTok»).

## Properties

| Property               | Attribute        | Description                                                                    | Type                                    | Default      |
| ---------------------- | ---------------- | ------------------------------------------------------------------------------ | --------------------------------------- | ------------ |
| `badge`                | `badge`          | Insignia («Nuevo», «4K»).                                                      | `string`                                | `undefined`  |
| `channel`              | `channel`        | Canal o autor.                                                                 | `string`                                | `undefined`  |
| `channelAvatar`        | `channel-avatar` | Avatar del canal.                                                              | `string`                                | `undefined`  |
| `duration`             | `duration`       | Duración en segundos o texto («12:04»).                                        | `number \| string`                      | `undefined`  |
| `heading` _(required)_ | `heading`        | Título.                                                                        | `string`                                | `undefined`  |
| `href`                 | `href`           | Enlace.                                                                        | `string`                                | `undefined`  |
| `layout`               | `layout`         | `vertical`, `horizontal` o `short` (vídeo vertical 9:16 con el título encima). | `"horizontal" \| "short" \| "vertical"` | `'vertical'` |
| `live`                 | `live`           | En directo.                                                                    | `boolean`                               | `false`      |
| `progress`             | `progress`       | Visto (0–100).                                                                 | `number`                                | `undefined`  |
| `published`            | `published`      | Fecha de publicación (ISO).                                                    | `string`                                | `undefined`  |
| `thumbnail`            | `thumbnail`      | Miniatura.                                                                     | `string`                                | `undefined`  |
| `verified`             | `verified`       | Canal verificado.                                                              | `boolean`                               | `false`      |
| `views`                | `views`          | Vistas.                                                                        | `number`                                | `undefined`  |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-video-card --> sami-icon
  style sami-video-card fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
