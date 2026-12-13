<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-invoice>` — Comprobante de pago

**Payment receipt** · *Comprovante de pagamento* · Categoría: Documentos y exportación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-invoice.html

Comprobante de pago listo para ver, imprimir o enviar: boleta, factura, nota
de crédito, proforma… En formato A4 (cabecera con el recuadro del documento,
cliente, detalle, totales con impuesto e importe en letras, QR y resumen) o
ticket de 80 mm para el punto de venta.

Calcula los totales a partir de los conceptos; los precios pueden llevar el
impuesto dentro (`prices-include-tax`) o no. Con `status="void"` muestra la
marca de agua «ANULADO». La hoja de estilos de impresión deja solo el documento.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `currency` | `currency` | `string` | `'PEN'` | Moneda ISO 4217. |
| `currency-name` | `currencyName` | `string` | `'SOLES'` | Nombre de la moneda para el importe en letras. |
| `customer` | `customer` | `InvoiceParty \| string` | `{}` | Cliente: objeto o JSON `{name, idType, id, address, email}`. |
| `document-title` | `documentTitle` | `string` | `''` | Nombre del documento: «Factura electrónica», «Boleta de venta electrónica»… |
| `due-date` | `dueDate` | `string` | `''` | Fecha de vencimiento (AAAA-MM-DD). |
| `format` | `format` | `"a4" \| "ticket"` | `'a4'` | A4 o ticket de 80 mm. |
| `hash` | `hash` | `string` | `''` | Resumen o firma del documento. |
| `issue-date` | `issueDate` | `string` | `''` | Fecha de emisión (AAAA-MM-DD). |
| `issuer` | `issuer` | `InvoiceParty \| string` | `{}` | Emisor: objeto o JSON `{name, idType, id, address, phone, email, website, logo}`. |
| `items` | `items` | `InvoiceItem[] \| string` | `[]` | Conceptos: array o JSON `[{description, quantity, unit, price, code?, exempt?}]`. |
| `legend` | `legend` | `string` | `''` | Leyenda legal al pie. |
| `locale` | `locale` | `string` | `'es-PE'` | Idioma y formato de números y fechas. |
| `net-prices` | `netPrices` | `boolean` | `false` | El detalle muestra valores sin impuesto (habitual en facturas). |
| `notes` | `notes` | `string` | `''` | Observaciones. |
| `number` | `number` | `string` | `''` | Serie y número. |
| `payment-terms` | `paymentTerms` | `string` | `''` | Forma de pago («Contado», «Crédito»…). |
| `prices-include-tax` | `pricesIncludeTax` | `boolean` | `true` | Los precios de `items` llevan el impuesto dentro. |
| `qr-value` | `qrValue` | `string` | `''` | Texto del código QR (vacío: sin QR). |
| `status` | `status` | `"" \| "draft" \| "void"` | `''` | Estado: `void` (anulado) o `draft` (borrador) muestran una marca de agua. |
| `tax-label` | `taxLabel` | `string` | `'IGV'` | Nombre del impuesto: IGV, IVA, VAT… |
| `tax-rate` | `taxRate` | `number` | `0.18` | Tasa del impuesto (0,18 = 18 %). |
| `thanks` | `thanks` | `string` | `''` | Mensaje final del ticket. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-invoice')`.

| Método | Firma | Descripción |
|---|---|---|
| `getTotals` | `getTotals() => Promise<InvoiceTotals>` | Totales calculados (base, exonerado, impuesto, total y en letras). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `InvoiceParty`

```ts
export interface InvoiceParty {
  name: string;
  /** Nombre comercial (solo emisor). */
  tradeName?: string;
  /** Tipo de documento: RUC, DNI, NIF, RFC… */
  idType?: string;
  /** Número de documento. */
  id?: string;
  address?: string;
  phone?: string;
  email?: string;
  /** Web de consulta del comprobante (solo emisor). */
  website?: string;
  /** Logo (URL o data URL; solo emisor). */
  logo?: string;
}
```

### `InvoiceItem`

```ts
export interface InvoiceItem {
  code?: string;
  description: string;
  quantity: number;
  unit?: string;
  /** Precio unitario (con o sin impuesto según `prices-include-tax`). */
  price: number;
  /** Concepto exonerado: no lleva impuesto. */
  exempt?: boolean;
}
```

### `InvoiceTotals`

```ts
any
```

## Usa por dentro

`sami-qr-code`
