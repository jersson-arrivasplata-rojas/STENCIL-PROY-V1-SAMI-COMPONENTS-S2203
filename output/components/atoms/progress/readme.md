# sami-progress



<!-- Auto Generated Below -->


## Overview

Medidor: el relleno lleva la severidad y la pista es un paso más claro
de la misma rampa, así el estado se lee en toda la barra.

## Properties

| Property        | Attribute       | Description                                                                                                                                                       | Type                                                                                                                                                                                                                                                                                                                                                                                                                                   | Default     |
| --------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `animated`      | `animated`      | Rayas en movimiento (implica `striped`; se detiene con «reducir movimiento»).                                                                                     | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                              | `false`     |
| `indeterminate` | `indeterminate` | Progreso sin valor conocido (carga en curso).                                                                                                                     | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                              | `false`     |
| `label`         | `label`         | Etiqueta visible (y nombre accesible).                                                                                                                            | `string`                                                                                                                                                                                                                                                                                                                                                                                                                               | `undefined` |
| `max`           | `max`           | Valor máximo.                                                                                                                                                     | `number`                                                                                                                                                                                                                                                                                                                                                                                                                               | `100`       |
| `segments`      | `segments`      | Varios tramos en la misma barra (p. ej. almacenamiento por tipo): array o JSON `[{ "label": "Fotos", "value": 30 }]`. Colores de serie en orden; muestra leyenda. | `string \| { label: string; value: number; }[]`                                                                                                                                                                                                                                                                                                                                                                                        | `undefined` |
| `showValue`     | `show-value`    | Muestra el porcentaje a la derecha de la etiqueta.                                                                                                                | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                              | `true`      |
| `size`          | `size`          | Grosor de la barra.                                                                                                                                               | `"lg" \| "md" \| "sm"`                                                                                                                                                                                                                                                                                                                                                                                                                 | `'md'`      |
| `striped`       | `striped`       | Relleno con rayas diagonales.                                                                                                                                     | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                              | `false`     |
| `tone`          | `tone`          | Tono o estado (`processing`, `completed`, `failed`, `degraded`, `critical`…). `auto` pasa a warning ≥ 80 % y a danger ≥ 95 %.                                     | `"accent" \| "auto" \| "cancelled" \| "completed" \| "confirmation" \| "critical" \| "danger" \| "degraded" \| "deprecated" \| "disabled" \| "discovery" \| "error" \| "experimental" \| "expired" \| "failed" \| "forbidden" \| "info" \| "loading" \| "maintenance" \| "neutral" \| "new" \| "offline" \| "online" \| "pending" \| "processing" \| "secure" \| "success" \| "unauthorized" \| "updated" \| "warning" \| string & {}` | `'accent'`  |
| `value`         | `value`         | Valor actual.                                                                                                                                                     | `number`                                                                                                                                                                                                                                                                                                                                                                                                                               | `0`         |
| `valueText`     | `value-text`    | Texto alternativo del valor (p. ej. "6.800 de 10.000 créditos").                                                                                                  | `string`                                                                                                                                                                                                                                                                                                                                                                                                                               | `undefined` |


## Dependencies

### Used by

 - [sami-theme-editor](../../organims/theme-editor)
 - [sami-time-progress](../../molecules/time-progress)
 - [sami-usage-card](../../molecules/usage-card)

### Graph
```mermaid
graph TD;
  sami-theme-editor --> sami-progress
  sami-time-progress --> sami-progress
  sami-usage-card --> sami-progress
  style sami-progress fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
