<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-promo-code>` — Código de descuento

**Promo code** · *Código de desconto* · Categoría: Carrito, precios y pagos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-promo-code.html

Campo de cupón o código de descuento: escribir, «Aplicar», comprobando,
aplicado (con quitar) o error. Con `validate` (función que devuelve
`{ ok, message }` o una promesa) el componente resuelve solo; sin ella,
el código se acepta y la página escucha `samiApply`.
`collapsed` lo esconde tras el enlace «¿Tienes un cupón?».

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `apply-label` | `applyLabel` | `string` | — | Texto del botón. |
| `collapsed` | `collapsed` | `boolean` | `false` | Oculto tras un enlace hasta que se pulsa. |
| `label` | `label` | `string` | — | Etiqueta del campo. |
| `message` | `message` | `string` | — | Mensaje de éxito o de error. |
| `pattern` | `pattern` | `string` | — | Formato del código (expresión regular sin `/`), p. ej. `[A-Z0-9]{6,12}`. Se comprueba antes de `validate`. |
| `pattern-message` | `patternMessage` | `string` | — | Mensaje si el código no cumple `pattern`. |
| `placeholder` | `placeholder` | `string` | — | Texto de ejemplo. |
| `status` | `status` | `"applied" \| "error" \| "idle" \| "loading"` | `'idle'` | Estado. |
| `uppercase` | `uppercase` | `boolean` | `true` | Convierte el código a mayúsculas al escribir. |
| — (solo JS) | `validate` | `(code: string) => PromoResult \| Promise<PromoResult>` | — | Valida el código: `(code) => ({ ok, message })` o una promesa. |
| `value` | `value` | `string` | `''` | Código (el aplicado, si `status="applied"`). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiApply` | `{ code: string; }` | Al aplicar un código válido (o al pulsar «Aplicar» si no hay `validate`). |
| `samiRemove` | `{ code: string; }` | Al quitar el código aplicado. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-promo-code')`.

| Método | Firma | Descripción |
|---|---|---|
| `clear` | `clear() => Promise<void>` | Quita el código aplicado. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `PromoResult`

```ts
export interface PromoResult {
  ok: boolean;
  /** Texto bajo el campo («−S/ 10.00 en tu pedido» o el motivo del rechazo). */
  message?: string;
}
```

## Usa por dentro

`sami-icon`, `sami-button`
