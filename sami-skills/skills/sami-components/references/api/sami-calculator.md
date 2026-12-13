<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-calculator>` — Calculadora

**Calculator** · *Calculadora* · Categoría: Herramientas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-calculator.html

Calculadora: suma, resta, multiplicación, división, porcentaje y cambio de signo,
con precedencia (× ÷ antes que + −), sin `eval` y sin ruido de coma flotante.
Funciona con ratón, táctil y teclado (dígitos, + − * / x, %, Enter o =,
Retroceso y Esc), anuncia el resultado a los lectores de pantalla y usa el
separador decimal del idioma de la página.

`shuffle` activa el **teclado aleatorio**: los dígitos cambian de posición al
cargar (`load`) o tras cada pulsación (`press`), como en los teclados de banca
segura. Así, quien mire la pantalla o registre dónde se hace clic no puede
deducir los números.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `heading` | `heading` | `string` | — | Título visible (opcional). |
| `keyboard` | `keyboard` | `boolean` | `true` | Acepta el teclado físico cuando el foco está dentro. |
| `label` | `label` | `string` | — | Nombre accesible del grupo. Por defecto, «Calculadora». |
| `precision` | `precision` | `number` | `10` | Decimales máximos del resultado. |
| `shuffle` | `shuffle` | `"load" \| "off" \| "press"` | `'off'` | Teclado aleatorio: `off`, `load` (al cargar) o `press` (tras cada pulsación). |
| `size` | `size` | `"lg" \| "md" \| "sm"` | `'md'` | Tamaño de las teclas. |
| `value` | `value` | `number` | — | Valor inicial. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiCalculate` | `CalculatorDetail` | Al pulsar «=». |
| `samiInput` | `CalculatorDetail` | En cada cambio de la expresión (con la vista previa del resultado). |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-calculator')`.

| Método | Firma | Descripción |
|---|---|---|
| `clear` | `clear() => Promise<void>` | Borra todo. |
| `getValue` | `getValue() => Promise<number \| null>` | Resultado actual (o la vista previa de la expresión). |
| `reshuffle` | `reshuffle() => Promise<void>` | Vuelve a mezclar las teclas numéricas (solo con `shuffle`). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `CalculatorShuffle`

```ts
export type CalculatorShuffle = 'off' | 'load' | 'press';
```

### `CalculatorDetail`

```ts
export interface CalculatorDetail {
  /** Expresión legible («12 × 3 + 4»). */
  expression: string;
  /** Resultado (o vista previa); `null` sin números y `NaN` si hay error. */
  value: number | null;
}
```

## Usa por dentro

`sami-icon`, `sami-copy-button`
