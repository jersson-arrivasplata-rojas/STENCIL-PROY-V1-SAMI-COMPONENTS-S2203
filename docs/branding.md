# Marca y tokens

La identidad de SAMI es sobria: **un solo acento azul**, superficies neutras,
una familia tipográfica y movimiento breve. Así los datos y las acciones
importantes destacan sin ruido. La galería (`demo/components.html`, sección
*Marca y diseño*) muestra todo esto en vivo, con los valores reales.

## Logo

- Isotipo: `src/demo/img/sami-mark.svg`. Nombre: **SAMI Components**.
- Espacio libre alrededor: al menos la mitad del ancho del isotipo.
- Tamaño mínimo: 24 px en pantalla; por debajo, usa solo el nombre.
- No lo deformes, rotes, sombrees ni cambies sus colores.
- En tus productos usa **tu** logo: SAMI es la base, no tiene que verse.

## Colores

Cada color es un token (variable CSS) con un valor para el tema claro y otro
para el oscuro (`src/global/tokens.scss`). El oscuro tiene sus propios pasos:
no es una inversión. Los componentes **nunca** usan colores sueltos.

| Grupo | Tokens |
|---|---|
| Acento (marca) | `--sami-accent`, `-hover`, `-press`, `-ink`, `-text`, `-soft`, `--sami-focus`, `--sami-rail-accent` |
| Superficies | `--sami-bg`, `--sami-surface`, `--sami-surface-2`, `--sami-surface-3`, `--sami-overlay` |
| Tinta y líneas | `--sami-ink`, `--sami-ink-2`, `--sami-muted`, `--sami-subtle`, `--sami-line`, `--sami-line-strong` |
| Estados | `--sami-{success,warning,danger,info}`, `-soft`, `-solid` |
| Barra lateral | `--sami-rail-bg`, `--sami-rail-ink`, `--sami-rail-muted`, `--sami-rail-accent` |
| Gráficos | `--sami-series-1` … `--sami-series-8` (orden fijo, validado para daltonismo) |

Acento SAMI: `#0652dd` (claro) y `#2f6bea` (oscuro).

## Cambiar el color de marca en todo el sistema

Todo el sistema toma el acento de ocho variables. `applyBrand()` las calcula
desde un solo color, para el tema claro y el oscuro, y comprueba el contraste
(texto ≥ 4.5:1, foco y acento oscuro ≥ 3:1). Devuelve hexadecimales y `rgba()`
con comas, sin `color-mix()`: funciona igual en navegadores antiguos.

```js
import { applyBrand, brandCss, brandTokens, resetBrand } from '@jersson-arrivasplata-rojas/sami';

applyBrand('#7c3aed');            // <style id="sami-brand"> al final de <head>
const css = brandCss('#7c3aed');  // o el CSS, para pegarlo en tu hoja
const { light, dark } = brandTokens('#7c3aed');
resetBrand();                     // vuelve al azul SAMI
```

Con CSP estricta (sin `'unsafe-inline'` en `style-src`) usa `brandCss()` en tu
hoja de estilos, o `applyBrand(color, { nonce })`.

Solo CSS, después de `sami.css`:

```css
:root {
  --sami-accent: #7c3aed;
  --sami-accent-hover: #6d33d1;
  --sami-accent-press: #5e2cb4;
  --sami-accent-ink: #ffffff;
  --sami-accent-text: #7c3aed;
  --sami-accent-soft: #f2ebfd;
  --sami-focus: #7c3aed;
  --sami-rail-accent: #be9df6;
}
/* y los pasos oscuros en [data-theme="dark"] y @media (prefers-color-scheme: dark) */
```

## Tema completo de la interfaz

El color de marca es solo una parte del tema. `<sami-theme-editor>` (y las
funciones de `utils/theme`) cambian a la vez los tokens de colores, grises,
estados, barra lateral, tipografía, tamaño de letra, interlineado, radios,
grosor de bordes, sombras, densidad y velocidad de las animaciones. En
«Avanzado» acepta cualquier otro token de SAMI, uno por línea
(`--sami-topbar-height: 64px;`). Cada cambio se aplica en vivo a toda la
página.

```html
<sami-theme-editor persist="mi-tema" preview></sami-theme-editor>
```

- `preview`: muestra al lado una pantalla de ejemplo (barra lateral, campos,
  botones, estados, aviso y tarjeta) que se puede ver en claro u oscuro.
- `persist`: clave de `localStorage` donde se guarda el tema; al recargar,
  `restoreTheme('mi-tema')` lo vuelve a aplicar.
- `target`: selector al que se aplica (por defecto `:root`; `.mi-zona` para
  probarlo solo en un bloque).
- `live="false"`: no lo aplica, solo emite `samiThemeChange`
  (`{ config, changes, css }`).
- Métodos `getConfig()`, `getCss(full)` y `reset()`.

Al final, el editor exporta el resultado en CSS, JavaScript o JSON:

- **Solo lo que cambiaste:** sobrescribe únicamente esos tokens. Lo demás
  sigue con los valores de SAMI y recibe sus mejoras al actualizar la librería.
  Es la opción recomendada.
- **Tema completo:** escribe todos los tokens que controla el editor, para
  fijar el aspecto aunque SAMI cambie sus valores por defecto.

Cómo aplicarlo: pega el CSS **después** de `sami.css` (al final de tu hoja o en
un `<style>` al final de `<head>`). Desde JavaScript:

```js
import { applyTheme, themeCss, resetTheme, THEME_PRESETS } from '@jersson-arrivasplata-rojas/sami';

const tema = { brand: '#0f766e', neutral: 'warm', ink: '#134e4a', font: 'humanist', radius: 12, density: 0.9, motion: 'fast' };
applyTheme(tema);                               // <style id="sami-theme"> al final de <head>
applyTheme(tema, { selector: '.mi-zona' });     // solo dentro de .mi-zona
const css = themeCss(tema);                     // solo los cambios
const todo = themeCss(tema, { full: true });    // todos los tokens
applyTheme(THEME_PRESETS.forest);               // un tema de partida
resetTheme();                                   // vuelve a SAMI
```

Los colores de estado (éxito, aviso, error, información, crítico y experimental) y de marca pasan por el mismo cálculo que `applyBrand()`
(pasos claros y oscuros con contraste comprobado). Con CSP estricta usa
`themeCss()` en tu hoja o `applyTheme(tema, { nonce })`. `motion` acepta `none`, `fast`, `default` o `slow` y cambia
`--sami-duration-1..3`. `ink` fija el color del texto además de los que trae cada
fondo: de él salen el texto principal (contraste 7:1), el secundario y el apagado
(4,5:1) y el sutil (3:1), y en modo oscuro se usa una versión clara del mismo tono.
Sin `ink`, el texto es el del fondo elegido (`THEME_INKS[neutral]`); `inkTokens(color, neutral)`
devuelve esos tokens. La galería lo muestra en «Tema completo de la
interfaz» (`demo/components-marca.html#sami-docs-uitheme`).

## Botones y colores propios sin romper el diseño

No edites los estilos de SAMI. Crea una clase tuya y redefine en ella los
tokens: solo cambia lo que está dentro de esa clase, y las actualizaciones de
SAMI no pisan tus cambios.

```js
applyBrand('#e11d48', { selector: '.mi-promo', id: 'mi-promo' });
```

```html
<div class="mi-promo">
  <sami-button variant="primary" label="Comprar ahora"></sami-button>
</div>
```

Para un color nuevo que no es el acento:

```css
:root { --mi-teal: #0f766e; --mi-teal-soft: #e6f4f1; }
[data-theme="dark"] { --mi-teal: #2dd4bf; --mi-teal-soft: rgba(45, 212, 191, 0.14); }
.mi-etiqueta { background: var(--mi-teal-soft); color: var(--mi-teal); border-radius: var(--sami-radius-full); }
```

Reglas:

1. Usa tu propio prefijo (`--mi-…`) para no chocar con `--sami-…`.
2. Define siempre el valor claro y el oscuro.
3. Contraste: 4.5:1 para texto; 3:1 para bordes, iconos y foco.
4. No cambies el significado de los estados (verde = éxito, rojo = error).
5. Para un acento nuevo, genera todos sus pasos con `brandCss()`.

## Tipografía, espacios, radios, sombras y movimiento

| Escala | Tokens |
|---|---|
| Texto | `--sami-text-xs` 12 · `sm` 13 · `base` 14 · `md` 16 · `lg` 18 · `xl` 22 · `2xl` 26 · `3xl` 32 px |
| Espacios (base 4) | `--sami-space-1` 4 … `--sami-space-16` 64 px |
| Radios | `--sami-radius-xs` 4 · `sm` 6 · `md` 10 · `lg` 14 · `full` |
| Sombras | `--sami-shadow-1`, `-2`, `-pop`, `-modal` |
| Movimiento | `--sami-duration-1/2/3` (120/180/240 ms), `--sami-ease-out` |

Fuente: `"Inter var", "Inter", system-ui, …` — Inter no se descarga; si no está
instalada se usa la del sistema.

## Iconos

Trazo de 2 px sobre 24 × 24, derivados de [Lucide](https://lucide.dev) (ISC).
Añade los tuyos con `registerIcons({ nombre: '<path d="…"/>' })` e indica su
licencia en [credits.md](credits.md).

## Colores propios de algunos componentes

Algunos componentes tienen colores que no son de marca: los degradados de la tarjeta de pago, el tema del bloque de código, el pie del sitio o el velo de la portada. Ninguno va escrito dentro del componente: todos son tokens en `src/global/component-tokens.scss` y se cambian igual que el acento.

```css
:root {
  --sami-pcard-blue-start: #0b3d91;  /* sami-payment-card variant="blue" */
  --sami-pcard-blue-end: #3a7bd5;
  --sami-code-bg: #111827;           /* sami-code-snippet */
  --sami-footer-bg: #1b1b2f;         /* sami-site-footer */
  --sami-hero-overlay: rgba(0, 0, 0, 0.5); /* sami-hero layout="cover" */
}
```

La lista completa, con bordes, radios y tipografía, está en [Personalizar y extender](customization.md).
