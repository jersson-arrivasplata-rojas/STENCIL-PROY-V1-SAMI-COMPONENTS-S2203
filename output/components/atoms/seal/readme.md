
<!-- Auto Generated Below -->


## Overview

Sello circular: una frase alrededor de un anillo y un texto corto al centro
(iniciales, un año, «+18»). Para lemas de marca, certificaciones o «desde
2005» sobre una foto o una tarjeta. Es una imagen SVG con nombre accesible
(la frase y el centro), o decorativo si el texto ya aparece al lado.

- La frase se reparte sola por todo el anillo; termina en « · » para que el
  final se una con el principio.
- `spin` lo hace girar despacio; no gira si el sistema pide reducir el movimiento.

## Properties

| Property     | Attribute    | Description                                                                  | Type                               | Default     |
| ------------ | ------------ | ---------------------------------------------------------------------------- | ---------------------------------- | ----------- |
| `alt`        | `alt`        | Nombre accesible; por defecto, la frase y el centro.                         | `string`                           | `undefined` |
| `decorative` | `decorative` | Decorativo: oculto a los lectores de pantalla.                               | `boolean`                          | `false`     |
| `label`      | `label`      | Texto corto al centro: iniciales, año o cifra.                               | `string`                           | `undefined` |
| `size`       | `size`       | Diámetro en px.                                                              | `number`                           | `112`       |
| `spin`       | `spin`       | Gira despacio (se detiene con «reducir movimiento»).                         | `boolean`                          | `false`     |
| `text`       | `text`       | Frase alrededor del anillo (p. ej. «Conciliar es construir paz · Lima»).     | `string`                           | `''`        |
| `variant`    | `variant`    | Colores: `solid` (tinta), `accent` (color de marca) u `outline` (sin fondo). | `"accent" \| "outline" \| "solid"` | `'solid'`   |


## Slots

| Slot | Description                                                                |
| ---- | -------------------------------------------------------------------------- |
|      | Contenido del centro en lugar de `label` (un sami-icon o un logo pequeño). |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
