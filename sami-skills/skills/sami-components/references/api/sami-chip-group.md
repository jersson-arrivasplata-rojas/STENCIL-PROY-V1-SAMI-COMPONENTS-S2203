<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-chip-group>` — Grupo de chips

**Chip group** · *Grupo de chips* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-chip-group.html

Chips de filtro que se activan y desactivan (botones con aria-pressed).
Con `multiple` se combinan; sin él, uno a la vez (y se puede desmarcar).

Para valores que escribe el usuario (correos, etiquetas) usa sami-chips-input.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `label` | `label` | `string` | — | Nombre accesible del grupo. |
| `multiple` | `multiple` | `boolean` | `false` | Permite varias activas. |
| `options` | `options` | `(string \| ChipOption)[] \| string` | `[]` | Opciones: array o JSON `[{ "value": "a", "label": "A", "count": 12 }]`. |
| `show-label` | `showLabel` | `boolean` | `false` | Muestra el nombre como título visible. |
| `size` | `size` | `"md" \| "sm"` | `'md'` | Tamaño. |
| `value` | `value` | `string \| string[]` | `''` | Valor: string, o array/JSON con `multiple`. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string \| string[]` | Se emite al cambiar: string, o string[] con `multiple`. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ChipOption`

```ts
export interface ChipOption {
  value: string;
  label: string;
  /** Recuento junto al texto (p. ej. resultados por filtro). */
  count?: number;
  icon?: string;
  disabled?: boolean;
}
```

## Usa por dentro

`sami-icon`
