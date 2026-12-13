
<!-- Auto Generated Below -->


## Overview

Diagrama de arquitectura por carriles: de izquierda a derecha, por dónde
entra una petición y qué la atiende (cliente → gateway → servicios). Cada
carril es una lista con nombre y cada pieza una caja con su tecnología;
una línea une cada carril con el siguiente. En pantallas estrechas los
carriles se apilan.

Para diagramas libres (flechas, cajas donde quieras) usa sami-whiteboard.

## Properties

| Property | Attribute | Description                                                                                          | Type                           | Default     |
| -------- | --------- | ---------------------------------------------------------------------------------------------------- | ------------------------------ | ----------- |
| `label`  | `label`   | Nombre accesible del diagrama.                                                                       | `string`                       | `undefined` |
| `lanes`  | `lanes`   | Carriles: array o JSON `[{ "label": "cliente", "nodes": [{ "title": "Web", "meta": "Angular" }] }]`. | `ArchitectureLane[] \| string` | `[]`        |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
