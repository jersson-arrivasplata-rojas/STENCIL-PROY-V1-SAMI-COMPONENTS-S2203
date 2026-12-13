<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-rating-breakdown>` — Resumen de reseñas

**Review summary** · *Resumo das avaliações* · Categoría: Gráficos e indicadores · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-rating-breakdown.html

Resumen de reseñas: la media grande, cuántas hay, el reparto por
estrellas (barras 5 → 1) y la media de cada aspecto (limpieza, ubicación,
relación calidad-precio…). Cada barra tiene su texto para lectores de pantalla.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `average` | `average` | `number` | — | Media general (se calcula del reparto si falta). |
| `categories` | `categories` | `RatingCategory[] \| string` | `[]` | Medias por aspecto (array o JSON). |
| `distribution` | `distribution` | `number \| number[] \| string` | `{}` | Reparto: `{ "5": 820, "4": 120, "3": 30, "2": 8, "1": 4 }` o, como lista, de 5 a 1 estrellas: `[820, 120, 30, 8, 4]` (objeto, array o JSON). |
| `heading` | `heading` | `string` | — | Título (por defecto, «Reseñas»). |
| `scale` | `scale` | `number` | `5` | Escala de las medias (5 o 10). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `RatingCategory`

```ts
export interface RatingCategory {
  label: string;
  /** Media de la categoría (sobre `scale`). */
  value: number;
  icon?: string;
}
```

## Usa por dentro

`sami-icon`
