
<!-- Auto Generated Below -->


## Overview

Plano de medidas a escala común: dibuja cada equipo, pieza o espacio con
sus cotas, todos a la misma escala, para comparar de un vistazo (mesa de
corte, torno y fresa; tamaños de un local; envases de un producto).
Con una barra de escala opcional («1.000 mm · escala común»).

Usa los colores del tema: dentro de `data-theme="dark"` queda como un plano
sobre fondo oscuro. Cada dibujo lleva su texto alternativo con las medidas.

## Properties

| Property   | Attribute   | Description                                                                      | Type                        | Default     |
| ---------- | ----------- | -------------------------------------------------------------------------------- | --------------------------- | ----------- |
| `items`    | `items`     | Piezas: array o JSON `[{ "label": "Mesa CNC", "width": 3500, "height": 1800 }]`. | `BlueprintItem[] \| string` | `[]`        |
| `label`    | `label`     | Nombre accesible del plano.                                                      | `string`                    | `undefined` |
| `scaleBar` | `scale-bar` | Largo de la barra de escala en la unidad del plano (0 = sin barra).              | `number`                    | `0`         |
| `size`     | `size`      | Píxeles que ocupa la medida más grande (fija la escala de todas).                | `number`                    | `320`       |
| `unit`     | `unit`      | Unidad de las medidas.                                                           | `string`                    | `'mm'`      |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
