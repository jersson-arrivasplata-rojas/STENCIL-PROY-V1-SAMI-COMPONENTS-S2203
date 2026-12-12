# sami-whiteboard



<!-- Auto Generated Below -->


## Overview

Pizarra para dibujar y organizar ideas: selección, mano, lápiz,
rectángulo, elipse, rombo, flecha, línea, texto, notas adhesivas y borrador;
colores y grosores de SAMI (siguen el tema), mover y redimensionar, zoom
con la rueda (Ctrl) o los botones, deshacer y rehacer, duplicar, atajos de
teclado, guardado automático (`storage-key`) y exportación a PNG, SVG y
JSON. Con teclado: la letra de cada herramienta e Intro crea la forma en el
centro; flechas mueven lo elegido.

## Properties

| Property     | Attribute     | Description                                    | Type                    | Default     |
| ------------ | ------------- | ---------------------------------------------- | ----------------------- | ----------- |
| `filename`   | `filename`    | Nombre del archivo al exportar.                | `string`                | `'pizarra'` |
| `grid`       | `grid`        | Muestra la cuadrícula de puntos.               | `boolean`               | `true`      |
| `height`     | `height`      | Alto del área de dibujo.                       | `string`                | `'560px'`   |
| `label`      | `label`       | Nombre accesible.                              | `string`                | `undefined` |
| `readonly`   | `readonly`    | Solo ver (desplazar y acercar).                | `boolean`               | `false`     |
| `storageKey` | `storage-key` | Guarda y recupera el dibujo en `localStorage`. | `string`                | `undefined` |
| `value`      | `value`       | Elementos iniciales (array o JSON).            | `WbElement[] \| string` | `[]`        |


## Events

| Event        | Description           | Type                                      |
| ------------ | --------------------- | ----------------------------------------- |
| `samiChange` | Al cambiar el dibujo. | `CustomEvent<{ elements: WbElement[]; }>` |


## Methods

### `clear() => Promise<void>`

Borra todo (se puede deshacer).

#### Returns

Type: `Promise<void>`



### `exportPng(scale?: number) => Promise<Blob>`

Dibujo en PNG.

#### Returns

Type: `Promise<Blob>`



### `exportSvg() => Promise<string>`

Dibujo en SVG (colores ya resueltos).

#### Returns

Type: `Promise<string>`



### `getElements() => Promise<WbElement[]>`

Elementos actuales.

#### Returns

Type: `Promise<WbElement[]>`



### `setElements(elements: WbElement[]) => Promise<void>`

Sustituye el dibujo (se puede deshacer).

#### Returns

Type: `Promise<void>`



### `zoomToFit(animate?: boolean) => Promise<void>`

Encaja todo el dibujo en la vista.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-popover](../../molecules/popover)
- [sami-button](../../atoms/button)
- [sami-menu-item](../../molecules/menu-item)
- [sami-modal](../../molecules/modal)

### Graph
```mermaid
graph TD;
  sami-whiteboard --> sami-icon
  sami-whiteboard --> sami-popover
  sami-whiteboard --> sami-button
  sami-whiteboard --> sami-menu-item
  sami-whiteboard --> sami-modal
  sami-button --> sami-icon
  sami-menu-item --> sami-icon
  sami-modal --> sami-icon
  sami-modal --> sami-button
  style sami-whiteboard fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
