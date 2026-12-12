# sami-weekly-hours



<!-- Auto Generated Below -->


## Overview

Horario semanal: abierto/cerrado por día y uno o varios tramos de horas
(tienda, sede, atención al cliente, agenda de una persona).
- Cada día es un grupo con su interruptor y sus selectores de hora.
- «Copiar a todos los días» repite el horario del día en los demás abiertos.
- Avisa si un tramo cierra antes de abrir o si dos tramos se solapan.
- Solo emite su propio `samiChange` (con el horario completo): los
  eventos de los campos internos no salen del componente.

## Properties

| Property             | Attribute       | Description                                                      | Type                                                                                                                                                                                                  | Default         |
| -------------------- | --------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `defaultRange`       | `default-range` | Horario que se pone al abrir un día cerrado.                     | `string`                                                                                                                                                                                              | `'09:00-18:00'` |
| `disabled`           | `disabled`      | Deshabilitado.                                                   | `boolean`                                                                                                                                                                                             | `false`         |
| `hideLabel`          | `hide-label`    | Oculta la etiqueta visible.                                      | `boolean`                                                                                                                                                                                             | `false`         |
| `hint`               | `hint`          | Ayuda bajo el grupo.                                             | `string`                                                                                                                                                                                              | `undefined`     |
| `label` _(required)_ | `label`         | Etiqueta del grupo.                                              | `string`                                                                                                                                                                                              | `undefined`     |
| `maxRanges`          | `max-ranges`    | Tramos máximos por día.                                          | `number`                                                                                                                                                                                              | `3`             |
| `name`               | `name`          | Nombre para formularios (envía el JSON).                         | `string`                                                                                                                                                                                              | `undefined`     |
| `step`               | `step`          | Minutos entre opciones de hora.                                  | `number`                                                                                                                                                                                              | `30`            |
| `value`              | `value`         | Horario: `{"mon":[["09:00","18:00"]],"sat":[]}` (JSON u objeto). | `string \| { mon?: [string, string][]; tue?: [string, string][]; wed?: [string, string][]; thu?: [string, string][]; fri?: [string, string][]; sat?: [string, string][]; sun?: [string, string][]; }` | `{}`            |


## Events

| Event        | Description                                             | Type                                                                                                                                                                                                     |
| ------------ | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `samiChange` | Al cambiar cualquier día; detalle: el horario completo. | `CustomEvent<{ mon?: [string, string][]; tue?: [string, string][]; wed?: [string, string][]; thu?: [string, string][]; fri?: [string, string][]; sat?: [string, string][]; sun?: [string, string][]; }>` |


## Dependencies

### Depends on

- [sami-switch](../switch)
- [sami-time-picker](../time-picker)
- [sami-icon](../../icon)

### Graph
```mermaid
graph TD;
  sami-weekly-hours --> sami-switch
  sami-weekly-hours --> sami-time-picker
  sami-weekly-hours --> sami-icon
  sami-time-picker --> sami-icon
  style sami-weekly-hours fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
