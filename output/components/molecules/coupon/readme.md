# sami-coupon



<!-- Auto Generated Below -->


## Overview

Cupón con forma de vale: a la izquierda el beneficio («-20 %», «S/ 15»,
«2×1»), a la derecha el título, las condiciones, el vencimiento y el código
para copiar. `status` lo marca aplicado, usado o vencido; la acción emite
`samiApply`.

## Properties

| Property               | Attribute      | Description                                         | Type                                              | Default       |
| ---------------------- | -------------- | --------------------------------------------------- | ------------------------------------------------- | ------------- |
| `actionLabel`          | `action-label` | Texto del botón (vacío: sin botón).                 | `string`                                          | `undefined`   |
| `code`                 | `code`         | Código para copiar.                                 | `string`                                          | `undefined`   |
| `description`          | `description`  | Condiciones («Pedido mínimo S/ 40. Solo delivery»). | `string`                                          | `undefined`   |
| `expires`              | `expires`      | Vencimiento (fecha ISO).                            | `string`                                          | `undefined`   |
| `heading` _(required)_ | `heading`      | Título.                                             | `string`                                          | `undefined`   |
| `status`               | `status`       | Estado.                                             | `"applied" \| "available" \| "expired" \| "used"` | `'available'` |
| `tone`                 | `tone`         | Tono de la parte izquierda.                         | `"accent" \| "danger" \| "success" \| "warning"`  | `'accent'`    |
| `value` _(required)_   | `value`        | Beneficio en grande («-20 %», «S/ 15», «2×1»).      | `string`                                          | `undefined`   |
| `valueLabel`           | `value-label`  | Texto bajo el beneficio («DSCTO», «de regalo»).     | `string`                                          | `undefined`   |


## Events

| Event       | Description         | Type                              |
| ----------- | ------------------- | --------------------------------- |
| `samiApply` | Al pulsar el botón. | `CustomEvent<{ code?: string; }>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-copy-button](../../atoms/copy-button)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-coupon --> sami-icon
  sami-coupon --> sami-copy-button
  sami-coupon --> sami-button
  sami-copy-button --> sami-button
  sami-button --> sami-icon
  style sami-coupon fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
