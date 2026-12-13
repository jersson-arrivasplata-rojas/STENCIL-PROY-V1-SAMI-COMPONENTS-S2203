# sami-action-sheet



<!-- Auto Generated Below -->


## Overview

Hoja de acciones (action sheet): lista de opciones que sube desde abajo, con
Cancelar aparte. Tiene el mismo diseño de SAMI en Android, iOS y escritorio; en
pantallas anchas no pasa de 640 px y queda centrada.
Atrapa el foco, se cierra con Esc, con el fondo o con el botón «atrás» de Android,
y devuelve el foco al elemento que la abrió.

Desde código: `const { value } = await sami.actionSheet({ heading, buttons })`.

## Properties

| Property      | Attribute      | Description                                                                                  | Type                            | Default     |
| ------------- | -------------- | -------------------------------------------------------------------------------------------- | ------------------------------- | ----------- |
| `buttons`     | `buttons`      | Acciones: JSON o array de `{ label, value?, icon?, role?, disabled? }`.                      | `ActionSheetButton[] \| string` | `[]`        |
| `cancelLabel` | `cancel-label` | Texto del botón Cancelar si `buttons` no trae uno con `role: 'cancel'`. Vacío para quitarlo. | `string`                        | `undefined` |
| `description` | `description`  | Texto bajo el título.                                                                        | `string`                        | `undefined` |
| `heading`     | `heading`      | Título (opcional) sobre las acciones.                                                        | `string`                        | `undefined` |
| `open`        | `open`         | Abierta.                                                                                     | `boolean`                       | `false`     |


## Events

| Event        | Description                                                | Type                             |
| ------------ | ---------------------------------------------------------- | -------------------------------- |
| `samiClose`  | Se emite al cerrar, con lo elegido o `{ role: 'cancel' }`. | `CustomEvent<ActionSheetResult>` |
| `samiSelect` | Se emite al elegir una acción: `{ value, role, index }`.   | `CustomEvent<ActionSheetResult>` |


## Methods

### `dismiss() => Promise<void>`

Cierra la hoja (como cancelar).

#### Returns

Type: `Promise<void>`



### `present() => Promise<void>`

Abre la hoja.

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [sami-select](../../atoms/fields/select)

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-action-sheet --> sami-icon
  sami-select --> sami-action-sheet
  style sami-action-sheet fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
