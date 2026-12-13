<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-list-group>` — Grupo de lista

**List group** · *Grupo de lista* · Categoría: Listas y árboles · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-list-group.html

Lista de elementos con el mismo formato: ajustes, bandejas, selección de
opciones con descripción. Cuatro modos:

- `static`: solo lectura.
- `action`: cada fila es un botón o enlace; `value` marca la actual.
- `single` / `multiple`: radios o casillas nativos dentro de un `fieldset`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `dense` | `dense` | `boolean` | `false` | Filas más bajas. |
| `flush` | `flush` | `boolean` | `false` | Sin borde exterior ni esquinas: para meter dentro de una tarjeta o panel. |
| `items` | `items` | `ListGroupItem[] \| string` | `[]` | Elementos: array o JSON. |
| `label` | `label` | `string` | — | Nombre accesible (leyenda en los modos de elección). |
| `mode` | `mode` | `"action" \| "multiple" \| "single" \| "static"` | `'static'` | Comportamiento de las filas. |
| `name` | `name` | `string` | — | Nombre del grupo de radios/casillas en formularios. |
| `numbered` | `numbered` | `boolean` | `false` | Numera las filas (lista ordenada). |
| `show-label` | `showLabel` | `boolean` | `false` | Muestra la leyenda en pantalla (modos de elección). |
| `value` | `value` | `string \| string[]` | — | Elegido: id (`action`, `single`) o lista de ids (`multiple`, array o JSON). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string \| string[]` | Cambio de selección en `single`/`multiple`; detalle: id o lista de ids. |
| `samiSelect` | `ListGroupItem` | Fila pulsada en modo `action`; detalle: el elemento. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ListGroupItem`

```ts
export interface ListGroupItem {
  id: string;
  label: string;
  /** Segunda línea. */
  description?: string;
  /** Dato a la derecha (fecha, importe, contador). */
  meta?: string;
  icon?: string;
  /** Nombre para un avatar con iniciales (o `avatarSrc`). */
  avatar?: string;
  avatarSrc?: string;
  /** Texto de una insignia a la derecha. */
  badge?: string;
  badgeTone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
  /** Enlace (modo `action`). */
  href?: string;
  disabled?: boolean;
}
```

## Usa por dentro

`sami-avatar`, `sami-icon`, `sami-badge`
