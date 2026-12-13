# sami-datetime-button



<!-- Auto Generated Below -->


## Overview

Botón de fecha u hora para móvil: muestra el valor como un campo y, al tocarlo, abre
una hoja inferior con un selector de rueda (día, mes y año; hora y minutos).
«Listo» guarda; «Cancelar», Esc, el fondo o el botón «atrás» descartan.
El valor es ISO: `2026-12-24`, `18:30` o `2026-12-24T18:30`. Con `name` se envía en formularios.

## Properties

| Property      | Attribute     | Description                                              | Type                             | Default     |
| ------------- | ------------- | -------------------------------------------------------- | -------------------------------- | ----------- |
| `disabled`    | `disabled`    |                                                          | `boolean`                        | `false`     |
| `hint`        | `hint`        | Ayuda bajo el campo.                                     | `string`                         | `undefined` |
| `label`       | `label`       | Etiqueta visible.                                        | `string`                         | `undefined` |
| `maxYear`     | `max-year`    | Último año de la rueda (por defecto, dentro de 10 años). | `number`                         | `undefined` |
| `minYear`     | `min-year`    | Primer año de la rueda (por defecto, hace 100 años).     | `number`                         | `undefined` |
| `minuteStep`  | `minute-step` | Paso de los minutos (1, 5, 15…).                         | `number`                         | `1`         |
| `name`        | `name`        | Nombre para formularios.                                 | `string`                         | `undefined` |
| `placeholder` | `placeholder` | Texto cuando no hay valor.                               | `string`                         | `undefined` |
| `type`        | `type`        | Qué se elige.                                            | `"date" \| "datetime" \| "time"` | `'date'`    |
| `value`       | `value`       | Valor ISO (`YYYY-MM-DD`, `HH:MM` o `YYYY-MM-DDTHH:MM`).  | `string`                         | `''`        |


## Events

| Event        | Description                                      | Type                  |
| ------------ | ------------------------------------------------ | --------------------- |
| `samiChange` | Se emite al confirmar con «Listo»: el valor ISO. | `CustomEvent<string>` |


## Methods

### `close() => Promise<void>`

Cierra el selector sin guardar.

#### Returns

Type: `Promise<void>`



### `open() => Promise<void>`

Abre el selector.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-sheet](../sheet)
- [sami-wheel-picker](../wheel-picker)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-datetime-button --> sami-icon
  sami-datetime-button --> sami-sheet
  sami-datetime-button --> sami-wheel-picker
  sami-datetime-button --> sami-button
  sami-sheet --> sami-icon
  sami-button --> sami-icon
  style sami-datetime-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
