# sami-fab



<!-- Auto Generated Below -->


## Overview

Botón flotante en una esquina: contacto directo (WhatsApp, llamada), menú
de acciones que se despliega hacia arriba, o «Volver arriba»
(`kind="top"`, aparece tras desplazar la página). Esc cierra el menú y
devuelve el foco. Respeta la barra inferior de móvil y las zonas seguras.
Con `heading` el menú es una tarjeta con cabecera («Norte Labs · Responde
en minutos») y las acciones en filas, como un panel de contacto.

## Properties

| Property      | Attribute     | Description                                                                         | Type                                 | Default            |
| ------------- | ------------- | ----------------------------------------------------------------------------------- | ------------------------------------ | ------------------ |
| `actions`     | `actions`     | Acciones (con `kind="menu"`; array o JSON).                                         | `FabAction[] \| string`              | `[]`               |
| `description` | `description` | Texto bajo el título del panel (horario, tiempo de respuesta).                      | `string`                             | `undefined`        |
| `extended`    | `extended`    | Muestra el texto junto al icono.                                                    | `boolean`                            | `false`            |
| `external`    | `external`    | Abre el enlace en otra pestaña.                                                     | `boolean`                            | `false`            |
| `heading`     | `heading`     | Título del panel del menú (con `kind="menu"`): lo convierte en tarjeta de contacto. | `string`                             | `undefined`        |
| `href`        | `href`        | Enlace (con `kind="link"`).                                                         | `string`                             | `undefined`        |
| `icon`        | `icon`        | Icono.                                                                              | `string`                             | `'message-square'` |
| `kind`        | `kind`        | `link` (un enlace), `menu` (acciones) o `top` (volver arriba).                      | `"link" \| "menu" \| "top"`          | `'link'`           |
| `label`       | `label`       | Texto (nombre accesible; visible con `extended`).                                   | `string`                             | `undefined`        |
| `position`    | `position`    | Esquina.                                                                            | `"bottom-left" \| "bottom-right"`    | `'bottom-right'`   |
| `threshold`   | `threshold`   | Desplazamiento (px) a partir del cual aparece «Volver arriba».                      | `number`                             | `480`              |
| `tone`        | `tone`        | Color.                                                                              | `"accent" \| "neutral" \| "success"` | `'accent'`         |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-fab --> sami-icon
  style sami-fab fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
