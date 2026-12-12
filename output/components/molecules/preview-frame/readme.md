# sami-preview-frame



<!-- Auto Generated Below -->


## Overview

Marco de vista previa: muestra una pantalla como se vería en un navegador
de escritorio o en un móvil. Lo de dentro se adapta al ancho del marco
(container queries), así que sirve para enseñar diseños responsive.

## Properties

| Property    | Attribute    | Description                                                       | Type                    | Default          |
| ----------- | ------------ | ----------------------------------------------------------------- | ----------------------- | ---------------- |
| `device`    | `device`     | Dispositivo.                                                      | `"desktop" \| "mobile"` | `'desktop'`      |
| `label`     | `label`      | Nombre accesible de la región («Vista previa: inicio de sesión»). | `string`                | `'Vista previa'` |
| `minHeight` | `min-height` | Alto mínimo del área de la pantalla, en px.                       | `number`                | `560`            |
| `url`       | `url`        | Dirección que se muestra en la barra (solo decorativa).           | `string`                | `undefined`      |


## Slots

| Slot | Description                      |
| ---- | -------------------------------- |
|      | La pantalla que se previsualiza. |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
