<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-nav>` — Navegación lateral

**Side navigation** · *Navegação lateral* · Categoría: Navegación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-nav.html

Navegación lateral agrupada: secciones, ítems con icono y contador,
subgrupos plegables (aria-expanded) y filtro "Ir a una página".
El grupo que contiene el ítem activo se abre solo; aria-current="page" en el activo.
Pensada para el rail oscuro de <sami-app-shell> (tokens --sami-rail-*);
`variant="light"` la adapta a una barra lateral clara sobre la superficie.
`collapsed` la reduce a iconos: cada ítem muestra su nombre en un tooltip y los
subgrupos se abren en un menú lateral (sami-popover placement="right-start").
- `indicator="bar"` marca el activo con una barra a la izquierda (sin relleno).
- Grupos con `collapsible: true` pliegan su lista desde el título.
- `scrollspy` marca solo el enlace a la sección visible (`href="#id"`) al
  desplazarse por la página, para sitios de una página o índices.
- `remember` conserva la barra al cambiar de página (sitios de varias páginas HTML):
  la página nueva abre con la barra en el mismo scroll y el foco en el enlace activo.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `collapsed` | `collapsed` | `boolean` | `false` | Solo iconos (barra lateral contraída). El contenedor decide el ancho (~64 px). |
| `data` | `data` | `NavGroup[] \| string` | `[]` | Grupos de navegación (array o JSON). |
| `filterable` | `filterable` | `boolean` | `false` | Muestra el filtro de páginas. |
| `indicator` | `indicator` | `"bar" \| "fill"` | `'fill'` | Cómo se marca el ítem activo: fill (fondo tintado) o bar (barra a la izquierda y texto en negrita). |
| `label` | `label` | `string` | — | Nombre accesible del <nav>. |
| `remember` | `remember` | `string` | — | Conserva la barra al pasar a otra página con un enlace del menú: la página nueva abre con la barra en el mismo scroll, el enlace activo a la vista y el foco en él. El valor es la clave en sessionStorage (vacío: `sami-nav`). Ver `rememberNav()`. |
| `scrollspy` | `scrollspy` | `boolean` | `false` | Marca como activo el enlace `#id` de la sección visible al desplazarse. |
| `spy-offset` | `spyOffset` | `number` | `120` | Distancia en px desde arriba a la que una sección pasa a ser la actual (alto de la cabecera fija + margen). |
| `variant` | `variant` | `"light" \| "rail"` | `'rail'` | rail: fondo oscuro de la app (por defecto). light: barra lateral clara. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiNavigate` | `{ item: NavItem; originalEvent: MouseEvent; }` | Se emite al activar un ítem (útil en SPA: haz preventDefault y navega). |
| `samiSpyChange` | `{ href: string; item: NavItem; }` | Con `scrollspy`, al cambiar la sección actual. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `NavGroup`

```ts
export interface NavGroup {
  heading?: string;
  items: NavItem[];
  /** El título abre y cierra el grupo (botón con aria-expanded). */
  collapsible?: boolean;
  /** Empieza cerrado (solo con `collapsible`; se abre solo si contiene el ítem activo). */
  collapsed?: boolean;
}
```

### `NavItem`

```ts
export interface NavItem {
  label: string;
  href?: string;
  icon?: string;
  badge?: string | number;
  badgeTone?: Tone;
  active?: boolean;
  external?: boolean;
  children?: NavItem[];
}
```

## Usa por dentro

`sami-tooltip`, `sami-icon`, `sami-popover`, `sami-menu-item`
