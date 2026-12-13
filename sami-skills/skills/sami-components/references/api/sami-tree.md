<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-tree>` — Árbol

**Tree** · *Árvore* · Categoría: Listas y árboles · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-tree.html

Árbol navegable (carpetas, categorías, organigrama). Patrón treeview de ARIA:
↑↓ recorren, → abre o entra, ← cierra o sube al padre, Inicio/Fin,
Intro/Espacio eligen, * abre los hermanos, y teclear salta por la inicial.

- `checkable`: casillas con estado mixto en los padres (Espacio marca).
  `checked` lista las hojas marcadas.
- `filterable`: buscador que deja los nodos que coinciden y sus padres.
- Nodos `lazy`: al abrirlos se emite `samiLoad`; la app asigna sus hijos.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `checkable` | `checkable` | `boolean` | `false` | Casillas de verificación (selección múltiple con estado mixto). |
| `checked` | `checked` | `string \| string[]` | `[]` | Ids de las hojas marcadas (`checkable`): array o JSON. |
| `expanded` | `expanded` | `string \| string[]` | `[]` | Ids de los nodos abiertos. |
| `filter-placeholder` | `filterPlaceholder` | `string` | — | Texto del buscador. |
| `filterable` | `filterable` | `boolean` | `false` | Buscador sobre el árbol. |
| `guides` | `guides` | `boolean` | `true` | Líneas guía de cada nivel. |
| `items` | `items` | `TreeItem[] \| string` | `[]` | Nodos: array o JSON `[{ "id": "a", "label": "A", "children": [...] }]`. |
| `label` | `label` | `string` | — | Nombre accesible del árbol. |
| `selected` | `selected` | `string` | `''` | Id del nodo elegido. |
| `variant` | `variant` | `"default" \| "files"` | `'default'` | `files`: iconos de carpeta y archivo cuando el nodo no trae icono. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiCheck` | `string[]` | Cambió la selección por casillas; detalle: ids de las hojas marcadas. |
| `samiLoad` | `TreeItem` | Se abrió un nodo `lazy` sin hijos: cárgalos y asígnalos en `items`. |
| `samiSelect` | `TreeItem` | Se eligió un nodo. |
| `samiToggle` | `{ id: string; expanded: boolean; }` | Se abrió o cerró un nodo. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `TreeItem`

```ts
export interface TreeItem {
  id: string;
  label: string;
  icon?: string;
  /** Texto secundario a la derecha (tamaño, fecha…). */
  meta?: string;
  /** Contador. */
  badge?: number;
  disabled?: boolean;
  children?: TreeItem[];
  /** Tiene hijos que se cargan al abrirlo (`samiLoad`): asigna después `children`. */
  lazy?: boolean;
}
```

## Usa por dentro

`sami-icon`, `sami-spinner`
