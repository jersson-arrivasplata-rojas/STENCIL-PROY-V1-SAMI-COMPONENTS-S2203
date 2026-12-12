# sami-virtual-keyboard



<!-- Auto Generated Below -->


## Overview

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

## Usage

### Html

```html
<!-- Números: escribe en el campo donde está el cursor -->
<sami-text-field id="monto" label="Monto" inputmode="none"></sami-text-field>
<sami-virtual-keyboard layout="numeric" decimal target="monto"></sami-virtual-keyboard>

<!-- Texto: letras con ñ, mayúsculas, números y símbolos -->
<sami-text-field id="usuario" label="Usuario" inputmode="none"></sami-text-field>
<sami-virtual-keyboard target="usuario"></sami-virtual-keyboard>

<!-- Clave alfanumérica con las teclas al azar, sin campo (muestra puntos) -->
<sami-virtual-keyboard id="clave" heading="Clave" shuffle="press" masked maxlength="12"></sami-virtual-keyboard>

<script>
  document.getElementById('clave').addEventListener('samiEnter', e => enviar(e.detail.value));
</script>
```

- `layout`: `text` (por defecto) o `numeric`.
- `shuffle`: `off` (ordenado), `load` o `press`, como `sami-pin-pad`.
- Mayúsculas: una pulsación pone mayúscula a una letra; dos, bloqueo (`aria-pressed`).
- `target`: id de un `input`, un `textarea` o un campo de SAMI. Inserta donde está el cursor, respeta `maxlength` y lanza el evento `input` del campo. Las teclas no le quitan el foco. Con `inputmode="none"` en el campo, el teléfono no abre su propio teclado.
- Sin `target` guarda el texto en `value` y lo muestra (`masked` lo muestra como puntos).
- Eventos: `samiKey` (`{ key }`), `samiInput` (`{ value }`) y `samiEnter`. Métodos: `clear()`, `getValue()` y `reshuffle()`.
- Las teclas llevan `translate="no"`: los traductores automáticos no cambian «y» por «and».
- Tokens: `--sami-vk-key` y `--sami-vk-gap`.



## Properties

| Property    | Attribute   | Description                                                                                                | Type                         | Default     |
| ----------- | ----------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------- | ----------- |
| `decimal`   | `decimal`   | Tecla de separador decimal (solo `numeric`).                                                               | `boolean`                    | `false`     |
| `disabled`  | `disabled`  | Deshabilitado.                                                                                             | `boolean`                    | `false`     |
| `enterKey`  | `enter-key` | Muestra la tecla Intro.                                                                                    | `boolean`                    | `true`      |
| `heading`   | `heading`   | Título visible.                                                                                            | `string`                     | `undefined` |
| `label`     | `label`     | Nombre accesible. Por defecto, el título o «Teclado en pantalla».                                          | `string`                     | `undefined` |
| `layout`    | `layout`    | Teclas: `text` (letras y símbolos) o `numeric` (números).                                                  | `"numeric" \| "text"`        | `'text'`    |
| `masked`    | `masked`    | Sin `target`: muestra lo escrito como puntos (claves).                                                     | `boolean`                    | `false`     |
| `maxlength` | `maxlength` | Máximo de caracteres (además del `maxlength` del campo).                                                   | `number`                     | `undefined` |
| `shuffle`   | `shuffle`   | Orden de las teclas: `off` (ordenadas), `load` (al azar al abrir) o `press` (al azar tras cada pulsación). | `"load" \| "off" \| "press"` | `'off'`     |
| `size`      | `size`      | Tamaño de las teclas.                                                                                      | `"lg" \| "md" \| "sm"`       | `'md'`      |
| `target`    | `target`    | Id del campo en el que escribe. Sin él, guarda el texto en `value` y lo muestra.                           | `string`                     | `undefined` |
| `value`     | `value`     | Texto escrito (sin `target`).                                                                              | `string`                     | `''`        |


## Events

| Event       | Description                                                         | Type                              |
| ----------- | ------------------------------------------------------------------- | --------------------------------- |
| `samiEnter` | Se pulsó Intro (en un `textarea` además escribe un salto de línea). | `CustomEvent<{ value: string; }>` |
| `samiInput` | El texto cambió.                                                    | `CustomEvent<{ value: string; }>` |
| `samiKey`   | Cada tecla pulsada: el carácter o `Backspace`, `Enter`.             | `CustomEvent<{ key: string; }>`   |


## Methods

### `clear() => Promise<void>`

Borra todo el texto.

#### Returns

Type: `Promise<void>`



### `getValue() => Promise<string>`

Texto actual (del campo destino o propio).

#### Returns

Type: `Promise<string>`



### `reshuffle() => Promise<void>`

Vuelve a mezclar las teclas (solo con `shuffle`).

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-virtual-keyboard --> sami-icon
  style sami-virtual-keyboard fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
