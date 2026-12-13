<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-segmented>` — Control segmentado

**Segmented control** · *Controle segmentado* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-segmented.html

Control segmentado (radiogroup): rangos de fecha, vistas, frecuencias.
Teclado: flechas mueven y seleccionan, Home/End van a los extremos.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `block` | `block` | `boolean` | `false` | Ocupa todo el ancho con segmentos iguales. |
| `icon-only` | `iconOnly` | `boolean` | `false` | Solo iconos (usa `title` como nombre accesible). |
| `label` | `label` | `string` | — | Nombre accesible del grupo (obligatorio si no hay etiqueta visible). |
| `options` | `options` | `SegmentedOption[] \| string` | `[]` | Opciones (array o JSON). |
| `size` | `size` | `"md" \| "sm"` | `'md'` | Tamaño. |
| `value` | `value` | `string` | `''` | Valor seleccionado. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string` | Se emite al seleccionar un valor. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `SegmentedOption`

```ts
export interface SegmentedOption {
  value: string;
  label: string;
  /** Texto largo para lectores de pantalla / tooltip (p. ej. "Últimos 3 meses" para "3M"). */
  title?: string;
  icon?: string;
  disabled?: boolean;
}
```

## Usa por dentro

`sami-icon`
