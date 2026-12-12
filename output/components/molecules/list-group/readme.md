# sami-list-group



<!-- Auto Generated Below -->


## Overview

Lista de elementos con el mismo formato: ajustes, bandejas, selección de
opciones con descripción. Cuatro modos:

- `static`: solo lectura.
- `action`: cada fila es un botón o enlace; `value` marca la actual.
- `single` / `multiple`: radios o casillas nativos dentro de un `fieldset`.

## Properties

| Property    | Attribute    | Description                                                                 | Type                                             | Default     |
| ----------- | ------------ | --------------------------------------------------------------------------- | ------------------------------------------------ | ----------- |
| `dense`     | `dense`      | Filas más bajas.                                                            | `boolean`                                        | `false`     |
| `flush`     | `flush`      | Sin borde exterior ni esquinas: para meter dentro de una tarjeta o panel.   | `boolean`                                        | `false`     |
| `items`     | `items`      | Elementos: array o JSON.                                                    | `ListGroupItem[] \| string`                      | `[]`        |
| `label`     | `label`      | Nombre accesible (leyenda en los modos de elección).                        | `string`                                         | `undefined` |
| `mode`      | `mode`       | Comportamiento de las filas.                                                | `"action" \| "multiple" \| "single" \| "static"` | `'static'`  |
| `name`      | `name`       | Nombre del grupo de radios/casillas en formularios.                         | `string`                                         | `undefined` |
| `numbered`  | `numbered`   | Numera las filas (lista ordenada).                                          | `boolean`                                        | `false`     |
| `showLabel` | `show-label` | Muestra la leyenda en pantalla (modos de elección).                         | `boolean`                                        | `false`     |
| `value`     | `value`      | Elegido: id (`action`, `single`) o lista de ids (`multiple`, array o JSON). | `string \| string[]`                             | `undefined` |


## Events

| Event        | Description                                                             | Type                              |
| ------------ | ----------------------------------------------------------------------- | --------------------------------- |
| `samiChange` | Cambio de selección en `single`/`multiple`; detalle: id o lista de ids. | `CustomEvent<string \| string[]>` |
| `samiSelect` | Fila pulsada en modo `action`; detalle: el elemento.                    | `CustomEvent<ListGroupItem>`      |


## Dependencies

### Used by

 - [sami-dropdown](../dropdowns/dropdown)

### Depends on

- [sami-avatar](../../atoms/avatar)
- [sami-icon](../../atoms/icon)
- [sami-badge](../../atoms/badge)

### Graph
```mermaid
graph TD;
  sami-list-group --> sami-avatar
  sami-list-group --> sami-icon
  sami-list-group --> sami-badge
  sami-badge --> sami-icon
  sami-dropdown --> sami-list-group
  style sami-list-group fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
