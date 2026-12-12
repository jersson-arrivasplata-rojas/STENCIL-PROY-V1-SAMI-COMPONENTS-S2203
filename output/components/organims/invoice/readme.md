# sami-invoice



<!-- Auto Generated Below -->


## Overview

Comprobante de pago listo para ver, imprimir o enviar: boleta, factura, nota
de crédito, proforma… En formato A4 (cabecera con el recuadro del documento,
cliente, detalle, totales con impuesto e importe en letras, QR y resumen) o
ticket de 80 mm para el punto de venta.

Calcula los totales a partir de los conceptos; los precios pueden llevar el
impuesto dentro (`prices-include-tax`) o no. Con `status="void"` muestra la
marca de agua «ANULADO». La hoja de estilos de impresión deja solo el documento.

## Properties

| Property           | Attribute            | Description                                                                       | Type                      | Default              |
| ------------------ | -------------------- | --------------------------------------------------------------------------------- | ------------------------- | -------------------- |
| `currency`         | `currency`           | Moneda ISO 4217.                                                                  | `string`                  | `'PEN'`              |
| `currencyName`     | `currency-name`      | Nombre de la moneda para el importe en letras.                                    | `string`                  | `'SOLES'`            |
| `customer`         | `customer`           | Cliente: objeto o JSON `{name, idType, id, address, email}`.                      | `InvoiceParty \| string`  | `{} as InvoiceParty` |
| `documentTitle`    | `document-title`     | Nombre del documento: «Factura electrónica», «Boleta de venta electrónica»…       | `string`                  | `''`                 |
| `dueDate`          | `due-date`           | Fecha de vencimiento (AAAA-MM-DD).                                                | `string`                  | `''`                 |
| `format`           | `format`             | A4 o ticket de 80 mm.                                                             | `"a4" \| "ticket"`        | `'a4'`               |
| `hash`             | `hash`               | Resumen o firma del documento.                                                    | `string`                  | `''`                 |
| `issueDate`        | `issue-date`         | Fecha de emisión (AAAA-MM-DD).                                                    | `string`                  | `''`                 |
| `issuer`           | `issuer`             | Emisor: objeto o JSON `{name, idType, id, address, phone, email, website, logo}`. | `InvoiceParty \| string`  | `{} as InvoiceParty` |
| `items`            | `items`              | Conceptos: array o JSON `[{description, quantity, unit, price, code?, exempt?}]`. | `InvoiceItem[] \| string` | `[]`                 |
| `legend`           | `legend`             | Leyenda legal al pie.                                                             | `string`                  | `''`                 |
| `locale`           | `locale`             | Idioma y formato de números y fechas.                                             | `string`                  | `'es-PE'`            |
| `netPrices`        | `net-prices`         | El detalle muestra valores sin impuesto (habitual en facturas).                   | `boolean`                 | `false`              |
| `notes`            | `notes`              | Observaciones.                                                                    | `string`                  | `''`                 |
| `number`           | `number`             | Serie y número.                                                                   | `string`                  | `''`                 |
| `paymentTerms`     | `payment-terms`      | Forma de pago («Contado», «Crédito»…).                                            | `string`                  | `''`                 |
| `pricesIncludeTax` | `prices-include-tax` | Los precios de `items` llevan el impuesto dentro.                                 | `boolean`                 | `true`               |
| `qrValue`          | `qr-value`           | Texto del código QR (vacío: sin QR).                                              | `string`                  | `''`                 |
| `status`           | `status`             | Estado: `void` (anulado) o `draft` (borrador) muestran una marca de agua.         | `"" \| "draft" \| "void"` | `''`                 |
| `taxLabel`         | `tax-label`          | Nombre del impuesto: IGV, IVA, VAT…                                               | `string`                  | `'IGV'`              |
| `taxRate`          | `tax-rate`           | Tasa del impuesto (0,18 = 18 %).                                                  | `number`                  | `0.18`               |
| `thanks`           | `thanks`             | Mensaje final del ticket.                                                         | `string`                  | `''`                 |


## Methods

### `getTotals() => Promise<InvoiceTotals>`

Totales calculados (base, exonerado, impuesto, total y en letras).

#### Returns

Type: `Promise<InvoiceTotals>`




## Dependencies

### Depends on

- [sami-qr-code](../../atoms/qr-code)

### Graph
```mermaid
graph TD;
  sami-invoice --> sami-qr-code
  style sami-invoice fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
