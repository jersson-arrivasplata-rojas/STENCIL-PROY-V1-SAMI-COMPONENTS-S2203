# sami-usage-card



<!-- Auto Generated Below -->


## Overview

Bloque de consumo de un plan o una cuota: créditos, almacenamiento, usuarios.
Título, segunda línea, barra de progreso y un enlace para ampliar. Pensado
para el pie de la barra lateral (toma sus colores) y también para paneles.
`compact` lo reduce a un anillo con el porcentaje (barra lateral contraída):
el nombre y la cifra quedan en el texto accesible y en el tooltip.

## Properties

| Property               | Attribute     | Description                                                                      | Type                                                                                                                                                                                                                                                                                                                                                                                                                                   | Default     |
| ---------------------- | ------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `compact`              | `compact`     | Versión mínima: anillo con el porcentaje (p. ej. en la barra lateral contraída). | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                              | `false`     |
| `description`          | `description` | Segunda línea («Se renuevan el 1 de enero»).                                     | `string`                                                                                                                                                                                                                                                                                                                                                                                                                               | `undefined` |
| `heading` _(required)_ | `heading`     | Qué se consume («Créditos de análisis», «Almacenamiento»).                       | `string`                                                                                                                                                                                                                                                                                                                                                                                                                               | `undefined` |
| `href`                 | `href`        | Enlace para ampliar o gestionar el plan.                                         | `string`                                                                                                                                                                                                                                                                                                                                                                                                                               | `undefined` |
| `label`                | `label`       | Etiqueta de la barra. Por defecto «Usado».                                       | `string`                                                                                                                                                                                                                                                                                                                                                                                                                               | `undefined` |
| `linkLabel`            | `link-label`  | Texto del enlace. Por defecto «Ampliar el plan».                                 | `string`                                                                                                                                                                                                                                                                                                                                                                                                                               | `undefined` |
| `max`                  | `max`         | Límite.                                                                          | `number`                                                                                                                                                                                                                                                                                                                                                                                                                               | `100`       |
| `tone`                 | `tone`        | Tono o estado (`degraded`, `critical`…); `auto` según el porcentaje.             | `"accent" \| "auto" \| "cancelled" \| "completed" \| "confirmation" \| "critical" \| "danger" \| "degraded" \| "deprecated" \| "disabled" \| "discovery" \| "error" \| "experimental" \| "expired" \| "failed" \| "forbidden" \| "info" \| "loading" \| "maintenance" \| "neutral" \| "new" \| "offline" \| "online" \| "pending" \| "processing" \| "secure" \| "success" \| "unauthorized" \| "updated" \| "warning" \| string & {}` | `'auto'`    |
| `value`                | `value`       | Consumo actual.                                                                  | `number`                                                                                                                                                                                                                                                                                                                                                                                                                               | `0`         |
| `valueText`            | `value-text`  | Texto de la cifra («6.800 de 10.000»). Por defecto, el porcentaje.               | `string`                                                                                                                                                                                                                                                                                                                                                                                                                               | `undefined` |


## Slots

| Slot | Description                                         |
| ---- | --------------------------------------------------- |
|      | Contenido extra bajo la barra (un botón, una nota). |


## Dependencies

### Depends on

- [sami-progress](../../atoms/progress)

### Graph
```mermaid
graph TD;
  sami-usage-card --> sami-progress
  style sami-usage-card fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
