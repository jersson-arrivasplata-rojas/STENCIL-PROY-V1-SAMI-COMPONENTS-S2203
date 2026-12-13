# sami-range



<!-- Auto Generated Below -->


## Overview

Deslizador sobre <input type="range"> nativo (teclado, táctil y lectores de
pantalla sin trabajo extra). Con `dual` elige un intervalo con dos tiradores.

Úsalo para valores aproximados (presupuesto, umbral); si el número exacto
importa, acompáñalo de un campo numérico.

## Properties

| Property      | Attribute      | Description                                                    | Type                                                                                    | Default     |
| ------------- | -------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ----------- |
| `currency`    | `currency`     | Moneda para valueFormat="currency".                            | `string`                                                                                | `'USD'`     |
| `disabled`    | `disabled`     | Deshabilitado.                                                 | `boolean`                                                                               | `false`     |
| `dual`        | `dual`         | Dos tiradores para elegir un intervalo.                        | `boolean`                                                                               | `false`     |
| `hideLabel`   | `hide-label`   | Oculta la etiqueta visualmente.                                | `boolean`                                                                               | `false`     |
| `hint`        | `hint`         | Texto de ayuda.                                                | `string`                                                                                | `undefined` |
| `label`       | `label`        | Etiqueta visible.                                              | `string`                                                                                | `undefined` |
| `max`         | `max`          | Máximo.                                                        | `number`                                                                                | `100`       |
| `min`         | `min`          | Mínimo.                                                        | `number`                                                                                | `0`         |
| `name`        | `name`         | name para formularios (con `dual` se envían `name` dos veces). | `string`                                                                                | `undefined` |
| `showLimits`  | `show-limits`  | Muestra el mínimo y el máximo bajo la pista.                   | `boolean`                                                                               | `true`      |
| `showValue`   | `show-value`   | Muestra el valor actual junto a la etiqueta.                   | `boolean`                                                                               | `true`      |
| `step`        | `step`         | Paso.                                                          | `number`                                                                                | `1`         |
| `suffix`      | `suffix`       | Sufijo tras el valor (p. ej. " GB").                           | `string`                                                                                | `''`        |
| `value`       | `value`        | Valor: número, o `[desde, hasta]` (array o JSON) con `dual`.   | `number \| number[] \| string`                                                          | `0`         |
| `valueFormat` | `value-format` | Formato del valor mostrado.                                    | `"compact" \| "currency" \| "decimal" \| "duration" \| "number" \| "percent" \| "time"` | `'number'`  |


## Events

| Event        | Description                                             | Type                              |
| ------------ | ------------------------------------------------------- | --------------------------------- |
| `samiChange` | Al soltar; detalle: número o [desde, hasta].            | `CustomEvent<number \| number[]>` |
| `samiInput`  | Mientras se arrastra; detalle: número o [desde, hasta]. | `CustomEvent<number \| number[]>` |


## Dependencies

### Used by

 - [sami-loan-calculator](../../../organims/loan-calculator)
 - [sami-theme-editor](../../../organims/theme-editor)

### Graph
```mermaid
graph TD;
  sami-loan-calculator --> sami-range
  sami-theme-editor --> sami-range
  style sami-range fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
