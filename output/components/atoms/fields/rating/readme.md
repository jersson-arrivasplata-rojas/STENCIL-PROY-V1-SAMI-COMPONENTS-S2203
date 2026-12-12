# sami-rating



<!-- Auto Generated Below -->


## Overview

Valoración con estrellas.
- Editable: grupo de radios nativos (flechas para cambiar, como cualquier
  radio). Pulsar la estrella elegida, o Supr/Retroceso, la quita (`clearable`).
- `readonly`: imagen con texto alternativo («4,5 de 5») y medias estrellas.
- `precision="0.5"` permite medias estrellas también al valorar.
- `labels` pone nombre a cada nivel («Malo … Excelente»): se ve al pasar
  el ratón o al elegir y lo leen los lectores de pantalla.

## Properties

| Property    | Attribute    | Description                                                         | Type                   | Default     |
| ----------- | ------------ | ------------------------------------------------------------------- | ---------------------- | ----------- |
| `caption`   | `caption`    | Texto tras el número en `readonly` (p. ej. «(128 reseñas)»).        | `string`               | `undefined` |
| `clearable` | `clearable`  | Permite quitar la valoración.                                       | `boolean`              | `true`      |
| `disabled`  | `disabled`   | Deshabilitado.                                                      | `boolean`              | `false`     |
| `hideLabel` | `hide-label` | Oculta la etiqueta visible.                                         | `boolean`              | `false`     |
| `hint`      | `hint`       | Ayuda bajo el campo.                                                | `string`               | `undefined` |
| `icon`      | `icon`       | Forma: estrella o corazón.                                          | `"heart" \| "star"`    | `'star'`    |
| `label`     | `label`      | Etiqueta (pregunta o criterio).                                     | `string`               | `undefined` |
| `labels`    | `labels`     | Nombre de cada nivel, de menor a mayor: separados por comas o JSON. | `string \| string[]`   | `undefined` |
| `max`       | `max`        | Número de estrellas.                                                | `number`               | `5`         |
| `name`      | `name`       | Nombre para formularios.                                            | `string`               | `undefined` |
| `precision` | `precision`  | Paso al valorar: 1 (estrellas enteras) o 0.5 (medias).              | `0.5 \| 1`             | `1`         |
| `readonly`  | `readonly`   | Solo lectura (muestra un promedio).                                 | `boolean`              | `false`     |
| `showValue` | `show-value` | Muestra el número junto a las estrellas.                            | `boolean`              | `false`     |
| `size`      | `size`       | Tamaño.                                                             | `"lg" \| "md" \| "sm"` | `'md'`      |
| `value`     | `value`      | Valor (0 = sin valorar). En `readonly` admite decimales.            | `number`               | `0`         |


## Events

| Event        | Description                                                 | Type                  |
| ------------ | ----------------------------------------------------------- | --------------------- |
| `samiChange` | Se emite al cambiar; detalle: el nuevo valor (0 al quitar). | `CustomEvent<number>` |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
