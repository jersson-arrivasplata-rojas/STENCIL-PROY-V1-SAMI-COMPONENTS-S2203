# sami-review-score



<!-- Auto Generated Below -->


## Overview

Nota de reseñas: una cifra destacada (sobre 10 o sobre 5) con su valoración
en palabras y el número de comentarios. «9,1 · Fantástico · 1.284 comentarios».
La palabra sale sola según la nota (o se fija con `text`).

## Properties

| Property             | Attribute   | Description                                                                                   | Type                    | Default     |
| -------------------- | ----------- | --------------------------------------------------------------------------------------------- | ----------------------- | ----------- |
| `hideText`           | `hide-text` | Oculta la valoración en palabras.                                                             | `boolean`               | `false`     |
| `layout`             | `layout`    | `inline`: todo en una línea. `stacked`: palabra y comentarios en dos líneas junto a la cifra. | `"inline" \| "stacked"` | `'stacked'` |
| `reviews`            | `reviews`   | Número de comentarios.                                                                        | `number`                | `undefined` |
| `scale`              | `scale`     | Escala: 10 (nota con recuadro) o 5 (estrella y nota).                                         | `10 \| 5`               | `10`        |
| `score` _(required)_ | `score`     | Nota.                                                                                         | `number`                | `undefined` |
| `size`               | `size`      | Tamaño.                                                                                       | `"lg" \| "md" \| "sm"`  | `'md'`      |
| `text`               | `text`      | Valoración en palabras (por defecto, según la nota).                                          | `string`                | `undefined` |


## Dependencies

### Depends on

- [sami-icon](../icon)

### Graph
```mermaid
graph TD;
  sami-review-score --> sami-icon
  style sami-review-score fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
