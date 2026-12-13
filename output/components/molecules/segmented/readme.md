# sami-segmented



<!-- Auto Generated Below -->


## Overview

Control segmentado (radiogroup): rangos de fecha, vistas, frecuencias.
Teclado: flechas mueven y seleccionan, Home/End van a los extremos.

## Properties

| Property   | Attribute   | Description                                                          | Type                          | Default     |
| ---------- | ----------- | -------------------------------------------------------------------- | ----------------------------- | ----------- |
| `block`    | `block`     | Ocupa todo el ancho con segmentos iguales.                           | `boolean`                     | `false`     |
| `iconOnly` | `icon-only` | Solo iconos (usa `title` como nombre accesible).                     | `boolean`                     | `false`     |
| `label`    | `label`     | Nombre accesible del grupo (obligatorio si no hay etiqueta visible). | `string`                      | `undefined` |
| `options`  | `options`   | Opciones (array o JSON).                                             | `SegmentedOption[] \| string` | `[]`        |
| `size`     | `size`      | Tamaño.                                                              | `"md" \| "sm"`                | `'md'`      |
| `value`    | `value`     | Valor seleccionado.                                                  | `string`                      | `''`        |


## Events

| Event        | Description                       | Type                  |
| ------------ | --------------------------------- | --------------------- |
| `samiChange` | Se emite al seleccionar un valor. | `CustomEvent<string>` |


## Dependencies

### Used by

 - [sami-calendar](../../organims/calendar)
 - [sami-comments](../../organims/comments)
 - [sami-currency-converter](../../organims/currency-converter)
 - [sami-image-cropper](../../organims/image-cropper)
 - [sami-loan-calculator](../../organims/loan-calculator)
 - [sami-pricing](../../organims/pricing)
 - [sami-theme-editor](../../organims/theme-editor)

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-segmented --> sami-icon
  sami-calendar --> sami-segmented
  sami-comments --> sami-segmented
  sami-currency-converter --> sami-segmented
  sami-image-cropper --> sami-segmented
  sami-loan-calculator --> sami-segmented
  sami-pricing --> sami-segmented
  sami-theme-editor --> sami-segmented
  style sami-segmented fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
