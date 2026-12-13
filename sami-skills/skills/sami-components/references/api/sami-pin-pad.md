<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-pin-pad>` — Teclado de PIN

**PIN pad** · *Teclado de PIN* · Categoría: Herramientas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-pin-pad.html

Teclado para ingresar una clave numérica (PIN), como el de la banca en línea.

- `shuffle="off"` (por defecto): números ordenados, 1-2-3 arriba y 0 abajo.
- `shuffle="load"`: se mezclan al abrir; `shuffle="press"`: tras cada pulsación.
  Quien mire la pantalla o registre dónde se hace clic no puede deducir la clave.
  La mezcla usa `crypto.getRandomValues`.
- La clave se ve como puntos. Nunca se escribe en un atributo ni en el DOM:
  se lee con `getValue()` o en `samiComplete`. `samiInput` solo dice cuántos dígitos hay.
- Con `auto-submit` (por defecto) emite `samiComplete` al llegar a `length`
  dígitos; sin él muestra el botón «Confirmar».
- Teclado físico (dígitos, Retroceso, Esc, Enter) con el foco dentro, salvo `keyboard="false"`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `auto-submit` | `autoSubmit` | `boolean` | `true` | Emite `samiComplete` al completar la clave; si es `false`, muestra «Confirmar». |
| `description` | `description` | `string` | — | Texto de ayuda bajo el título. |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado (p. ej. mientras se valida). |
| `error` | `error` | `string` | — | Mensaje de error (clave incorrecta…). Se anuncia y borra la clave escrita. |
| `heading` | `heading` | `string` | — | Título visible («Ingresa tu clave de internet»). |
| `keyboard` | `keyboard` | `boolean` | `true` | Acepta el teclado físico cuando el foco está dentro. |
| `label` | `label` | `string` | — | Nombre accesible del grupo. Por defecto, el título o «Clave». |
| `length` | `length` | `number` | `4` | Cantidad de dígitos (4 a 12). |
| `revealable` | `revealable` | `boolean` | `false` | Botón para ver u ocultar la clave. |
| `shuffle` | `shuffle` | `"load" \| "off" \| "press"` | `'off'` | Orden de los números: `off` (ordenados), `load` (al azar al abrir) o `press` (al azar tras cada pulsación). |
| `size` | `size` | `"lg" \| "md" \| "sm"` | `'md'` | Tamaño de las teclas. |
| `submit-label` | `submitLabel` | `string` | — | Texto del botón de confirmar. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiComplete` | `{ value: string; }` | Clave completa (con `auto-submit`) o al pulsar «Confirmar». |
| `samiInput` | `{ length: number; complete: boolean; }` | Al escribir o borrar: solo la cantidad de dígitos, nunca la clave. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-pin-pad')`.

| Método | Firma | Descripción |
|---|---|---|
| `clear` | `clear() => Promise<void>` | Borra la clave escrita (y el error). |
| `getValue` | `getValue() => Promise<string>` | La clave escrita (úsala y descártala: no la guardes). |
| `reshuffle` | `reshuffle() => Promise<void>` | Vuelve a mezclar los números (solo con `shuffle`). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `PinPadShuffle`

```ts
export type PinPadShuffle = 'off' | 'load' | 'press';
```

## Usa por dentro

`sami-icon`, `sami-button`
