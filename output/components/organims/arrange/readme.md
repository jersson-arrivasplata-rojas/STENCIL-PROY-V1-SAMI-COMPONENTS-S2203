# sami-arrange



<!-- Auto Generated Below -->


## Overview

Área ordenable: cualquier componente o bloque que pongas dentro (tarjetas,
paneles, gráficos, menús, secciones) se puede mover arrastrándolo cuando el
área está en modo edición. Fuera de ese modo el diseño queda fijo.

- Cada hijo directo es un elemento. Su id sale de `data-arrange-id` (o `id`).
- `data-arrange-label` le da un nombre para el lector de pantalla.
- `data-arrange-lock` lo deja fijo aunque el área esté en edición.
- `data-arrange-span="2"`, `"3"` o `"full"` ocupa varias columnas en `layout="grid"`
  (2 desde 560 px de ancho del área y 3 desde 840 px; en pantallas estrechas, una).
- Con `storage-key` el orden se guarda en el navegador y se restaura al volver.
- Con `group` se puede pasar elementos entre áreas del mismo grupo (p. ej.
  «arriba», «cuerpo» y «abajo»).

Teclado (en edición): Tab hasta el elemento, Espacio para levantarlo,
flechas para moverlo, Espacio para soltarlo y Esc para cancelar.

## Properties

| Property     | Attribute     | Description                                                                                         | Type                                   | Default                 |
| ------------ | ------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------- | ----------------------- |
| `editing`    | `editing`     | Modo edición: los elementos se pueden arrastrar. Sin él, el diseño queda fijo.                      | `boolean`                              | `false`                 |
| `gap`        | `gap`         | Separación entre elementos.                                                                         | `string`                               | `'var(--sami-space-4)'` |
| `group`      | `group`       | Áreas con el mismo grupo intercambian elementos.                                                    | `string`                               | `undefined`             |
| `label`      | `label`       | Nombre accesible del área.                                                                          | `string`                               | `undefined`             |
| `layout`     | `layout`      | Disposición: `stack` (columna), `row` (fila que se parte), `grid` (rejilla) o `none` (solo ordena). | `"grid" \| "none" \| "row" \| "stack"` | `'stack'`               |
| `minColumn`  | `min-column`  | Ancho mínimo de columna en `grid`.                                                                  | `string`                               | `'280px'`               |
| `storageKey` | `storage-key` | Guarda el orden en el navegador con esta clave (vacío: no se guarda).                               | `string`                               | `undefined`             |


## Events

| Event            | Description                                             | Type                         |
| ---------------- | ------------------------------------------------------- | ---------------------------- |
| `samiChange`     | Al soltar un elemento en otra posición.                 | `CustomEvent<ArrangeChange>` |
| `samiEditChange` | Al entrar o salir del modo edición; detalle: `editing`. | `CustomEvent<boolean>`       |


## Methods

### `getOrder() => Promise<string[]>`

Orden actual (ids).

#### Returns

Type: `Promise<string[]>`



### `move(id: string, to: number) => Promise<void>`

Mueve el elemento `id` a la posición `to`.

#### Parameters

| Name | Type     | Description |
| ---- | -------- | ----------- |
| `id` | `string` |             |
| `to` | `number` |             |

#### Returns

Type: `Promise<void>`



### `reset() => Promise<void>`

Vuelve al orden original del HTML y borra el guardado.

#### Returns

Type: `Promise<void>`



### `setOrder(ids: string[]) => Promise<void>`

Aplica un orden (ids desconocidos se ignoran; los que falten quedan al final).

#### Parameters

| Name  | Type       | Description |
| ----- | ---------- | ----------- |
| `ids` | `string[]` |             |

#### Returns

Type: `Promise<void>`




----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
