# sami-infinite-scroll



<!-- Auto Generated Below -->


## Overview

Scroll infinito: ponlo al final de una lista. Cuando queda a `threshold` del borde
visible emite `samiInfinite`; añade la página nueva y llama a `detail.complete()`.
Con `disabled` deja de pedir (no hay más datos) y muestra `end-text` si lo tiene.

Accesible: siempre ofrece un botón «Cargar más», visible al recibir el foco o si el
navegador no tiene IntersectionObserver, para teclado y lectores de pantalla.

## Properties

| Property      | Attribute      | Description                                                                             | Type      | Default     |
| ------------- | -------------- | --------------------------------------------------------------------------------------- | --------- | ----------- |
| `disabled`    | `disabled`     | No pide más (se acabaron los datos o hubo un error).                                    | `boolean` | `false`     |
| `endText`     | `end-text`     | Texto al final, con `disabled` (por ejemplo «No hay más mensajes»).                     | `string`  | `undefined` |
| `loadingText` | `loading-text` | Texto mientras carga.                                                                   | `string`  | `undefined` |
| `threshold`   | `threshold`    | Distancia al borde visible a la que se pide la página siguiente (CSS: `200px`, `15%`…). | `string`  | `'200px'`   |


## Events

| Event          | Description                                                                                      | Type                          |
| -------------- | ------------------------------------------------------------------------------------------------ | ----------------------------- |
| `samiInfinite` | Se emite al acercarse al final. Llama a `detail.complete()` cuando la página nueva esté añadida. | `CustomEvent<InfiniteDetail>` |


## Methods

### `complete() => Promise<void>`

Termina la carga en curso; si el final sigue a la vista, pide la siguiente.

#### Returns

Type: `Promise<void>`



### `loadMore() => Promise<void>`

Pide la página siguiente sin esperar al scroll.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-spinner](../../atoms/spinner)

### Graph
```mermaid
graph TD;
  sami-infinite-scroll --> sami-spinner
  style sami-infinite-scroll fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
