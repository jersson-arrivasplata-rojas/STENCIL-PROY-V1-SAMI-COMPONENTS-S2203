# sami-file-upload



<!-- Auto Generated Below -->


## Overview

Subida de archivos con zona para arrastrar y soltar y un botón para elegir
desde el equipo (la vía principal en táctil y con teclado).
Valida tipo, tamaño y número de archivos con mensajes que dicen qué falló.

Los archivos se leen con getFiles() o con el evento samiChange; el componente
no los envía a ningún servidor.

## Properties

| Property    | Attribute     | Description                                                    | Type      | Default     |
| ----------- | ------------- | -------------------------------------------------------------- | --------- | ----------- |
| `accept`    | `accept`      | Tipos aceptados, como el atributo accept: ".pdf,.csv,image/*". | `string`  | `undefined` |
| `disabled`  | `disabled`    | Deshabilitado.                                                 | `boolean` | `false`     |
| `error`     | `error`       | Error externo (p. ej. del servidor).                           | `string`  | `undefined` |
| `hint`      | `hint`        | Texto de ayuda (p. ej. "PDF o CSV, hasta 10 MB").              | `string`  | `undefined` |
| `label`     | `label`       | Etiqueta visible.                                              | `string`  | `undefined` |
| `maxFiles`  | `max-files`   | Número máximo de archivos (con `multiple`).                    | `number`  | `undefined` |
| `maxSizeMb` | `max-size-mb` | Tamaño máximo por archivo, en MB.                              | `number`  | `undefined` |
| `multiple`  | `multiple`    | Permite varios archivos.                                       | `boolean` | `false`     |
| `name`      | `name`        | name del input (formularios).                                  | `string`  | `undefined` |


## Events

| Event        | Description                                                          | Type                  |
| ------------ | -------------------------------------------------------------------- | --------------------- |
| `samiChange` | Se emite al cambiar la lista; el detalle son los archivos aceptados. | `CustomEvent<File[]>` |


## Methods

### `clear() => Promise<void>`

Vacía la lista.

#### Returns

Type: `Promise<void>`



### `getFiles() => Promise<File[]>`

Archivos aceptados actualmente.

#### Returns

Type: `Promise<File[]>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-file-upload --> sami-icon
  sami-file-upload --> sami-button
  sami-button --> sami-icon
  style sami-file-upload fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
