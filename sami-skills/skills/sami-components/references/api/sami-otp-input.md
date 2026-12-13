<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-otp-input>` — Código de verificación

**Verification code** · *Código de verificação* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-otp-input.html

Código de verificación (OTP) en casillas: avanza solo al escribir, Retroceso
vuelve atrás, flechas se mueven y pegar el código completo lo reparte.
Usa autocomplete="one-time-code" para que el móvil sugiera el SMS.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `error` | `error` | `string` | — | Mensaje de error. |
| `hint` | `hint` | `string` | — | Texto de ayuda. |
| `label` | `label` | `string` | — | Etiqueta del grupo. |
| `length` | `length` | `number` | `6` | Número de casillas. |
| `mask` | `mask` | `boolean` | `false` | Oculta los caracteres (como una contraseña). |
| `name` | `name` | `string` | — | name para formularios (input oculto con el código completo). |
| `pattern` | `pattern` | `string` | — | Caracteres permitidos en cada casilla (patrón de UN carácter), p. ej. `[0-9A-F]`. Sustituye al filtro de `type`. |
| `type` | `type` | `"alphanumeric" \| "numeric"` | `'numeric'` | Solo dígitos (teclado numérico en móvil) o alfanumérico. |
| `value` | `value` | `string` | `''` | Valor actual. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiComplete` | `string` | Se emite cuando están todas las casillas; detalle: el código. |
| `samiInput` | `string` | Cada cambio; detalle: el valor parcial. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-otp-input')`.

| Método | Firma | Descripción |
|---|---|---|
| `setFocus` | `setFocus() => Promise<void>` | Enfoca la primera casilla vacía. |

## Usa por dentro

`sami-icon`
