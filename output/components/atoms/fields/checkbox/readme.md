# sami-checkbox



<!-- Auto Generated Below -->


## Overview

Casilla de verificación sobre un <input type="checkbox"> nativo: funciona en
formularios, con teclado (Espacio) y con lectores de pantalla.
Admite estado indeterminado para "seleccionar todo".

## Properties

| Property          | Attribute          | Description                                                                                                                                                                                                                                                                                                                 | Type                        | Default     |
| ----------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | ----------- |
| `checked`         | `checked`          | Marcada.                                                                                                                                                                                                                                                                                                                    | `boolean`                   | `false`     |
| `disabled`        | `disabled`         | Deshabilitada.                                                                                                                                                                                                                                                                                                              | `boolean`                   | `false`     |
| `error`           | `error`            | Mensaje de error; activa aria-invalid.                                                                                                                                                                                                                                                                                      | `string`                    | `undefined` |
| `hideLabel`       | `hide-label`       | Oculta el texto visualmente (sigue siendo el nombre accesible), p. ej. en tablas.                                                                                                                                                                                                                                           | `boolean`                   | `false`     |
| `hint`            | `hint`             | Texto secundario bajo la etiqueta.                                                                                                                                                                                                                                                                                          | `string`                    | `undefined` |
| `indeterminate`   | `indeterminate`    | Estado mixto (algunos hijos marcados). Se limpia al hacer clic.                                                                                                                                                                                                                                                             | `boolean`                   | `false`     |
| `label`           | `label`            | Texto de la casilla.                                                                                                                                                                                                                                                                                                        | `string`                    | `undefined` |
| `name`            | `name`             | name del input (formularios).                                                                                                                                                                                                                                                                                               | `string`                    | `undefined` |
| `required`        | `required`         | Obligatoria.                                                                                                                                                                                                                                                                                                                | `boolean`                   | `false`     |
| `requiredMessage` | `required-message` | Mensaje si el campo es obligatorio y está vacío. Por defecto: «Marca esta casilla para continuar».                                                                                                                                                                                                                          | `string`                    | `undefined` |
| `validation`      | `validation`       | Cómo se valida. `proactive` (por defecto): tras el primer intento, el error desaparece en cuanto el valor es correcto. `reactive`: solo al pedirlo (`checkValidity()` o el envío de `sami-form`); el error se queda hasta entonces. Si se omite, se hereda del `sami-form` (o del contenedor con `validation`) más cercano. | `"proactive" \| "reactive"` | `undefined` |
| `value`           | `value`            | value enviado con el formulario cuando está marcada.                                                                                                                                                                                                                                                                        | `string`                    | `'on'`      |


## Events

| Event        | Description                                         | Type                   |
| ------------ | --------------------------------------------------- | ---------------------- |
| `samiChange` | Se emite al cambiar; el detalle es el nuevo estado. | `CustomEvent<boolean>` |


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

Enfoca la casilla.

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [sami-data-table](../../../organims/data-table)
 - [sami-event-form](../../../organims/event-form)
 - [sami-theme-editor](../../../organims/theme-editor)

### Depends on

- [sami-icon](../../icon)

### Graph
```mermaid
graph TD;
  sami-checkbox --> sami-icon
  sami-data-table --> sami-checkbox
  sami-event-form --> sami-checkbox
  sami-theme-editor --> sami-checkbox
  style sami-checkbox fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
