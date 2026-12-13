# sami-loading



<!-- Auto Generated Below -->


## Overview

Carga a pantalla completa: bloquea la app mientras termina algo que no se puede
interrumpir (pagar, enviar, sincronizar). Muestra un indicador y un mensaje que se
anuncia a los lectores de pantalla. No se cierra con Esc ni con el botón «atrás».
Con `duration` se cierra sola. Desde código: `const l = sami.loading('Enviando…'); … l.dismiss()`.

## Properties

| Property   | Attribute  | Description                                     | Type      | Default     |
| ---------- | ---------- | ----------------------------------------------- | --------- | ----------- |
| `duration` | `duration` | Se cierra sola tras estos milisegundos (0: no). | `number`  | `0`         |
| `message`  | `message`  | Mensaje bajo el indicador.                      | `string`  | `undefined` |
| `open`     | `open`     | Visible.                                        | `boolean` | `false`     |


## Events

| Event       | Description           | Type                |
| ----------- | --------------------- | ------------------- |
| `samiClose` | Se emite al cerrarse. | `CustomEvent<void>` |


## Methods

### `dismiss() => Promise<void>`

Quita la carga.

#### Returns

Type: `Promise<void>`



### `present() => Promise<void>`

Muestra la carga.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-spinner](../../atoms/spinner)

### Graph
```mermaid
graph TD;
  sami-loading --> sami-spinner
  style sami-loading fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
