# sami-tooltip



<!-- Auto Generated Below -->


## Overview

Pista breve sobre un control: aparece al pasar el ratón (tras `delay` ms) o al
enfocarlo con teclado, y se cierra con Esc. Queda enlazada con aria-describedby.

Solo para información complementaria: en pantallas táctiles no hay hover,
así que nada imprescindible debe vivir únicamente en un tooltip.
Un botón solo-icono ya muestra su `label` como tooltip nativo.

## Properties

| Property    | Attribute   | Description                                                                                                                                                                                                       | Type                                     | Default |
| ----------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ------- |
| `delay`     | `delay`     | Retraso antes de mostrarse con el ratón (ms). Con teclado aparece al instante.                                                                                                                                    | `number`                                 | `400`   |
| `describe`  | `describe`  | Enlaza la pista con aria-describedby. Desactívalo cuando la pista solo repite el nombre accesible del control (p. ej. iconos de una barra lateral contraída), para que el lector de pantalla no lo lea dos veces. | `boolean`                                | `true`  |
| `placement` | `placement` | Posición preferida; si no cabe, se coloca en el lado opuesto.                                                                                                                                                     | `"bottom" \| "left" \| "right" \| "top"` | `'top'` |
| `text`      | `text`      | Texto de la pista.                                                                                                                                                                                                | `string`                                 | `''`    |


## Slots

| Slot | Description                                               |
| ---- | --------------------------------------------------------- |
|      | El elemento que dispara la pista (botón, icono, enlace…). |


## Dependencies

### Used by

 - [sami-nav](../../organims/nav)

### Graph
```mermaid
graph TD;
  sami-nav --> sami-tooltip
  style sami-tooltip fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
