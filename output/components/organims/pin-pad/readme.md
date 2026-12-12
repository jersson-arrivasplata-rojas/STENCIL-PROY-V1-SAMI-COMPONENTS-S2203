# sami-pin-pad



<!-- Auto Generated Below -->


## Overview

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

## Usage

### Html

```html
<!-- Ordenado (1-2-3 arriba, 0 abajo) -->
<sami-pin-pad heading="Clave de internet" length="6"></sami-pin-pad>

<!-- Como en la banca en línea: los números cambian de lugar tras cada dígito -->
<sami-pin-pad id="pin" heading="Clave de la tarjeta" length="4" shuffle="press" auto-submit="false" revealable></sami-pin-pad>

<script>
  const pin = document.getElementById('pin');
  pin.addEventListener('samiComplete', async e => {
    const ok = await validarEnElServidor(e.detail.value); // envíala y no la guardes
    if (ok) pin.clear();
    else pin.error = 'Clave incorrecta. Inténtalo de nuevo.'; // borra lo escrito y lo anuncia
  });
</script>
```

- `shuffle`: `off` (ordenado, por defecto), `load` (al azar al abrir) o `press` (al azar tras cada dígito). Mezcla con `crypto.getRandomValues`; `reshuffle()` vuelve a mezclar.
- La clave no se escribe en atributos ni en el DOM: llega en `samiComplete` o con `getValue()`. `samiInput` solo da `{ length, complete }`.
- `auto-submit` (por defecto) emite `samiComplete` al llegar a `length` (4 a 12); con `auto-submit="false"` aparece «Confirmar» (`submit-label`).
- `revealable` añade el botón para ver la clave; `disabled` mientras validas.
- Teclado físico con el foco dentro (dígitos, Retroceso, Esc, Enter); `keyboard="false"` lo desactiva. Con teclado aleatorio la tecla física no se resalta en pantalla (delataría su posición).
- Tokens: `--sami-pin-key` (alto de tecla), `--sami-pin-gap`, `--sami-pin-dot`.
- La seguridad real la da el servidor (intentos limitados, cifrado). El teclado aleatorio solo dificulta deducir la clave mirando la pantalla o registrando clics.



## Properties

| Property      | Attribute      | Description                                                                                                 | Type                         | Default     |
| ------------- | -------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------- | ----------- |
| `autoSubmit`  | `auto-submit`  | Emite `samiComplete` al completar la clave; si es `false`, muestra «Confirmar».                             | `boolean`                    | `true`      |
| `description` | `description`  | Texto de ayuda bajo el título.                                                                              | `string`                     | `undefined` |
| `disabled`    | `disabled`     | Deshabilitado (p. ej. mientras se valida).                                                                  | `boolean`                    | `false`     |
| `error`       | `error`        | Mensaje de error (clave incorrecta…). Se anuncia y borra la clave escrita.                                  | `string`                     | `undefined` |
| `heading`     | `heading`      | Título visible («Ingresa tu clave de internet»).                                                            | `string`                     | `undefined` |
| `keyboard`    | `keyboard`     | Acepta el teclado físico cuando el foco está dentro.                                                        | `boolean`                    | `true`      |
| `label`       | `label`        | Nombre accesible del grupo. Por defecto, el título o «Clave».                                               | `string`                     | `undefined` |
| `length`      | `length`       | Cantidad de dígitos (4 a 12).                                                                               | `number`                     | `4`         |
| `revealable`  | `revealable`   | Botón para ver u ocultar la clave.                                                                          | `boolean`                    | `false`     |
| `shuffle`     | `shuffle`      | Orden de los números: `off` (ordenados), `load` (al azar al abrir) o `press` (al azar tras cada pulsación). | `"load" \| "off" \| "press"` | `'off'`     |
| `size`        | `size`         | Tamaño de las teclas.                                                                                       | `"lg" \| "md" \| "sm"`       | `'md'`      |
| `submitLabel` | `submit-label` | Texto del botón de confirmar.                                                                               | `string`                     | `undefined` |


## Events

| Event          | Description                                                        | Type                                                  |
| -------------- | ------------------------------------------------------------------ | ----------------------------------------------------- |
| `samiComplete` | Clave completa (con `auto-submit`) o al pulsar «Confirmar».        | `CustomEvent<{ value: string; }>`                     |
| `samiInput`    | Al escribir o borrar: solo la cantidad de dígitos, nunca la clave. | `CustomEvent<{ length: number; complete: boolean; }>` |


## Methods

### `clear() => Promise<void>`

Borra la clave escrita (y el error).

#### Returns

Type: `Promise<void>`



### `getValue() => Promise<string>`

La clave escrita (úsala y descártala: no la guardes).

#### Returns

Type: `Promise<string>`



### `reshuffle() => Promise<void>`

Vuelve a mezclar los números (solo con `shuffle`).

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-pin-pad --> sami-icon
  sami-pin-pad --> sami-button
  sami-button --> sami-icon
  style sami-pin-pad fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
