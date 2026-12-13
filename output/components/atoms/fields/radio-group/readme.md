# sami-radio-group



<!-- Auto Generated Below -->


## Overview

Grupo de opciones excluyentes sobre radios nativos dentro de un <fieldset>:
flechas para moverse, envío con el formulario y anuncio correcto del grupo.
Para 2–4 opciones cortas en una barra de filtros, usa sami-segmented.

## Properties

| Property          | Attribute          | Description                                                                                                                                                                                                                                                                                                                 | Type                         | Default      |
| ----------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------ |
| `disabled`        | `disabled`         | Deshabilita todo el grupo.                                                                                                                                                                                                                                                                                                  | `boolean`                    | `false`      |
| `error`           | `error`            | Mensaje de error; activa aria-invalid.                                                                                                                                                                                                                                                                                      | `string`                     | `undefined`  |
| `hideLabel`       | `hide-label`       | Oculta el título visualmente (sigue siendo el nombre accesible).                                                                                                                                                                                                                                                            | `boolean`                    | `false`      |
| `hint`            | `hint`             | Texto de ayuda bajo el grupo.                                                                                                                                                                                                                                                                                               | `string`                     | `undefined`  |
| `label`           | `label`            | Título del grupo (legend).                                                                                                                                                                                                                                                                                                  | `string`                     | `undefined`  |
| `name`            | `name`             | name compartido por los radios (formularios). Se genera si no se indica.                                                                                                                                                                                                                                                    | `string`                     | `undefined`  |
| `options`         | `options`          | Opciones: array o JSON `[{ "value": "a", "label": "A", "hint": "…" }]`.                                                                                                                                                                                                                                                     | `RadioOption[] \| string`    | `[]`         |
| `orientation`     | `orientation`      | Disposición.                                                                                                                                                                                                                                                                                                                | `"horizontal" \| "vertical"` | `'vertical'` |
| `required`        | `required`         | Obligatorio.                                                                                                                                                                                                                                                                                                                | `boolean`                    | `false`      |
| `requiredMessage` | `required-message` | Mensaje si el campo es obligatorio y está vacío. Por defecto: «Elige una opción».                                                                                                                                                                                                                                           | `string`                     | `undefined`  |
| `validation`      | `validation`       | Cómo se valida. `proactive` (por defecto): tras el primer intento, el error desaparece en cuanto el valor es correcto. `reactive`: solo al pedirlo (`checkValidity()` o el envío de `sami-form`); el error se queda hasta entonces. Si se omite, se hereda del `sami-form` (o del contenedor con `validation`) más cercano. | `"proactive" \| "reactive"`  | `undefined`  |
| `value`           | `value`            | Valor seleccionado.                                                                                                                                                                                                                                                                                                         | `string`                     | `''`         |
| `variant`         | `variant`          | Aspecto: radios clásicos o tarjetas seleccionables (planes, paquetes, tipos de servicio).                                                                                                                                                                                                                                   | `"cards" \| "default"`       | `'default'`  |


## Events

| Event        | Description                                            | Type                  |
| ------------ | ------------------------------------------------------ | --------------------- |
| `samiChange` | Se emite al elegir una opción; el detalle es su value. | `CustomEvent<string>` |


## Methods

### `checkValidity() => Promise<boolean>`

Valida ahora y muestra el error si lo hay. Devuelve si es válido.

#### Returns

Type: `Promise<boolean>`



### `resetValidation() => Promise<void>`

Quita el error calculado y vuelve al estado inicial.

#### Returns

Type: `Promise<void>`



### `setFocus() => Promise<void>`

Enfoca la opción elegida o, si no hay, la primera disponible.

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [sami-feedback-form](../../../organims/feedback-form)

### Depends on

- [sami-icon](../../icon)

### Graph
```mermaid
graph TD;
  sami-radio-group --> sami-icon
  sami-feedback-form --> sami-radio-group
  style sami-radio-group fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
