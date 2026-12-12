# sami-compare-slider



<!-- Auto Generated Below -->


## Overview

Comparador «antes / después»: dos imágenes superpuestas y un divisor que se
arrastra (o se mueve con las flechas, Inicio y Fin) para descubrir una u otra.
El divisor es un `input type="range"` nativo, así que funciona con teclado,
lectores de pantalla y táctil sin código extra.

## Properties

| Property                 | Attribute      | Description                                                            | Type      | Default     |
| ------------------------ | -------------- | ---------------------------------------------------------------------- | --------- | ----------- |
| `afterAlt`               | `after-alt`    | Texto alternativo de la imagen «después».                              | `string`  | `''`        |
| `afterLabel`             | `after-label`  | Etiqueta visible sobre «después».                                      | `string`  | `undefined` |
| `afterSrc` _(required)_  | `after-src`    | Imagen «después» (a la derecha).                                       | `string`  | `undefined` |
| `beforeAlt`              | `before-alt`   | Texto alternativo de la imagen «antes».                                | `string`  | `''`        |
| `beforeLabel`            | `before-label` | Etiqueta visible sobre «antes» (vacío: la traducción de «Antes»).      | `string`  | `undefined` |
| `beforeSrc` _(required)_ | `before-src`   | Imagen «antes» (a la izquierda).                                       | `string`  | `undefined` |
| `hideLabels`             | `hide-labels`  | Oculta las etiquetas «Antes» y «Después».                              | `boolean` | `false`     |
| `label`                  | `label`        | Nombre accesible del control (por defecto «Comparar antes y después»). | `string`  | `undefined` |
| `ratio`                  | `ratio`        | Proporción del marco.                                                  | `string`  | `'16 / 9'`  |
| `value`                  | `value`        | Posición del divisor, 0–100.                                           | `number`  | `50`        |


## Events

| Event        | Description                                   | Type                  |
| ------------ | --------------------------------------------- | --------------------- |
| `samiChange` | Al mover el divisor; detalle: posición 0–100. | `CustomEvent<number>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-compare-slider --> sami-icon
  style sami-compare-slider fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
