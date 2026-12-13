<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-hero>` — Portada (hero)

**Hero** · *Capa (hero)* · Categoría: Secciones de sitio web · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-hero.html

Portada de un sitio o de una página de servicio: antetítulo, título (h1),
descripción, acciones, cifras y una imagen. Tres disposiciones: `split`
(texto e imagen lado a lado), `cover` (imagen de fondo con velo) y `center`.
Colores y medidas en tokens: --sami-hero-overlay, --sami-hero-min-height.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `description` | `description` | `string` | — | Texto de apoyo. |
| `eyebrow` | `eyebrow` | `string` | — | Antetítulo («Consultoría», «Ingeniería industrial»). |
| `heading` | `heading` | `string` | `''` | Título principal. |
| `image` | `image` | `string` | — | Imagen (URL): lateral en `split`, de fondo en `cover`. |
| `image-alt` | `imageAlt` | `string` | `''` | Texto alternativo de la imagen en `split` (en `cover` es decorativa). |
| `layout` | `layout` | `"center" \| "cover" \| "split"` | `'split'` | Disposición. |
| `level` | `level` | `1 \| 2` | `1` | Nivel del título: 1 en la portada, 2 si va dentro de una página. |
| `stats` | `stats` | `HeroStat[] \| string` | `[]` | Cifras bajo las acciones: array o JSON `[{ "value": "+120", "label": "Proyectos" }]`. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido extra bajo la descripción. |
| `actions` | Botones o enlaces (la acción principal primero). |
| `media` | Sustituye a la imagen en `split` (vídeo, carrusel, terminal…). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `HeroStat`

```ts
export interface HeroStat {
  /** Cifra destacada («+120», «15 años»). */
  value: string;
  /** Qué mide. */
  label: string;
}
```
