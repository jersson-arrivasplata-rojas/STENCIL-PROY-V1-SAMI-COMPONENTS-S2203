# sami-textarea



<!-- Auto Generated Below -->


## Overview

Área de texto con etiqueta, ayuda, error y contador opcional de caracteres.
Con `autoResize` crece con el contenido hasta `maxRows`.

## Properties

| Property         | Attribute         | Description                                                                      | Type      | Default     |
| ---------------- | ----------------- | -------------------------------------------------------------------------------- | --------- | ----------- |
| `autoResize`     | `auto-resize`     | Crece con el contenido.                                                          | `boolean` | `false`     |
| `disabled`       | `disabled`        | Deshabilitado.                                                                   | `boolean` | `false`     |
| `error`          | `error`           | Mensaje de error; activa aria-invalid.                                           | `string`  | `undefined` |
| `hideLabel`      | `hide-label`      | Oculta la etiqueta visualmente (sigue siendo el nombre accesible).               | `boolean` | `false`     |
| `hint`           | `hint`            | Texto de ayuda bajo el campo.                                                    | `string`  | `undefined` |
| `label`          | `label`           | Etiqueta visible.                                                                | `string`  | `undefined` |
| `maxRows`        | `max-rows`        | Filas máximas con autoResize; después aparece scroll.                            | `number`  | `12`        |
| `maxlength`      | `maxlength`       | Longitud máxima; muestra un contador "n de máx".                                 | `number`  | `undefined` |
| `name`           | `name`            | name del campo (formularios).                                                    | `string`  | `undefined` |
| `pattern`        | `pattern`         | Patrón de validación (expresión regular sin `/`; debe cubrir todo el valor).     | `string`  | `undefined` |
| `patternMessage` | `pattern-message` | Mensaje si el valor no cumple `pattern`. Por defecto: «El formato no es válido». | `string`  | `undefined` |
| `placeholder`    | `placeholder`     | Placeholder.                                                                     | `string`  | `undefined` |
| `readonly`       | `readonly`        | Solo lectura.                                                                    | `boolean` | `false`     |
| `required`       | `required`        | Obligatorio.                                                                     | `boolean` | `false`     |
| `rows`           | `rows`            | Filas visibles iniciales.                                                        | `number`  | `4`         |
| `value`          | `value`           | Valor.                                                                           | `string`  | `''`        |


## Events

| Event        | Description                             | Type                  |
| ------------ | --------------------------------------- | --------------------- |
| `samiChange` | Se emite al confirmar el cambio (blur). | `CustomEvent<string>` |
| `samiInput`  | Se emite en cada pulsación.             | `CustomEvent<string>` |


## Methods

### `checkValidity() => Promise<boolean>`

Valida el formato ahora y muestra el error si lo hay. Devuelve si es válido.

#### Returns

Type: `Promise<boolean>`



### `setFocus() => Promise<void>`

Enfoca el campo.

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [sami-product-options](../../../organims/product-options)
 - [sami-theme-editor](../../../organims/theme-editor)
 - [sami-whiteboard](../../../organims/whiteboard)

### Depends on

- [sami-icon](../../icon)

### Graph
```mermaid
graph TD;
  sami-textarea --> sami-icon
  sami-product-options --> sami-textarea
  sami-theme-editor --> sami-textarea
  sami-whiteboard --> sami-textarea
  style sami-textarea fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
