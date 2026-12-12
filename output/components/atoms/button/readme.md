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
 - [sami-calendar](../../organims/calendar)
 - [sami-chart](../../organims/chart)
 - [sami-chat](../../organims/chat)
 - [sami-color-picker](../fields/color-picker)
 - [sami-copy-button](../copy-button)
 - [sami-data-table](../../organims/data-table)
 - [sami-drawer](../../organims/drawer)
 - [sami-export-button](../../molecules/export-button)
 - [sami-file-upload](../../molecules/file-upload)
 - [sami-filter-pill](../../molecules/filter-pill)
 - [sami-image-cropper](../../organims/image-cropper)
 - [sami-image-zoom](../../organims/image-zoom)
 - [sami-itinerary](../../organims/itinerary)
 - [sami-modal](../../molecules/modal)
 - [sami-range-calendar](../../organims/range-calendar)
 - [sami-report-card](../../molecules/report-card)
 - [sami-rich-text](../../organims/rich-text)
 - [sami-search-bar](../../organims/search-bar)
 - [sami-theme-toggle](../theme-toggle)
 - [sami-toaster](../../molecules/toaster)
 - [sami-topbar](../../organims/topbar)
 - [sami-tour](../../organims/tour)
 - [sami-transfer](../../molecules/transfer)

### Depends on

- [sami-icon](../icon)

### Graph
```mermaid
graph TD;
  sami-button --> sami-icon
  sami-alert --> sami-button
  sami-alert-dialog --> sami-button
  sami-amenities --> sami-button
  sami-calendar --> sami-button
  sami-chart --> sami-button
  sami-chat --> sami-button
  sami-color-picker --> sami-button
  sami-copy-button --> sami-button
  sami-data-table --> sami-button
  sami-drawer --> sami-button
  sami-export-button --> sami-button
  sami-file-upload --> sami-button
  sami-filter-pill --> sami-button
  sami-image-cropper --> sami-button
  sami-image-zoom --> sami-button
  sami-itinerary --> sami-button
  sami-modal --> sami-button
  sami-range-calendar --> sami-button
  sami-report-card --> sami-button
  sami-rich-text --> sami-button
  sami-search-bar --> sami-button
  sami-theme-toggle --> sami-button
  sami-toaster --> sami-button
  sami-topbar --> sami-button
  sami-tour --> sami-button
  sami-transfer --> sami-button
  style sami-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
