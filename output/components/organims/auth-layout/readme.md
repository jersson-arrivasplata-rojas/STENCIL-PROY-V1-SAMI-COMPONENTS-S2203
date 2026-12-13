# sami-auth-layout



<!-- Auto Generated Below -->


## Overview

Pantalla de acceso: inicio de sesión, registro, recuperación, verificación,
bloqueo o estados de cuenta. Centra el formulario en una tarjeta (`card`) o
lo pone junto a un panel de marca (`split`), que se oculta en anchos estrechos.
Se adapta al ancho de su contenedor, no solo al de la ventana.

## Properties

| Property               | Attribute       | Description                                                                                                                                                        | Type                                                                                                                                                                                                                                                                                                                                                                                                                           | Default     |
| ---------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| `brand`                | `brand`         | Nombre del producto (panel de marca y logotipo por defecto).                                                                                                       | `string`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` |
| `description`          | `description`   | Texto bajo el titular.                                                                                                                                             | `string`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` |
| `heading` _(required)_ | `heading`       | Titular de la pantalla («Te damos la bienvenida»).                                                                                                                 | `string`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` |
| `headingLevel`         | `heading-level` | Nivel del titular (1 en una página propia; 2 si va dentro de otra).                                                                                                | `1 \| 2 \| 3`                                                                                                                                                                                                                                                                                                                                                                                                                  | `1`         |
| `icon`                 | `icon`          | Icono de estado en lugar del logotipo (p. ej. `mail`, `lock`, `alert-triangle`).                                                                                   | `string`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` |
| `tone`                 | `tone`          | Tono del icono de estado, o un estado de `utils/status`: con `expired`, `unauthorized`, `forbidden`, `secure`, `maintenance`… pone también su icono si no das uno. | `"loading" \| "info" \| "success" \| "warning" \| "error" \| "completed" \| "pending" \| "neutral" \| "accent" \| "danger" \| "critical" \| "discovery" \| "processing" \| "failed" \| "cancelled" \| "confirmation" \| "disabled" \| "online" \| "offline" \| "maintenance" \| "degraded" \| "new" \| "updated" \| "deprecated" \| "experimental" \| "secure" \| "unauthorized" \| "forbidden" \| "expired" \| (string & {})` | `'accent'`  |
| `variant`              | `variant`       | card: tarjeta centrada. split: panel de marca a la izquierda y formulario a la derecha.                                                                            | `"card" \| "split"`                                                                                                                                                                                                                                                                                                                                                                                                            | `'card'`    |


## Slots

| Slot       | Description                                                          |
| ---------- | -------------------------------------------------------------------- |
|            | Formulario y acciones.                                               |
| `"aside"`  | Contenido del panel de marca (`variant="split"`): cita, ventajas…    |
| `"footer"` | Bajo la tarjeta: enlaces legales, idioma, ayuda.                     |
| `"logo"`   | Logotipo propio (si no, se dibuja uno con las iniciales de `brand`). |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-auth-layout --> sami-icon
  style sami-auth-layout fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
