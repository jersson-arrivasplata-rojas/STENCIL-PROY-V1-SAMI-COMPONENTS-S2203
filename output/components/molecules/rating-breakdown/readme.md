# sami-rating-breakdown



<!-- Auto Generated Below -->


## Overview

Resumen de reseñas: la media grande, cuántas hay, el reparto por
estrellas (barras 5 → 1) y la media de cada aspecto (limpieza, ubicación,
relación calidad-precio…). Cada barra tiene su texto para lectores de pantalla.

## Properties

| Property       | Attribute      | Description                                                                                                                                  | Type                                             | Default     |
| -------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ----------- |
| `average`      | `average`      | Media general (se calcula del reparto si falta).                                                                                             | `number`                                         | `undefined` |
| `categories`   | `categories`   | Medias por aspecto (array o JSON).                                                                                                           | `RatingCategory[] \| string`                     | `[]`        |
| `distribution` | `distribution` | Reparto: `{ "5": 820, "4": 120, "3": 30, "2": 8, "1": 4 }` o, como lista, de 5 a 1 estrellas: `[820, 120, 30, 8, 4]` (objeto, array o JSON). | `number[] \| string \| { [x: string]: number; }` | `{}`        |
| `heading`      | `heading`      | Título (por defecto, «Reseñas»).                                                                                                             | `string`                                         | `undefined` |
| `scale`        | `scale`        | Escala de las medias (5 o 10).                                                                                                               | `number`                                         | `5`         |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-rating-breakdown --> sami-icon
  style sami-rating-breakdown fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
