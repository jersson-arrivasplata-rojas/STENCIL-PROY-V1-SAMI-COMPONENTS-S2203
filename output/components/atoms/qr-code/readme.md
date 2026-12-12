# sami-qr-code



<!-- Auto Generated Below -->


## Overview

Código QR real (se puede escanear), dibujado en SVG sin librerías externas:
enlaces, pagos, comprobantes electrónicos, segundo factor, Wi-Fi…
Texto UTF-8, corrección de errores L/M/Q/H y zona de silencio configurable.

## Properties

| Property     | Attribute    | Description                                                                       | Type                       | Default     |
| ------------ | ------------ | --------------------------------------------------------------------------------- | -------------------------- | ----------- |
| `background` | `background` | Color de fondo (en tema oscuro conviene mantenerlo claro para que se pueda leer). | `string`                   | `'#ffffff'` |
| `color`      | `color`      | Color de los módulos.                                                             | `string`                   | `'#111111'` |
| `label`      | `label`      | Nombre accesible. Por defecto «Código QR».                                        | `string`                   | `undefined` |
| `level`      | `level`      | Nivel de corrección: L (7 %), M (15 %), Q (25 %) o H (30 %).                      | `"H" \| "L" \| "M" \| "Q"` | `'M'`       |
| `margin`     | `margin`     | Zona de silencio en módulos (la norma pide 4).                                    | `number`                   | `4`         |
| `showValue`  | `show-value` | Muestra el texto codificado debajo (útil para enlaces y claves).                  | `boolean`                  | `false`     |
| `size`       | `size`       | Lado en píxeles.                                                                  | `number`                   | `160`       |
| `value`      | `value`      | Texto o enlace que se codifica.                                                   | `string`                   | `''`        |


## Dependencies

### Used by

 - [sami-invoice](../../organims/invoice)
 - [sami-ticket](../../molecules/ticket)

### Graph
```mermaid
graph TD;
  sami-invoice --> sami-qr-code
  sami-ticket --> sami-qr-code
  style sami-qr-code fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
