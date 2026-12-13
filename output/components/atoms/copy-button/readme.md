# sami-copy-button



<!-- Auto Generated Below -->


## Overview

Copia texto al portapapeles y lo confirma (icono ✓ y aviso para lectores
de pantalla). El texto sale de `text` o de otro elemento con `target`
(su value si es un campo; si no, su texto visible).

Funciona sin la Clipboard API (http, navegadores antiguos): usa copyText() de utils/clipboard.

## Properties

| Property           | Attribute           | Description                                                            | Type                                                                | Default       |
| ------------------ | ------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------- |
| `copiedLabel`      | `copied-label`      | Texto tras copiar.                                                     | `string`                                                            | `undefined`   |
| `feedbackDuration` | `feedback-duration` | Milisegundos que dura la confirmación.                                 | `number`                                                            | `2000`        |
| `iconOnly`         | `icon-only`         | Solo icono.                                                            | `boolean`                                                           | `false`       |
| `label`            | `label`             | Texto del botón (y nombre accesible con `iconOnly`).                   | `string`                                                            | `undefined`   |
| `size`             | `size`              | Tamaño.                                                                | `"lg" \| "md" \| "sm"`                                              | `'md'`        |
| `target`           | `target`            | Selector CSS (p. ej. `#api-key`) del elemento cuyo contenido se copia. | `string`                                                            | `undefined`   |
| `text`             | `text`              | Texto a copiar.                                                        | `string`                                                            | `undefined`   |
| `variant`          | `variant`           | Variante del botón.                                                    | `"danger" \| "danger-ghost" \| "ghost" \| "primary" \| "secondary"` | `'secondary'` |


## Events

| Event      | Description                                      | Type                  |
| ---------- | ------------------------------------------------ | --------------------- |
| `samiCopy` | Se emite tras copiar; detalle: el texto copiado. | `CustomEvent<string>` |


## Dependencies

### Used by

 - [sami-calculator](../../organims/calculator)
 - [sami-code-snippet](../../molecules/code-snippet)
 - [sami-coupon](../../molecules/coupon)
 - [sami-feedback-form](../../organims/feedback-form)
 - [sami-map](../../organims/map)
 - [sami-pay-info](../../molecules/pay-info)

### Depends on

- [sami-button](../button)

### Graph
```mermaid
graph TD;
  sami-copy-button --> sami-button
  sami-button --> sami-icon
  sami-calculator --> sami-copy-button
  sami-code-snippet --> sami-copy-button
  sami-coupon --> sami-copy-button
  sami-feedback-form --> sami-copy-button
  sami-map --> sami-copy-button
  sami-pay-info --> sami-copy-button
  style sami-copy-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
