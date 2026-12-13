<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-number-field>` — Campo numérico

**Number field** · *Campo numérico* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-number-field.html

Campo numérico con botones − / + (cantidad, plazas, minutos, importes).
- Es un `role="spinbutton"`: flechas ±paso, RePág/AvPág ±10 pasos, Inicio/Fin
  van al mínimo y al máximo. Los botones no reciben foco (el teclado ya lo cubre).
- Acepta la coma decimal del idioma («2,5») y redondea al paso al salir.
- Mantener pulsado − o + repite el cambio.
- `value-format` da formato al texto que leen los lectores de pantalla
  (`currency`, `percent`, `duration`…), sin cambiar lo que se escribe.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `currency` | `currency` | `string` | — | Moneda para `value-format="currency"`. |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `error` | `error` | `string` | — | Mensaje de error. |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta la etiqueta (sigue siendo el nombre accesible). |
| `hint` | `hint` | `string` | — | Ayuda bajo el campo. |
| `label` | `label` | `string` | — | **Obligatoria.** Etiqueta visible (y nombre accesible). |
| `max` | `max` | `number` | — | Máximo. |
| `min` | `min` | `number` | — | Mínimo. |
| `name` | `name` | `string` | — | Nombre para formularios. |
| `prefix-text` | `prefixText` | `string` | — | Texto antes del número (p. ej. «US$»). |
| `readonly` | `readonly` | `boolean` | `false` | Solo lectura. |
| `required` | `required` | `boolean` | `false` | Obligatorio. |
| `required-message` | `requiredMessage` | `string` | — | Mensaje si el campo es obligatorio y está vacío. Por defecto: «Completa este campo». |
| `size` | `size` | `"lg" \| "md" \| "sm"` | `'md'` | Tamaño. |
| `step` | `step` | `number` | `1` | Paso de los botones y las flechas. Define también los decimales. |
| `suffix-text` | `suffixText` | `string` | — | Texto tras el número (p. ej. «min», «personas»). |
| `validation` | `validation` | `"proactive" \| "reactive"` | — | Cómo se valida. `proactive` (por defecto): tras el primer intento, el error desaparece en cuanto el valor es correcto. `reactive`: solo al pedirlo (`checkValidity()` o el envío de `sami-form`); el error se queda hasta entonces. Si se omite, se hereda del `sami-form` (o del contenedor con `validation`) más cercano. |
| `value` | `value` | `number` | — | Valor. Vacío = sin valor. |
| `value-format` | `valueFormat` | `"compact" \| "currency" \| "decimal" \| "duration" \| "number" \| "percent" \| "time"` | `'number'` | Formato del texto que se anuncia (aria-valuetext). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `number` | Al confirmar un valor (botones, flechas o al salir); detalle: el número o null. |
| `samiInput` | `number` | Al escribir; detalle: el número (o null si no es válido aún). |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-number-field')`.

| Método | Firma | Descripción |
|---|---|---|
| `checkValidity` | `checkValidity() => Promise<boolean>` | Valida ahora y muestra el error si lo hay. Devuelve si es válido. |
| `resetValidation` | `resetValidation() => Promise<void>` | Quita el error calculado y vuelve al estado inicial. |
| `setFocus` | `setFocus() => Promise<void>` | Da el foco al campo. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ValidationMode`

```ts
export type ValidationMode = 'proactive' | 'reactive';
```

### `ValueFormat`

```ts
export type ValueFormat = 'number' | 'compact' | 'currency' | 'percent' | 'decimal' | 'time' | 'duration';
```

## Usa por dentro

`sami-icon`
