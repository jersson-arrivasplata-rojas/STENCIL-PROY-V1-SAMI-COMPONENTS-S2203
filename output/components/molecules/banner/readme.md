# sami-banner



<!-- Auto Generated Below -->


## Overview

Barra de aviso a lo ancho de la página o de una sección: mantenimiento
programado, plan a punto de vencer, novedades, problemas de conexión…
A diferencia de `sami-alert` (aviso dentro del contenido), ocupa todo el ancho,
puede quedarse fija arriba (`sticky`) y recordar que se cerró (`storage-key`).

## Properties

| Property      | Attribute      | Description                                                                                                                                  | Type                                                                                                                                                                                                                                                                                                                                                                                                                           | Default     |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| `actionHref`  | `action-href`  | Enlace de la acción (sin él, es un botón que emite `samiAction`).                                                                            | `string`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` |
| `actionLabel` | `action-label` | Texto del enlace o botón de acción.                                                                                                          | `string`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` |
| `centered`    | `centered`     | Centra el contenido (útil a lo ancho de toda la página).                                                                                     | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                      | `false`     |
| `dismissible` | `dismissible`  | Muestra la X para cerrarlo.                                                                                                                  | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                      | `false`     |
| `heading`     | `heading`      | Título en negrita antes del texto.                                                                                                           | `string`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` |
| `icon`        | `icon`         | Icono (nombre de sami-icon); `none` lo oculta.                                                                                               | `string`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` |
| `message`     | `message`      | Texto del aviso.                                                                                                                             | `string`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` |
| `sticky`      | `sticky`       | Queda fijo arriba al hacer scroll.                                                                                                           | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                      | `false`     |
| `storageKey`  | `storage-key`  | Recuerda en el navegador que se cerró (y ya no vuelve a salir).                                                                              | `string`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` |
| `tone`        | `tone`         | Tono semántico o estado de `utils/status` (`maintenance`, `degraded`, `offline`, `new`, `deprecated`, `expired`…), con su icono y su nombre. | `"disabled" \| "error" \| "loading" \| "info" \| "success" \| "warning" \| "completed" \| "pending" \| "online" \| "neutral" \| "accent" \| "danger" \| "critical" \| "discovery" \| "processing" \| "failed" \| "cancelled" \| "confirmation" \| "offline" \| "maintenance" \| "degraded" \| "new" \| "updated" \| "deprecated" \| "experimental" \| "secure" \| "unauthorized" \| "forbidden" \| "expired" \| (string & {})` | `'info'`    |
| `variant`     | `variant`      | `soft` (fondo suave) o `solid` (fondo intenso).                                                                                              | `"soft" \| "solid"`                                                                                                                                                                                                                                                                                                                                                                                                            | `'soft'`    |


## Events

| Event         | Description                                       | Type                |
| ------------- | ------------------------------------------------- | ------------------- |
| `samiAction`  | Pulsaron la acción (cuando no hay `action-href`). | `CustomEvent<void>` |
| `samiDismiss` | Se cerró con la X.                                | `CustomEvent<void>` |


## Methods

### `dismiss() => Promise<void>`

Lo cierra como si pulsaran la X.

#### Returns

Type: `Promise<void>`



### `show() => Promise<void>`

Vuelve a mostrarlo (y olvida que se cerró).

#### Returns

Type: `Promise<void>`




## Slots

| Slot        | Description                                  |
| ----------- | -------------------------------------------- |
|             | Texto del aviso (si no se usa `message`).    |
| `"actions"` | Acciones propias en lugar de `action-label`. |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-close-button](../../atoms/close-button)

### Graph
```mermaid
graph TD;
  sami-banner --> sami-icon
  sami-banner --> sami-close-button
  sami-close-button --> sami-icon
  style sami-banner fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
