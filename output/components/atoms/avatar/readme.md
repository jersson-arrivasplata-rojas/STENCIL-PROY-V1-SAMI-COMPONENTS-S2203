# sami-avatar



<!-- Auto Generated Below -->


## Overview

Avatar con imagen o iniciales. Si la imagen falla, cae a las iniciales.

## Properties

| Property     | Attribute    | Description                                                        | Type                                        | Default     |
| ------------ | ------------ | ------------------------------------------------------------------ | ------------------------------------------- | ----------- |
| `decorative` | `decorative` | Decorativo: cuando el nombre ya aparece al lado.                   | `boolean`                                   | `false`     |
| `name`       | `name`       | Nombre de la persona: genera las iniciales y el texto alternativo. | `string`                                    | `''`        |
| `shape`      | `shape`      | Forma: círculo o cuadrado redondeado (organizaciones).             | `"circle" \| "square"`                      | `'circle'`  |
| `size`       | `size`       | Tamaño en px.                                                      | `number`                                    | `32`        |
| `src`        | `src`        | URL de la imagen.                                                  | `string`                                    | `undefined` |
| `status`     | `status`     | Estado de presencia.                                               | `"away" \| "busy" \| "offline" \| "online"` | `undefined` |


## Dependencies

### Used by

 - [sami-account-button](../account-button)
 - [sami-app-sidebar](../../organims/app-sidebar)
 - [sami-avatar-group](../../molecules/avatar-group)
 - [sami-chat](../../organims/chat)
 - [sami-chips-input](../../molecules/chips-input)
 - [sami-data-table](../../organims/data-table)
 - [sami-list-group](../../molecules/list-group)
 - [sami-timeline](../../molecules/timeline)

### Graph
```mermaid
graph TD;
  sami-account-button --> sami-avatar
  sami-app-sidebar --> sami-avatar
  sami-avatar-group --> sami-avatar
  sami-chat --> sami-avatar
  sami-chips-input --> sami-avatar
  sami-data-table --> sami-avatar
  sami-list-group --> sami-avatar
  sami-timeline --> sami-avatar
  style sami-avatar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
