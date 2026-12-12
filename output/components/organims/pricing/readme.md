# sami-pricing



<!-- Auto Generated Below -->


## Overview

Tabla de planes y precios: facturación mensual o anual (con «Ahorra
40 %»), plan destacado, precio tachado, características incluidas y no
incluidas, nota, plazas para planes de equipo y botón por plan. El precio
anual se muestra por mes y con el total del año debajo.

## Properties

| Property     | Attribute     | Description                                                                           | Type                      | Default     |
| ------------ | ------------- | ------------------------------------------------------------------------------------- | ------------------------- | ----------- |
| `annualNote` | `annual-note` | Texto de ahorro junto a «Anual» («Ahorra 40 %»).                                      | `string`                  | `undefined` |
| `billing`    | `billing`     | Facturación.                                                                          | `"annual" \| "monthly"`   | `'monthly'` |
| `currency`   | `currency`    | Moneda por defecto.                                                                   | `string`                  | `'USD'`     |
| `plans`      | `plans`       | Planes (array o JSON).                                                                | `PricingPlan[] \| string` | `[]`        |
| `showToggle` | `show-toggle` | Muestra el selector mensual/anual (por defecto, si algún plan tiene los dos precios). | `boolean`                 | `undefined` |


## Events

| Event        | Description                | Type                                                                                                 |
| ------------ | -------------------------- | ---------------------------------------------------------------------------------------------------- |
| `samiChange` | Al cambiar la facturación. | `CustomEvent<"annual" \| "monthly">`                                                                 |
| `samiSelect` | Al elegir un plan.         | `CustomEvent<{ plan: PricingPlan; billing: "monthly" \| "annual"; seats?: number; price: number; }>` |


## Dependencies

### Depends on

- [sami-segmented](../../molecules/segmented)
- [sami-quantity-stepper](../../atoms/quantity-stepper)
- [sami-button](../../atoms/button)
- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-pricing --> sami-segmented
  sami-pricing --> sami-quantity-stepper
  sami-pricing --> sami-button
  sami-pricing --> sami-icon
  sami-segmented --> sami-icon
  sami-quantity-stepper --> sami-icon
  sami-button --> sami-icon
  style sami-pricing fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
