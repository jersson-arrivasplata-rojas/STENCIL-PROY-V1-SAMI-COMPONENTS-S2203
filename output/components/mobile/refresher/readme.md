# sami-refresher



<!-- Auto Generated Below -->


## Overview

Deslizar para actualizar (pull to refresh). Envuelve el contenido de una lista:
al tirar hacia abajo estando arriba del todo aparece el indicador y, al soltar
pasado el umbral, emite `samiRefresh`. Llama a `detail.complete()` (o al método
`complete()`) cuando lleguen los datos. Funciona con el dedo y con el ratón.

Sin gestos (teclado o lector de pantalla), ofrece la misma acción con el método
`refresh()`: pon un botón «Actualizar» en la barra.

## Properties

| Property         | Attribute         | Description                                       | Type      | Default     |
| ---------------- | ----------------- | ------------------------------------------------- | --------- | ----------- |
| `disabled`       | `disabled`        | Desactiva el gesto.                               | `boolean` | `false`     |
| `pullText`       | `pull-text`       | Texto mientras se tira.                           | `string`  | `undefined` |
| `refreshingText` | `refreshing-text` | Texto mientras se actualiza.                      | `string`  | `undefined` |
| `releaseText`    | `release-text`    | Texto cuando ya se puede soltar.                  | `string`  | `undefined` |
| `threshold`      | `threshold`       | Distancia (px) que hay que tirar para actualizar. | `number`  | `72`        |


## Events

| Event         | Description                                                                                       | Type                                 |
| ------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `samiPull`    | Avance del gesto, de 0 a 1 (para animaciones propias).                                            | `CustomEvent<{ progress: number; }>` |
| `samiRefresh` | Se emite al soltar pasado el umbral (o con `refresh()`). Llama a `detail.complete()` al terminar. | `CustomEvent<RefreshDetail>`         |


## Methods

### `complete() => Promise<void>`

Termina la actualización y oculta el indicador.

#### Returns

Type: `Promise<void>`



### `refresh() => Promise<void>`

Actualiza sin gesto (botón «Actualizar», teclado).

#### Returns

Type: `Promise<void>`




## Slots

| Slot | Description                                       |
| ---- | ------------------------------------------------- |
|      | El contenido que se actualiza (lista, tarjetas…). |


## Dependencies

### Depends on

- [sami-spinner](../../atoms/spinner)
- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-refresher --> sami-spinner
  sami-refresher --> sami-icon
  style sami-refresher fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
