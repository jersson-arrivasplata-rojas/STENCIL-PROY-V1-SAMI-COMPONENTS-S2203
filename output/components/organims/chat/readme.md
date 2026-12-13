# sami-chat



<!-- Auto Generated Below -->


## Overview

Conversación: burbujas agrupadas por autor y por día, desplazamiento al
último mensaje y redactor (Enter envía, Mayús+Enter salta de línea).
El hilo es un role="log": los lectores de pantalla anuncian lo nuevo.

samiSend se puede cancelar (preventDefault) si la app añade el mensaje por su cuenta.

## Properties

| Property      | Attribute     | Description                                                     | Type                                        | Default     |
| ------------- | ------------- | --------------------------------------------------------------- | ------------------------------------------- | ----------- |
| `avatar`      | `avatar`      | Avatar del contacto en la cabecera.                             | `string`                                    | `undefined` |
| `composer`    | `composer`    | Muestra el redactor.                                            | `boolean`                                   | `true`      |
| `heading`     | `heading`     | Nombre del contacto o del canal (cabecera).                     | `string`                                    | `undefined` |
| `height`      | `height`      | Altura del hilo (CSS); por defecto ocupa el alto disponible.    | `string`                                    | `undefined` |
| `label`       | `label`       | Nombre accesible del hilo de mensajes (por defecto «Mensajes»). | `string`                                    | `undefined` |
| `me`          | `me`          | Tu nombre, para los mensajes enviados desde el redactor.        | `string`                                    | `''`        |
| `messages`    | `messages`    | Mensajes: array o JSON, del más antiguo al más reciente.        | `ChatMessage[] \| string`                   | `[]`        |
| `placeholder` | `placeholder` | Placeholder del redactor.                                       | `string`                                    | `undefined` |
| `status`      | `status`      | Estado del contacto.                                            | `"away" \| "busy" \| "offline" \| "online"` | `undefined` |
| `subheading`  | `subheading`  | Texto bajo el nombre (p. ej. «En línea»).                       | `string`                                    | `undefined` |


## Events

| Event      | Description                                             | Type                  |
| ---------- | ------------------------------------------------------- | --------------------- |
| `samiSend` | Envío desde el redactor; detalle: el texto. Cancelable. | `CustomEvent<string>` |


## Methods

### `addMessage(msg: ChatMessage) => Promise<void>`

Añade un mensaje al final (p. ej. la respuesta recibida por websocket).

#### Parameters

| Name  | Type          | Description |
| ----- | ------------- | ----------- |
| `msg` | `ChatMessage` |             |

#### Returns

Type: `Promise<void>`



### `setFocus() => Promise<void>`

Enfoca el redactor.

#### Returns

Type: `Promise<void>`




## Slots

| Slot               | Description |
| ------------------ | ----------- |
| `"actions"`        |             |
| `"composer-start"` |             |


## Dependencies

### Depends on

- [sami-avatar](../../atoms/avatar)
- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-chat --> sami-avatar
  sami-chat --> sami-icon
  sami-chat --> sami-button
  sami-button --> sami-icon
  style sami-chat fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
