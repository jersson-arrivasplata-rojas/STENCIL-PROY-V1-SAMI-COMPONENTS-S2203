# sami-date-picker



<!-- Auto Generated Below -->


## Overview

Campo de fecha con calendario desplegable. Una fecha (`2025-03-14`) o un
rango con `range` (`2025-03-01/2025-03-31`); el valor siempre va en ISO.
Con `type="month"` se elige un mes (`2025-03`, o `2025-01/2025-06` con `range`)
en una rejilla de 12 meses: sustituye al input nativo type="month".

Teclado en el calendario: flechas día/semana, Re Pág/Av Pág mes,
Mayús + Re Pág/Av Pág año, Inicio/Fin semana, Enter elige, Esc cierra.
En meses: flechas mes/fila, Re Pág/Av Pág año, Inicio/Fin fila.
Para la hora usa un sami-text-field type="time": el selector nativo ya es accesible.

## Properties

| Property         | Attribute           | Description                                                                                | Type                | Default     |
| ---------------- | ------------------- | ------------------------------------------------------------------------------------------ | ------------------- | ----------- |
| `disabled`       | `disabled`          | Deshabilitado.                                                                             | `boolean`           | `false`     |
| `error`          | `error`             | Mensaje de error.                                                                          | `string`            | `undefined` |
| `firstDayOfWeek` | `first-day-of-week` | Primer día de la semana: 1 = lunes (por defecto), 0 = domingo.                             | `number`            | `1`         |
| `hideLabel`      | `hide-label`        | Oculta la etiqueta visualmente.                                                            | `boolean`           | `false`     |
| `hint`           | `hint`              | Texto de ayuda.                                                                            | `string`            | `undefined` |
| `label`          | `label`             | Etiqueta visible.                                                                          | `string`            | `undefined` |
| `max`            | `max`               | Fecha (o mes) máxima elegible (ISO).                                                       | `string`            | `undefined` |
| `min`            | `min`               | Fecha (o mes) mínima elegible (ISO).                                                       | `string`            | `undefined` |
| `name`           | `name`              | name para formularios (input oculto con el valor ISO).                                     | `string`            | `undefined` |
| `placeholder`    | `placeholder`       | Texto cuando no hay fecha.                                                                 | `string`            | `undefined` |
| `range`          | `range`             | Elegir un rango de dos fechas.                                                             | `boolean`           | `false`     |
| `required`       | `required`          | Obligatorio.                                                                               | `boolean`           | `false`     |
| `size`           | `size`              | Tamaño.                                                                                    | `"md" \| "sm"`      | `'md'`      |
| `type`           | `type`              | Qué se elige: un día o un mes.                                                             | `"date" \| "month"` | `'date'`    |
| `value`          | `value`             | Fecha ISO (`YYYY-MM-DD`, o `YYYY-MM` con `type="month"`) o rango `inicio/fin` con `range`. | `string`            | `''`        |


## Events

| Event        | Description                                                      | Type                  |
| ------------ | ---------------------------------------------------------------- | --------------------- |
| `samiChange` | Se emite al elegir; el detalle es el valor ISO (o `inicio/fin`). | `CustomEvent<string>` |


## Methods

### `setFocus() => Promise<void>`

Lleva el foco al campo.

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [sami-event-form](../../../organims/event-form)

### Depends on

- [sami-icon](../../icon)

### Graph
```mermaid
graph TD;
  sami-date-picker --> sami-icon
  sami-event-form --> sami-date-picker
  style sami-date-picker fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
