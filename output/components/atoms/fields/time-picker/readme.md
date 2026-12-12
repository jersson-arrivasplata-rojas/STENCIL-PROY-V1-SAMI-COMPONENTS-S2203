# sami-time-picker



<!-- Auto Generated Below -->


## Overview

Campo de hora con lista de horas propia (no el selector nativo, cuyo estilo
cambia en cada navegador). Se puede escribir la hora con el formato que sea
o elegirla de la lista con ratón o flechas. Patrón combobox de ARIA 1.2.

El valor siempre es "HH:MM" en 24 h; lo que se muestra sigue el idioma
(24 h en español, 12 h en inglés de EE. UU.) o `hour-cycle`.

## Properties

| Property      | Attribute     | Description                                                      | Type                     | Default     |
| ------------- | ------------- | ---------------------------------------------------------------- | ------------------------ | ----------- |
| `disabled`    | `disabled`    | Deshabilitado.                                                   | `boolean`                | `false`     |
| `error`       | `error`       | Mensaje de error; activa aria-invalid.                           | `string`                 | `undefined` |
| `hideLabel`   | `hide-label`  | Oculta la etiqueta (sigue disponible para lectores de pantalla). | `boolean`                | `false`     |
| `hint`        | `hint`        | Ayuda bajo el campo.                                             | `string`                 | `undefined` |
| `hourCycle`   | `hour-cycle`  | Reloj de 12 o 24 horas; `auto` sigue el idioma de la página.     | `"12" \| "24" \| "auto"` | `'auto'`    |
| `label`       | `label`       | Etiqueta visible.                                                | `string`                 | `undefined` |
| `max`         | `max`         | Hora máxima "HH:MM".                                             | `string`                 | `undefined` |
| `min`         | `min`         | Hora mínima "HH:MM".                                             | `string`                 | `undefined` |
| `name`        | `name`        | Nombre para formularios (se envía "HH:MM").                      | `string`                 | `undefined` |
| `placeholder` | `placeholder` | Texto de ejemplo.                                                | `string`                 | `undefined` |
| `required`    | `required`    | Obligatorio.                                                     | `boolean`                | `false`     |
| `size`        | `size`        | Tamaño.                                                          | `"md" \| "sm"`           | `'md'`      |
| `step`        | `step`        | Minutos entre opciones de la lista.                              | `number`                 | `30`        |
| `value`       | `value`       | Valor "HH:MM" (24 h).                                            | `string`                 | `''`        |


## Events

| Event        | Description                                                                      | Type                  |
| ------------ | -------------------------------------------------------------------------------- | --------------------- |
| `samiChange` | Se emite al elegir o escribir una hora válida; detalle "HH:MM" (o "" al borrar). | `CustomEvent<string>` |


## Dependencies

### Used by

 - [sami-event-form](../../../organims/event-form)
 - [sami-weekly-hours](../weekly-hours)

### Depends on

- [sami-icon](../../icon)

### Graph
```mermaid
graph TD;
  sami-time-picker --> sami-icon
  sami-event-form --> sami-time-picker
  sami-weekly-hours --> sami-time-picker
  style sami-time-picker fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
