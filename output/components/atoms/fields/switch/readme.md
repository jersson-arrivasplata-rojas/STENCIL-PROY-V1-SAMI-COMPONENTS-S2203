# sami-switch



<!-- Auto Generated Below -->


## Overview

Interruptor para ajustes que se aplican al instante (activar/desactivar).
Para opciones que se confirman con un botón "Guardar", usa sami-checkbox.
Es un <input type="checkbox" role="switch">: se envía con el formulario y
los lectores de pantalla lo anuncian como "activado/desactivado".

## Properties

| Property     | Attribute     | Description                                                 | Type      | Default     |
| ------------ | ------------- | ----------------------------------------------------------- | --------- | ----------- |
| `checked`    | `checked`     | Activado.                                                   | `boolean` | `false`     |
| `disabled`   | `disabled`    | Deshabilitado.                                              | `boolean` | `false`     |
| `hint`       | `hint`        | Texto secundario bajo la etiqueta.                          | `string`  | `undefined` |
| `label`      | `label`       | Texto del interruptor.                                      | `string`  | `undefined` |
| `labelFirst` | `label-first` | Coloca el interruptor después del texto (filas de ajustes). | `boolean` | `false`     |
| `name`       | `name`        | name del input (formularios).                               | `string`  | `undefined` |
| `value`      | `value`       | value enviado con el formulario cuando está activado.       | `string`  | `'on'`      |


## Events

| Event        | Description                                         | Type                   |
| ------------ | --------------------------------------------------- | ---------------------- |
| `samiChange` | Se emite al cambiar; el detalle es el nuevo estado. | `CustomEvent<boolean>` |


## Methods

### `setFocus() => Promise<void>`

Enfoca el interruptor.

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [sami-cookie-consent](../../../molecules/cookie-consent)
 - [sami-event-form](../../../organims/event-form)
 - [sami-file-converter](../../../organims/file-converter)
 - [sami-loan-calculator](../../../organims/loan-calculator)
 - [sami-theme-editor](../../../organims/theme-editor)
 - [sami-weekly-hours](../weekly-hours)

### Graph
```mermaid
graph TD;
  sami-cookie-consent --> sami-switch
  sami-event-form --> sami-switch
  sami-file-converter --> sami-switch
  sami-loan-calculator --> sami-switch
  sami-theme-editor --> sami-switch
  sami-weekly-hours --> sami-switch
  style sami-switch fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
