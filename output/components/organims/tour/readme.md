# sami-tour



<!-- Auto Generated Below -->


## Overview

Recorrido guiado o anuncio de novedad: un globo que señala un elemento de la
página, con imagen opcional, título, texto y botones para avanzar.

- Un solo paso = anuncio («Nuevo: …» con «Ahora no» y «Abrir»).
- Varios pasos = recorrido con «Anterior», «Siguiente», contador y puntos.
- `spotlight` oscurece la página y deja a la vista el elemento señalado.
- Con `storage-key` recuerda que ya se vio y `auto-start` no lo repite.

Teclado: el foco pasa al globo; flechas izquierda/derecha cambian de paso y
Esc lo cierra. Al cerrar, el foco vuelve a donde estaba.

## Properties

| Property       | Attribute       | Description                                                             | Type                    | Default     |
| -------------- | --------------- | ----------------------------------------------------------------------- | ----------------------- | ----------- |
| `autoStart`    | `auto-start`    | Se abre solo al cargar (si `storage-key` no indica que ya se vio).      | `boolean`               | `false`     |
| `dismissLabel` | `dismiss-label` | Texto de «Ahora no» (descartar).                                        | `string`                | `undefined` |
| `doneLabel`    | `done-label`    | Texto del último botón (por defecto «Entendido» o «Finalizar»).         | `string`                | `undefined` |
| `hideBack`     | `hide-back`     | Oculta «Anterior».                                                      | `boolean`               | `false`     |
| `index`        | `index`         | Paso actual (desde 0).                                                  | `number`                | `0`         |
| `open`         | `open`          | Abierto.                                                                | `boolean`               | `false`     |
| `spotlight`    | `spotlight`     | Oscurece la página y resalta el elemento señalado.                      | `boolean`               | `false`     |
| `steps`        | `steps`         | Pasos (array o JSON).                                                   | `TourStep[] \| string`  | `[]`        |
| `storageKey`   | `storage-key`   | Recuerda en el navegador que el recorrido ya se completó o se descartó. | `string`                | `undefined` |
| `variant`      | `variant`       | `accent`: globo de color de acento (anuncio). `surface`: globo claro.   | `"accent" \| "surface"` | `'accent'`  |
| `width`        | `width`         | Ancho del globo.                                                        | `string`                | `'320px'`   |


## Events

| Event            | Description                                                           | Type                                              |
| ---------------- | --------------------------------------------------------------------- | ------------------------------------------------- |
| `samiAction`     | Botón principal de un paso con `actionLabel`; detalle: índice y paso. | `CustomEvent<{ index: number; step: TourStep; }>` |
| `samiClose`      |                                                                       | `CustomEvent<void>`                               |
| `samiDismiss`    | Se descartó («Ahora no», X o Esc); detalle: paso en el que estaba.    | `CustomEvent<{ index: number; }>`                 |
| `samiFinish`     | Se completó (último paso).                                            | `CustomEvent<void>`                               |
| `samiOpen`       | Abierto o cerrado (como los demás diálogos de SAMI).                  | `CustomEvent<void>`                               |
| `samiStepChange` | Cambio de paso; detalle: índice y paso.                               | `CustomEvent<{ index: number; step: TourStep; }>` |


## Methods

### `close() => Promise<void>`

Cierra sin marcar como completado.

#### Returns

Type: `Promise<void>`



### `next() => Promise<void>`

Siguiente paso (o termina en el último).

#### Returns

Type: `Promise<void>`



### `prev() => Promise<void>`

Paso anterior.

#### Returns

Type: `Promise<void>`



### `resetSeen() => Promise<void>`

Olvida que se vio (para volver a mostrarlo con `auto-start`).

#### Returns

Type: `Promise<void>`



### `start(index?: number) => Promise<void>`

Abre en el paso `index`.

#### Parameters

| Name    | Type     | Description |
| ------- | -------- | ----------- |
| `index` | `number` |             |

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-close-button](../../atoms/close-button)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-tour --> sami-close-button
  sami-tour --> sami-button
  sami-close-button --> sami-icon
  sami-button --> sami-icon
  style sami-tour fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
