<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-breadcrumbs>` — Migas de pan

**Breadcrumbs** · *Trilha de navegação* · Categoría: Diseño y rejilla · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-breadcrumbs.html

Ruta de navegación. El último elemento es la página actual (aria-current="page").
Con más de `maxItems` elementos, los intermedios se pliegan en "…" (se despliegan al pulsar).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `items` | `items` | `BreadcrumbItem[] \| string` | `[]` | Elementos: array o JSON `[{ "label": "Inicio", "href": "/" }, { "label": "Informes" }]`. |
| `label` | `label` | `string` | — | Nombre accesible de la navegación (por defecto «Ruta de navegación»). |
| `max-items` | `maxItems` | `number` | `4` | A partir de cuántos elementos se pliegan los intermedios. |
| `separator` | `separator` | `"arrow" \| "chevron" \| "dot" \| "pipe" \| "slash"` | `'chevron'` | Separador entre elementos. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiNavigate` | `{ item: BreadcrumbItem; originalEvent: MouseEvent; }` | Se emite al pulsar un enlace (cancelable para usar un router propio). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `BreadcrumbItem`

```ts
export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: string;
}
```

## Usa por dentro

`sami-icon`
