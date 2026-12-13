<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-facet>` — Grupo de filtros

**Filter group** · *Grupo de filtros* · Categoría: Búsqueda y filtros · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-facet.html

Grupo de filtros plegable para un panel de «Filtros avanzados»: título,
opciones con su número de resultados («Tours y excursiones (18)») y
«Ver más» cuando hay muchas. Casillas (`multiple`) o una sola opción.
Las opciones con 0 resultados se atenúan.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `collapsed` | `collapsed` | `boolean` | `false` | Plegado. |
| `collapsible` | `collapsible` | `boolean` | `true` | Se puede plegar. |
| `heading` | `heading` | `string` | — | **Obligatoria.** Título del grupo. |
| `hide-counts` | `hideCounts` | `boolean` | `false` | Oculta los recuentos. |
| `icon` | `icon` | `string` | — | Icono junto al título. |
| `limit` | `limit` | `number` | `5` | Opciones visibles antes de «Ver más» (0 = todas). |
| `multiple` | `multiple` | `boolean` | `true` | Varias opciones (casillas) o una (radio). |
| `options` | `options` | `FacetOption[] \| string` | `[]` | Opciones (array o JSON). |
| `value` | `value` | `string \| string[]` | `[]` | Valores elegidos (array, JSON o separados por comas). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string[]` | Al cambiar; detalle: valores elegidos. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-facet')`.

| Método | Firma | Descripción |
|---|---|---|
| `clear` | `clear() => Promise<void>` | Quita todo lo elegido. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `FacetOption`

```ts
export interface FacetOption {
  value: string;
  label: string;
  /** Resultados que quedarían con esta opción. */
  count?: number;
  icon?: string;
  disabled?: boolean;
}
```

## Usa por dentro

`sami-icon`
