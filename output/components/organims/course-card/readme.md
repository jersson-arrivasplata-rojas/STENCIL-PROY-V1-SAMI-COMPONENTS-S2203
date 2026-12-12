# sami-course-card



<!-- Auto Generated Below -->


## Overview

Tarjeta de curso, ruta o programa: portada (con duración y botón de
reproducir si es un vídeo), tipo, institución, título, docente,
valoración, nivel, duración, habilidades, certificado, precio y progreso
(«Continuar» con barra) cuando el alumno ya está inscrito.

## Properties

| Property               | Attribute        | Description                                                          | Type                         | Default      |
| ---------------------- | ---------------- | -------------------------------------------------------------------- | ---------------------------- | ------------ |
| `badge`                | `badge`          | Insignia sobre la portada («Nuevo», «Gratis»).                       | `string`                     | `undefined`  |
| `certificate`          | `certificate`    | Incluye certificado.                                                 | `boolean`                    | `false`      |
| `currency`             | `currency`       | Moneda ISO 4217.                                                     | `string`                     | `'USD'`      |
| `duration`             | `duration`       | Duración («12 h», «6 meses»).                                        | `string`                     | `undefined`  |
| `heading` _(required)_ | `heading`        | Título.                                                              | `string`                     | `undefined`  |
| `href`                 | `href`           | Enlace.                                                              | `string`                     | `undefined`  |
| `image`                | `image`          | Portada.                                                             | `string`                     | `undefined`  |
| `instructor`           | `instructor`     | Docente.                                                             | `string`                     | `undefined`  |
| `kind`                 | `kind`           | Tipo («Curso», «Ruta», «Certificado profesional»).                   | `string`                     | `undefined`  |
| `layout`               | `layout`         | `vertical` u `horizontal`.                                           | `"horizontal" \| "vertical"` | `'vertical'` |
| `lessons`              | `lessons`        | Número de clases.                                                    | `number`                     | `undefined`  |
| `level`                | `level`          | Nivel (`beginner`, `intermediate`, `advanced` o texto libre).        | `string`                     | `undefined`  |
| `oldPrice`             | `old-price`      | Precio anterior.                                                     | `number`                     | `undefined`  |
| `price`                | `price`          | Precio (0: «Gratis»).                                                | `number`                     | `undefined`  |
| `progress`             | `progress`       | Progreso del alumno (0–100).                                         | `number`                     | `undefined`  |
| `provider`             | `provider`       | Institución o escuela.                                               | `string`                     | `undefined`  |
| `providerLogo`         | `provider-logo`  | Logo de la institución.                                              | `string`                     | `undefined`  |
| `rating`               | `rating`         | Valoración (0–5).                                                    | `number`                     | `undefined`  |
| `reviews`              | `reviews`        | Número de reseñas.                                                   | `number`                     | `undefined`  |
| `skills`               | `skills`         | Habilidades (array o lista separada por comas).                      | `string \| string[]`         | `[]`         |
| `videoDuration`        | `video-duration` | Portada de vídeo: muestra el botón de reproducir y `video-duration`. | `string`                     | `undefined`  |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-course-card --> sami-icon
  style sami-course-card fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
