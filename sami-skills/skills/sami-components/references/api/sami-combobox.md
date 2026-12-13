<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-combobox>` — Combobox

**Combobox** · *Combobox* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-combobox.html

Select con búsqueda (patrón combobox ARIA 1.2): se escribe para filtrar,
flechas para recorrer, Enter para elegir y Esc para cerrar. Con `multiple`
las elecciones se muestran como chips y Retroceso quita la última.

Úsalo cuando la lista pasa de ~10 opciones o se elige más de una; para
listas cortas un sami-select nativo es más rápido en móvil.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `clearable` | `clearable` | `boolean` | `false` | Muestra un botón para vaciar la selección. |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `error` | `error` | `string` | — | Mensaje de error; activa aria-invalid. |
| `hide-label` | `hideLabel` | `boolean` | `false` | Oculta la etiqueta visualmente (sigue siendo el nombre accesible). |
| `hint` | `hint` | `string` | — | Texto de ayuda. |
| `label` | `label` | `string` | — | Etiqueta visible. |
| `max` | `max` | `number` | `0` | Límite de elecciones con `multiple` (0 = sin límite). |
| `multiple` | `multiple` | `boolean` | `false` | Permite elegir varias opciones. |
| `name` | `name` | `string` | — | name para formularios: se envía un input oculto por valor. |
| `options` | `options` | `(string \| ComboboxOption)[] \| string` | `[]` | Opciones: array o JSON. Acepta strings o `{ value, label, hint, group, disabled }`. |
| `placeholder` | `placeholder` | `string` | — | Texto cuando no hay nada elegido. |
| `required` | `required` | `boolean` | `false` | Obligatorio. |
| `size` | `size` | `"md" \| "sm"` | `'md'` | Tamaño. |
| `value` | `value` | `string \| string[]` | `''` | Valor: string, o array/JSON de strings con `multiple`. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string \| string[]` | Se emite al cambiar la selección: string, o string[] con `multiple`. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ComboboxOption`

```ts
export interface ComboboxOption {
  value: string;
  label: string;
  /** Texto secundario en la lista. */
  hint?: string;
  /** Agrupa opciones bajo un encabezado. */
  group?: string;
  disabled?: boolean;
}
```

## Usa por dentro

`sami-icon`
