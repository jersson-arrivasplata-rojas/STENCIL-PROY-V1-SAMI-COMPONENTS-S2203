<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-loan-calculator>` — Simulador de crédito

**Loan calculator** · *Simulador de crédito* · Categoría: Herramientas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-loan-calculator.html

Simulador de crédito hipotecario o vehicular: precio (en una o varias
monedas), cuota inicial (%), plazo (años), tasa efectiva anual y seguro de
desgravamen opcional. Muestra la cuota mensual, el monto financiado, los
intereses, la proporción capital/intereses y el cronograma por año.
Es un cálculo referencial (sistema francés).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `currencies` | `currencies` | `string` | `'PEN,USD'` | Monedas para elegir (lista separada por comas). Vacío: sin selector. |
| `currency` | `currency` | `string` | `'PEN'` | Moneda. |
| `disclaimer` | `disclaimer` | `string` | — | Nota legal bajo el resultado. |
| `down-max` | `downMax` | `number` | `50` | Cuota inicial máxima (%). |
| `down-min` | `downMin` | `number` | `10` | Cuota inicial mínima (%). |
| `down-payment` | `downPayment` | `number` | `20` | Cuota inicial (%). |
| `heading` | `heading` | `string` | — | Título. |
| `insurance` | `insurance` | `boolean` | `true` | Incluye el seguro de desgravamen. |
| `insurance-rate` | `insuranceRate` | `number` | `0.028` | Seguro mensual, % del saldo. |
| `price` | `price` | `number` | `450000` | Precio del inmueble o bien. |
| `rate` | `rate` | `number` | `9.5` | Tasa efectiva anual (%). |
| `years` | `years` | `number` | `20` | Plazo en años. |
| `years-max` | `yearsMax` | `number` | `30` | Plazo máximo (años). |
| `years-min` | `yearsMin` | `number` | `5` | Plazo mínimo (años). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `LoanResult` | Al cambiar cualquier dato; detalle: el resultado. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-loan-calculator')`.

| Método | Firma | Descripción |
|---|---|---|
| `getResult` | `getResult() => Promise<LoanResult>` | Resultado actual. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `LoanResult`

```ts
export interface LoanResult {
  currency: string;
  price: number;
  downPercent: number;
  downAmount: number;
  financed: number;
  years: number;
  /** Tasa efectiva anual (%). */
  rate: number;
  /** Cuota mensual sin seguro. */
  installment: number;
  /** Seguro mensual (promedio). */
  insurance: number;
  /** Cuota mensual con seguro. */
  monthly: number;
  totalInterest: number;
  totalPaid: number;
}
```

## Usa por dentro

`sami-segmented`, `sami-number-field`, `sami-range`, `sami-switch`, `sami-icon`
