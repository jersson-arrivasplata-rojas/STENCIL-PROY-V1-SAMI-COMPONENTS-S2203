
<!-- Auto Generated Below -->


## Overview

Menú de categorías para tiendas y catálogos: un botón abre un panel con la lista de
categorías a la izquierda y, a la derecha, los grupos de enlaces de la categoría
activa en columnas («Por marca», «Por resolución»…). La categoría cambia al pasar el
ratón, con el foco o con las flechas. En pantallas estrechas ocupa la pantalla y se
navega por niveles (lista → categoría → volver).

Dentro de `sami-navbar` se usa con la propiedad `categories`.

## Properties

| Property     | Attribute    | Description                                                                                                                    | Type                                  | Default     |
| ------------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- | ----------- |
| `anchor`     | `anchor`     | Elemento al que se alinea el panel (selector; primero se busca entre los ancestros). Por defecto, la cabecera que lo contiene. | `string`                              | `undefined` |
| `breakpoint` | `breakpoint` | Ancho (px) por debajo del cual el panel ocupa la pantalla y se navega por niveles.                                             | `number`                              | `1024`      |
| `columns`    | `columns`    | Columnas de grupos en el panel.                                                                                                | `number`                              | `4`         |
| `items`      | `items`      | Categorías (array o JSON).                                                                                                     | `CategoryMenuItem[] \| string`        | `[]`        |
| `label`      | `label`      | Texto del botón (por defecto «Categorías»).                                                                                    | `string`                              | `undefined` |
| `open`       | `open`       | Panel abierto.                                                                                                                 | `boolean`                             | `false`     |
| `value`      | `value`      | Categoría activa (su `id`). Por defecto, la primera.                                                                           | `string`                              | `undefined` |
| `variant`    | `variant`    | Estilo del botón.                                                                                                              | `"ghost" \| "primary" \| "secondary"` | `'primary'` |


## Events

| Event        | Description                                                                                   | Type                              |
| ------------ | --------------------------------------------------------------------------------------------- | --------------------------------- |
| `samiSelect` | Se emite al elegir un enlace o una categoría sin grupos. Con `preventDefault()` no se navega. | `CustomEvent<CategoryMenuSelect>` |
| `samiToggle` | Se emite al abrir o cerrar; el detalle es el nuevo estado.                                    | `CustomEvent<boolean>`            |


## Methods

### `hide() => Promise<void>`

Cierra el panel (el foco vuelve al botón si estaba dentro).

#### Returns

Type: `Promise<void>`



### `show() => Promise<void>`

Abre el panel.

#### Returns

Type: `Promise<void>`



### `toggle() => Promise<void>`

Abre o cierra el panel.

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [sami-navbar](../navbar)

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-category-menu --> sami-icon
  sami-navbar --> sami-category-menu
  style sami-category-menu fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
