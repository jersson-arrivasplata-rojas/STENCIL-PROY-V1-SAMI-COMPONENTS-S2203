
<!-- Auto Generated Below -->


## Overview

Anatomía de un nombre o código: cada parte en su caja con lo que significa
debajo. Para convenciones de nombres (repositorios, SKU, números de serie,
códigos de pedido, matrículas) o para explicar un formato («AAAA-MM-DD»).
Es una lista ordenada: el lector de pantalla lee «ANGULAR, Framework»… y
el nombre completo va en el nombre accesible.

## Properties

| Property    | Attribute   | Description                                                                               | Type                         | Default     |
| ----------- | ----------- | ----------------------------------------------------------------------------------------- | ---------------------------- | ----------- |
| `label`     | `label`     | Nombre accesible; por defecto, «Partes de» y el nombre completo.                          | `string`                     | `undefined` |
| `segments`  | `segments`  | Partes: array o JSON `[{ "text": "ANGULAR", "caption": "Framework", "tone": "strong" }]`. | `AnatomySegment[] \| string` | `[]`        |
| `separator` | `separator` | Separador que se dibuja entre las partes (vacío = ninguno).                               | `string`                     | `'-'`       |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
