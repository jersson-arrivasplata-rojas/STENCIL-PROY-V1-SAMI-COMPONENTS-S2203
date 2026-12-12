# sami-scrollspy



<!-- Auto Generated Below -->


## Overview

Índice «En esta página» que marca la sección visible mientras se lee.
Construye la lista a partir de los títulos con `id` del contenido
(`target` + `headings`) o de `items`. Clic: desplazamiento suave (salvo
movimiento reducido), foco en el título y hash en la URL.

## Properties

| Property   | Attribute  | Description                                                                                                      | Type                        | Default            |
| ---------- | ---------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------- | ------------------ |
| `active`   | `active`   | Id de la sección actual.                                                                                         | `string`                    | `undefined`        |
| `headings` | `headings` | Títulos que forman el índice (dentro de `target`).                                                               | `string`                    | `'h2[id], h3[id]'` |
| `items`    | `items`    | Lista propia en lugar de leer títulos: array o JSON.                                                             | `ScrollspyItem[] \| string` | `undefined`        |
| `label`    | `label`    | Título del índice (por defecto «En esta página»).                                                                | `string`                    | `undefined`        |
| `offset`   | `offset`   | Distancia desde arriba (px) a la que una sección pasa a ser la actual: alto de la barra fija + margen.           | `number`                    | `96`               |
| `target`   | `target`   | Selector del contenedor del contenido (si tiene scroll propio, se vigila ese scroll). Por defecto, el documento. | `string`                    | `undefined`        |


## Events

| Event          | Description                            | Type                  |
| -------------- | -------------------------------------- | --------------------- |
| `samiActivate` | Cambio de sección actual; detalle: id. | `CustomEvent<string>` |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
