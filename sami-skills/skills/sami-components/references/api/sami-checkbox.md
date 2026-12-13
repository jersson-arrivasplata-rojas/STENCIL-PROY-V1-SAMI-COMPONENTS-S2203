<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-checkbox>` — Casilla de verificación

**Checkbox** · *Caixa de seleção* · Categoría: Botones · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-checkbox.html

Casilla de verificación sobre un <input type="checkbox"> nativo: funciona en
formularios, con teclado (Espacio) y con lectores de pantalla.
Admite estado indeterminado para "seleccionar todo".

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `checked` | `checked` | `boolean` | `false` | Marcada. |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitada. |
| `error` | `error` | `string` | — | Mensaje de error; activa aria-invalid. |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta el texto visualmente (sigue siendo el nombre accesible), p. ej. en tablas. |
| `hint` | `hint` | `string` | — | Texto secundario bajo la etiqueta. |
| `indeterminate` | `indeterminate` | `boolean` | `false` | Estado mixto (algunos hijos marcados). Se limpia al hacer clic. |
| `label` | `label` | `string` | — | Texto de la casilla. |
| `name` | `name` | `string` | — | name del input (formularios). |
| `required` | `required` | `boolean` | `false` | Obligatoria. |
| `required-message` | `requiredMessage` | `string` | — | Mensaje si el campo es obligatorio y está vacío. Por defecto: «Marca esta casilla para continuar». |
| `validation` | `validation` | `"proactive" \| "reactive"` | — | Cómo se valida. `proactive` (por defecto): tras el primer intento, el error desaparece en cuanto el valor es correcto. `reactive`: solo al pedirlo (`checkValidity()` o el envío de `sami-form`); el error se queda hasta entonces. Si se omite, se hereda del `sami-form` (o del contenedor con `validation`) más cercano. |
| `value` | `value` | `string` | `'on'` | value enviado con el formulario cuando está marcada. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `boolean` | Se emite al cambiar; el detalle es el nuevo estado. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-checkbox')`.

| Método | Firma | Descripción |
|---|---|---|
| `checkValidity` | `checkValidity() => Promise<boolean>` | Valida ahora y muestra el error si lo hay. Devuelve si es válido. |
| `resetValidation` | `resetValidation() => Promise<void>` | Quita el error calculado y vuelve al estado inicial. |
| `setFocus` | `setFocus() => Promise<void>` | Enfoca la casilla. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ValidationMode`

```ts
export type ValidationMode = 'proactive' | 'reactive';
```

## Usa por dentro

`sami-icon`
