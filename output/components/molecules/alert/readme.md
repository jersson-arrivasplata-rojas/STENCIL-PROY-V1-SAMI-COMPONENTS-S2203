# sami-alert



<!-- Auto Generated Below -->


## Overview

Aviso en línea sobre el estado de la página o de una sección.
El color nunca va solo: lleva icono y, para lectores de pantalla, el nombre del tono.
`tone` acepta los tonos base y cualquier estado de `utils/status` (`failed`,
`maintenance`, `forbidden`, `experimental`…), con su icono y su nombre.
`danger`, `critical`, `failed` y `forbidden` se anuncian de inmediato
(role="alert"); el resto, de forma educada (role="status").
Para confirmaciones pasajeras de una acción, usa toast().

## Properties

| Property      | Attribute     | Description                                                                                     | Type                                                                                                                                                                                                                                                                                                                                                                                                                           | Default     |
| ------------- | ------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| `dismissible` | `dismissible` | Muestra un botón para descartar el aviso.                                                       | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                      | `false`     |
| `heading`     | `heading`     | Título en negrita.                                                                              | `string`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` |
| `icon`        | `icon`        | Icono propio (por defecto, el del tono). `none` lo oculta.                                      | `string`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` |
| `tone`        | `tone`        | Tono semántico o estado (`critical`, `processing`, `offline`, `deprecated`, `expired`…).        | `"loading" \| "info" \| "success" \| "warning" \| "error" \| "completed" \| "pending" \| "neutral" \| "accent" \| "danger" \| "critical" \| "discovery" \| "processing" \| "failed" \| "cancelled" \| "confirmation" \| "disabled" \| "online" \| "offline" \| "maintenance" \| "degraded" \| "new" \| "updated" \| "deprecated" \| "experimental" \| "secure" \| "unauthorized" \| "forbidden" \| "expired" \| (string & {})` | `'info'`    |
| `variant`     | `variant`     | Estilo: fondo suave (por defecto), solo borde, o relleno sólido para avisos críticos de página. | `"outline" \| "soft" \| "solid"`                                                                                                                                                                                                                                                                                                                                                                                               | `'soft'`    |


## Events

| Event         | Description                     | Type                |
| ------------- | ------------------------------- | ------------------- |
| `samiDismiss` | Se emite al descartar el aviso. | `CustomEvent<void>` |


## Slots

| Slot        | Description                              |
| ----------- | ---------------------------------------- |
|             | Texto del aviso.                         |
| `"actions"` | Botones de acción (p. ej. "Reintentar"). |


## Dependencies

### Used by

 - [sami-theme-editor](../../organims/theme-editor)

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-alert --> sami-icon
  sami-alert --> sami-button
  sami-button --> sami-icon
  sami-theme-editor --> sami-alert
  style sami-alert fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
