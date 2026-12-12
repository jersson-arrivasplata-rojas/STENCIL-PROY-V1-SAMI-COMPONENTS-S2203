# sami-countdown



<!-- Auto Generated Below -->


## Overview

Cuenta atrás hasta una fecha: lanzamientos, ofertas, vuelta de un mantenimiento.
Se actualiza cada segundo y se detiene al llegar a cero (`samiEnd`). Los lectores
de pantalla leen el tiempo que falta al llegar al elemento, sin anuncios cada segundo.

## Properties

| Property              | Attribute | Description                                                | Type                   | Default                        |
| --------------------- | --------- | ---------------------------------------------------------- | ---------------------- | ------------------------------ |
| `label`               | `label`   | Nombre accesible («Faltan para el lanzamiento»).           | `string`               | `'Tiempo restante'`            |
| `size`                | `size`    | Tamaño.                                                    | `"lg" \| "md" \| "sm"` | `'md'`                         |
| `target` _(required)_ | `target`  | Fecha de destino: ISO («2026-12-24T00:00») o milisegundos. | `number \| string`     | `undefined`                    |
| `units`               | `units`   | Unidades visibles, separadas por coma.                     | `string`               | `'days,hours,minutes,seconds'` |


## Events

| Event     | Description       | Type                |
| --------- | ----------------- | ------------------- |
| `samiEnd` | Al llegar a cero. | `CustomEvent<void>` |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
