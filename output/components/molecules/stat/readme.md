# sami-stat



<!-- Auto Generated Below -->


## Overview

Cifra clave (stat tile): etiqueta · valor · delta firmado vs. un periodo nombrado
· tendencia opcional (12 puntos, tono de baja énfasis, el punto actual en acento).
El color del delta = dirección × si subir es bueno; nunca va sin flecha y texto.

## Properties

| Property      | Attribute      | Description                                                         | Type                 | Default     |
| ------------- | -------------- | ------------------------------------------------------------------- | -------------------- | ----------- |
| `delta`       | `delta`        | Variación numérica (en puntos o %).                                 | `number`             | `undefined` |
| `deltaSuffix` | `delta-suffix` | Sufijo del delta: "%" o "pp" (puntos porcentuales).                 | `string`             | `'%'`       |
| `hint`        | `hint`         | Nota bajo el valor (p. ej. "Objetivo: 2.500").                      | `string`             | `undefined` |
| `invert`      | `invert`       | Si true, bajar es bueno (churn, tiempo de respuesta, costes).       | `boolean`            | `false`     |
| `label`       | `label`        | Etiqueta (sin dos puntos al final).                                 | `string`             | `''`        |
| `loading`     | `loading`      | Estado de carga: esqueleto con la forma final.                      | `boolean`            | `false`     |
| `period`      | `period`       | Periodo de comparación.                                             | `string`             | `undefined` |
| `trend`       | `trend`        | Serie de tendencia (array o JSON).                                  | `number[] \| string` | `undefined` |
| `value`       | `value`        | Valor ya formateado: "$184,2 mil", "2.431", "2,4 %".                | `string`             | `''`        |
| `variant`     | `variant`      | Superficie: con borde (por defecto) o plana (dentro de otro panel). | `"panel" \| "plain"` | `'panel'`   |


## Dependencies

### Depends on

- [sami-skeleton](../../atoms/skeleton)
- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-stat --> sami-skeleton
  sami-stat --> sami-icon
  style sami-stat fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
