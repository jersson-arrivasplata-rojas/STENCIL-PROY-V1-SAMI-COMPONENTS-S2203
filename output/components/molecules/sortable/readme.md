# sami-sortable



<!-- Auto Generated Below -->


## Overview

Lista reordenable con arrastre (ratón, táctil) y con teclado: en el asa,
Espacio levanta, ↑/↓ mueven, Espacio suelta y Esc cancela.
Listas con el mismo `group` intercambian elementos; con teclado,
←/→ pasan el elemento levantado a la lista anterior o siguiente del grupo.

## Properties

| Property     | Attribute     | Description                                                                                 | Type                       | Default     |
| ------------ | ------------- | ------------------------------------------------------------------------------------------- | -------------------------- | ----------- |
| `emptyText`  | `empty-text`  | Texto cuando la lista está vacía.                                                           | `string`                   | `undefined` |
| `group`      | `group`       | Listas con el mismo group comparten elementos.                                              | `string`                   | `undefined` |
| `handle`     | `handle`      | Solo se arrastra desde el asa (deja el resto del elemento para clics y selección de texto). | `boolean`                  | `true`      |
| `items`      | `items`       | Elementos: array o JSON `[{ "id": "1", "label": "…", "description": "…" }]`.                | `SortableItem[] \| string` | `[]`        |
| `label`      | `label`       | Nombre accesible de la lista.                                                               | `string`                   | `undefined` |
| `pressDelay` | `press-delay` | En pantallas táctiles, milisegundos de pulsación antes de levantar el elemento (120–1500).  | `number`                   | `300`       |


## Events

| Event        | Description                                                                | Type                          |
| ------------ | -------------------------------------------------------------------------- | ----------------------------- |
| `samiChange` | Se emite tras reordenar o recibir un elemento; detalle con la lista nueva. | `CustomEvent<SortableChange>` |


## Methods

### `receive(item: SortableItem, index: number, fromList?: string, focus?: boolean) => Promise<void>`

Inserta un elemento llegado desde otra lista del grupo (uso interno).

#### Parameters

| Name       | Type           | Description |
| ---------- | -------------- | ----------- |
| `item`     | `SortableItem` |             |
| `index`    | `number`       |             |
| `fromList` | `string`       |             |
| `focus`    | `boolean`      |             |

#### Returns

Type: `Promise<void>`



### `release(id: string) => Promise<void>`

Quita un elemento sin emitir (uso interno al moverlo a otra lista).

#### Parameters

| Name | Type     | Description |
| ---- | -------- | ----------- |
| `id` | `string` |             |

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-sortable --> sami-icon
  style sami-sortable fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
