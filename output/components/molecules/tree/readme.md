# sami-tree



<!-- Auto Generated Below -->


## Overview

Árbol navegable (carpetas, categorías, organigrama). Patrón treeview de ARIA:
↑↓ recorren, → abre o entra, ← cierra o sube al padre, Inicio/Fin,
Intro/Espacio eligen, * abre los hermanos, y teclear salta por la inicial.

- `checkable`: casillas con estado mixto en los padres (Espacio marca).
  `checked` lista las hojas marcadas.
- `filterable`: buscador que deja los nodos que coinciden y sus padres.
- Nodos `lazy`: al abrirlos se emite `samiLoad`; la app asigna sus hijos.

## Properties

| Property            | Attribute            | Description                                                             | Type                   | Default     |
| ------------------- | -------------------- | ----------------------------------------------------------------------- | ---------------------- | ----------- |
| `checkable`         | `checkable`          | Casillas de verificación (selección múltiple con estado mixto).         | `boolean`              | `false`     |
| `checked`           | `checked`            | Ids de las hojas marcadas (`checkable`): array o JSON.                  | `string \| string[]`   | `[]`        |
| `expanded`          | `expanded`           | Ids de los nodos abiertos.                                              | `string \| string[]`   | `[]`        |
| `filterPlaceholder` | `filter-placeholder` | Texto del buscador.                                                     | `string`               | `undefined` |
| `filterable`        | `filterable`         | Buscador sobre el árbol.                                                | `boolean`              | `false`     |
| `guides`            | `guides`             | Líneas guía de cada nivel.                                              | `boolean`              | `true`      |
| `items`             | `items`              | Nodos: array o JSON `[{ "id": "a", "label": "A", "children": [...] }]`. | `TreeItem[] \| string` | `[]`        |
| `label`             | `label`              | Nombre accesible del árbol.                                             | `string`               | `undefined` |
| `selected`          | `selected`           | Id del nodo elegido.                                                    | `string`               | `''`        |
| `variant`           | `variant`            | `files`: iconos de carpeta y archivo cuando el nodo no trae icono.      | `"default" \| "files"` | `'default'` |


## Events

| Event        | Description                                                           | Type                                              |
| ------------ | --------------------------------------------------------------------- | ------------------------------------------------- |
| `samiCheck`  | Cambió la selección por casillas; detalle: ids de las hojas marcadas. | `CustomEvent<string[]>`                           |
| `samiLoad`   | Se abrió un nodo `lazy` sin hijos: cárgalos y asígnalos en `items`.   | `CustomEvent<TreeItem>`                           |
| `samiSelect` | Se eligió un nodo.                                                    | `CustomEvent<TreeItem>`                           |
| `samiToggle` | Se abrió o cerró un nodo.                                             | `CustomEvent<{ id: string; expanded: boolean; }>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-spinner](../../atoms/spinner)

### Graph
```mermaid
graph TD;
  sami-tree --> sami-icon
  sami-tree --> sami-spinner
  style sami-tree fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
