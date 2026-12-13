<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-nav-overflow>` — Navegación adaptable

**Adaptive navigation** · *Navegação adaptável* · Categoría: Navegación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-nav-overflow.html

Navegación horizontal «Prioridad+»: muestra los enlaces que caben y mueve
el resto a un menú «Más». Recalcula al cambiar el ancho. El elemento actual
(`value`) y los marcados con `keep` siempre quedan a la vista.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `items` | `items` | `NavOverflowItem[] \| string` | `[]` | Elementos: array o JSON. |
| `label` | `label` | `string` | — | Nombre accesible del `nav`. |
| `more-label` | `moreLabel` | `string` | — | Texto del botón de desborde (por defecto «Más»). |
| `value` | `value` | `string` | — | Id del elemento actual (`aria-current`). |
| `variant` | `variant` | `"pill" \| "underline"` | `'underline'` | Estilo: subrayado (pestañas de sección) o píldora. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiSelect` | `NavOverflowItem` | Clic en un elemento; detalle: el elemento. Cancelable para routers (evita la navegación). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `NavOverflowItem`

```ts
export interface NavOverflowItem {
  id: string;
  label: string;
  href?: string;
  icon?: string;
  /** Contador (p. ej. pendientes). */
  count?: number;
  /** Nunca pasa al menú «Más». */
  keep?: boolean;
}
```

## Usa por dentro

`sami-icon`, `sami-popover`, `sami-menu-item`
