# sami-tooltip



<!-- Auto Generated Below -->


## Overview

Pista breve sobre un control: aparece al pasar el ratón (tras `delay` ms) o al
enfocarlo con teclado, y se cierra con Esc. Queda enlazada con aria-describedby.

Solo para información complementaria: en pantallas táctiles no hay hover,
así que nada imprescindible debe vivir únicamente en un tooltip.
Un botón solo-icono ya muestra su `label` como tooltip nativo.

## Properties

| Property    | Attribute   | Description                                                                    | Type                                     | Default |
| ----------- | ----------- | ------------------------------------------------------------------------------ | ---------------------------------------- | ------- |
| `delay`     | `delay`     | Retraso antes de mostrarse con el ratón (ms). Con teclado aparece al instante. | `number`                                 | `400`   |
| `placement` | `placement` | Posición preferida; si no cabe, se coloca en el lado opuesto.                  | `"bottom" \| "left" \| "right" \| "top"` | `'top'` |
| `text`      | `text`      | Texto de la pista.                                                             | `string`                                 | `''`    |


## Slots

| Slot | Description                                               |
| ---- | --------------------------------------------------------- |
|      | El elemento que dispara la pista (botón, icono, enlace…). |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
