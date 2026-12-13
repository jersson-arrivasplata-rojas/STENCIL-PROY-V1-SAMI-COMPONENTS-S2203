<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-anatomy>` — Anatomía de un nombre

**Name anatomy** · *Anatomia de um nome* · Categoría: Sitios de referencia · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-anatomy.html

Anatomía de un nombre o código: cada parte en su caja con lo que significa
debajo. Para convenciones de nombres (repositorios, SKU, números de serie,
códigos de pedido, matrículas) o para explicar un formato («AAAA-MM-DD»).
Es una lista ordenada: el lector de pantalla lee «ANGULAR, Framework»… y
el nombre completo va en el nombre accesible.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `label` | `label` | `string` | — | Nombre accesible; por defecto, «Partes de» y el nombre completo. |
| `segments` | `segments` | `AnatomySegment[] \| string` | `[]` | Partes: array o JSON `[{ "text": "ANGULAR", "caption": "Framework", "tone": "strong" }]`. |
| `separator` | `separator` | `string` | `'-'` | Separador que se dibuja entre las partes (vacío = ninguno). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `AnatomySegment`

```ts
export interface AnatomySegment {
  /** Parte del nombre o código («ANGULAR», «V1», «22»). */
  text: string;
  /** Qué significa («Framework», «Versión», «Año»). */
  caption?: string;
  /** `strong` (relleno de tinta), `accent` (color de marca) o `default`. */
  tone?: 'default' | 'strong' | 'accent';
}
```
