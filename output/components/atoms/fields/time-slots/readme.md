# sami-time-slots



<!-- Auto Generated Below -->


## Overview

Elección de día y hora entre huecos libres (citas, reservas, demos, recogidas).
- Dos grupos de radios nativos: días (con cuántas horas quedan) y horas.
  Las flechas se mueven dentro de cada grupo, como en cualquier radio.
- Las horas ocupadas (`taken`) y las ya pasadas (`min`, por defecto ahora)
  salen deshabilitadas y se anuncian como «ocupada».
- Valor: «AAAA-MM-DDTHH:MM» (hora local). Con `name` viaja en el formulario.

## Properties

| Property             | Attribute     | Description                                                                                               | Type                     | Default     |
| -------------------- | ------------- | --------------------------------------------------------------------------------------------------------- | ------------------------ | ----------- |
| `closedDays`         | `closed-days` | Días cerrados de la semana (0 = domingo … 6 = sábado).                                                    | `number[] \| string`     | `[0]`       |
| `days`               | `days`        | Días visibles a la vez.                                                                                   | `number`                 | `7`         |
| `disabled`           | `disabled`    | Deshabilitado.                                                                                            | `boolean`                | `false`     |
| `error`              | `error`       | Mensaje de error.                                                                                         | `string`                 | `undefined` |
| `from`               | `from`        | Primera hora del día («HH:MM»).                                                                           | `string`                 | `'09:00'`   |
| `hideLabel`          | `hide-label`  | Oculta la etiqueta visible.                                                                               | `boolean`                | `false`     |
| `hint`               | `hint`        | Ayuda bajo el campo.                                                                                      | `string`                 | `undefined` |
| `hourCycle`          | `hour-cycle`  | Formato de hora: el del idioma (`auto`), 24 h o 12 h (a. m. / p. m.). Igual que sami-time-picker.         | `"12" \| "24" \| "auto"` | `'auto'`    |
| `interval`           | `interval`    | Minutos entre huecos.                                                                                     | `number`                 | `30`        |
| `label` _(required)_ | `label`       | Etiqueta del grupo.                                                                                       | `string`                 | `undefined` |
| `min`                | `min`         | Primer momento reservable («AAAA-MM-DDTHH:MM»). Por defecto, ahora. `none` para no limitar.               | `string`                 | `undefined` |
| `name`               | `name`        | Nombre para formularios.                                                                                  | `string`                 | `undefined` |
| `start`              | `start`       | Primer día que se muestra («AAAA-MM-DD»). Por defecto, hoy.                                               | `string`                 | `undefined` |
| `taken`              | `taken`       | Huecos ocupados: «AAAA-MM-DDTHH:MM» (un día) o «HH:MM» (todos los días). JSON o lista separada por comas. | `string \| string[]`     | `undefined` |
| `to`                 | `to`          | Hora de cierre («HH:MM»): el último hueco empieza antes.                                                  | `string`                 | `'18:00'`   |
| `value`              | `value`       | Hueco elegido: «AAAA-MM-DDTHH:MM».                                                                        | `string`                 | `undefined` |


## Events

| Event           | Description                                      | Type                  |
| --------------- | ------------------------------------------------ | --------------------- |
| `samiChange`    | Al elegir una hora; detalle: «AAAA-MM-DDTHH:MM». | `CustomEvent<string>` |
| `samiDayChange` | Al cambiar de día; detalle: «AAAA-MM-DD».        | `CustomEvent<string>` |


## Dependencies

### Depends on

- [sami-icon](../../icon)

### Graph
```mermaid
graph TD;
  sami-time-slots --> sami-icon
  style sami-time-slots fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
