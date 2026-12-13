<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-facts>` — Datos clave

**Key facts** · *Dados principais* · Categoría: Herramientas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-facts.html

Datos clave de un inmueble, producto, curso o evento: «120 m² · 3 dorm. ·
2 baños · 1 estac.». `inline` los pone en una línea, `tiles` en casillas
con icono y `list` como lista de características (clave: valor) en
columnas. Usa `<dl>` para que se lean como pares.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `columns` | `columns` | `number` | `2` | Columnas en `list` (en pantallas anchas). |
| `items` | `items` | `FactItem[] \| string` | `[]` | Datos (array o JSON). |
| `label` | `label` | `string` | — | Nombre accesible del grupo. |
| `variant` | `variant` | `"inline" \| "list" \| "tiles"` | `'inline'` | Presentación. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `FactItem`

```ts
export interface FactItem {
  /** Valor («120 m²», «3»). */
  value: string | number;
  /** Rótulo («dormitorios»). */
  label: string;
  icon?: string;
  /** Aclaración bajo el rótulo (solo en `tiles` y `list`). */
  hint?: string;
}
```

## Usa por dentro

`sami-icon`
