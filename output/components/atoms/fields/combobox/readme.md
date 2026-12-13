# sami-combobox



<!-- Auto Generated Below -->


## Overview

Select con búsqueda (patrón combobox ARIA 1.2): se escribe para filtrar,
flechas para recorrer, Enter para elegir y Esc para cerrar. Con `multiple`
las elecciones se muestran como chips y Retroceso quita la última.

Úsalo cuando la lista pasa de ~10 opciones o se elige más de una; para
listas cortas un sami-select nativo es más rápido en móvil.

## Properties

| Property      | Attribute     | Description                                                                         | Type                                     | Default     |
| ------------- | ------------- | ----------------------------------------------------------------------------------- | ---------------------------------------- | ----------- |
| `clearable`   | `clearable`   | Muestra un botón para vaciar la selección.                                          | `boolean`                                | `false`     |
| `disabled`    | `disabled`    | Deshabilitado.                                                                      | `boolean`                                | `false`     |
| `error`       | `error`       | Mensaje de error; activa aria-invalid.                                              | `string`                                 | `undefined` |
| `hideLabel`   | `hide-label`  | Oculta la etiqueta visualmente (sigue siendo el nombre accesible).                  | `boolean`                                | `false`     |
| `hint`        | `hint`        | Texto de ayuda.                                                                     | `string`                                 | `undefined` |
| `label`       | `label`       | Etiqueta visible.                                                                   | `string`                                 | `undefined` |
| `max`         | `max`         | Límite de elecciones con `multiple` (0 = sin límite).                               | `number`                                 | `0`         |
| `multiple`    | `multiple`    | Permite elegir varias opciones.                                                     | `boolean`                                | `false`     |
| `name`        | `name`        | name para formularios: se envía un input oculto por valor.                          | `string`                                 | `undefined` |
| `options`     | `options`     | Opciones: array o JSON. Acepta strings o `{ value, label, hint, group, disabled }`. | `(string \| ComboboxOption)[] \| string` | `[]`        |
| `placeholder` | `placeholder` | Texto cuando no hay nada elegido.                                                   | `string`                                 | `undefined` |
| `required`    | `required`    | Obligatorio.                                                                        | `boolean`                                | `false`     |
| `size`        | `size`        | Tamaño.                                                                             | `"md" \| "sm"`                           | `'md'`      |
| `value`       | `value`       | Valor: string, o array/JSON de strings con `multiple`.                              | `string \| string[]`                     | `''`        |


## Events

| Event        | Description                                                          | Type                              |
| ------------ | -------------------------------------------------------------------- | --------------------------------- |
| `samiChange` | Se emite al cambiar la selección: string, o string[] con `multiple`. | `CustomEvent<string \| string[]>` |


## Dependencies

### Used by

 - [sami-feedback-form](../../../organims/feedback-form)

### Depends on

- [sami-icon](../../icon)

### Graph
```mermaid
graph TD;
  sami-combobox --> sami-icon
  sami-feedback-form --> sami-combobox
  style sami-combobox fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
