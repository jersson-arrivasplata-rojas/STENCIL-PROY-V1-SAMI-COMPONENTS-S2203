
<!-- Auto Generated Below -->


## Overview

Datos para pagar o donar por transferencia o billetera: número de Yape o
Plin, cuenta y CCI, cada uno con su botón «Copiar», el titular y la nota
de qué hacer después («Envía la captura por WhatsApp»). `layout="inline"`
pone un único medio en una fila (pie de página, «Apoya mis proyectos»).

No procesa pagos: solo muestra y copia los datos. Para cobrar con tarjeta
usa una pasarela.

## Properties

| Property  | Attribute | Description                                                                                          | Type                    | Default     |
| --------- | --------- | ---------------------------------------------------------------------------------------------------- | ----------------------- | ----------- |
| `heading` | `heading` | Título («Formas de pago»).                                                                           | `string`                | `undefined` |
| `holder`  | `holder`  | Titular de las cuentas («A nombre de Norte Labs S.A.C.»).                                            | `string`                | `undefined` |
| `layout`  | `layout`  | `card` (tarjeta con un medio por columna) o `inline` (una fila compacta).                            | `"card" \| "inline"`    | `'card'`    |
| `methods` | `methods` | Medios: array o JSON `[{ "name": "Yape", "value": "+51 900 000 123", "brands": ["Yape", "Plin"] }]`. | `PayMethod[] \| string` | `[]`        |
| `note`    | `note`    | Indicación final (qué hacer después de pagar).                                                       | `string`                | `undefined` |


## Dependencies

### Depends on

- [sami-copy-button](../../atoms/copy-button)

### Graph
```mermaid
graph TD;
  sami-pay-info --> sami-copy-button
  sami-copy-button --> sami-button
  sami-button --> sami-icon
  style sami-pay-info fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
