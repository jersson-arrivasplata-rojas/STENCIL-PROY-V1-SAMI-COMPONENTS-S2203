<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-site-footer>` — Pie de sitio

**Site footer** · *Rodapé do site* · Categoría: Secciones de sitio web · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-site-footer.html

Pie de un sitio web: marca y descripción, columnas de enlaces, redes y
contacto, enlaces legales y copyright. Colores en tokens propios
(--sami-footer-bg, -ink, -muted, -line, -link-hover) para que el pie pueda
ser oscuro aunque la página sea clara.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `brand` | `brand` | `string` | `''` | Nombre de la marca. |
| `brand-href` | `brandHref` | `string` | `'/'` | Destino del enlace de la marca. |
| `columns` | `columns` | `FooterColumn[] \| string` | `[]` | Columnas: array o JSON `[{ "heading": "Servicios", "links": [{ "label": "…", "href": "…" }] }]`. |
| `copyright` | `copyright` | `string` | — | Texto de derechos. Por defecto «© {año} {brand}». |
| `description` | `description` | `string` | — | Texto bajo la marca. |
| `legal` | `legal` | `FooterLink[] \| string` | `[]` | Enlaces legales (privacidad, términos, libro de reclamaciones). |
| `logo` | `logo` | `string` | — | Logo (URL); decorativo, el nombre va en `brand`. |
| `social` | `social` | `FooterLink[] \| string` | `[]` | Redes y canales: array o JSON `[{ "label": "Correo", "href": "mailto:…", "icon": "mail" }]`. |
| `variant` | `variant` | `"inverse" \| "surface"` | `'inverse'` | Aspecto: `inverse` (fondo oscuro de --sami-footer-bg) o `surface` (como la página). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido junto a la marca (boletín, horario, dirección). |
| `brand` | Marca propia (sustituye a `brand`/`logo`). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `FooterColumn`

```ts
export interface FooterColumn {
  heading: string;
  links: FooterLink[];
}
```

### `FooterLink`

```ts
export interface FooterLink {
  label: string;
  href: string;
  /** Icono (nombre de sami-icon). En `social` es obligatorio verlo: usa iconos genéricos o regístralos con registerIcons. */
  icon?: string;
  /** Abre en otra pestaña (añade rel="noopener noreferrer"). */
  external?: boolean;
}
```

## Usa por dentro

`sami-icon`
