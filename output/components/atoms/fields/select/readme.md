# sami-select



<!-- Auto Generated Below -->


## Overview

Selector de una opción con lista propia (mismo estilo en todos los navegadores y temas).
Sigue el patrón «combobox de solo selección» de WAI-ARIA:
↓ ↑ Enter o Espacio abren; dentro, ↑ ↓ Inicio Fin Re Pág Av Pág recorren,
Enter o Espacio eligen, Esc cierra sin cambiar y escribir salta a la opción que empieza así.
Con `native` usa el <select> del sistema (útil en formularios muy largos en móvil).
Con `interface="action-sheet"` las opciones salen en una hoja de acciones desde abajo (apps móviles).

## Properties

| Property          | Attribute          | Description                                                                                                                                                                                                                                                                                                                 | Type                                   | Default     |
| ----------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ----------- |
| `disabled`        | `disabled`         | Deshabilitado.                                                                                                                                                                                                                                                                                                              | `boolean`                              | `false`     |
| `error`           | `error`            | Error.                                                                                                                                                                                                                                                                                                                      | `string`                               | `undefined` |
| `hideLabel`       | `hide-label`       | Oculta la etiqueta visualmente.                                                                                                                                                                                                                                                                                             | `boolean`                              | `false`     |
| `hint`            | `hint`             | Texto de ayuda.                                                                                                                                                                                                                                                                                                             | `string`                               | `undefined` |
| `interface`       | `interface`        | Cómo se muestran las opciones: lista bajo el campo o hoja de acciones desde abajo (móvil).                                                                                                                                                                                                                                  | `"action-sheet" \| "list"`             | `'list'`    |
| `label`           | `label`            | Etiqueta visible.                                                                                                                                                                                                                                                                                                           | `string`                               | `undefined` |
| `labelPosition`   | `label-position`   | Disposición de la etiqueta: arriba o a la izquierda (barras de filtros).                                                                                                                                                                                                                                                    | `"inline" \| "top"`                    | `'top'`     |
| `name`            | `name`             | name para formularios.                                                                                                                                                                                                                                                                                                      | `string`                               | `undefined` |
| `native`          | `native`           | Usa el <select> nativo del sistema en lugar de la lista propia.                                                                                                                                                                                                                                                             | `boolean`                              | `false`     |
| `options`         | `options`          | Opciones: array o JSON. Acepta strings o {value,label,disabled,description,icon}.                                                                                                                                                                                                                                           | `(string \| SelectOption)[] \| string` | `[]`        |
| `placeholder`     | `placeholder`      | Opción vacía inicial (p. ej. "Todos los planes").                                                                                                                                                                                                                                                                           | `string`                               | `undefined` |
| `required`        | `required`         | Obligatorio: sin opción elegida, `checkValidity()` muestra el error.                                                                                                                                                                                                                                                        | `boolean`                              | `false`     |
| `requiredMessage` | `required-message` | Mensaje si el campo es obligatorio y está vacío. Por defecto: «Elige una opción».                                                                                                                                                                                                                                           | `string`                               | `undefined` |
| `size`            | `size`             | Tamaño.                                                                                                                                                                                                                                                                                                                     | `"md" \| "sm"`                         | `'md'`      |
| `validation`      | `validation`       | Cómo se valida. `proactive` (por defecto): tras el primer intento, el error desaparece en cuanto el valor es correcto. `reactive`: solo al pedirlo (`checkValidity()` o el envío de `sami-form`); el error se queda hasta entonces. Si se omite, se hereda del `sami-form` (o del contenedor con `validation`) más cercano. | `"proactive" \| "reactive"`            | `undefined` |
| `value`           | `value`            | Valor seleccionado.                                                                                                                                                                                                                                                                                                         | `string`                               | `''`        |


## Events

| Event        | Description                       | Type                  |
| ------------ | --------------------------------- | --------------------- |
| `samiChange` | Se emite al cambiar la selección. | `CustomEvent<string>` |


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

Lleva el foco al control.

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [sami-event-form](../../../organims/event-form)
 - [sami-feedback-form](../../../organims/feedback-form)
 - [sami-file-converter](../../../organims/file-converter)
 - [sami-theme-editor](../../../organims/theme-editor)
 - [sami-whiteboard](../../../organims/whiteboard)

### Depends on

- [sami-icon](../../icon)
- [sami-action-sheet](../../../mobile/action-sheet)

### Graph
```mermaid
graph TD;
  sami-select --> sami-icon
  sami-select --> sami-action-sheet
  sami-action-sheet --> sami-icon
  sami-event-form --> sami-select
  sami-feedback-form --> sami-select
  sami-file-converter --> sami-select
  sami-theme-editor --> sami-select
  sami-whiteboard --> sami-select
  style sami-select fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
