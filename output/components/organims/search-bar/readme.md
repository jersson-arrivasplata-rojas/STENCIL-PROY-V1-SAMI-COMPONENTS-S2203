# sami-search-field



<!-- Auto Generated Below -->


## Overview

Segmento de `sami-search-bar`: una etiqueta arriba («Destino») y el valor
debajo («Cusco»).

- `type="text"`: campo de texto con sugerencias (combobox).
- `type="panel"`: botón que abre un panel con lo que pongas dentro
  (`sami-range-calendar`, `sami-guest-picker`, una lista…). Si dentro hay
  uno de esos dos, el resumen del valor se actualiza solo.

## Properties

| Property             | Attribute     | Description                                                                                     | Type                           | Default     |
| -------------------- | ------------- | ----------------------------------------------------------------------------------------------- | ------------------------------ | ----------- |
| `anchor`             | `anchor`      | El panel se alinea con el campo (`field`) o con toda la barra (`bar`).                          | `"bar" \| "field"`             | `'field'`   |
| `clearable`          | `clearable`   | Botón «Borrar» cuando hay valor.                                                                | `boolean`                      | `true`      |
| `data`               | --            | Valor «de datos» del panel (p. ej. el rango ISO); se envía en `samiSearch` si existe.           | `unknown`                      | `undefined` |
| `icon`               | `icon`        | Icono a la izquierda.                                                                           | `string`                       | `undefined` |
| `label` _(required)_ | `label`       | Etiqueta (arriba, pequeña).                                                                     | `string`                       | `undefined` |
| `name`               | `name`        | Clave del valor en `samiSearch`.                                                                | `string`                       | `undefined` |
| `open`               | `open`        | Abierto.                                                                                        | `boolean`                      | `false`     |
| `panelWidth`         | `panel-width` | Ancho del panel (`auto`: el del contenido; para calendarios usa un ancho fijo, p. ej. `720px`). | `string`                       | `'360px'`   |
| `placeholder`        | `placeholder` | Texto cuando no hay valor.                                                                      | `string`                       | `undefined` |
| `suggestions`        | `suggestions` | Sugerencias para `type="text"` (array o JSON).                                                  | `SearchSuggestion[] \| string` | `[]`        |
| `type`               | `type`        | `text` (escribir con sugerencias) o `panel` (abre un panel).                                    | `"panel" \| "text"`            | `'panel'`   |
| `value`              | `value`       | Valor (texto del campo o resumen visible del panel).                                            | `string`                       | `''`        |


## Events

| Event             | Description                                                            | Type                                                                             |
| ----------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `samiAdvance`     | Pide pasar al siguiente segmento (al completar un rango, por ejemplo). | `CustomEvent<void>`                                                              |
| `samiClose`       | Se cerró.                                                              | `CustomEvent<void>`                                                              |
| `samiFieldChange` | Eligieron una sugerencia o cambió el valor; detalle: valor y datos.    | `CustomEvent<{ value: string; data?: unknown; suggestion?: SearchSuggestion; }>` |
| `samiInput`       | Escribieron en el campo; detalle: texto.                               | `CustomEvent<string>`                                                            |
| `samiOpen`        | Se abrió el panel o las sugerencias.                                   | `CustomEvent<void>`                                                              |


## Methods

### `hide() => Promise<void>`

Cierra.

#### Returns

Type: `Promise<void>`



### `setFocus() => Promise<void>`

Enfoca el campo o su botón.

#### Returns

Type: `Promise<void>`



### `show(focus?: boolean) => Promise<void>`

Abre el panel (y enfoca su primer control si `focus`).

#### Parameters

| Name    | Type      | Description |
| ------- | --------- | ----------- |
| `focus` | `boolean` |             |

#### Returns

Type: `Promise<void>`




## Slots

| Slot | Description                           |
| ---- | ------------------------------------- |
|      | Contenido del panel (`type="panel"`). |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-search-field --> sami-icon
  style sami-search-field fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
