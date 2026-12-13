# sami-button



<!-- Auto Generated Below -->


## Overview

Botón del sistema. Renderiza <button> o, con `href`, un <a>.
Estados: hover, active (scale .97), focus-visible, disabled y loading.

## Properties

| Property   | Attribute   | Description                                                                                                                                               | Type                                                                | Default       |
| ---------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------- |
| `block`    | `block`     | Ocupa todo el ancho disponible.                                                                                                                           | `boolean`                                                           | `false`       |
| `disabled` | `disabled`  | Deshabilita el botón.                                                                                                                                     | `boolean`                                                           | `false`       |
| `haspopup` | `haspopup`  | Indica que el botón abre un menú (lo gestiona sami-popover).                                                                                              | `string`                                                            | `undefined`   |
| `href`     | `href`      | Convierte el botón en enlace.                                                                                                                             | `string`                                                            | `undefined`   |
| `icon`     | `icon`      | Icono antes del texto (nombre de sami-icon).                                                                                                              | `string`                                                            | `undefined`   |
| `iconEnd`  | `icon-end`  | Icono después del texto.                                                                                                                                  | `string`                                                            | `undefined`   |
| `iconOnly` | `icon-only` | Botón solo-icono: cuadrado. Requiere `label` para lectores de pantalla.                                                                                   | `boolean`                                                           | `false`       |
| `label`    | `label`     | Texto del botón. Úsalo en vez de cambiar `textContent` (que borraría el botón interno). En botones solo-icono es el nombre accesible y el tooltip nativo. | `string`                                                            | `undefined`   |
| `loading`  | `loading`   | Muestra un indicador de carga, bloquea el botón y anuncia aria-busy.                                                                                      | `boolean`                                                           | `false`       |
| `pressed`  | `pressed`   | Estado presionado (botones de alternancia, p. ej. "Destacar").                                                                                            | `boolean`                                                           | `undefined`   |
| `shape`    | `shape`     | Forma: esquinas del sistema, píldora, o círculo (para botones solo-icono).                                                                                | `"circle" \| "default" \| "pill"`                                   | `'default'`   |
| `size`     | `size`      | Tamaño: sm (30px), md (36px), lg (44px).                                                                                                                  | `"lg" \| "md" \| "sm"`                                              | `'md'`        |
| `target`   | `target`    | Destino del enlace.                                                                                                                                       | `string`                                                            | `undefined`   |
| `type`     | `type`      | Tipo nativo del botón.                                                                                                                                    | `"button" \| "reset" \| "submit"`                                   | `'button'`    |
| `variant`  | `variant`   | Variante visual: primary (acción principal, una por zona), secondary, ghost, danger, danger-ghost.                                                        | `"danger" \| "danger-ghost" \| "ghost" \| "primary" \| "secondary"` | `'secondary'` |


## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | Texto del botón. |


## Dependencies

### Used by

 - [sami-alert](../../molecules/alert)
 - [sami-alert-dialog](../../organims/alert-dialog)
 - [sami-amenities](../../molecules/amenities)
 - [sami-barcode-scanner](../../mobile/barcode-scanner)
 - [sami-calendar](../../organims/calendar)
 - [sami-cart](../../organims/cart)
 - [sami-chart](../../organims/chart)
 - [sami-chat](../../organims/chat)
 - [sami-color-picker](../fields/color-picker)
 - [sami-comments](../../organims/comments)
 - [sami-contact-card](../../organims/contact-card)
 - [sami-cookie-consent](../../molecules/cookie-consent)
 - [sami-copy-button](../copy-button)
 - [sami-coupon](../../molecules/coupon)
 - [sami-currency-converter](../../organims/currency-converter)
 - [sami-data-table](../../organims/data-table)
 - [sami-datetime-button](../../mobile/datetime-button)
 - [sami-drawer](../../organims/drawer)
 - [sami-export-button](../../molecules/export-button)
 - [sami-feedback-form](../../organims/feedback-form)
 - [sami-file-converter](../../organims/file-converter)
 - [sami-file-upload](../../molecules/file-upload)
 - [sami-filter-pill](../../molecules/filter-pill)
 - [sami-image-cropper](../../organims/image-cropper)
 - [sami-image-zoom](../../organims/image-zoom)
 - [sami-install-banner](../../mobile/install-banner)
 - [sami-itinerary](../../organims/itinerary)
 - [sami-map](../../organims/map)
 - [sami-modal](../../molecules/modal)
 - [sami-onboarding](../../mobile/onboarding)
 - [sami-order-tracker](../../organims/order-tracker)
 - [sami-pin-pad](../../organims/pin-pad)
 - [sami-pricing](../../organims/pricing)
 - [sami-product-card](../../organims/product-card)
 - [sami-product-options](../../organims/product-options)
 - [sami-promo-code](../../molecules/promo-code)
 - [sami-quiz](../../organims/quiz)
 - [sami-range-calendar](../../organims/range-calendar)
 - [sami-report-card](../../molecules/report-card)
 - [sami-rich-text](../../organims/rich-text)
 - [sami-search-bar](../../organims/search-bar)
 - [sami-share](../../molecules/share)
 - [sami-signature-pad](../../mobile/signature-pad)
 - [sami-stopwatch](../../molecules/stopwatch)
 - [sami-theme-editor](../../organims/theme-editor)
 - [sami-theme-toggle](../theme-toggle)
 - [sami-ticket-selector](../../organims/ticket-selector)
 - [sami-toaster](../../molecules/toaster)
 - [sami-topbar](../../organims/topbar)
 - [sami-tour](../../organims/tour)
 - [sami-transfer](../../molecules/transfer)
 - [sami-whiteboard](../../organims/whiteboard)
 - [sami-wizard](../../organims/wizard)

### Depends on

- [sami-icon](../icon)

### Graph
```mermaid
graph TD;
  sami-button --> sami-icon
  sami-alert --> sami-button
  sami-alert-dialog --> sami-button
  sami-amenities --> sami-button
  sami-barcode-scanner --> sami-button
  sami-calendar --> sami-button
  sami-cart --> sami-button
  sami-chart --> sami-button
  sami-chat --> sami-button
  sami-color-picker --> sami-button
  sami-comments --> sami-button
  sami-contact-card --> sami-button
  sami-cookie-consent --> sami-button
  sami-copy-button --> sami-button
  sami-coupon --> sami-button
  sami-currency-converter --> sami-button
  sami-data-table --> sami-button
  sami-datetime-button --> sami-button
  sami-drawer --> sami-button
  sami-export-button --> sami-button
  sami-feedback-form --> sami-button
  sami-file-converter --> sami-button
  sami-file-upload --> sami-button
  sami-filter-pill --> sami-button
  sami-image-cropper --> sami-button
  sami-image-zoom --> sami-button
  sami-install-banner --> sami-button
  sami-itinerary --> sami-button
  sami-map --> sami-button
  sami-modal --> sami-button
  sami-onboarding --> sami-button
  sami-order-tracker --> sami-button
  sami-pin-pad --> sami-button
  sami-pricing --> sami-button
  sami-product-card --> sami-button
  sami-product-options --> sami-button
  sami-promo-code --> sami-button
  sami-quiz --> sami-button
  sami-range-calendar --> sami-button
  sami-report-card --> sami-button
  sami-rich-text --> sami-button
  sami-search-bar --> sami-button
  sami-share --> sami-button
  sami-signature-pad --> sami-button
  sami-stopwatch --> sami-button
  sami-theme-editor --> sami-button
  sami-theme-toggle --> sami-button
  sami-ticket-selector --> sami-button
  sami-toaster --> sami-button
  sami-topbar --> sami-button
  sami-tour --> sami-button
  sami-transfer --> sami-button
  sami-whiteboard --> sami-button
  sami-wizard --> sami-button
  style sami-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
