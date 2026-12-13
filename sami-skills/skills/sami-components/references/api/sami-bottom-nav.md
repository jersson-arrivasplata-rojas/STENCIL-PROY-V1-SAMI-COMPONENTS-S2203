<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-bottom-nav>` — Navegación inferior

**Bottom navigation** · *Navegação inferior* · Categoría: Navegación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-bottom-nav.html

Barra de navegación inferior para móvil (3–5 destinos principales).
Fija al pie, respeta la zona segura del iPhone y marca la página actual con
aria-current. Por defecto solo se ve por debajo de `breakpoint`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `active` | `active` | `string` | — | href del destino actual. |
| `always` | `always` | `boolean` | `false` | Visible siempre (no solo en móvil). |
| `items` | `items` | `BottomNavItem[] \| string` | `[]` | Destinos: array o JSON `[{ "label": "Inicio", "icon": "home", "href": "#/" }]`. |
| `label` | `label` | `string` | — | Nombre accesible. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiNavigate` | `BottomNavItem` | Al pulsar un destino; detalle: el destino. Cancelable para routers propios. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `BottomNavItem`

```ts
export interface BottomNavItem {
  label: string;
  icon: string;
  href: string;
  /** Recuento (p. ej. mensajes sin leer). */
  badge?: number;
}
```

## Usa por dentro

`sami-icon`
