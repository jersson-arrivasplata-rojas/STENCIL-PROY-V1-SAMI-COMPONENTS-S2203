# sami-password-field



<!-- Auto Generated Below -->


## Overview

Contraseña con botón mostrar/ocultar, medidor de fuerza y lista de
requisitos que se van marcando al escribir. El medidor es orientativo:
valida siempre en el servidor.

## Properties

| Property          | Attribute          | Description                                                                                                                                                                                                                                                                                                                                                | Type                                   | Default          |
| ----------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ---------------- |
| `autocomplete`    | `autocomplete`     | `new-password` (alta o cambio, por defecto) o `current-password` (inicio de sesión: sin medidor).                                                                                                                                                                                                                                                          | `"current-password" \| "new-password"` | `'new-password'` |
| `disabled`        | `disabled`         | Desactiva el campo y el botón mostrar.                                                                                                                                                                                                                                                                                                                     | `boolean`                              | `false`          |
| `error`           | `error`            | Mensaje de error (marca el campo como inválido).                                                                                                                                                                                                                                                                                                           | `string`                               | `undefined`      |
| `hideLabel`       | `hide-label`       | Oculta la etiqueta visualmente (sigue disponible para lectores de pantalla).                                                                                                                                                                                                                                                                               | `boolean`                              | `false`          |
| `hint`            | `hint`             | Ayuda bajo el campo.                                                                                                                                                                                                                                                                                                                                       | `string`                               | `undefined`      |
| `label`           | `label`            | Etiqueta visible (y nombre accesible).                                                                                                                                                                                                                                                                                                                     | `string`                               | `''`             |
| `maxLength`       | `max-length`       | Longitud máxima admitida (evita cargas enormes hacia el servidor).                                                                                                                                                                                                                                                                                         | `number`                               | `128`            |
| `minLength`       | `min-length`       | Longitud mínima (regla por defecto).                                                                                                                                                                                                                                                                                                                       | `number`                               | `8`              |
| `name`            | `name`             | Nombre del campo en el formulario.                                                                                                                                                                                                                                                                                                                         | `string`                               | `undefined`      |
| `pattern`         | `pattern`          | Patrón de validación (expresión regular sin `/`; debe cubrir todo el valor).                                                                                                                                                                                                                                                                               | `string`                               | `undefined`      |
| `patternMessage`  | `pattern-message`  | Mensaje si el valor no cumple `pattern`. Por defecto: «El formato no es válido».                                                                                                                                                                                                                                                                           | `string`                               | `undefined`      |
| `placeholder`     | `placeholder`      | Texto de ejemplo dentro del campo.                                                                                                                                                                                                                                                                                                                         | `string`                               | `undefined`      |
| `required`        | `required`         | Campo obligatorio.                                                                                                                                                                                                                                                                                                                                         | `boolean`                              | `false`          |
| `requiredMessage` | `required-message` | Mensaje si el campo es obligatorio y está vacío. Por defecto: «Completa este campo».                                                                                                                                                                                                                                                                       | `string`                               | `undefined`      |
| `rules`           | `rules`            | Requisitos propios: `[{ id, label, pattern?, min? }]` (array o JSON). Por defecto: longitud mínima, mayúsculas y minúsculas, un número. `[]` los oculta.                                                                                                                                                                                                   | `RuleDef[] \| string`                  | `undefined`      |
| `showStrength`    | `show-strength`    | Muestra el medidor de fuerza (solo con `new-password`).                                                                                                                                                                                                                                                                                                    | `boolean`                              | `true`           |
| `validation`      | `validation`       | Cómo se valida. `proactive` (por defecto): tras el primer intento se valida mientras se escribe y el error desaparece en cuanto el valor es correcto. `reactive`: solo al pedirlo (`checkValidity()` o el envío de `sami-form`); el error se queda hasta entonces. Si se omite, se hereda del `sami-form` (o del contenedor con `validation`) más cercano. | `"proactive" \| "reactive"`            | `undefined`      |
| `value`           | `value`            | Contraseña actual.                                                                                                                                                                                                                                                                                                                                         | `string`                               | `''`             |


## Events

| Event        | Description                                              | Type                  |
| ------------ | -------------------------------------------------------- | --------------------- |
| `samiChange` | Al confirmar el valor (salir del campo); detalle: valor. | `CustomEvent<string>` |
| `samiInput`  | En cada pulsación; detalle: valor actual.                | `CustomEvent<string>` |


## Methods

### `checkValidity() => Promise<boolean>`

Valida ahora y muestra el error si lo hay. Devuelve si es válido.

#### Returns

Type: `Promise<boolean>`



### `isValid() => Promise<boolean>`

¿Cumple todos los requisitos?

#### Returns

Type: `Promise<boolean>`



### `resetValidation() => Promise<void>`

Quita el error calculado y vuelve al estado inicial (p. ej. al vaciar el formulario).

#### Returns

Type: `Promise<void>`



### `setFocus() => Promise<void>`

Enfoca el campo.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../icon)

### Graph
```mermaid
graph TD;
  sami-password-field --> sami-icon
  style sami-password-field fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
