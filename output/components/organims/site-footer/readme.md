# sami-site-footer



<!-- Auto Generated Below -->


## Overview

Pie de un sitio web: marca y descripción, columnas de enlaces, redes y
contacto, enlaces legales y copyright. Colores en tokens propios
(--sami-footer-bg, -ink, -muted, -line, -link-hover) para que el pie pueda
ser oscuro aunque la página sea clara.

## Usage

### Html

```html
<sami-site-footer
  brand="Norte Labs"
  description="Consultoría y desarrollo de productos digitales. Lima, Perú."
  columns='[
    {"heading":"Servicios","links":[{"label":"Consultoría","href":"/consultoria"},{"label":"Desarrollo","href":"/desarrollo"}]},
    {"heading":"Empresa","links":[{"label":"Nosotros","href":"/nosotros"},{"label":"Blog","href":"/blog"}]}
  ]'
  social='[
    {"label":"Correo","href":"mailto:hola@norte.example","icon":"mail"},
    {"label":"Teléfono","href":"tel:+51900000000","icon":"phone"},
    {"label":"Sitio","href":"https://norte.example","icon":"globe","external":true}
  ]'
  legal='[{"label":"Privacidad","href":"/privacidad"},{"label":"Libro de reclamaciones","href":"/reclamaciones"}]'
></sami-site-footer>
```

- Colores en `:root`: `--sami-footer-bg`, `--sami-footer-ink`, `--sami-footer-muted`, `--sami-footer-line`, `--sami-footer-link-hover`. `variant="surface"` usa los colores de la página.
- Iconos de redes con marca (LinkedIn, GitHub…): regístralos tú con `registerIcons({ linkedin: '<path …/>' })` respetando su licencia; SAMI solo trae iconos genéricos.



## Properties

| Property      | Attribute     | Description                                                                                      | Type                       | Default     |
| ------------- | ------------- | ------------------------------------------------------------------------------------------------ | -------------------------- | ----------- |
| `brand`       | `brand`       | Nombre de la marca.                                                                              | `string`                   | `''`        |
| `brandHref`   | `brand-href`  | Destino del enlace de la marca.                                                                  | `string`                   | `'/'`       |
| `columns`     | `columns`     | Columnas: array o JSON `[{ "heading": "Servicios", "links": [{ "label": "…", "href": "…" }] }]`. | `FooterColumn[] \| string` | `[]`        |
| `copyright`   | `copyright`   | Texto de derechos. Por defecto «© {año} {brand}».                                                | `string`                   | `undefined` |
| `description` | `description` | Texto bajo la marca.                                                                             | `string`                   | `undefined` |
| `legal`       | `legal`       | Enlaces legales (privacidad, términos, libro de reclamaciones).                                  | `FooterLink[] \| string`   | `[]`        |
| `logo`        | `logo`        | Logo (URL); decorativo, el nombre va en `brand`.                                                 | `string`                   | `undefined` |
| `social`      | `social`      | Redes y canales: array o JSON `[{ "label": "Correo", "href": "mailto:…", "icon": "mail" }]`.     | `FooterLink[] \| string`   | `[]`        |
| `variant`     | `variant`     | Aspecto: `inverse` (fondo oscuro de --sami-footer-bg) o `surface` (como la página).              | `"inverse" \| "surface"`   | `'inverse'` |


## Slots

| Slot      | Description                                               |
| --------- | --------------------------------------------------------- |
|           | Contenido junto a la marca (boletín, horario, dirección). |
| `"brand"` | Marca propia (sustituye a `brand`/`logo`).                |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-site-footer --> sami-icon
  style sami-site-footer fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
