<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-transfer>` — Lista de transferencia

**Transfer list** · *Lista de transferência* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-transfer.html

Lista de transferencia: dos listas y flechas para pasar elementos de una a otra
(permisos de un rol, miembros de un equipo, columnas visibles de un informe).

Se marcan casillas y se pulsa la flecha; doble clic pasa un elemento suelto.
Cada lista tiene «seleccionar todo», contador y filtro sin acentos. El valor
es la lista de la derecha, en el orden en que se añadió.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `disabled` | `disabled` | `boolean` | `false` | Desactiva todo el campo. |
| `error` | `error` | `string` | — | Mensaje de error (también marca el campo como inválido). |
| `filterable` | `filterable` | `boolean` | `true` | Muestra un filtro encima de cada lista. |
| `height` | `height` | `string` | `'280px'` | Altura de cada lista (CSS). |
| `hint` | `hint` | `string` | — | Texto de ayuda bajo las listas. |
| `label` | `label` | `string` | — | Nombre del campo (título visible encima de las dos listas). |
| `name` | `name` | `string` | — | Nombre para formularios nativos: añade un campo oculto por valor elegido. |
| `options` | `options` | `(string \| TransferOption)[] \| string` | `[]` | Opciones: array o JSON `[{ "value": "a", "label": "A", "description": "…" }]`, o textos sueltos. |
| `source-label` | `sourceLabel` | `string` | — | Título de la lista de la izquierda. Por defecto «Disponibles». |
| `target-label` | `targetLabel` | `string` | — | Título de la lista de la derecha. Por defecto «Elegidos». |
| `value` | `value` | `string \| string[]` | `[]` | Valores de la lista de la derecha: array o JSON. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string[]` | Se emite al pasar elementos: la lista de la derecha completa. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `TransferOption`

```ts
export interface TransferOption {
  value: string;
  label: string;
  /** Segunda línea (correo, código, descripción corta). */
  description?: string;
  disabled?: boolean;
}
```

## Usa por dentro

`sami-icon`, `sami-button`
