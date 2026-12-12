# sami-transfer



<!-- Auto Generated Below -->


## Overview

Lista de transferencia: dos listas y flechas para pasar elementos de una a otra
(permisos de un rol, miembros de un equipo, columnas visibles de un informe).

Se marcan casillas y se pulsa la flecha; doble clic pasa un elemento suelto.
Cada lista tiene «seleccionar todo», contador y filtro sin acentos. El valor
es la lista de la derecha, en el orden en que se añadió.

## Properties

| Property      | Attribute      | Description                                                                                      | Type                                     | Default     |
| ------------- | -------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------- | ----------- |
| `disabled`    | `disabled`     | Desactiva todo el campo.                                                                         | `boolean`                                | `false`     |
| `error`       | `error`        | Mensaje de error (también marca el campo como inválido).                                         | `string`                                 | `undefined` |
| `filterable`  | `filterable`   | Muestra un filtro encima de cada lista.                                                          | `boolean`                                | `true`      |
| `height`      | `height`       | Altura de cada lista (CSS).                                                                      | `string`                                 | `'280px'`   |
| `hint`        | `hint`         | Texto de ayuda bajo las listas.                                                                  | `string`                                 | `undefined` |
| `label`       | `label`        | Nombre del campo (título visible encima de las dos listas).                                      | `string`                                 | `undefined` |
| `name`        | `name`         | Nombre para formularios nativos: añade un campo oculto por valor elegido.                        | `string`                                 | `undefined` |
| `options`     | `options`      | Opciones: array o JSON `[{ "value": "a", "label": "A", "description": "…" }]`, o textos sueltos. | `(string \| TransferOption)[] \| string` | `[]`        |
| `sourceLabel` | `source-label` | Título de la lista de la izquierda. Por defecto «Disponibles».                                   | `string`                                 | `undefined` |
| `targetLabel` | `target-label` | Título de la lista de la derecha. Por defecto «Elegidos».                                        | `string`                                 | `undefined` |
| `value`       | `value`        | Valores de la lista de la derecha: array o JSON.                                                 | `string \| string[]`                     | `[]`        |


## Events

| Event        | Description                                                   | Type                    |
| ------------ | ------------------------------------------------------------- | ----------------------- |
| `samiChange` | Se emite al pasar elementos: la lista de la derecha completa. | `CustomEvent<string[]>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-transfer --> sami-icon
  sami-transfer --> sami-button
  sami-button --> sami-icon
  style sami-transfer fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
