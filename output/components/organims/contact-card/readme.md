# sami-contact-card



<!-- Auto Generated Below -->


## Overview

Tarjeta de contacto de un anunciante, agente, profesional o empresa:
foto o logo, nombre, cargo, verificado, tiempo de respuesta, horario,
dirección, teléfono oculto hasta pulsar «Ver teléfono», WhatsApp con el
mensaje ya escrito, correo y una acción principal («Solicitar visita»).

## Properties

| Property            | Attribute          | Description                                      | Type                 | Default      |
| ------------------- | ------------------ | ------------------------------------------------ | -------------------- | ------------ |
| `actionIcon`        | `action-icon`      | Icono de la acción principal.                    | `string`             | `'calendar'` |
| `actionLabel`       | `action-label`     | Texto de la acción principal (vacío: sin botón). | `string`             | `undefined`  |
| `address`           | `address`          | Dirección.                                       | `string`             | `undefined`  |
| `avatar`            | `avatar`           | Foto (redonda).                                  | `string`             | `undefined`  |
| `company`           | `company`          | Empresa.                                         | `string`             | `undefined`  |
| `email`             | `email`            | Correo.                                          | `string`             | `undefined`  |
| `hours`             | `hours`            | Horario de atención.                             | `string`             | `undefined`  |
| `layout`            | `layout`           | `card` (bloque) o `inline` (fila compacta).      | `"card" \| "inline"` | `'card'`     |
| `logo`              | `logo`             | Logo de la empresa (cuadrado).                   | `string`             | `undefined`  |
| `maskPhone`         | `mask-phone`       | Oculta el teléfono hasta pulsar «Ver teléfono».  | `boolean`            | `true`       |
| `name` _(required)_ | `name`             | Nombre.                                          | `string`             | `undefined`  |
| `phone`             | `phone`            | Teléfono.                                        | `string`             | `undefined`  |
| `responseTime`      | `response-time`    | «Responde en ~1 h».                              | `string`             | `undefined`  |
| `role`              | `role`             | Cargo o rol.                                     | `string`             | `undefined`  |
| `verified`          | `verified`         | Identidad verificada.                            | `boolean`            | `false`      |
| `whatsapp`          | `whatsapp`         | Número de WhatsApp (con código de país).         | `string`             | `undefined`  |
| `whatsappMessage`   | `whatsapp-message` | Mensaje que se escribe en WhatsApp.              | `string`             | `undefined`  |


## Events

| Event         | Description                                      | Type                                                                      |
| ------------- | ------------------------------------------------ | ------------------------------------------------------------------------- |
| `samiContact` | Al pulsar cualquier canal o la acción principal. | `CustomEvent<{ channel: "email" \| "action" \| "phone" \| "whatsapp"; }>` |
| `samiReveal`  | Al mostrar el teléfono.                          | `CustomEvent<{ phone: string; }>`                                         |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-contact-card --> sami-icon
  sami-contact-card --> sami-button
  sami-button --> sami-icon
  style sami-contact-card fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
