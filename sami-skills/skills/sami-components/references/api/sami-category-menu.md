<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-category-menu>` — Menú de categorías

**Category menu** · *Menu de categorias* · Categoría: Navegación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-category-menu.html

Menú de categorías para tiendas y catálogos: un botón abre un panel con la lista de
categorías a la izquierda y, a la derecha, los grupos de enlaces de la categoría
activa en columnas («Por marca», «Por resolución»…). La categoría cambia al pasar el
ratón, con el foco o con las flechas. En pantallas estrechas ocupa la pantalla y se
navega por niveles (lista → categoría → volver).

Dentro de `sami-navbar` se usa con la propiedad `categories`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `anchor` | `anchor` | `string` | — | Elemento al que se alinea el panel (selector; primero se busca entre los ancestros). Por defecto, la cabecera que lo contiene. |
| `breakpoint` | `breakpoint` | `number` | `1024` | Ancho (px) por debajo del cual el panel ocupa la pantalla y se navega por niveles. |
| `columns` | `columns` | `number` | `4` | Columnas de grupos en el panel. |
| `items` | `items` | `CategoryMenuItem[] \| string` | `[]` | Categorías (array o JSON). |
| `label` | `label` | `string` | — | Texto del botón (por defecto «Categorías»). |
| `open` | `open` | `boolean` | `false` | Panel abierto. |
| `value` | `value` | `string` | — | Categoría activa (su `id`). Por defecto, la primera. |
| `variant` | `variant` | `"ghost" \| "primary" \| "secondary"` | `'primary'` | Estilo del botón. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiSelect` | `CategoryMenuSelect` | Se emite al elegir un enlace o una categoría sin grupos. Con `preventDefault()` no se navega. |
| `samiToggle` | `boolean` | Se emite al abrir o cerrar; el detalle es el nuevo estado. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-category-menu')`.

| Método | Firma | Descripción |
|---|---|---|
| `hide` | `hide() => Promise<void>` | Cierra el panel (el foco vuelve al botón si estaba dentro). |
| `show` | `show() => Promise<void>` | Abre el panel. |
| `toggle` | `toggle() => Promise<void>` | Abre o cierra el panel. |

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

### `CategoryMenuSelect`

```ts
export interface CategoryMenuSelect {
  category: string;
  label: string;
  href?: string;
}
```

## Usa por dentro

`sami-icon`
