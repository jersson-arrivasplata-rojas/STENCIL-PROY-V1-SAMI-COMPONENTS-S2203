<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-theme-editor>` — Editor de tema

**Theme editor** · *Editor de tema* · Categoría: Herramientas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-theme-editor.html

Editor de tema completo (UI theme): marca, fondos, estados, barra lateral,
tipografía, tamaño de letra, radios, bordes, sombras, densidad, animaciones y
tokens sueltos. Con `preview`, una pantalla de ejemplo en claro u oscuro. Cada cambio
reescribe los tokens de SAMI y se ve al momento en toda la página (o solo en
`target`). Exporta solo lo cambiado o el tema completo, en CSS, JavaScript o JSON,
con las instrucciones para aplicarlo.

Con `persist` guarda el tema en localStorage y lo recupera al volver.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `file-name` | `fileName` | `string` | `'sami-theme'` | Nombre del archivo exportado (sin extensión). |
| `heading` | `heading` | `string` | — | Título del editor. |
| `live` | `live` | `boolean` | `true` | Aplica cada cambio al momento. Con `false`, solo emite `samiThemeChange` y exporta. |
| `persist` | `persist` | `string` | — | Clave de localStorage para guardar y recuperar el tema. |
| `presets` | `presets` | `boolean` | `true` | Muestra los temas de partida. |
| `preview` | `preview` | `boolean` | `false` | Muestra al lado una pantalla de ejemplo (en claro u oscuro) que cambia con el tema. |
| `target` | `target` | `string` | `':root'` | Dónde se aplica: `:root` (toda la página, por defecto) o un selector CSS. |
| `value` | `value` | `ThemeConfig \| string` | `{}` | Tema inicial: objeto `ThemeConfig` o JSON. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiThemeChange` | `ThemeChangeDetail` | Cada vez que cambia el tema. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-theme-editor')`.

| Método | Firma | Descripción |
|---|---|---|
| `getConfig` | `getConfig() => Promise<ThemeConfig>` | Configuración actual (lo cambiado). |
| `getCss` | `getCss(full?: boolean) => Promise<string>` | CSS del tema: solo los cambios o, con `full`, todos los tokens. |
| `reset` | `reset() => Promise<void>` | Vuelve al tema de SAMI. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ThemeConfig`

```ts
export interface ThemeConfig {
  /** Color de marca (acento). */
  brand?: string;
  /** Tono de fondos, textos y líneas: `cool` (SAMI, azulado), `neutral` (gris) o `warm` (cálido). */
  neutral?: ThemeNeutral;
  /**
   * Color del texto. Sin él, sale de `neutral`. Con él, se calculan el texto
   * principal, el secundario y el apagado, en claro y en oscuro, con contraste comprobado.
   */
  ink?: string;
  /** Colores de estado (el tono sólido; texto y fondo suave se calculan). */
  success?: string;
  warning?: string;
  danger?: string;
  info?: string;
  /** Crítico: más grave que error. */
  critical?: string;
  /** Descubrimiento: experimental o beta. */
  discovery?: string;
  /** Fondo de la barra lateral oscura (rail). */
  rail?: string;
  /** Letra del texto: pila CSS o clave de THEME_FONTS ('humanist', 'serif'…). */
  font?: string;
  /** Letra de los títulos (igual que `font` si se omite). */
  fontHeading?: string;
  /** Tamaño base en px (SAMI: 14); escala toda la tipografía. */
  fontSize?: number;
  /** Interlineado (SAMI: 1.5). */
  leading?: number;
  /** Radio medio en px (SAMI: 10); los demás radios se escalan. */
  radius?: number;
  /** Grosor de bordes en px (SAMI: 1). */
  border?: number;
  /** Intensidad de las sombras. */
  shadow?: ThemeShadow;
  /** Densidad: multiplica espacios y alto de controles (SAMI: 1). */
  density?: number;
  /** Velocidad de las animaciones: `none` (sin movimiento), `fast`, `default` (SAMI) o `slow`. */
  motion?: ThemeMotion;
  /** Tokens sueltos (`{ '--sami-topbar-height': '64px' }`), en claro y oscuro. */
  tokens?: TokenMap;
}
```

### `ThemeChangeDetail`

```ts
export interface ThemeChangeDetail {
  /** Configuración completa (lo cambiado; lo demás es SAMI). */
  config: ThemeConfig;
  /** Solo lo que difiere de SAMI. */
  changes: ThemeConfig;
  /** CSS con los cambios. */
  css: string;
}
```

## Usa por dentro

`sami-color-picker`, `sami-button`, `sami-range`, `sami-segmented`, `sami-textarea`, `sami-icon`, `sami-text-field`, `sami-select`, `sami-switch`, `sami-checkbox`, `sami-progress`, `sami-badge`, `sami-alert`, `sami-code-snippet`
