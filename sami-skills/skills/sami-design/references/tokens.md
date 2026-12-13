<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# Tokens de SAMI (valores reales)

Variables CSS que trae `sami.css`. Úsalas siempre con `var(--sami-…)`; nunca copies el valor. El tema oscuro tiene pasos propios (no es una inversión) y se activa con `<html data-theme="dark">` o, sin `data-theme`, con `prefers-color-scheme: dark`.

## Escalas (iguales en claro y oscuro)

### Tipografía

| Token | Valor | Nota |
|---|---|---|
| `--sami-font` | `(SVG en data URI)` | — |
| `--sami-font-mono` | `ui-monospace, "SF Mono", "Cascadia Code", Menlo, Consolas, monospace` | — |
| `--sami-font-heading` | `var(--sami-font)` | títulos de sitio (hero, secciones); cámbialo para una tipografía de marca |
| `--sami-text-3xs` | `10px` | — |
| `--sami-text-2xs` | `11px` | — |
| `--sami-text-xs` | `12px` | — |
| `--sami-text-sm` | `13px` | — |
| `--sami-text-base` | `14px` | — |
| `--sami-text-md` | `16px` | — |
| `--sami-text-lg` | `18px` | — |
| `--sami-text-xl` | `22px` | — |
| `--sami-text-2xl` | `26px` | — |
| `--sami-text-3xl` | `32px` | — |
| `--sami-leading` | `1.5` | — |
| `--sami-leading-tight` | `1.25` | — |
| `--sami-tracking-tight` | `-0.02em` | — |

### Espaciado

| Token | Valor | Nota |
|---|---|---|
| `--sami-space-1` | `4px` | — |
| `--sami-space-2` | `8px` | — |
| `--sami-space-3` | `12px` | — |
| `--sami-space-4` | `16px` | — |
| `--sami-space-5` | `20px` | — |
| `--sami-space-6` | `24px` | — |
| `--sami-space-8` | `32px` | — |
| `--sami-space-10` | `40px` | — |
| `--sami-space-12` | `48px` | — |
| `--sami-space-16` | `64px` | — |

### Bordes

| Token | Valor | Nota |
|---|---|---|
| `--sami-border-width` | `1px` | — |

### Radios

| Token | Valor | Nota |
|---|---|---|
| `--sami-radius-xs` | `4px` | — |
| `--sami-radius-sm` | `6px` | — |
| `--sami-radius-md` | `10px` | — |
| `--sami-radius-lg` | `14px` | — |
| `--sami-radius-full` | `999px` | — |

### Controles

| Token | Valor | Nota |
|---|---|---|
| `--sami-control-sm` | `30px` | — |
| `--sami-control-md` | `36px` | — |
| `--sami-control-lg` | `44px` | — |

### Movimiento

| Token | Valor | Nota |
|---|---|---|
| `--sami-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | — |
| `--sami-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | — |
| `--sami-duration-1` | `120ms` | — |
| `--sami-duration-2` | `180ms` | — |
| `--sami-duration-3` | `240ms` | — |

### Capas

| Token | Valor | Nota |
|---|---|---|
| `--sami-z-sticky` | `20` | — |
| `--sami-z-rail` | `40` | — |
| `--sami-z-popover` | `60` | — |
| `--sami-z-modal` | `80` | — |
| `--sami-z-toast` | `100` | — |

### Layout

| Token | Valor | Nota |
|---|---|---|
| `--sami-rail-width` | `272px` | — |
| `--sami-rail-collapsed` | `64px` | — |
| `--sami-topbar-height` | `60px` | — |
| `--sami-content-max` | `1360px` | — |

### Grano SVG

| Token | Valor | Nota |
|---|---|---|
| `--sami-noise` | `(SVG en data URI)` | — |

## Colores del tema (claro / oscuro)

### Superficies

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-bg` | `#f5f7fa` | `#0a0e16` |
| `--sami-surface` | `#ffffff` | `#111723` |
| `--sami-surface-2` | `#f1f4f8` | `#182030` |
| `--sami-surface-3` | `#e6ebf2` | `#202a3c` |
| `--sami-overlay` | `rgba(9, 14, 25, 0.45)` | `rgba(0, 0, 0, 0.6)` |

### Tinta

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-ink` | `#0f1728` | `#e8ecf3` |
| `--sami-ink-2` | `#344054` | `#c3cad6` |
| `--sami-muted` | `#5d6779` | `#97a1b3` |
| `--sami-subtle` | `#8a93a3` | `#637086` |

### Líneas

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-line` | `#e3e8ef` | `#222c3d` |
| `--sami-line-strong` | `#cdd5df` | `#303c51` |

### Acento

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-accent` | `#0652dd` | `#2f6bea` |
| `--sami-accent-hover` | `#0546bd` | `#3d78f2` |
| `--sami-accent-press` | `#043b9f` | `#285fd4` |
| `--sami-accent-ink` | `#ffffff` | `#ffffff` |
| `--sami-accent-text` | `#0547c2` | `#82adff` |
| `--sami-accent-soft` | `#e9f0fd` | `rgba(91, 147, 255, 0.14)` |
| `--sami-focus` | `#0652dd` | `#82adff` |

### Estados

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-success` | `#0e7a3d` | `#4cc57a` |
| `--sami-success-soft` | `#e5f4ec` | `rgba(76, 197, 122, 0.14)` |
| `--sami-success-solid` | `#12a150` | `#2fa860` |
| `--sami-warning` | `#9a5b00` | `#f0b54a` |
| `--sami-warning-soft` | `#fdf3e1` | `rgba(240, 181, 74, 0.14)` |
| `--sami-warning-solid` | `#f2a600` | `#d28e05` |
| `--sami-danger` | `#c0262d` | `#ff7d75` |
| `--sami-danger-soft` | `#fdeceb` | `rgba(255, 125, 117, 0.14)` |
| `--sami-danger-solid` | `#dc3c3d` | `#e5484d` |
| `--sami-info` | `#0b6aa8` | `#5cb8f0` |
| `--sami-info-soft` | `#e5f2fb` | `rgba(92, 184, 240, 0.14)` |
| `--sami-info-solid` | `#1d8fd6` | `#1d8fd6` |

### Crítico

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-critical` | `#9f1239` | `#ff8fab` |
| `--sami-critical-soft` | `#fdecf1` | `rgba(255, 143, 171, 0.14)` |
| `--sami-critical-solid` | `#be123c` | `#e11d48` |

### Neutro

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-neutral` | `var(--sami-ink-2)` | `var(--sami-ink-2)` |
| `--sami-neutral-soft` | `var(--sami-surface-2)` | `rgba(151, 161, 179, 0.14)` |
| `--sami-neutral-solid` | `var(--sami-muted)` | `#5b667a` |

### Descubrimiento

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-discovery` | `#5b3fd1` | `#b3a6f5` |
| `--sami-discovery-soft` | `#f0ecfd` | `rgba(152, 135, 239, 0.16)` |
| `--sami-discovery-solid` | `#6a4ce2` | `#6b50e0` |

### Rail

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-rail-bg` | `#0b1631` | `#070b13` |
| `--sami-rail-ink` | `#e6ebf5` | `#e6ebf5` |
| `--sami-rail-muted` | `#93a1bd` | `#8e9bb3` |
| `--sami-rail-line` | `rgba(255, 255, 255, 0.08)` | `rgba(255, 255, 255, 0.07)` |
| `--sami-rail-hover` | `rgba(255, 255, 255, 0.06)` | `rgba(255, 255, 255, 0.05)` |
| `--sami-rail-active` | `rgba(255, 255, 255, 0.11)` | `rgba(255, 255, 255, 0.09)` |
| `--sami-rail-accent` | `#8fb3ff` | `#8fb3ff` |
| `--sami-rail-input` | `rgba(255, 255, 255, 0.06)` | `rgba(255, 255, 255, 0.05)` |

### Sombras

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-shadow-1` | `0 1px 2px rgba(15, 23, 40, 0.06)` | `0 1px 2px rgba(0, 0, 0, 0.4)` |
| `--sami-shadow-2` | `0 1px 2px rgba(15, 23, 40, 0.05), 0 4px 12px -2px rgba(15, 23, 40, 0.08)` | `0 1px 2px rgba(0, 0, 0, 0.35), 0 4px 12px -2px rgba(0, 0, 0, 0.4)` |
| `--sami-shadow-pop` | `0 2px 4px rgba(15, 23, 40, 0.06), 0 12px 32px -6px rgba(15, 23, 40, 0.18)` | `0 2px 4px rgba(0, 0, 0, 0.35), 0 16px 40px -8px rgba(0, 0, 0, 0.65)` |
| `--sami-shadow-modal` | `0 8px 16px rgba(15, 23, 40, 0.08), 0 32px 64px -12px rgba(15, 23, 40, 0.32)` | `0 8px 16px rgba(0, 0, 0, 0.4), 0 32px 64px -12px rgba(0, 0, 0, 0.7)` |

### Gráficos

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-series-1` | `#257de0` | `#338ced` |
| `--sami-series-2` | `#f47230` | `#e76624` |
| `--sami-series-3` | `#00b894` | `#00a888` |
| `--sami-series-4` | `#f2a600` | `#d28e05` |
| `--sami-series-5` | `#ee7fac` | `#e24d8b` |
| `--sami-series-6` | `#008a17` | `#0aac23` |
| `--sami-series-7` | `#6a4ce2` | `#9887ef` |
| `--sami-series-8` | `#ec4647` | `#eb6263` |
| `--sami-chart-grid` | `#e7eaf0` | `#222b3a` |
| `--sami-chart-axis` | `#c2c8d2` | `#3a4659` |
| `--sami-chart-muted-series` | `#b8c2d1` | `#46536a` |

### Texturas

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-grain-opacity` | `0.5` | `0.35` |
| `--sami-grain-blend` | `multiply` | `screen` |

## Tokens de componentes

Colores de uso concreto (tarjeta de pago, bloque de código, pie del sitio, portada, barra lateral…). Se cambian igual que los demás: redefínelos después de `sami.css`, en `:root` o en un bloque.

### Tintas sobre fondos que no cambian con el tema

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-on-solid` | `#ffffff` | `#ffffff` |
| `--sami-on-warning` | `#1d1503` | `#1d1503` |
| `--sami-on-light` | `#111827` | `#111827` |
| `--sami-print-ink` | `#000000` | `#000000` |

### Velos, sombras y brillos

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-shade-rgb` | `10, 14, 24` | `10, 14, 24` |
| `--sami-light-rgb` | `255, 255, 255` | `255, 255, 255` |

### Fondo de vídeo, visor de imágenes y recorte

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-media-bg` | `#0b0e14` | `#0b0e14` |

### Tema de sami-code-snippet

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-code-bg` | `#0e1729` | `#0e1729` |
| `--sami-code-bar` | `#16213a` | `#16213a` |
| `--sami-code-ink` | `#e6ebf5` | `#e6ebf5` |
| `--sami-code-muted` | `#a9b4c8` | `#a9b4c8` |
| `--sami-code-line` | `rgba(255, 255, 255, 0.1)` | `rgba(255, 255, 255, 0.1)` |
| `--sami-code-tag` | `#7cc4ff` | `#7cc4ff` |
| `--sami-code-attr` | `#c9b0ff` | `#c9b0ff` |
| `--sami-code-string` | `#9be3b0` | `#9be3b0` |
| `--sami-code-comment` | `#93a0b8` | `#93a0b8` |
| `--sami-code-keyword` | `#ff9fc6` | `#ff9fc6` |
| `--sami-code-number` | `#ffcf87` | `#ffcf87` |
| `--sami-code-success` | `#6ee7a8` | `#6ee7a8` |

### sami-payment-card

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-pcard-blue-start` | `#1f4fd1` | `#1f4fd1` |
| `--sami-pcard-blue-end` | `#4d86f7` | `#4d86f7` |
| `--sami-pcard-dark-start` | `#15171f` | `#15171f` |
| `--sami-pcard-dark-end` | `#3a3f52` | `#3a3f52` |
| `--sami-pcard-green-start` | `#0f6e4a` | `#0f6e4a` |
| `--sami-pcard-green-end` | `#2fa57a` | `#2fa57a` |
| `--sami-pcard-violet-start` | `#4b25a8` | `#4b25a8` |
| `--sami-pcard-violet-end` | `#8a5cf0` | `#8a5cf0` |
| `--sami-pcard-stripe` | `#0b0c10` | `#0b0c10` |
| `--sami-pcard-sign-1` | `#f3f3f3` | `#f3f3f3` |
| `--sami-pcard-sign-2` | `#e6e6e6` | `#e6e6e6` |

### sami-favorite-button

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-fav-on` | `#e0245e` | `#ff5c8a` |

### sami-navbar variant="inverse"

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-navbar-inverse-bg` | `#12141b` | `#12141b` |
| `--sami-navbar-inverse-ink` | `#f4f5f8` | `#f4f5f8` |

### sami-media-player

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-player-art-end` | `#7c3aed` | `#7c3aed` |
| `--sami-player-active` | `#8fb4ff` | `#8fb4ff` |

### sami-map

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-map-me` | `#2f6bff` | `#5b8cff` |
| `--sami-map-me-halo` | `rgba(47, 107, 255, 0.22)` | `rgba(47, 107, 255, 0.22)` |

### sami-invoice

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-invoice-void` | `rgba(214, 52, 52, 0.24)` | `rgba(214, 52, 52, 0.24)` |
| `--sami-invoice-watermark` | `rgba(110, 118, 135, 0.22)` | `rgba(110, 118, 135, 0.22)` |

### Sitios

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-hero-overlay` | `rgba(10, 14, 24, 0.58)` | `rgba(10, 14, 24, 0.58)` |
| `--sami-hero-min-height` | `520px` | `520px` |
| `--sami-footer-bg` | `#0b1631` | `#070b13` |
| `--sami-footer-ink` | `#e6ebf5` | `#e6ebf5` |
| `--sami-footer-muted` | `#a3b0c8` | `#a3b0c8` |
| `--sami-footer-line` | `rgba(255, 255, 255, 0.1)` | `rgba(255, 255, 255, 0.1)` |
| `--sami-footer-link-hover` | `#ffffff` | `#ffffff` |

### sami-app-sidebar

| Token | Claro | Oscuro |
|---|---|---|
| `--sami-sidebar-muted-bg` | `var(--sami-surface-3)` | `var(--sami-surface-3)` |
| `--sami-sidebar-muted-hover` | `rgba(var(--sami-shade-rgb), 0.06)` | `rgba(var(--sami-light-rgb), 0.06)` |
| `--sami-sidebar-muted-line` | `var(--sami-line-strong)` | `var(--sami-line-strong)` |
| `--sami-sidebar-tinted-bg` | `var(--sami-accent-soft)` | `#132242` |
| `--sami-sidebar-tinted-hover` | `rgba(var(--sami-shade-rgb), 0.05)` | `rgba(var(--sami-light-rgb), 0.06)` |
| `--sami-sidebar-tinted-line` | `rgba(6, 82, 221, 0.16)` | `rgba(91, 147, 255, 0.22)` |
| `--sami-sidebar-accent-bg` | `var(--sami-accent)` | `#1f55cf` |
| `--sami-sidebar-inverse-bg` | `#111318` | `#08090c` |
| `--sami-sidebar-inverse-ink` | `#f2f4f7` | `#f2f4f7` |
| `--sami-sidebar-inverse-muted` | `#a4acb9` | `#a4acb9` |
| `--sami-sidebar-inverse-accent` | `#8fb3ff` | `#8fb3ff` |
