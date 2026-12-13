# sami-stepper



<!-- Auto Generated Below -->


## Overview

Progreso en formularios por pasos (alta, configuración, checkout…).
Cada paso se anuncia con su estado (completado, actual, pendiente) y el
actual lleva aria-current="step". Con `clickable`, los pasos completados
permiten volver atrás.

## Properties

| Property      | Attribute     | Description                                                                    | Type                         | Default        |
| ------------- | ------------- | ------------------------------------------------------------------------------ | ---------------------------- | -------------- |
| `clickable`   | `clickable`   | Permite volver a pasos completados haciendo clic.                              | `boolean`                    | `false`        |
| `current`     | `current`     | Índice del paso actual (desde 0).                                              | `number`                     | `0`            |
| `label`       | `label`       | Nombre accesible de la lista de pasos («Hitos del proyecto»).                  | `string`                     | `undefined`    |
| `orientation` | `orientation` | Disposición. En pantallas estrechas el horizontal muestra solo el paso actual. | `"horizontal" \| "vertical"` | `'horizontal'` |
| `steps`       | `steps`       | Pasos: array o JSON `[{ "label": "Cuenta", "description": "Datos básicos" }]`. | `StepItem[] \| string`       | `[]`           |


## Events

| Event           | Description                                                                       | Type                  |
| --------------- | --------------------------------------------------------------------------------- | --------------------- |
| `samiStepClick` | Se emite al pulsar un paso completado (con `clickable`); el detalle es su índice. | `CustomEvent<number>` |


## Dependencies

### Used by

 - [sami-wizard](../../organims/wizard)

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-stepper --> sami-icon
  sami-wizard --> sami-stepper
  style sami-stepper fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
