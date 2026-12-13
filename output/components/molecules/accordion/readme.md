# sami-accordion



<!-- Auto Generated Below -->


## Overview

Agrupa varias <sami-accordion-item>. Sin `multiple`, abrir una sección
cierra las demás (útil en preguntas frecuentes y ajustes largos).
Con `toggle-all`, una barra encima ofrece «Expandir todo / Contraer todo»
(listas largas de experiencia, cambios o requisitos que se leen completas).

## Properties

| Property    | Attribute    | Description                                                           | Type      | Default |
| ----------- | ------------ | --------------------------------------------------------------------- | --------- | ------- |
| `bordered`  | `bordered`   | Con borde y fondo de tarjeta.                                         | `boolean` | `false` |
| `multiple`  | `multiple`   | Permite varias secciones abiertas a la vez.                           | `boolean` | `false` |
| `toggleAll` | `toggle-all` | Muestra el botón «Expandir todo / Contraer todo». Implica `multiple`. | `boolean` | `false` |


## Methods

### `collapseAll() => Promise<void>`

Cierra todas las secciones.

#### Returns

Type: `Promise<void>`



### `expandAll() => Promise<void>`

Abre todas las secciones.

#### Returns

Type: `Promise<void>`




## Slots

| Slot        | Description                                                                                    |
| ----------- | ---------------------------------------------------------------------------------------------- |
|             | Elementos <sami-accordion-item>.                                                               |
| `"summary"` | Texto a la izquierda del botón «Expandir todo» (p. ej. «9 posiciones · más reciente primero»). |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
