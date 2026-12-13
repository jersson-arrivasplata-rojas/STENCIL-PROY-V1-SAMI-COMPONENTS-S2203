<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-navbar>` — Barra de navegación

**Navbar** · *Barra de navegação* · Categoría: Navegación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-navbar.html

Barra de navegación para sitios y portales (para la app con rail lateral
usa sami-app-shell + sami-topbar). Marca, enlaces con submenús y acciones;
por debajo de `expand` los enlaces pasan a un panel lateral con su botón.

Para tiendas: `categories` añade el botón «Categorías» con su panel (sami-category-menu),
el slot `search` deja un buscador junto a la marca y `layout="stacked"` pasa los enlaces
a una segunda fila. En pantallas estrechas el buscador baja a su propia fila y los botones
de `actions` con icono muestran solo el icono.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `brand` | `brand` | `string` | `''` | Nombre de la marca (también nombre accesible del enlace de inicio). |
| `brand-href` | `brandHref` | `string` | `'/'` | Destino del enlace de la marca. |
| `categories` | `categories` | `CategoryMenuItem[] \| string` | — | Categorías de la tienda: añade el botón «Categorías» antes de la marca (ver sami-category-menu). |
| `categories-label` | `categoriesLabel` | `string` | — | Texto del botón de categorías. |
| `expand` | `expand` | `"always" \| "lg" \| "md" \| "sm"` | `'md'` | Desde qué ancho se ven los enlaces en la barra (por debajo, menú en panel). |
| `items` | `items` | `NavbarLink[] \| string` | `[]` | Enlaces: array o JSON. |
| `label` | `label` | `string` | — | Nombre accesible del `nav`. |
| `layout` | `layout` | `"inline" \| "stacked"` | `'inline'` | `inline`: marca, enlaces y acciones en una fila. `stacked`: los enlaces van en una segunda fila. |
| `logo` | `logo` | `string` | — | Logo (URL de imagen); decorativo, el nombre va en `brand`. |
| `sticky` | `sticky` | `boolean` | `false` | Queda fija arriba al desplazar. |
| `translucent` | `translucent` | `boolean` | `false` | Fondo translúcido con desenfoque (sobre portadas con imagen). |
| `variant` | `variant` | `"inverse" \| "surface"` | `'surface'` | Superficie normal o invertida (oscura). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Slots

| Slot | Contenido |
|---|---|
| `actions` | Botones a la derecha (iniciar sesión, CTA). Se ven siempre. |
| `brand` | Marca propia (sustituye a `brand`/`logo`). |
| `search` | Buscador entre la marca y las acciones (ocupa el espacio libre). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `CategoryMenuItem`

```ts
export interface CategoryMenuItem {
  /** Identificador (por defecto, la etiqueta). */
  id?: string;
  label: string;
  icon?: string;
  /** Página de la categoría: «Ver todo» en el panel, o el destino si no tiene grupos. */
  href?: string;
  /** Frase bajo el título del panel. */
  description?: string;
  groups?: CategoryMenuGroup[];
}
```

### `NavbarLink`

```ts
export interface NavbarLink {
  label: string;
  href?: string;
  /** Página actual. */
  current?: boolean;
  /** Submenú. Con `group` o `mega` se muestra como megamenú en columnas. */
  children?: NavbarSublink[];
  /** Fuerza el megamenú (panel ancho en columnas) aunque no haya grupos. */
  mega?: boolean;
}
```

## Usa por dentro

`sami-popover`, `sami-icon`, `sami-menu-item`, `sami-category-menu`, `sami-drawer`
