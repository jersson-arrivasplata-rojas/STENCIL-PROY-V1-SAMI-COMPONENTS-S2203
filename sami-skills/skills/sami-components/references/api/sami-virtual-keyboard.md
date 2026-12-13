<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-virtual-keyboard>` — Teclado en pantalla

**On-screen keyboard** · *Teclado na tela* · Categoría: Herramientas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-virtual-keyboard.html

Teclado en pantalla, con números o con texto:

- `layout="text"`: letras QWERTY con ñ, mayúsculas (una pulsación: una letra;
  dos: bloqueo), página de números y símbolos, espacio e Intro.
- `layout="numeric"`: 1-2-3 arriba y 0 abajo, con separador decimal si `decimal`.
- `shuffle="load"` o `"press"` cambia las teclas de lugar (al abrir o tras cada
  pulsación), como en la banca en línea; `off` (por defecto) las deja ordenadas.
- Con `target="id"` escribe en ese campo (`input`, `textarea` o un campo de SAMI)
  donde está el cursor y lanza su evento `input`. Para que el teléfono no abra su
  propio teclado, pon `inputmode="none"` en el campo. Sin `target`, muestra lo
  escrito (con puntos si `masked`).
- Las teclas no quitan el foco al campo.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `decimal` | `decimal` | `boolean` | `false` | Tecla de separador decimal (solo `numeric`). |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `enter-key` | `enterKey` | `boolean` | `true` | Muestra la tecla Intro. |
| `heading` | `heading` | `string` | — | Título visible. |
| `label` | `label` | `string` | — | Nombre accesible. Por defecto, el título o «Teclado en pantalla». |
| `layout` | `layout` | `"numeric" \| "text"` | `'text'` | Teclas: `text` (letras y símbolos) o `numeric` (números). |
| `masked` | `masked` | `boolean` | `false` | Sin `target`: muestra lo escrito como puntos (claves). |
| `maxlength` | `maxlength` | `number` | — | Máximo de caracteres (además del `maxlength` del campo). |
| `shuffle` | `shuffle` | `"load" \| "off" \| "press"` | `'off'` | Orden de las teclas: `off` (ordenadas), `load` (al azar al abrir) o `press` (al azar tras cada pulsación). |
| `size` | `size` | `"lg" \| "md" \| "sm"` | `'md'` | Tamaño de las teclas. |
| `target` | `target` | `string` | — | Id del campo en el que escribe. Sin él, guarda el texto en `value` y lo muestra. |
| `value` | `value` | `string` | `''` | Texto escrito (sin `target`). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiEnter` | `{ value: string; }` | Se pulsó Intro (en un `textarea` además escribe un salto de línea). |
| `samiInput` | `{ value: string; }` | El texto cambió. |
| `samiKey` | `{ key: string; }` | Cada tecla pulsada: el carácter o `Backspace`, `Enter`. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-virtual-keyboard')`.

| Método | Firma | Descripción |
|---|---|---|
| `clear` | `clear() => Promise<void>` | Borra todo el texto. |
| `getValue` | `getValue() => Promise<string>` | Texto actual (del campo destino o propio). |
| `reshuffle` | `reshuffle() => Promise<void>` | Vuelve a mezclar las teclas (solo con `shuffle`). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `VirtualKeyboardLayout`

```ts
export type VirtualKeyboardLayout = 'text' | 'numeric';
```

### `VirtualKeyboardShuffle`

```ts
export type VirtualKeyboardShuffle = 'off' | 'load' | 'press';
```

## Usa por dentro

`sami-icon`
