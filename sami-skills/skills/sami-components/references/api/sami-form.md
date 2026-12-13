<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-form>` — Formulario

**Form** · *Formulário* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-form.html

Formulario. Al enviarlo valida sus campos SAMI (`checkValidity()`), marca en rojo
los que tienen error y enfoca el primero.

`validation` fija cómo se comportan sus campos tras ese primer intento:
- `proactive` (por defecto): el error desaparece solo en cuanto el valor es correcto;
- `reactive`: el error se queda hasta volver a enviar.

Con `action`, si todo es válido se envía como un formulario normal; sin `action`
solo emite `samiSubmit` (para enviarlo por código).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `validation` | `validation` | `"proactive" \| "reactive"` | `'proactive'` | Cómo validan sus campos tras el primer envío: `proactive` (al escribir) o `reactive` (solo al enviar). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiInvalid` | `{ count: number; }` | Al enviar con errores: cuántos campos no son válidos. |
| `samiSubmit` | `FormSubmitDetail` | Al enviar: si es válido y los valores por `name`. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-form')`.

| Método | Firma | Descripción |
|---|---|---|
| `getValues` | `getValues() => Promise<Record<string, string \| string[]>>` | Valores del formulario por `name`. |
| `resetValidation` | `resetValidation() => Promise<void>` | Quita los errores calculados de todos los campos (p. ej. al vaciar el formulario). |
| `validate` | `validate() => Promise<boolean>` | Valida todos los campos, marca los errores y enfoca el primero. Devuelve si todo es válido. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | The default slot |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ValidationMode`

```ts
export type ValidationMode = 'proactive' | 'reactive';
```

### `FormSubmitDetail`

```ts
export interface FormSubmitDetail {
  /** Todos los campos son válidos. */
  valid: boolean;
  /** Valores por `name` (un nombre repetido da una lista). */
  values: Record<string, string | string[]>;
}
```
