# sami-color-picker



<!-- Auto Generated Below -->


## Overview

Selector de color: muestras predefinidas (grupo de radios), un panel de
color propio (área de saturación y brillo + tono, ambos con teclado),
cuentagotas donde el navegador lo permite, campo hexadecimal y, si se pide,
el contraste WCAG del color con texto blanco y oscuro.
El valor siempre es `#rrggbb` en minúsculas.

## Properties

| Property       | Attribute       | Description                                                                                                | Type                                  | Default            |
| -------------- | --------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------ |
| `allowCustom`  | `allow-custom`  | Permite un color fuera de la paleta (selector del sistema).                                                | `boolean`                             | `true`             |
| `disabled`     | `disabled`      | Deshabilitado.                                                                                             | `boolean`                             | `false`            |
| `hideLabel`    | `hide-label`    | Oculta la etiqueta visible.                                                                                | `boolean`                             | `false`            |
| `hint`         | `hint`          | Ayuda bajo el campo.                                                                                       | `string`                              | `undefined`        |
| `label`        | `label`         | Etiqueta.                                                                                                  | `string`                              | `undefined`        |
| `name`         | `name`          | Nombre para formularios.                                                                                   | `string`                              | `undefined`        |
| `showContrast` | `show-contrast` | Muestra el contraste del color con texto blanco y oscuro (AA/AAA). Útil para colores de marca y etiquetas. | `boolean`                             | `false`            |
| `showInput`    | `show-input`    | Muestra el campo con el código hexadecimal.                                                                | `boolean`                             | `true`             |
| `swatches`     | `swatches`      | Muestras: array o JSON de códigos o `{ value, label }`.                                                    | `(string \| ColorSwatch)[] \| string` | `DEFAULT_SWATCHES` |
| `value`        | `value`         | Color elegido (`#rrggbb`).                                                                                 | `string`                              | `''`               |


## Events

| Event        | Description                             | Type                  |
| ------------ | --------------------------------------- | --------------------- |
| `samiChange` | Se emite al cambiar; detalle `#rrggbb`. | `CustomEvent<string>` |


## Dependencies

### Used by

 - [sami-theme-editor](../../../organims/theme-editor)

### Depends on

- [sami-icon](../../icon)
- [sami-button](../../button)

### Graph
```mermaid
graph TD;
  sami-color-picker --> sami-icon
  sami-color-picker --> sami-button
  sami-button --> sami-icon
  sami-theme-editor --> sami-color-picker
  style sami-color-picker fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
