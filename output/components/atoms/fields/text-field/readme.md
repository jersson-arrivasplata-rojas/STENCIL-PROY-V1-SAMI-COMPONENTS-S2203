# sami-text-field



<!-- Auto Generated Below -->


## Overview

Campo de texto con etiqueta, ayuda y error asociados (aria-describedby).
El error nombra el problema y cómo resolverlo; aparece junto al campo.

## Properties

| Property          | Attribute          | Description                                                                                                                                                                                                                                                                                                                                                | Type                        | Default     |
| ----------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | ----------- |
| `autoFocus`       | `auto-focus`       | Enfoca el campo al montarse.                                                                                                                                                                                                                                                                                                                               | `boolean`                   | `false`     |
| `autocomplete`    | `autocomplete`     | Autocompletado nativo.                                                                                                                                                                                                                                                                                                                                     | `string`                    | `undefined` |
| `checkSpelling`   | `check-spelling`   | Corrector ortográfico. Si se omite, se apaga en email, url, tel y password.                                                                                                                                                                                                                                                                                | `boolean`                   | `undefined` |
| `disabled`        | `disabled`         | Deshabilitado.                                                                                                                                                                                                                                                                                                                                             | `boolean`                   | `false`     |
| `error`           | `error`            | Mensaje de error; activa aria-invalid.                                                                                                                                                                                                                                                                                                                     | `string`                    | `undefined` |
| `floating`        | `floating`         | Etiqueta flotante: dentro del campo y sube al escribir o enfocar.                                                                                                                                                                                                                                                                                          | `boolean`                   | `false`     |
| `hideLabel`       | `hide-label`       | Oculta la etiqueta visualmente (sigue siendo el nombre accesible).                                                                                                                                                                                                                                                                                         | `boolean`                   | `false`     |
| `hint`            | `hint`             | Texto de ayuda bajo el campo.                                                                                                                                                                                                                                                                                                                              | `string`                    | `undefined` |
| `icon`            | `icon`             | Icono a la izquierda.                                                                                                                                                                                                                                                                                                                                      | `string`                    | `undefined` |
| `inputmode`       | `inputmode`        | Teclado virtual. Si se omite, se deduce del `type`: email → email, tel → tel, url → url, number → decimal, search → search.                                                                                                                                                                                                                                | `string`                    | `undefined` |
| `label`           | `label`            | Etiqueta visible.                                                                                                                                                                                                                                                                                                                                          | `string`                    | `undefined` |
| `max`             | `max`              | Valor máximo (number, month, date).                                                                                                                                                                                                                                                                                                                        | `string`                    | `undefined` |
| `maxlength`       | `maxlength`        | Longitud máxima (el navegador no deja escribir más). Por defecto 524 288, el límite nativo.                                                                                                                                                                                                                                                                | `number`                    | `undefined` |
| `min`             | `min`              | Valor mínimo (number, month, date).                                                                                                                                                                                                                                                                                                                        | `string`                    | `undefined` |
| `minlength`       | `minlength`        | Longitud mínima (validación nativa del formulario).                                                                                                                                                                                                                                                                                                        | `number`                    | `undefined` |
| `name`            | `name`             | name del input (formularios).                                                                                                                                                                                                                                                                                                                              | `string`                    | `undefined` |
| `pattern`         | `pattern`          | Patrón de validación nativo (expresión regular, sin `/`).                                                                                                                                                                                                                                                                                                  | `string`                    | `undefined` |
| `patternMessage`  | `pattern-message`  | Mensaje si el valor no cumple `pattern`. Por defecto: «El formato no es válido».                                                                                                                                                                                                                                                                           | `string`                    | `undefined` |
| `placeholder`     | `placeholder`      | Placeholder (con contraste ≥ 4.5:1).                                                                                                                                                                                                                                                                                                                       | `string`                    | `undefined` |
| `prefixText`      | `prefix-text`      | Texto fijo antes del valor, dentro del campo (`https://`, `$`). No forma parte del valor.                                                                                                                                                                                                                                                                  | `string`                    | `undefined` |
| `readonly`        | `readonly`         | Solo lectura (p. ej. un enlace para copiar).                                                                                                                                                                                                                                                                                                               | `boolean`                   | `false`     |
| `required`        | `required`         | Obligatorio.                                                                                                                                                                                                                                                                                                                                               | `boolean`                   | `false`     |
| `requiredMessage` | `required-message` | Mensaje si el campo es obligatorio y está vacío. Por defecto: «Completa este campo».                                                                                                                                                                                                                                                                       | `string`                    | `undefined` |
| `size`            | `size`             | Tamaño del control.                                                                                                                                                                                                                                                                                                                                        | `"md" \| "sm"`              | `'md'`      |
| `suffixText`      | `suffix-text`      | Texto fijo después del valor, dentro del campo (`kg`, `.com`, `USD`). No forma parte del valor.                                                                                                                                                                                                                                                            | `string`                    | `undefined` |
| `type`            | `type`             | Tipo nativo (text, email, search, month, number, password, url…).                                                                                                                                                                                                                                                                                          | `string`                    | `'text'`    |
| `validation`      | `validation`       | Cómo se valida. `proactive` (por defecto): tras el primer intento se valida mientras se escribe y el error desaparece en cuanto el valor es correcto. `reactive`: solo al pedirlo (`checkValidity()` o el envío de `sami-form`); el error se queda hasta entonces. Si se omite, se hereda del `sami-form` (o del contenedor con `validation`) más cercano. | `"proactive" \| "reactive"` | `undefined` |
| `value`           | `value`            | Valor.                                                                                                                                                                                                                                                                                                                                                     | `string`                    | `''`        |


## Events

| Event        | Description                                     | Type                  |
| ------------ | ----------------------------------------------- | --------------------- |
| `samiChange` | Se emite al confirmar el cambio (blur / Enter). | `CustomEvent<string>` |
| `samiInput`  | Se emite en cada pulsación.                     | `CustomEvent<string>` |


## Methods

### `checkValidity() => Promise<boolean>`

Valida ahora y muestra el error si lo hay. Devuelve si es válido.

#### Returns

Type: `Promise<boolean>`



### `resetValidation() => Promise<void>`

Quita el error calculado y vuelve al estado inicial (p. ej. al vaciar el formulario).

#### Returns

Type: `Promise<void>`



### `selectAll() => Promise<void>`

Selecciona todo el texto (útil para enlaces).

#### Returns

Type: `Promise<void>`



### `setFocus() => Promise<void>`

Enfoca el campo.

#### Returns

Type: `Promise<void>`




## Slots

| Slot    | Description                                              |
| ------- | -------------------------------------------------------- |
| `"end"` | Contenido al final del campo (p. ej. un botón "Copiar"). |


## Dependencies

### Used by

 - [sami-data-table](../../../organims/data-table)
 - [sami-event-form](../../../organims/event-form)
 - [sami-feedback-form](../../../organims/feedback-form)
 - [sami-theme-editor](../../../organims/theme-editor)
 - [sami-whiteboard](../../../organims/whiteboard)

### Depends on

- [sami-icon](../../icon)

### Graph
```mermaid
graph TD;
  sami-text-field --> sami-icon
  sami-data-table --> sami-text-field
  sami-event-form --> sami-text-field
  sami-feedback-form --> sami-text-field
  sami-theme-editor --> sami-text-field
  sami-whiteboard --> sami-text-field
  style sami-text-field fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
