# sami-radio-group



<!-- Auto Generated Below -->


## Overview

Grupo de opciones excluyentes sobre radios nativos dentro de un <fieldset>:
flechas para moverse, envío con el formulario y anuncio correcto del grupo.
Para 2–4 opciones cortas en una barra de filtros, usa sami-segmented.

## Properties

| Property      | Attribute     | Description                                                                               | Type                         | Default      |
| ------------- | ------------- | ----------------------------------------------------------------------------------------- | ---------------------------- | ------------ |
| `disabled`    | `disabled`    | Deshabilita todo el grupo.                                                                | `boolean`                    | `false`      |
| `error`       | `error`       | Mensaje de error; activa aria-invalid.                                                    | `string`                     | `undefined`  |
| `hideLabel`   | `hide-label`  | Oculta el título visualmente (sigue siendo el nombre accesible).                          | `boolean`                    | `false`      |
| `hint`        | `hint`        | Texto de ayuda bajo el grupo.                                                             | `string`                     | `undefined`  |
| `label`       | `label`       | Título del grupo (legend).                                                                | `string`                     | `undefined`  |
| `name`        | `name`        | name compartido por los radios (formularios). Se genera si no se indica.                  | `string`                     | `undefined`  |
| `options`     | `options`     | Opciones: array o JSON `[{ "value": "a", "label": "A", "hint": "…" }]`.                   | `RadioOption[] \| string`    | `[]`         |
| `orientation` | `orientation` | Disposición.                                                                              | `"horizontal" \| "vertical"` | `'vertical'` |
| `required`    | `required`    | Obligatorio.                                                                              | `boolean`                    | `false`      |
| `value`       | `value`       | Valor seleccionado.                                                                       | `string`                     | `''`         |
| `variant`     | `variant`     | Aspecto: radios clásicos o tarjetas seleccionables (planes, paquetes, tipos de servicio). | `"cards" \| "default"`       | `'default'`  |


## Events

| Event        | Description                                            | Type                  |
| ------------ | ------------------------------------------------------ | --------------------- |
| `samiChange` | Se emite al elegir una opción; el detalle es su value. | `CustomEvent<string>` |


## Dependencies

### Depends on

- [sami-icon](../../icon)

### Graph
```mermaid
graph TD;
  sami-radio-group --> sami-icon
  style sami-radio-group fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
