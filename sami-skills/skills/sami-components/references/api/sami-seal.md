<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-seal>` — Sello

**Seal** · *Selo de garantia* · Categoría: Sitios de referencia · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-seal.html

Sello circular: una frase alrededor de un anillo y un texto corto al centro
(iniciales, un año, «+18»). Para lemas de marca, certificaciones o «desde
2005» sobre una foto o una tarjeta. Es una imagen SVG con nombre accesible
(la frase y el centro), o decorativo si el texto ya aparece al lado.

- La frase se reparte sola por todo el anillo; termina en « · » para que el
  final se una con el principio.
- `spin` lo hace girar despacio; no gira si el sistema pide reducir el movimiento.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `alt` | `alt` | `string` | — | Nombre accesible; por defecto, la frase y el centro. |
| `decorative` | `decorative` | `boolean` | `false` | Decorativo: oculto a los lectores de pantalla. |
| `label` | `label` | `string` | — | Texto corto al centro: iniciales, año o cifra. |
| `size` | `size` | `number` | `112` | Diámetro en px. |
| `spin` | `spin` | `boolean` | `false` | Gira despacio (se detiene con «reducir movimiento»). |
| `text` | `text` | `string` | `''` | Frase alrededor del anillo (p. ej. «Conciliar es construir paz · Lima»). |
| `variant` | `variant` | `"accent" \| "outline" \| "solid"` | `'solid'` | Colores: `solid` (tinta), `accent` (color de marca) u `outline` (sin fondo). |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido del centro en lugar de `label` (un sami-icon o un logo pequeño). |
