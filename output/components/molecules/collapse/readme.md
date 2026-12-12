# sami-collapse



<!-- Auto Generated Below -->


## Overview

Región que se muestra u oculta con animación de altura.

- Con `label` dibuja su propio botón de mostrar/ocultar (patrón disclosure).
- Sin `label`, la abre cualquier botón con `data-sami-toggle="collapse"` y
  `aria-controls="<id del sami-collapse>"`; el componente mantiene su
  `aria-expanded` al día.

Para varias secciones relacionadas usa sami-accordion.

## Properties

| Property    | Attribute    | Description                                                                | Type                         | Default      |
| ----------- | ------------ | -------------------------------------------------------------------------- | ---------------------------- | ------------ |
| `direction` | `direction`  | Dirección: vertical (altura) u horizontal (ancho, para paneles laterales). | `"horizontal" \| "vertical"` | `'vertical'` |
| `label`     | `label`      | Texto del botón propio. Sin él, se usan disparadores externos.             | `string`                     | `undefined`  |
| `labelOpen` | `label-open` | Texto del botón cuando está abierto (p. ej. «Ver menos»).                  | `string`                     | `undefined`  |
| `open`      | `open`       | Abierto.                                                                   | `boolean`                    | `false`      |


## Events

| Event        | Description                         | Type                   |
| ------------ | ----------------------------------- | ---------------------- |
| `samiToggle` | Cambio de estado; detalle: abierto. | `CustomEvent<boolean>` |


## Methods

### `hide() => Promise<void>`

Cierra.

#### Returns

Type: `Promise<void>`



### `show() => Promise<void>`

Abre.

#### Returns

Type: `Promise<void>`



### `toggle() => Promise<void>`

Alterna.

#### Returns

Type: `Promise<void>`




## Slots

| Slot | Description |
| ---- | ----------- |
|      | Contenido.  |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-collapse --> sami-icon
  style sami-collapse fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
