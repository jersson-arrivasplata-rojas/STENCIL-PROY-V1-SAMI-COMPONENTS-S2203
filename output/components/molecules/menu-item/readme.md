# sami-menu-item



<!-- Auto Generated Below -->


## Overview

Ítem de menú dentro de <sami-popover>. Con `href` es un enlace; si no, un botón.
Variante rica (notificaciones, mensajes) con `description`, `meta`, `unread` y slot "start".
Con `type="checkbox"` o `type="radio"` es una opción marcable (menuitemcheckbox / menuitemradio):
las casillas no cierran el menú; las opciones radio se excluyen entre hermanas del mismo `group`.

## Properties

| Property      | Attribute     | Description                                                                                | Type                              | Default     |
| ------------- | ------------- | ------------------------------------------------------------------------------------------ | --------------------------------- | ----------- |
| `checked`     | `checked`     | Estado de una opción checkbox/radio.                                                       | `boolean`                         | `false`     |
| `current`     | `current`     | Marca el enlace de la página actual (aria-current="page").                                 | `boolean`                         | `false`     |
| `description` | `description` | Segunda línea (notificaciones).                                                            | `string`                          | `undefined` |
| `disabled`    | `disabled`    | Deshabilitado (sigue siendo legible y anunciado).                                          | `boolean`                         | `false`     |
| `group`       | `group`       | Nombre del grupo de opciones radio (por defecto, las hermanas radio del mismo contenedor). | `string`                          | `undefined` |
| `hint`        | `hint`        | Texto secundario a la derecha (atajo, contador).                                           | `string`                          | `undefined` |
| `href`        | `href`        | Convierte el ítem en enlace.                                                               | `string`                          | `undefined` |
| `icon`        | `icon`        | Icono inicial.                                                                             | `string`                          | `undefined` |
| `meta`        | `meta`        | Metadato bajo la descripción (p. ej. "hace 12 minutos").                                   | `string`                          | `undefined` |
| `target`      | `target`      | Destino del enlace.                                                                        | `string`                          | `undefined` |
| `tone`        | `tone`        | danger para acciones destructivas.                                                         | `"danger" \| "default"`           | `'default'` |
| `type`        | `type`        | item: acción normal. checkbox/radio: opción marcable con su estado anunciado.              | `"checkbox" \| "item" \| "radio"` | `'item'`    |
| `unread`      | `unread`      | Marca de no leído (punto + texto accesible).                                               | `boolean`                         | `false`     |
| `value`       | `value`       | Valor que viaja en samiSelect.                                                             | `string`                          | `undefined` |


## Events

| Event        | Description                                                                    | Type                                                                                          |
| ------------ | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `samiSelect` | Se emite al activar el ítem. En opciones marcables incluye el nuevo `checked`. | `CustomEvent<{ value?: string; checked?: boolean; type?: "item" \| "checkbox" \| "radio"; }>` |


## Slots

| Slot      | Description                                                      |
| --------- | ---------------------------------------------------------------- |
|           | Texto del ítem.                                                  |
| `"start"` | Contenido inicial (p. ej. un <sami-avatar>), en lugar del icono. |


## Dependencies

### Used by

 - [sami-app-sidebar](../../organims/app-sidebar)
 - [sami-export-button](../export-button)
 - [sami-itinerary](../../organims/itinerary)
 - [sami-language-switcher](../language-switcher)
 - [sami-nav](../../organims/nav)
 - [sami-nav-overflow](../nav-overflow)
 - [sami-navbar](../../organims/navbar)
 - [sami-report-card](../report-card)
 - [sami-whiteboard](../../organims/whiteboard)

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-menu-item --> sami-icon
  sami-app-sidebar --> sami-menu-item
  sami-export-button --> sami-menu-item
  sami-itinerary --> sami-menu-item
  sami-language-switcher --> sami-menu-item
  sami-nav --> sami-menu-item
  sami-nav-overflow --> sami-menu-item
  sami-navbar --> sami-menu-item
  sami-report-card --> sami-menu-item
  sami-whiteboard --> sami-menu-item
  style sami-menu-item fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
