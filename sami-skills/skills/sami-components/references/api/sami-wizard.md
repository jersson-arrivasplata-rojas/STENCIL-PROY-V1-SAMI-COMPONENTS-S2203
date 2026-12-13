<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-wizard>` — Formulario por pasos

**Step-by-step form** · *Formulário em etapas* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-wizard.html

Formulario por pasos (cotizaciones, reservas, altas). Cada hijo con
`data-step="Título"` es un paso; se muestra uno a la vez con su progreso
arriba (sami-stepper). «Siguiente» valida el paso actual: llama a
`checkValidity()` de los campos de SAMI y a la validación nativa
(required, pattern, min, type…) de los demás; el primer campo inválido
recibe el foco. «Enviar» emite `samiSubmit` con los datos de todos los pasos.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `back-label` | `backLabel` | `string` | — | Texto de «Atrás». |
| `current` | `current` | `number` | `0` | Paso visible (desde 0). |
| `label` | `label` | `string` | — | Nombre accesible del asistente. |
| `linear` | `linear` | `boolean` | `true` | Valida cada paso antes de avanzar. Sin validación se puede saltar libremente. |
| `next-label` | `nextLabel` | `string` | — | Texto de «Siguiente». |
| `submit-label` | `submitLabel` | `string` | — | Texto de «Enviar». |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiStepChange` | `WizardStepChange` | Al cambiar de paso. |
| `samiSubmit` | `WizardSubmit` | Al pulsar «Enviar» con el último paso válido. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-wizard')`.

| Método | Firma | Descripción |
|---|---|---|
| `back` | `back() => Promise<boolean>` | Paso anterior. |
| `getData` | `getData() => Promise<Record<string, string \| string[]>>` | Datos de todos los campos con `name` (los repetidos o casillas, como array), nativos o de SAMI. |
| `goTo` | `goTo(index: number) => Promise<boolean>` | Va al paso `index`. Hacia adelante, con `linear`, valida los pasos intermedios. |
| `next` | `next() => Promise<boolean>` | Siguiente paso (valida el actual). |
| `submit` | `submit() => Promise<boolean>` | Valida el último paso y emite `samiSubmit`. |
| `validateStep` | `validateStep(index?: number) => Promise<boolean>` | Valida el paso indicado (por defecto el actual). Enfoca el primer campo inválido. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Los pasos: elementos con `data-step` (y opcionalmente `data-description`). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `WizardStepChange`

```ts
export interface WizardStepChange {
  from: number;
  to: number;
}
```

### `WizardSubmit`

```ts
export interface WizardSubmit {
  /** Valores de todos los campos con `name` de todos los pasos. */
  data: Record<string, string | string[]>;
}
```

## Usa por dentro

`sami-stepper`, `sami-button`
