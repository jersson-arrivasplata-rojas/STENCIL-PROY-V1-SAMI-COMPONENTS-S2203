<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-radio-group>` — Grupo de radios

**Radio group** · *Grupo de rádios* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-radio-group.html

Grupo de opciones excluyentes sobre radios nativos dentro de un <fieldset>:
flechas para moverse, envío con el formulario y anuncio correcto del grupo.
Para 2–4 opciones cortas en una barra de filtros, usa sami-segmented.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `disabled` | `disabled` | `boolean` | `false` | Deshabilita todo el grupo. |
| `error` | `error` | `string` | — | Mensaje de error; activa aria-invalid. |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta el título visualmente (sigue siendo el nombre accesible). |
| `hint` | `hint` | `string` | — | Texto de ayuda bajo el grupo. |
| `label` | `label` | `string` | — | Título del grupo (legend). |
| `name` | `name` | `string` | — | name compartido por los radios (formularios). Se genera si no se indica. |
| `options` | `options` | `RadioOption[] \| string` | `[]` | Opciones: array o JSON `[{ "value": "a", "label": "A", "hint": "…" }]`. |
| `orientation` | `orientation` | `"horizontal" \| "vertical"` | `'vertical'` | Disposición. |
| `required` | `required` | `boolean` | `false` | Obligatorio. |
| `required-message` | `requiredMessage` | `string` | — | Mensaje si el campo es obligatorio y está vacío. Por defecto: «Elige una opción». |
| `validation` | `validation` | `"proactive" \| "reactive"` | — | Cómo se valida. `proactive` (por defecto): tras el primer intento, el error desaparece en cuanto el valor es correcto. `reactive`: solo al pedirlo (`checkValidity()` o el envío de `sami-form`); el error se queda hasta entonces. Si se omite, se hereda del `sami-form` (o del contenedor con `validation`) más cercano. |
| `value` | `value` | `string` | `''` | Valor seleccionado. |
| `variant` | `variant` | `"cards" \| "default"` | `'default'` | Aspecto: radios clásicos o tarjetas seleccionables (planes, paquetes, tipos de servicio). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string` | Se emite al elegir una opción; el detalle es su value. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-radio-group')`.

| Método | Firma | Descripción |
|---|---|---|
| `checkValidity` | `checkValidity() => Promise<boolean>` | Valida ahora y muestra el error si lo hay. Devuelve si es válido. |
| `resetValidation` | `resetValidation() => Promise<void>` | Quita el error calculado y vuelve al estado inicial. |
| `setFocus` | `setFocus() => Promise<void>` | Enfoca la opción elegida o, si no hay, la primera disponible. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `RadioOption`

```ts
export interface RadioOption {
  value: string;
  label: string;
  /** Texto secundario bajo la opción. */
  hint?: string;
  disabled?: boolean;
  /** Variante cards: descripción más larga bajo el título. */
  description?: string;
  /** Variante cards: icono (nombre de sami-icon). */
  icon?: string;
  /** Variante cards: insignia (p. ej. «-15 %», «Popular»). */
  badge?: string;
  /** Variante cards: dato destacado a la derecha (precio, duración). */
  meta?: string;
}
```

### `ValidationMode`

```ts
export type ValidationMode = 'proactive' | 'reactive';
```

## Usa por dentro

`sami-icon`
