# sami-signature-pad



<!-- Auto Generated Below -->


## Overview

Firma con el dedo, el lápiz o el ratón. El trazo se suaviza y su grosor sigue la
presión del lápiz. «Deshacer» quita el último trazo y «Limpiar» todo.
Alternativa accesible: «Escribir mi nombre» dibuja la firma con el nombre escrito
(para quien usa teclado o lector de pantalla). Se exporta como PNG o SVG y, con `name`,
se envía en formularios como imagen PNG (data URL). Con `required`, `sami-form` no se envía
sin firma (`checkValidity()` muestra el error).

## Properties

| Property          | Attribute          | Description                                                                                                                                | Type                        | Default     |
| ----------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- | ----------- |
| `disabled`        | `disabled`         |                                                                                                                                            | `boolean`                   | `false`     |
| `height`          | `height`           | Alto del área de firma, en px.                                                                                                             | `number`                    | `180`       |
| `hint`            | `hint`             | Ayuda bajo el área.                                                                                                                        | `string`                    | `undefined` |
| `label`           | `label`            | Etiqueta visible.                                                                                                                          | `string`                    | `undefined` |
| `name`            | `name`             | Nombre para formularios (PNG en data URL).                                                                                                 | `string`                    | `undefined` |
| `penWidth`        | `pen-width`        | Grosor base del trazo, en px.                                                                                                              | `number`                    | `2.5`       |
| `required`        | `required`         | Obligatoria.                                                                                                                               | `boolean`                   | `false`     |
| `requiredMessage` | `required-message` | Mensaje si es obligatoria y está vacía. Por defecto: «Firma para continuar».                                                               | `string`                    | `undefined` |
| `validation`      | `validation`       | Cómo se valida: `proactive` (el error se va al firmar) o `reactive` (solo al pedirlo). Si se omite, se hereda del `sami-form` más cercano. | `"proactive" \| "reactive"` | `undefined` |


## Events

| Event        | Description                                                             | Type                               |
| ------------ | ----------------------------------------------------------------------- | ---------------------------------- |
| `samiChange` | Se emite al terminar cada trazo, al deshacer o al limpiar: `{ empty }`. | `CustomEvent<{ empty: boolean; }>` |


## Methods

### `checkValidity() => Promise<boolean>`

Valida ahora (obligatoria y vacía) y muestra el error si lo hay. Devuelve si es válida.

#### Returns

Type: `Promise<boolean>`



### `clear() => Promise<void>`

Borra la firma.

#### Returns

Type: `Promise<void>`



### `isEmpty() => Promise<boolean>`

No hay firma.

#### Returns

Type: `Promise<boolean>`



### `resetValidation() => Promise<void>`

Quita el error y vuelve al estado inicial.

#### Returns

Type: `Promise<void>`



### `toDataUrl(type?: string) => Promise<string>`

Imagen de la firma (PNG por defecto) en data URL, con fondo transparente.

#### Parameters

| Name   | Type     | Description |
| ------ | -------- | ----------- |
| `type` | `string` |             |

#### Returns

Type: `Promise<string>`



### `toSvg() => Promise<string>`

La firma como SVG (trazos vectoriales).

#### Returns

Type: `Promise<string>`



### `undo() => Promise<void>`

Quita el último trazo.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-signature-pad --> sami-button
  sami-button --> sami-icon
  style sami-signature-pad fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
