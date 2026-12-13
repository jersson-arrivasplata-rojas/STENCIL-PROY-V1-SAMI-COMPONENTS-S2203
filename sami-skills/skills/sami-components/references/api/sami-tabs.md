<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-tabs>` — Pestañas

**Tabs** · *Abas* · Categoría: Navegación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-tabs.html

Pestañas accesibles (patrón WAI-ARIA Tabs).
Los paneles son hijos con `data-tab="<value>"`; el componente les asigna
role="tabpanel", los enlaza con su pestaña y oculta los inactivos.

Teclado: ← → cambian de pestaña, Inicio/Fin van a la primera/última.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `items` | `items` | `TabItem[] \| string` | `[]` | Pestañas: array o JSON `[{ "value": "resumen", "label": "Resumen" }]`. |
| `label` | `label` | `string` | — | Nombre accesible de la lista de pestañas. |
| `orientation` | `orientation` | `"horizontal" \| "vertical"` | `'horizontal'` | Disposición: pestañas arriba o en columna a la izquierda (ajustes, perfiles). En móvil la vertical pasa a horizontal. |
| `value` | `value` | `string` | — | Pestaña activa. Por defecto, la primera habilitada. |
| `variant` | `variant` | `"line" \| "pill"` | `'line'` | Estilo: subrayado (`line`) o píldora (`pill`). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `string` | Se emite al cambiar de pestaña; el detalle es su value. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Paneles: `<div data-tab="resumen">…</div>`. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `TabItem`

```ts
export interface TabItem {
  value: string;
  label: string;
  icon?: string;
  /** Contador junto a la etiqueta (p. ej. pendientes). */
  badge?: string | number;
  disabled?: boolean;
}
```

## Usa por dentro

`sami-icon`
