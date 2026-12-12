# sami-feature-card



<!-- Auto Generated Below -->


## Overview

Tarjeta de servicio, característica o sector: número de orden («01»),
icono o imagen, título, descripción, viñetas, insignia y un enlace.
Con `href`, toda la tarjeta es clicable (un solo enlace, en el título).

## Usage

### Html

```html
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px">
  <sami-feature-card number="01" heading="Estructuras metálicas" description="Diseño, fabricación y montaje."
    items='["Planos de taller","Montaje en obra"]' href="/servicios/estructuras"></sami-feature-card>
  <sami-feature-card icon="scale" heading="Conciliación" badge="Popular" description="Acuerdos sin juicio." href="/conciliacion" link-label="Ver costos"></sami-feature-card>
  <sami-feature-card image="/img/sector-mineria.jpg" heading="Minería" variant="filled"></sami-feature-card>
</div>
```

- Con `href` toda la tarjeta es clicable con un solo enlace (en el título).
- Tokens: `--sami-feature-radius`, `--sami-feature-pad`, `--sami-feature-media-ratio`.



## Properties

| Property      | Attribute     | Description                                              | Type                               | Default     |
| ------------- | ------------- | -------------------------------------------------------- | ---------------------------------- | ----------- |
| `badge`       | `badge`       | Insignia junto al título («Nuevo», «Popular»).           | `string`                           | `undefined` |
| `description` | `description` | Descripción corta.                                       | `string`                           | `undefined` |
| `heading`     | `heading`     | Título.                                                  | `string`                           | `''`        |
| `href`        | `href`        | Destino: convierte la tarjeta en enlace.                 | `string`                           | `undefined` |
| `icon`        | `icon`        | Icono (nombre de sami-icon).                             | `string`                           | `undefined` |
| `image`       | `image`       | Imagen superior (URL); decorativa.                       | `string`                           | `undefined` |
| `items`       | `items`       | Viñetas: array o JSON `["Planos", "Montaje"]`.           | `string \| string[]`               | `[]`        |
| `level`       | `level`       | Nivel del título.                                        | `2 \| 3 \| 4`                      | `3`         |
| `linkLabel`   | `link-label`  | Texto del enlace visible al pie (por defecto «Ver más»). | `string`                           | `undefined` |
| `number`      | `number`      | Número de orden visible («01», «02»…).                   | `string`                           | `undefined` |
| `variant`     | `variant`     | Aspecto.                                                 | `"filled" \| "outline" \| "plain"` | `'outline'` |


## Slots

| Slot | Description                                         |
| ---- | --------------------------------------------------- |
|      | Contenido extra al final (precio, botones propios). |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-feature-card --> sami-icon
  style sami-feature-card fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
