# sami-account-button



<!-- Auto Generated Below -->


## Overview

Botón de la cuenta para la barra superior: avatar, nombre, cargo y flecha.
Se usa como disparador de un menú: `<sami-popover><sami-account-button slot="trigger" …>`.
En pantallas estrechas (o con `compact`) solo se ve el avatar.

## Properties

| Property            | Attribute     | Description                                         | Type                                        | Default     |
| ------------------- | ------------- | --------------------------------------------------- | ------------------------------------------- | ----------- |
| `compact`           | `compact`     | Solo el avatar, a cualquier ancho.                  | `boolean`                                   | `false`     |
| `description`       | `description` | Segunda línea: cargo, correo o espacio de trabajo.  | `string`                                    | `undefined` |
| `label`             | `label`       | Nombre accesible. Por defecto «Cuenta de {nombre}». | `string`                                    | `undefined` |
| `name` _(required)_ | `name`        | Nombre de la persona.                               | `string`                                    | `undefined` |
| `src`               | `src`         | Foto (si no, iniciales).                            | `string`                                    | `undefined` |
| `status`            | `status`      | Estado de presencia del avatar.                     | `"away" \| "busy" \| "offline" \| "online"` | `undefined` |


## Dependencies

### Depends on

- [sami-avatar](../avatar)
- [sami-icon](../icon)

### Graph
```mermaid
graph TD;
  sami-account-button --> sami-avatar
  sami-account-button --> sami-icon
  style sami-account-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
