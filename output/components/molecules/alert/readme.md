# sami-alert



<!-- Auto Generated Below -->


## Overview

Aviso en línea sobre el estado de la página o de una sección.
El color nunca va solo: lleva icono y, para lectores de pantalla, el nombre del tono.
`danger` se anuncia de inmediato (role="alert"); el resto, de forma educada (role="status").
Para confirmaciones pasajeras de una acción, usa toast().

## Properties

| Property      | Attribute     | Description                                                                                     | Type                                                        | Default     |
| ------------- | ------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ----------- |
| `dismissible` | `dismissible` | Muestra un botón para descartar el aviso.                                                       | `boolean`                                                   | `false`     |
| `heading`     | `heading`     | Título en negrita.                                                                              | `string`                                                    | `undefined` |
| `icon`        | `icon`        | Icono propio (por defecto, el del tono). `none` lo oculta.                                      | `string`                                                    | `undefined` |
| `tone`        | `tone`        | Tono semántico.                                                                                 | `"danger" \| "info" \| "neutral" \| "success" \| "warning"` | `'info'`    |
| `variant`     | `variant`     | Estilo: fondo suave (por defecto), solo borde, o relleno sólido para avisos críticos de página. | `"outline" \| "soft" \| "solid"`                            | `'soft'`    |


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

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-alert --> sami-icon
  sami-alert --> sami-button
  sami-button --> sami-icon
  style sami-alert fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
