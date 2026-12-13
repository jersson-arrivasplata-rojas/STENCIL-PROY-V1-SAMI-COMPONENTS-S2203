# Personalizar y extender

SAMI se adapta a tu marca sin tocar la librería. Todo el aspecto sale de variables CSS (tokens), y los componentes ofrecen puntos de extensión para iconos, textos y formatos.

## Estilos desde un solo lugar

Ningún componente lleva colores, bordes ni tamaños de letra fijos: todos leen tokens. Si cambias un token en `:root`, cambia en toda la página. Si lo cambias en un bloque, cambia solo dentro de ese bloque.

| Archivo | Qué contiene |
|---|---|
| `src/global/tokens.scss` | Acento, superficies, tinta, líneas, estados, radios, espacios, sombras, movimiento, capas, series de gráficos y tipografía. Tema claro y oscuro. |
| `src/global/component-tokens.scss` | Colores propios de algunos componentes: tarjeta de pago, bloque de código, favoritos, mapa, reproductor, comprobante, barra invertida, portada (`sami-hero`) y pie del sitio (`sami-site-footer`). |

Los dos archivos van dentro de `sami.css`. Para cambiar valores no hace falta compilar nada: carga tu hoja después de `sami.css`.

```css
/* tu-tema.css */
:root {
  /* Tipografía */
  --sami-font: "Nunito", system-ui, sans-serif;
  --sami-font-heading: "Merriweather", Georgia, serif; /* títulos de hero y secciones */
  --sami-text-base: 15px;

  /* Bordes y radios */
  --sami-border-width: 2px;
  --sami-radius-sm: 2px;
  --sami-radius-md: 4px;
  --sami-radius-lg: 6px;

  /* Colores de componentes */
  --sami-pcard-blue-start: #0b3d91;
  --sami-pcard-blue-end: #3a7bd5;
  --sami-footer-bg: #1b1b2f;
  --sami-hero-overlay: rgba(0, 0, 0, 0.5);
}

/* Solo un bloque */
.zona-promo {
  --sami-accent: #b45309;
  --sami-accent-hover: #92400e;
  --sami-accent-soft: #fef3c7;
}
```

Para el color de marca usa `applyBrand('#0f766e')`. Calcula los ocho tokens del acento para el tema claro y el oscuro, con el contraste comprobado. Ver [Marca y tokens](branding.md).

### Tokens más usados

- **Tipografía:**
  - `--sami-font`, `--sami-font-heading`, `--sami-font-mono`;
  - tamaños `--sami-text-3xs` (10 px) … `--sami-text-3xl` (32 px).
- **Bordes:**
  - `--sami-border-width`, `--sami-line`, `--sami-line-strong`;
  - radios `--sami-radius-xs` … `--sami-radius-full`.
- **Sombras y velos:**
  - `--sami-shadow-1`, `--sami-shadow-2`, `--sami-shadow-pop`, `--sami-shadow-modal`;
  - `--sami-shade-rgb` y `--sami-light-rgb` son canales `r, g, b` y se usan como `rgba(var(--sami-shade-rgb), 0.2)`.
- **Tarjeta de pago:**
  - degradados `--sami-pcard-{blue,dark,green,violet}-{start,end}`;
  - `--sami-pcard-stripe`, `--sami-pcard-sign-1`, `--sami-pcard-sign-2`.
- **Código:** `--sami-code-bg`, `--sami-code-ink`, `--sami-code-keyword`, `--sami-code-string`…
- **Barra lateral:** `--sami-sidebar-bg`, `-ink`, `-muted`, `-line`, `-hover`, `-active`, `-accent`, `-input`, `-badge`, `-link` (color propio) y los fondos de las variantes `--sami-sidebar-{muted,tinted,accent,inverse}-bg`.
- **Sitios web:**
  - portada: `--sami-hero-overlay`, `--sami-hero-min-height`;
  - pie: `--sami-footer-bg`, `--sami-footer-ink`, `--sami-footer-muted`, `--sami-footer-line`, `--sami-footer-link-hover`.

Algunos colores quedan dentro del componente a propósito: el espectro de tonos de `sami-color-picker` y el círculo cromático de `sami-whiteboard`. Son colores de referencia, no de marca.

## Validación con `pattern`

| Componente | Qué hace con `pattern` |
|---|---|
| `sami-text-field`, `sami-textarea`, `sami-password-field` | Aceptan `pattern` (la expresión completa, como en HTML) y `pattern-message`. El error aparece al salir del campo y `checkValidity()` lo comprueba desde código. |
| `sami-chips-input`, `sami-promo-code` | Validan cada valor que se añade. |
| `sami-otp-input` | Usa `pattern` como clase de un solo carácter (`[0-9A-F]`) y filtra lo que se escribe. |

```html
<sami-text-field label="RUC" pattern="(10|15|16|17|20)[0-9]{9}"
  pattern-message="11 dígitos y empieza por 10, 15, 16, 17 o 20."></sami-text-field>
```

```js
import { PATTERNS, matchesPattern } from '@jersson-arrivasplata-rojas/sami';
field.pattern = PATTERNS.ruc; // digits, letters, alphanumeric, code, phone, email, url, slug, hexColor, postalCode, dni, ruc, time24
matchesPattern('20999000123', PATTERNS.ruc); // true
```

`sami-wizard` usa esta validación en cada paso.

## Añadir un idioma

```js
import { registerDictionary, setLocale } from '@jersson-arrivasplata-rojas/sami';
registerDictionary('fr', { close: 'Fermer', wizardNext: 'Suivant' }, 'Français');
setLocale('fr');
```

Las claves que falten se muestran en español. Para que el idioma aparezca en el selector, añade su código: `<sami-language-switcher languages='["es","en","pt","fr"]'>`. Ver [Idiomas](i18n.md).

## Extender componentes

De menor a mayor esfuerzo:

1. **Configurar.** Propiedades, slots y tokens cubren la mayoría de casos.
2. **Registrar.** Puntos de extensión globales:
   - `registerIcons({ nombre: '<path …/>' })` para iconos propios o de marca (respeta su licencia);
   - `registerDictionary()` para textos;
   - `registerConverter(desde, hacia, fn)` para formatos de `sami-file-converter`;
   - `registerShareNetwork()` para redes en `sami-share` y `openShare()`;
   - `registerLanguage()` para lenguajes en `sami-code-snippet` y `highlightAll()`;
   - `registerCaptureRenderer()` para capturar HTML como imagen;
   - `registerDeviceCheck()` y `registerMobilePattern()` para la detección del dispositivo;
   - `registerStatus()` para estados propios en todas las props `tone` (ver [Estados y severidad](status.md)).

   Ver [Utilidades del navegador](utilities.md).
3. **Componer.** Crea tu propio elemento que use componentes SAMI por dentro y reemita sus eventos:

   ```js
   import { PATTERNS } from '@jersson-arrivasplata-rojas/sami';

   class NorteRuc extends HTMLElement {
     connectedCallback() {
       const f = document.createElement('sami-text-field');
       f.label = 'RUC';
       f.name = this.getAttribute('name') || 'ruc';
       f.pattern = PATTERNS.ruc;
       f.addEventListener('samiChange', e => this.dispatchEvent(new CustomEvent('rucChange', { detail: e.detail, bubbles: true })));
       this.appendChild(f);
     }
   }
   customElements.define('norte-ruc', NorteRuc);
   ```

   Lo mismo vale con Stencil, Lit, Angular, React o Vue: los componentes SAMI son elementos estándar del navegador.
4. **Aportar.** Si la función sirve a todos, envíala en un pull request con:
   - tokens en lugar de colores fijos;
   - textos en es, en y pt;
   - accesibilidad;
   - pruebas.

   Ver [CONTRIBUTING.md](../CONTRIBUTING.md).

## Barra lateral: colores y menú móvil

`sami-app-sidebar` tiene seis colores con `variant`. Todos siguen el tema claro u oscuro, y el `sami-nav`, la tarjeta de uso y los botones de dentro toman sus colores.

| `variant` | Aspecto |
|---|---|
| `dark` | rail de marca (por defecto) |
| `light` | superficie blanca con borde |
| `muted` | gris |
| `tinted` | tinte suave del acento |
| `accent` | color de marca con tinta blanca (los botones primarios pasan a blanco) |
| `inverse` | negro neutro |

Para un color que no está en la lista no hace falta tocar el componente: define los tokens `--sami-sidebar-*`. Ganan a la variante, así que elige `dark` para fondos oscuros y `light` para claros:

```css
:root {
  --sami-sidebar-bg: #0f3d2e;
  --sami-sidebar-ink: #ecfdf3;
  --sami-sidebar-muted: #a7d7bf;
  --sami-sidebar-line: rgba(255, 255, 255, 0.12);
  --sami-sidebar-hover: rgba(255, 255, 255, 0.08);
  --sami-sidebar-active: rgba(255, 255, 255, 0.14);
  --sami-sidebar-accent: #7ee2b0;
}
```

Para cambiar solo el tono de una variante, redefine su fondo, por ejemplo `--sami-sidebar-muted-bg: #e2e8f0`. Comprueba que el texto mantenga un contraste de 4.5:1 o más.

**Barra lateral de un sitio y menú móvil.** Una barra como la de un portafolio o un sitio de empresa se arma así:

- `sami-app-shell breakpoint="1100"`: desde ese ancho la barra queda fija; por debajo es un panel deslizante con fondo, `Esc`, bloqueo del scroll y foco de vuelta al botón.
- `sami-app-sidebar variant="muted" collapsible="false"`: marca en la cabecera y botones, redes e idioma en el slot `extra`.
- `sami-nav indicator="bar" scrollspy`: grupos plegables y la sección visible marcada.
- `sami-topbar mobile-only menu-label="Menú" menu-placement="end"`: barra superior solo en móvil, con la marca y el botón «Menú» (`aria-expanded`).

El ejemplo completo está en `demo/sitio.html`.

## Sitios web

Además de paneles, SAMI cubre sitios institucionales y personales:

| Sección | Componentes |
|---|---|
| Cabecera | `sami-navbar` con megamenú |
| Portada | `sami-hero` |
| Encabezados de sección | `sami-section-heading` |
| Servicios | `sami-feature-card` |
| Proceso o trayectoria | `sami-process` |
| Blog | `sami-post-card` |
| Planes | `sami-pricing`, `sami-radio-group variant="cards"` |
| Cotización por pasos | `sami-wizard` |
| Preguntas frecuentes | `sami-accordion` |
| Pie | `sami-site-footer` |
| Barra lateral del sitio y menú móvil | `sami-app-shell` + `sami-app-sidebar` + `sami-nav indicator="bar" scrollspy` + `sami-topbar mobile-only` |

La galería (`demo/components.html`, categoría «Secciones de sitio web») tiene ejemplos para copiar.
