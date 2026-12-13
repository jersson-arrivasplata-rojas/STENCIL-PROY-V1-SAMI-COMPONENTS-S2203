# sami-toolbar



<!-- Auto Generated Below -->


## Overview

Barra superior de una pantalla de app: botón atrás, título y acciones.
Respeta la muesca (`--sami-safe-top`) y usa el alto de barra del modo (56 px en
Android, 44 px en iOS). El botón atrás emite `samiBack` (cancelable); dentro de
`sami-nav-stack` vuelve a la pantalla anterior; si no, va a `back-href` o atrás en el historial.

## Properties

| Property       | Attribute       | Description                                                               | Type          | Default     |
| -------------- | --------------- | ------------------------------------------------------------------------- | ------------- | ----------- |
| `back`         | `back`          | Muestra el botón atrás.                                                   | `boolean`     | `false`     |
| `backHref`     | `back-href`     | Adónde lleva el botón atrás fuera de `sami-nav-stack`.                    | `string`      | `undefined` |
| `backLabel`    | `back-label`    | Texto del botón atrás (nombre accesible y, en pantallas anchas, visible). | `string`      | `undefined` |
| `heading`      | `heading`       | Título de la pantalla.                                                    | `string`      | `undefined` |
| `headingLevel` | `heading-level` | Nivel del título (1 por defecto: el título de la pantalla).               | `1 \| 2 \| 3` | `1`         |
| `sticky`       | `sticky`        | Fija la barra arriba al hacer scroll.                                     | `boolean`     | `true`      |


## Events

| Event      | Description                                                    | Type                |
| ---------- | -------------------------------------------------------------- | ------------------- |
| `samiBack` | Pulsar atrás. Cancelable: con `preventDefault()` no se navega. | `CustomEvent<void>` |


## Slots

| Slot      | Description                                      |
| --------- | ------------------------------------------------ |
| `"end"`   | Acciones a la derecha.                           |
| `"start"` | Acciones a la izquierda (si no hay botón atrás). |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-toolbar --> sami-icon
  style sami-toolbar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
