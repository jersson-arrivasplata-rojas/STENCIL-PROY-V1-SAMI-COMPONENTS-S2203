<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-scrollspy>` — Índice de la página

**Page index** · *Índice da página* · Categoría: Navegación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-scrollspy.html

Índice «En esta página» que marca la sección visible mientras se lee.
Construye la lista a partir de los títulos con `id` del contenido
(`target` + `headings`) o de `items`. Clic: desplazamiento suave (salvo
movimiento reducido), foco en el título y hash en la URL.

`variant="compact"`: una barra con «Índice · sección actual» que despliega
la lista (catálogos y páginas largas en móvil); con `sticky` queda fija
arriba mientras se lee.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `active` | `active` | `string` | — | Id de la sección actual. |
| `headings` | `headings` | `string` | `'h2[id], h3[id]'` | Títulos que forman el índice (dentro de `target`). |
| `items` | `items` | `ScrollspyItem[] \| string` | — | Lista propia en lugar de leer títulos: array o JSON. |
| `label` | `label` | `string` | — | Título del índice (por defecto «En esta página»). |
| `offset` | `offset` | `number` | `96` | Distancia desde arriba (px) a la que una sección pasa a ser la actual: alto de la barra fija + margen. |
| `sticky` | `sticky` | `boolean` | `false` | Fija la barra arriba al desplazarse (`top` con `--sami-spy-top`). |
| `target` | `target` | `string` | — | Selector del contenedor del contenido (si tiene scroll propio, se vigila ese scroll). Por defecto, el documento. |
| `variant` | `variant` | `"compact" \| "list"` | `'list'` | `list` (índice lateral) o `compact` (barra con la sección actual que despliega el índice). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiActivate` | `string` | Cambio de sección actual; detalle: id. |

## Slots

| Slot | Contenido |
|---|---|
| `actions` | A la derecha de la barra compacta (p. ej. «Descargar PDF»). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ScrollspyItem`

```ts
export interface ScrollspyItem {
  /** Id de la sección destino. */
  id: string;
  label: string;
  /** Nivel de sangría (2 = h2, 3 = h3). */
  level?: number;
}
```

## Usa por dentro

`sami-icon`
