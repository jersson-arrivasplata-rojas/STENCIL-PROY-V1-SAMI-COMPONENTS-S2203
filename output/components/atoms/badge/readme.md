# sami-badge



<!-- Auto Generated Below -->


## Overview

Etiqueta de estado o contador. El color nunca va solo: el texto (y opcionalmente
el punto o el icono) nombra el estado.

`tone` acepta los ocho tonos base y cualquier estado de `utils/status`
(`pending`, `processing`, `online`, `deprecated`, `forbidden`…). Un estado
trae su icono (uno que gira si está en curso) y, si la etiqueta está vacía,
su nombre traducido.

## Properties

| Property  | Attribute | Description                                                                                                                                 | Type                                                                                                                                                                                                                                                                                                                                                                                                                           | Default     |
| --------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| `dot`     | `dot`     | Muestra un punto de estado antes del texto.                                                                                                 | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                      | `false`     |
| `icon`    | `icon`    | Icono antes del texto. Con un estado se pone solo el suyo (salvo en los de severidad); `auto` lo fuerza también en ellos y `none` lo quita. | `string`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` |
| `shape`   | `shape`   | Forma: píldora (por defecto) o esquinas rectas para etiquetas de categoría.                                                                 | `"pill" \| "square"`                                                                                                                                                                                                                                                                                                                                                                                                           | `'pill'`    |
| `size`    | `size`    | Tamaño.                                                                                                                                     | `"md" \| "sm"`                                                                                                                                                                                                                                                                                                                                                                                                                 | `'md'`      |
| `tone`    | `tone`    | Tono semántico o estado (`success`, `critical`, `processing`, `offline`, `new`, `expired`…).                                                | `"loading" \| "info" \| "success" \| "warning" \| "error" \| "completed" \| "pending" \| "neutral" \| "accent" \| "danger" \| "critical" \| "discovery" \| "processing" \| "failed" \| "cancelled" \| "confirmation" \| "disabled" \| "online" \| "offline" \| "maintenance" \| "degraded" \| "new" \| "updated" \| "deprecated" \| "experimental" \| "secure" \| "unauthorized" \| "forbidden" \| "expired" \| (string & {})` | `'neutral'` |
| `variant` | `variant` | soft (fondo tenue), solid (contadores) u outline.                                                                                           | `"outline" \| "soft" \| "solid"`                                                                                                                                                                                                                                                                                                                                                                                               | `'soft'`    |


## Slots

| Slot | Description           |
| ---- | --------------------- |
|      | Texto de la etiqueta. |


## Dependencies

### Used by

 - [sami-data-table](../../organims/data-table)
 - [sami-itinerary](../../organims/itinerary)
 - [sami-kanban](../../organims/kanban)
 - [sami-list-group](../../molecules/list-group)
 - [sami-report-card](../../molecules/report-card)
 - [sami-theme-editor](../../organims/theme-editor)

### Depends on

- [sami-icon](../icon)

### Graph
```mermaid
graph TD;
  sami-badge --> sami-icon
  sami-data-table --> sami-badge
  sami-itinerary --> sami-badge
  sami-kanban --> sami-badge
  sami-list-group --> sami-badge
  sami-report-card --> sami-badge
  sami-theme-editor --> sami-badge
  style sami-badge fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
