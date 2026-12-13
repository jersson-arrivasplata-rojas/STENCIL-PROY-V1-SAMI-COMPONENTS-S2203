<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-text-field>` — Campo de texto

**Text field** · *Campo de texto* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-text-field.html

Campo de texto con etiqueta, ayuda y error asociados (aria-describedby).
El error nombra el problema y cómo resolverlo; aparece junto al campo.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `auto-focus` | `autoFocus` | `boolean` | `false` | Enfoca el campo al montarse. |
| `autocomplete` | `autocomplete` | `string` | — | Autocompletado nativo. |
| `check-spelling` | `checkSpelling` | `boolean` | — | Corrector ortográfico. Si se omite, se apaga en email, url, tel y password. |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `error` | `error` | `string` | — | Mensaje de error; activa aria-invalid. |
| `floating` | `floating` | `boolean` | `false` | Etiqueta flotante: dentro del campo y sube al escribir o enfocar. |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta la etiqueta visualmente (sigue siendo el nombre accesible). |
| `hint` | `hint` | `string` | — | Texto de ayuda bajo el campo. |
| `icon` | `icon` | `string` | — | Icono a la izquierda. |
| `inputmode` | `inputmode` | `string` | — | Teclado virtual. Si se omite, se deduce del `type`: email → email, tel → tel, url → url, number → decimal, search → search. |
| `label` | `label` | `string` | — | Etiqueta visible. |
| `max` | `max` | `string` | — | Valor máximo (number, month, date). |
| `maxlength` | `maxlength` | `number` | — | Longitud máxima (el navegador no deja escribir más). Por defecto 524 288, el límite nativo. |
| `min` | `min` | `string` | — | Valor mínimo (number, month, date). |
| `minlength` | `minlength` | `number` | — | Longitud mínima (validación nativa del formulario). |
| `name` | `name` | `string` | — | name del input (formularios). |
| `pattern` | `pattern` | `string` | — | Patrón de validación nativo (expresión regular, sin `/`). |
| `pattern-message` | `patternMessage` | `string` | — | Mensaje si el valor no cumple `pattern`. Por defecto: «El formato no es válido». |
| `placeholder` | `placeholder` | `string` | — | Placeholder (con contraste ≥ 4.5:1). |
| `prefix-text` | `prefixText` | `string` | — | Texto fijo antes del valor, dentro del campo (`https://`, `$`). No forma parte del valor. |
| `readonly` | `readonly` | `boolean` | `false` | Solo lectura (p. ej. un enlace para copiar). |
| `required` | `required` | `boolean` | `false` | Obligatorio. |
| `required-message` | `requiredMessage` | `string` | — | Mensaje si el campo es obligatorio y está vacío. Por defecto: «Completa este campo». |
| `size` | `size` | `"md" \| "sm"` | `'md'` | Tamaño del control. |
| `suffix-text` | `suffixText` | `string` | — | Texto fijo después del valor, dentro del campo (`kg`, `.com`, `USD`). No forma parte del valor. |
| `type` | `type` | `string` | `'text'` | Tipo nativo (text, email, search, month, number, password, url…). |
| `validation` | `validation` | `"proactive" \| "reactive"` | — | Cómo se valida. `proactive` (por defecto): tras el primer intento se valida mientras se escribe y el error desaparece en cuanto el valor es correcto. `reactive`: solo al pedirlo (`checkValidity()` o el envío de `sami-form`); el error se queda hasta entonces. Si se omite, se hereda del `sami-form` (o del contenedor con `validation`) más cercano. |
| `value` | `value` | `string` | `''` | Valor. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string` | Se emite al confirmar el cambio (blur / Enter). |
| `samiInput` | `string` | Se emite en cada pulsación. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-text-field')`.

| Método | Firma | Descripción |
|---|---|---|
| `checkValidity` | `checkValidity() => Promise<boolean>` | Valida ahora y muestra el error si lo hay. Devuelve si es válido. |
| `resetValidation` | `resetValidation() => Promise<void>` | Quita el error calculado y vuelve al estado inicial (p. ej. al vaciar el formulario). |
| `selectAll` | `selectAll() => Promise<void>` | Selecciona todo el texto (útil para enlaces). |
| `setFocus` | `setFocus() => Promise<void>` | Enfoca el campo. |

## Slots

| Slot | Contenido |
|---|---|
| `end` | Contenido al final del campo (p. ej. un botón "Copiar"). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ValidationMode`

```ts
export type ValidationMode = 'proactive' | 'reactive';
```

## Usa por dentro

`sami-icon`
