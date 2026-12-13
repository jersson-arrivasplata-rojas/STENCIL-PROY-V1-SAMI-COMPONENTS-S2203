<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-password-field>` — Campo de contraseña

**Password field** · *Campo de senha* · Categoría: Diseño y rejilla · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-password-field.html

Contraseña con botón mostrar/ocultar, medidor de fuerza y lista de
requisitos que se van marcando al escribir. El medidor es orientativo:
valida siempre en el servidor.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `autocomplete` | `autocomplete` | `"current-password" \| "new-password"` | `'new-password'` | `new-password` (alta o cambio, por defecto) o `current-password` (inicio de sesión: sin medidor). |
| `disabled` | `disabled` | `boolean` | `false` | Desactiva el campo y el botón mostrar. |
| `error` | `error` | `string` | — | Mensaje de error (marca el campo como inválido). |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta la etiqueta visualmente (sigue disponible para lectores de pantalla). |
| `hint` | `hint` | `string` | — | Ayuda bajo el campo. |
| `label` | `label` | `string` | `''` | Etiqueta visible (y nombre accesible). |
| `max-length` | `maxLength` | `number` | `128` | Longitud máxima admitida (evita cargas enormes hacia el servidor). |
| `min-length` | `minLength` | `number` | `8` | Longitud mínima (regla por defecto). |
| `name` | `name` | `string` | — | Nombre del campo en el formulario. |
| `pattern` | `pattern` | `string` | — | Patrón de validación (expresión regular sin `/`; debe cubrir todo el valor). |
| `pattern-message` | `patternMessage` | `string` | — | Mensaje si el valor no cumple `pattern`. Por defecto: «El formato no es válido». |
| `placeholder` | `placeholder` | `string` | — | Texto de ejemplo dentro del campo. |
| `required` | `required` | `boolean` | `false` | Campo obligatorio. |
| `required-message` | `requiredMessage` | `string` | — | Mensaje si el campo es obligatorio y está vacío. Por defecto: «Completa este campo». |
| `rules` | `rules` | `RuleDef[] \| string` | — | Requisitos propios: `[{ id, label, pattern?, min? }]` (array o JSON). Por defecto: longitud mínima, mayúsculas y minúsculas, un número. `[]` los oculta. |
| `show-strength` | `showStrength` | `boolean` | `true` | Muestra el medidor de fuerza (solo con `new-password`). |
| `validation` | `validation` | `"proactive" \| "reactive"` | — | Cómo se valida. `proactive` (por defecto): tras el primer intento se valida mientras se escribe y el error desaparece en cuanto el valor es correcto. `reactive`: solo al pedirlo (`checkValidity()` o el envío de `sami-form`); el error se queda hasta entonces. Si se omite, se hereda del `sami-form` (o del contenedor con `validation`) más cercano. |
| `value` | `value` | `string` | `''` | Contraseña actual. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string` | Al confirmar el valor (salir del campo); detalle: valor. |
| `samiInput` | `string` | En cada pulsación; detalle: valor actual. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-password-field')`.

| Método | Firma | Descripción |
|---|---|---|
| `checkValidity` | `checkValidity() => Promise<boolean>` | Valida ahora y muestra el error si lo hay. Devuelve si es válido. |
| `isValid` | `isValid() => Promise<boolean>` | ¿Cumple todos los requisitos? |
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
