
<!-- Auto Generated Below -->


## Overview

Carga de la página: se ve desde el primer pintado y se apaga sola cuando la página terminó
de cargar (evento `load`). Ponlo como primer hijo de `<body>`.
- Antes de que llegue JavaScript ya se ve: su aspecto está en sami.css (no espera al componente).
  Si JavaScript fallara, sami.css lo quita a los 12 s para no bloquear la página.
- `variant="overlay"` (por defecto): cubre la página con el indicador y un mensaje, y evita ver
  los componentes a medio pintar. `variant="bar"`: una barra fina arriba que no tapa nada.
- `wait-for="sami-app-shell, sami-chart"`: además espera a que esos componentes estén listos.
- En apps de una página: `show()` al cambiar de ruta y `hide()` al terminar.
- Mientras carga, `<html>` lleva `aria-busy="true"` y el mensaje se anuncia (role="status").
- `contained`: cubre solo su contenedor (un panel que recarga datos, una vista previa) en lugar
  de toda la página. No se apaga solo al cargar la página: lo manejas con `open`, `show()` y
  `hide()`, y `aria-busy` va en el contenedor.

## Properties

| Property      | Attribute      | Description                                                                                        | Type                 | Default     |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------- | -------------------- | ----------- |
| `contained`   | `contained`    | Cubre solo su contenedor en lugar de toda la página; se maneja con `open`, `show()` y `hide()`.    | `boolean`            | `false`     |
| `logo`        | `logo`         | Logo sobre el indicador (solo `overlay`).                                                          | `string`             | `undefined` |
| `message`     | `message`      | Mensaje (visible en `overlay`; en `bar`, solo para lectores de pantalla). Por defecto «Cargando…». | `string`             | `undefined` |
| `minDuration` | `min-duration` | Tiempo mínimo visible en ms, para que no parpadee en cargas muy rápidas.                           | `number`             | `0`         |
| `open`        | `open`         | Visible. Empieza visible y pasa a false al cargar la página.                                       | `boolean`            | `true`      |
| `timeout`     | `timeout`      | Tiempo máximo en ms: pasado este tiempo se quita aunque algo siga cargando.                        | `number`             | `10000`     |
| `variant`     | `variant`      | Forma: pantalla completa con indicador o barra fina arriba.                                        | `"bar" \| "overlay"` | `'overlay'` |
| `waitFor`     | `wait-for`     | Selectores de componentes que también hay que esperar (separados por comas).                       | `string`             | `undefined` |


## Events

| Event        | Description           | Type                |
| ------------ | --------------------- | ------------------- |
| `samiLoaded` | Se emite al quitarse. | `CustomEvent<void>` |


## Methods

### `hide() => Promise<void>`

Lo quita (respeta `min-duration`).

#### Returns

Type: `Promise<void>`



### `show() => Promise<void>`

Lo vuelve a mostrar (p. ej. al cambiar de ruta en una app de una página).

#### Returns

Type: `Promise<void>`




----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
