<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-pay-info>` — Datos de pago

**Payment details** · *Dados de pagamento* · Categoría: Sitios de referencia · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-pay-info.html

Datos para pagar o donar por transferencia o billetera: número de Yape o
Plin, cuenta y CCI, cada uno con su botón «Copiar», el titular y la nota
de qué hacer después («Envía la captura por WhatsApp»). `layout="inline"`
pone un único medio en una fila (pie de página, «Apoya mis proyectos»).

No procesa pagos: solo muestra y copia los datos. Para cobrar con tarjeta
usa una pasarela.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `heading` | `heading` | `string` | — | Título («Formas de pago»). |
| `holder` | `holder` | `string` | — | Titular de las cuentas («A nombre de Norte Labs S.A.C.»). |
| `layout` | `layout` | `"card" \| "inline"` | `'card'` | `card` (tarjeta con un medio por columna) o `inline` (una fila compacta). |
| `methods` | `methods` | `PayMethod[] \| string` | `[]` | Medios: array o JSON `[{ "name": "Yape", "value": "+51 900 000 123", "brands": ["Yape", "Plin"] }]`. |
| `note` | `note` | `string` | — | Indicación final (qué hacer después de pagar). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `PayMethod`

```ts
export interface PayMethod {
  /** Nombre del medio («Yape», «Transferencia · Banco Norte»). */
  name: string;
  /** Dato para pagar: número de celular, cuenta, CCI, alias. */
  value: string;
  /** Detalle bajo el dato («Cuenta de ahorros en soles»). */
  detail?: string;
  /** Marcas que aceptan ese dato, como insignias («Yape», «Plin»). */
  brands?: string[];
  /** Texto que se copia (por defecto `value`; p. ej. sin espacios). */
  copyValue?: string;
  /** Sin botón de copiar. */
  noCopy?: boolean;
}
```

## Usa por dentro

`sami-copy-button`
