<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-textarea>` — Área de texto

**Textarea** · *Área de texto* · Categoría: Modales y capas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-textarea.html

Área de texto con etiqueta, ayuda, error y contador opcional de caracteres.
Con `autoResize` crece con el contenido hasta `maxRows`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `auto-resize` | `autoResize` | `boolean` | `false` | Crece con el contenido. |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `error` | `error` | `string` | — | Mensaje de error; activa aria-invalid. |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta la etiqueta visualmente (sigue siendo el nombre accesible). |
| `hint` | `hint` | `string` | — | Texto de ayuda bajo el campo. |
| `label` | `label` | `string` | — | Etiqueta visible. |
| `max-rows` | `maxRows` | `number` | `12` | Filas máximas con autoResize; después aparece scroll. |
| `maxlength` | `maxlength` | `number` | — | Longitud máxima; muestra un contador "n de máx". |
| `name` | `name` | `string` | — | name del campo (formularios). |
| `pattern` | `pattern` | `string` | — | Patrón de validación (expresión regular sin `/`; debe cubrir todo el valor). |
| `pattern-message` | `patternMessage` | `string` | — | Mensaje si el valor no cumple `pattern`. Por defecto: «El formato no es válido». |
| `placeholder` | `placeholder` | `string` | — | Placeholder. |
| `readonly` | `readonly` | `boolean` | `false` | Solo lectura. |
| `required` | `required` | `boolean` | `false` | Obligatorio. |
| `required-message` | `requiredMessage` | `string` | — | Mensaje si el campo es obligatorio y está vacío. Por defecto: «Completa este campo». |
| `rows` | `rows` | `number` | `4` | Filas visibles iniciales. |
| `validation` | `validation` | `"proactive" \| "reactive"` | — | Cómo se valida. `proactive` (por defecto): tras el primer intento se valida mientras se escribe y el error desaparece en cuanto el valor es correcto. `reactive`: solo al pedirlo (`checkValidity()` o el envío de `sami-form`); el error se queda hasta entonces. Si se omite, se hereda del `sami-form` (o del contenedor con `validation`) más cercano. |
| `value` | `value` | `string` | `''` | Valor. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string` | Se emite al confirmar el cambio (blur). |
| `samiInput` | `string` | Se emite en cada pulsación. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-textarea')`.

| Método | Firma | Descripción |
|---|---|---|
| `checkValidity` | `checkValidity() => Promise<boolean>` | Valida ahora y muestra el error si lo hay. Devuelve si es válido. |
| `resetValidation` | `resetValidation() => Promise<void>` | Quita el error calculado y vuelve al estado inicial (p. ej. al vaciar el formulario). |
| `setFocus` | `setFocus() => Promise<void>` | Enfoca el campo. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ValidationMode`

```ts
export type ValidationMode = 'proactive' | 'reactive';
```

## Usa por dentro

`sami-icon`
