# sami-menu-item



<!-- Auto Generated Below -->


## Overview

Ítem de menú dentro de <sami-popover>. Con `href` es un enlace; si no, un botón.
Variante rica (notificaciones, mensajes) con `description`, `meta`, `unread` y slot "start".

## Properties

| Property      | Attribute     | Description                                              | Type                    | Default     |
| ------------- | ------------- | -------------------------------------------------------- | ----------------------- | ----------- |
| `description` | `description` | Segunda línea (notificaciones).                          | `string`                | `undefined` |
| `disabled`    | `disabled`    | Deshabilitado (sigue siendo legible y anunciado).        | `boolean`               | `false`     |
| `hint`        | `hint`        | Texto secundario a la derecha (atajo, contador).         | `string`                | `undefined` |
| `href`        | `href`        | Convierte el ítem en enlace.                             | `string`                | `undefined` |
| `icon`        | `icon`        | Icono inicial.                                           | `string`                | `undefined` |
| `meta`        | `meta`        | Metadato bajo la descripción (p. ej. "hace 12 minutos"). | `string`                | `undefined` |
| `target`      | `target`      | Destino del enlace.                                      | `string`                | `undefined` |
| `tone`        | `tone`        | danger para acciones destructivas.                       | `"danger" \| "default"` | `'default'` |
| `unread`      | `unread`      | Marca de no leído (punto + texto accesible).             | `boolean`               | `false`     |
| `value`       | `value`       | Valor que viaja en samiSelect.                           | `string`                | `undefined` |


## Events

| Event        | Description                  | Type                               |
| ------------ | ---------------------------- | ---------------------------------- |
| `samiSelect` | Se emite al activar el ítem. | `CustomEvent<{ value?: string; }>` |


## Slots

| Slot      | Description                                                      |
| --------- | ---------------------------------------------------------------- |
|           | Texto del ítem.                                                  |
| `"start"` | Contenido inicial (p. ej. un <sami-avatar>), en lugar del icono. |


## Dependencies

### Used by

 - [sami-nav-overflow](../nav-overflow)
 - [sami-navbar](../../organims/navbar)
 - [sami-report-card](../report-card)

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-menu-item --> sami-icon
  sami-nav-overflow --> sami-menu-item
  sami-navbar --> sami-menu-item
  sami-report-card --> sami-menu-item
  style sami-menu-item fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
