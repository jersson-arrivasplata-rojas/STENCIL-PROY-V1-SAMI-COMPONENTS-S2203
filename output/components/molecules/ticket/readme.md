# sami-ticket



<!-- Auto Generated Below -->


## Overview

Entrada electrónica: evento, fecha y hora, lugar, zona, fila y asiento,
puerta, titular, código y QR en un talón con línea perforada. `status`
la marca usada o anulada. Se imprime en una página sin cortarse.

## Properties

| Property               | Attribute  | Description                                                               | Type                               | Default        |
| ---------------------- | ---------- | ------------------------------------------------------------------------- | ---------------------------------- | -------------- |
| `code` _(required)_    | `code`     | Código de la entrada.                                                     | `string`                           | `undefined`    |
| `date`                 | `date`     | Fecha y hora (ISO).                                                       | `string`                           | `undefined`    |
| `gate`                 | `gate`     | Puerta o acceso.                                                          | `string`                           | `undefined`    |
| `heading` _(required)_ | `heading`  | Evento.                                                                   | `string`                           | `undefined`    |
| `holder`               | `holder`   | Titular.                                                                  | `string`                           | `undefined`    |
| `image`                | `image`    | Foto o cartel.                                                            | `string`                           | `undefined`    |
| `kind`                 | `kind`     | Tipo de entrada («General», «VIP»).                                       | `string`                           | `undefined`    |
| `layout`               | `layout`   | `horizontal` (talón a la derecha) o `vertical` (talón abajo, para móvil). | `"horizontal" \| "vertical"`       | `'horizontal'` |
| `qrValue`              | `qr-value` | Contenido del QR (por defecto, el código).                                | `string`                           | `undefined`    |
| `row`                  | `row`      | Fila.                                                                     | `string`                           | `undefined`    |
| `seat`                 | `seat`     | Asiento.                                                                  | `string`                           | `undefined`    |
| `status`               | `status`   | Estado.                                                                   | `"cancelled" \| "used" \| "valid"` | `'valid'`      |
| `venue`                | `venue`    | Lugar.                                                                    | `string`                           | `undefined`    |
| `zone`                 | `zone`     | Zona.                                                                     | `string`                           | `undefined`    |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-qr-code](../../atoms/qr-code)

### Graph
```mermaid
graph TD;
  sami-ticket --> sami-icon
  sami-ticket --> sami-qr-code
  style sami-ticket fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
