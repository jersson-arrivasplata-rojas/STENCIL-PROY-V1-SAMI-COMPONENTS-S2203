# sami-select



<!-- Auto Generated Below -->


## Overview

Select nativo con el estilo del sistema (teclado, móvil y lectores de
pantalla funcionan como el usuario espera).

## Properties

| Property        | Attribute        | Description                                                              | Type                                   | Default     |
| --------------- | ---------------- | ------------------------------------------------------------------------ | -------------------------------------- | ----------- |
| `disabled`      | `disabled`       | Deshabilitado.                                                           | `boolean`                              | `false`     |
| `error`         | `error`          | Error.                                                                   | `string`                               | `undefined` |
| `hideLabel`     | `hide-label`     | Oculta la etiqueta visualmente.                                          | `boolean`                              | `false`     |
| `hint`          | `hint`           | Texto de ayuda.                                                          | `string`                               | `undefined` |
| `label`         | `label`          | Etiqueta visible.                                                        | `string`                               | `undefined` |
| `labelPosition` | `label-position` | Disposición de la etiqueta: arriba o a la izquierda (barras de filtros). | `"inline" \| "top"`                    | `'top'`     |
| `name`          | `name`           | name del select.                                                         | `string`                               | `undefined` |
| `options`       | `options`        | Opciones: array o JSON. Acepta strings o {value,label,disabled}.         | `(string \| SelectOption)[] \| string` | `[]`        |
| `placeholder`   | `placeholder`    | Opción vacía inicial (p. ej. "Todos los planes").                        | `string`                               | `undefined` |
| `size`          | `size`           | Tamaño.                                                                  | `"md" \| "sm"`                         | `'md'`      |
| `value`         | `value`          | Valor seleccionado.                                                      | `string`                               | `''`        |


## Events

| Event        | Description                       | Type                  |
| ------------ | --------------------------------- | --------------------- |
| `samiChange` | Se emite al cambiar la selección. | `CustomEvent<string>` |


## Dependencies

### Used by

 - [sami-event-form](../../../organims/event-form)

### Depends on

- [sami-icon](../../icon)

### Graph
```mermaid
graph TD;
  sami-select --> sami-icon
  sami-event-form --> sami-select
  style sami-select fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
