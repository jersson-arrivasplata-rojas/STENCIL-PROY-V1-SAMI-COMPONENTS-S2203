<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-category-nav>` — Navegación por categorías

**Category navigation** · *Navegação por categorias* · Categoría: Viajes y turismo · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-category-nav.html

Navegación por categorías con icono o ilustración: los mosaicos de
«Explora también» o la fila de categorías con icono de los buscadores
(Tours · Guías · Experiencias · Movilidad…).

- `variant="tiles"`: rejilla de mosaicos.
- `variant="tabs"`: fila desplazable con flechas; el elegido se subraya.
- Con `href` en los ítems son enlaces; sin él, botones de una sola opción
  (`aria-pressed`) que emiten `samiChange`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `deselectable` | `deselectable` | `boolean` | `false` | Pulsar la elegida la deselecciona. |
| `items` | `items` | `CategoryItem[] \| string` | `[]` | Categorías (array o JSON). |
| `label` | `label` | `string` | — | Nombre accesible. |
| `min-tile` | `minTile` | `string` | `'120px'` | Ancho mínimo de cada mosaico. |
| `value` | `value` | `string` | — | Elegida. |
| `variant` | `variant` | `"tabs" \| "tiles"` | `'tiles'` | Aspecto. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string` | Al elegir; detalle: valor (vacío si se deselecciona). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `CategoryItem`

```ts
export interface CategoryItem {
  value: string;
  label: string;
  icon?: string;
  /** Imagen o ilustración en lugar del icono. */
  image?: string;
  /** Con `href`, el ítem es un enlace. */
  href?: string;
  /** Número de resultados (se muestra pequeño). */
  count?: number;
  description?: string;
  /** Color del mosaico (fondo suave e icono del tono), para distinguir categorías. */
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}
```

## Usa por dentro

`sami-icon`
