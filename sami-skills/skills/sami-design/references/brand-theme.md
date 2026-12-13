# Marca y tema completo

Todo se cambia con tokens. Nunca edites `sami.css` ni los estilos de un componente: tus valores van **después** de `sami.css` (al final de tu hoja o en un `<style>` al final de `<head>`).

## Elegir la herramienta

| Quieres cambiar | Usa | Resultado |
|---|---|---|
| Solo el color de marca | `applyBrand(color)` / `brandCss(color)` | Los 8 tokens del acento, claro y oscuro, con contraste comprobado. |
| Marca + neutros + tipografía + radios + densidad + sombras + movimiento | `applyTheme(config)` / `themeCss(config)` | Tema completo; por defecto exporta solo lo que cambia. |
| Que la persona lo ajuste a ojo | `<sami-theme-editor persist="clave" preview>` | Editor en vivo que exporta CSS, JS o JSON. |
| Un bloque concreto (promo, checkout, una app dentro de otra) | `{ selector: '.mi-zona' }` o tokens dentro de `.mi-zona { … }` | Solo cambia dentro de ese bloque. |
| Un color nuevo que no es el acento | Tokens propios `--mi-…` | Ver «Colores propios». |
| Un color concreto de un componente (pie, portada, código, tarjeta de pago) | Tokens de componente (`--sami-footer-bg`, `--sami-hero-overlay`…) | Ver [tokens.md](tokens.md#tokens-de-componentes). |

## Marca

```js
import { applyBrand, brandCss, brandTokens, resetBrand } from '@jersson-arrivasplata-rojas/sami';

applyBrand('#7c3aed');                                        // <style id="sami-brand"> al final de <head>
applyBrand('#e11d48', { selector: '.mi-promo', id: 'mi-promo' }); // solo dentro de .mi-promo
const css = brandCss('#7c3aed');                              // CSS para pegar en tu hoja (claro + oscuro)
const { light, dark } = brandTokens('#7c3aed');               // los valores, por si los necesitas
resetBrand();                                                 // vuelve al azul SAMI (#0652dd / #2f6bea)
```

Los 8 tokens del acento: `--sami-accent`, `-hover`, `-press`, `-ink` (texto sobre el acento), `-text` (texto de acento sobre superficie), `-soft` (fondo suave), `--sami-focus` y `--sami-rail-accent`. Si los escribes a mano, define también los pasos oscuros en `[data-theme="dark"]` **y** en `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { … } }`. Lo más seguro: generar el CSS con `brandCss()` y pegarlo.

HTML sin bundler: `window.sami.applyTheme({ brand: '#7c3aed' })` hace lo mismo (en `window.sami` están `applyTheme`, `themeCss`, `resetTheme` y `restoreTheme`, no `applyBrand`). Sin JavaScript: pega el resultado de `brandCss()` en tu hoja.

## Tema completo

```js
import { applyTheme, themeCss, resetTheme, restoreTheme, THEME_PRESETS } from '@jersson-arrivasplata-rojas/sami';

const tema = {
  brand: '#0f766e',      // acento
  neutral: 'warm',       // 'cool' (SAMI, azulado) | 'neutral' (gris) | 'warm' (cálido)
  ink: '#134e4a',        // opcional: color del texto (calcula principal 7:1, secundario 4.5:1, sutil 3:1)
  font: 'humanist',      // pila CSS o clave: 'sami' | 'system' | 'humanist' | 'rounded' | 'serif' | 'mono'
  fontHeading: 'serif',  // títulos de sitio
  fontSize: 15,          // base en px (SAMI: 14); escala toda la tipografía
  leading: 1.5,
  radius: 12,            // radio medio (SAMI: 10); los demás se escalan
  border: 1,             // grosor de bordes
  shadow: 'soft',        // 'none' | 'soft' | 'default' | 'strong'
  density: 0.9,          // multiplica espacios y alto de controles (SAMI: 1)
  motion: 'fast',        // 'none' | 'fast' | 'default' | 'slow' → --sami-duration-1..3
  success: '#15803d',    // estados: el sólido; texto y fondo suave se calculan
  rail: '#0b2b27',       // fondo de la barra lateral oscura
  tokens: { '--sami-topbar-height': '64px' }, // cualquier otro token
};

applyTheme(tema);                           // <style id="sami-theme">
applyTheme(tema, { selector: '.mi-zona' }); // solo un bloque
const soloCambios = themeCss(tema);         // recomendado: recibe las mejoras de SAMI al actualizar
const completo = themeCss(tema, { full: true }); // fija todos los tokens
applyTheme(THEME_PRESETS.forest);           // presets: sami, warm, forest, graphite, rounded, editorial, compact
resetTheme();
```

El editor:

```html
<sami-theme-editor persist="mi-tema" preview></sami-theme-editor>
<script type="module">
  import { restoreTheme } from '@jersson-arrivasplata-rojas/sami';
  restoreTheme('mi-tema'); // al cargar, vuelve a aplicar lo guardado
</script>
```

Props útiles: `preview` (pantalla de ejemplo clara/oscura), `persist` (clave de `localStorage`), `target` (selector), `live="false"` (solo emite `samiThemeChange` con `{ config, changes, css }`). Métodos `getConfig()`, `getCss(full)`, `reset()`.

## CSP estricta

Si `style-src` no permite `'unsafe-inline'`: genera el CSS con `brandCss()` / `themeCss()` y ponlo en tu hoja, o pasa el nonce: `applyBrand(color, { nonce })`, `applyTheme(tema, { nonce })`.

## Claro / oscuro

- Por defecto sigue `prefers-color-scheme`.
- Se fuerza con `<html data-theme="light|dark">`; `<sami-theme-toggle>` lo alterna y lo recuerda en `localStorage` (`sami-theme`).
- Un bloque puede ir siempre oscuro con `data-theme="dark"` en su contenedor.

## Colores propios (sin romper el sistema)

```css
:root { --mi-teal: #0f766e; --mi-teal-soft: #e6f4f1; }
[data-theme="dark"] { --mi-teal: #2dd4bf; --mi-teal-soft: rgba(45, 212, 191, 0.14); }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { --mi-teal: #2dd4bf; --mi-teal-soft: rgba(45, 212, 191, 0.14); }
}
.mi-etiqueta { background: var(--mi-teal-soft); color: var(--mi-teal); border-radius: var(--sami-radius-full); }
```

1. Prefijo propio (`--mi-…`, `--acme-…`), nunca `--sami-…`.
2. Siempre valor claro y oscuro.
3. Contraste: 4.5:1 texto; 3:1 bordes, iconos y foco. `contrastRatio(a, b)` y `readableInk(fondo)` lo calculan.
4. No cambies el significado de los estados (verde = éxito, rojo = error).
5. Para un segundo acento completo, genera sus pasos con `brandCss()` en un selector.

Velos y sombras con opacidad variable: `rgba(var(--sami-shade-rgb), 0.5)` y `rgba(var(--sami-light-rgb), 0.1)`.

## Barra lateral

`<sami-app-sidebar variant="…">`: `dark` (rail de marca, por defecto), `light`, `muted`, `tinted`, `accent`, `inverse`. Para otro color define `--sami-sidebar-bg`, `-ink`, `-muted`, `-line`, `-hover`, `-active`, `-accent` (ganan a la variante; elige `dark` para fondos oscuros y `light` para claros). Para retocar una variante: `--sami-sidebar-muted-bg: #e2e8f0`.

## Tipografía de marca

```css
:root {
  --sami-font: "Nunito", system-ui, sans-serif;            /* todo el producto */
  --sami-font-heading: "Merriweather", Georgia, serif;     /* solo títulos de hero y secciones */
}
```

Carga tú la fuente (SAMI no descarga ninguna). Mantén una sola familia para la interfaz.

## Logo

En productos hechos con SAMI va **tu** logo: SAMI es la base y no tiene que verse. `<sami-brand>` pinta marca + nombre con las proporciones correctas.
