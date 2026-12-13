# sami-alert-dialog



<!-- Auto Generated Below -->


## Overview

Alerta modal centrada con icono grande: «Pago recibido», «¿Eliminar la
reserva?», «No se pudo conectar»… Para confirmar o avisar de algo que
merece interrumpir.

- `tone` decide color e icono (éxito, información, aviso, error, pregunta,
  crítico) y acepta cualquier estado de `utils/status` (`failed`,
  `forbidden`, `expired`, `confirmation`…).
- `cancel-label` añade el botón de cancelar (si no, es solo un aviso).
- `confirm-text` obliga a escribir una palabra antes de confirmar acciones
  irreversibles.
- `show()` devuelve una promesa: `true` si confirman, `false` si cancelan.

## Properties

| Property               | Attribute       | Description                                                               | Type                                                                                                                                                                                                                                                                                                                                                                                                                                         | Default     |
| ---------------------- | --------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `autoClose`            | `auto-close`    | Se cierra solo tras estos milisegundos (avisos de éxito). 0 = no.         | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                     | `0`         |
| `cancelLabel`          | `cancel-label`  | Texto del botón de cancelar (sin él no se muestra).                       | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                     | `undefined` |
| `confirmLabel`         | `confirm-label` | Texto del botón principal.                                                | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                     | `undefined` |
| `confirmText`          | `confirm-text`  | Palabra que hay que escribir para habilitar el botón principal.           | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                     | `undefined` |
| `heading` _(required)_ | `heading`       | Título.                                                                   | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                     | `undefined` |
| `icon`                 | `icon`          | Icono propio en lugar del del tono.                                       | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                     | `undefined` |
| `loading`              | `loading`       | Muestra el botón principal en estado de carga (p. ej. mientras se borra). | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                    | `false`     |
| `message`              | `message`       | Mensaje bajo el título.                                                   | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                     | `undefined` |
| `open`                 | `open`          | Abierto.                                                                  | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                    | `false`     |
| `persistent`           | `persistent`    | No se cierra al pulsar fuera.                                             | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                    | `false`     |
| `tone`                 | `tone`          | Tono: color, icono y si se anuncia como alerta.                           | `"loading" \| "info" \| "success" \| "warning" \| "error" \| "completed" \| "pending" \| "neutral" \| "accent" \| "danger" \| "critical" \| "discovery" \| "processing" \| "failed" \| "cancelled" \| "confirmation" \| "disabled" \| "online" \| "offline" \| "maintenance" \| "degraded" \| "new" \| "updated" \| "deprecated" \| "experimental" \| "secure" \| "unauthorized" \| "forbidden" \| "expired" \| (string & {}) \| "question"` | `'info'`    |


## Events

| Event         | Description                      | Type                                   |
| ------------- | -------------------------------- | -------------------------------------- |
| `samiCancel`  | Cancelaron (botón, Esc o fuera). | `CustomEvent<void>`                    |
| `samiClose`   | Se cerró, por la razón que sea.  | `CustomEvent<{ confirmed: boolean; }>` |
| `samiConfirm` | Pulsaron el botón principal.     | `CustomEvent<void>`                    |


## Methods

### `hide() => Promise<void>`

Cierra (cuenta como cancelar si no se confirmó).

#### Returns

Type: `Promise<void>`



### `show() => Promise<boolean>`

Abre y espera la respuesta: `true` si confirman.

#### Returns

Type: `Promise<boolean>`




## Slots

| Slot | Description                                                             |
| ---- | ----------------------------------------------------------------------- |
|      | Contenido extra bajo el mensaje (resumen, lista de lo que se perderá…). |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-alert-dialog --> sami-icon
  sami-alert-dialog --> sami-button
  sami-button --> sami-icon
  style sami-alert-dialog fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
