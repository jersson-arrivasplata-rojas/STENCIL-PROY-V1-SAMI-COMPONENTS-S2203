<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-chips-input>` — Campo de chips

**Chips input** · *Campo de chips* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-chips-input.html

Lista de destinatarios como chips. Enter o coma añaden, Retroceso en vacío
quita el último, pegar "a@x.com, b@y.com" añade varios. Valida correos
y explica el error junto al campo.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `error` | `error` | `string` | — | Error externo (p. ej. "Añade al menos una persona"). |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta la etiqueta (sigue disponible para lectores de pantalla). |
| `hint` | `hint` | `string` | — | Ayuda bajo el campo. |
| `label` | `label` | `string` | — | Etiqueta visible. |
| `max` | `max` | `number` | — | Máximo de elementos. |
| `options` | `options` | `ChipsOption[] \| string` | `[]` | Sugerencias mientras se escribe (array o JSON). Con `type="person"`, el chip muestra el nombre y guarda el `value`. |
| `pattern` | `pattern` | `string` | — | Patrón que debe cumplir cada valor (expresión regular sin `/`), p. ej. `[A-Z]{3}-[0-9]{3}`. |
| `pattern-message` | `patternMessage` | `string` | — | Mensaje si un valor no cumple `pattern`. `{v}` es el valor. |
| `placeholder` | `placeholder` | `string` | — | Placeholder. |
| `type` | `type` | `"email" \| "person" \| "text"` | `'email'` | Valida cada entrada como correo (`email`), la acepta tal cual (`text`) o acepta una persona de `options` o un correo (`person`). |
| `value` | `value` | `string \| string[]` | `[]` | Valores (array o JSON). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string[]` | Se emite con la lista completa al cambiar. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-chips-input')`.

| Método | Firma | Descripción |
|---|---|---|
| `getValues` | `getValues() => Promise<string[]>` | Devuelve los valores actuales. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ChipsOption`

```ts
export interface ChipsOption {
  /** Lo que se guarda (p. ej. el correo). */
  value: string;
  /** Nombre visible en el chip y en la lista. */
  label: string;
  /** Segunda línea en la lista (cargo, correo). */
  sub?: string;
  /** Foto para el avatar. */
  avatar?: string;
}
```

## Usa por dentro

`sami-avatar`, `sami-icon`
