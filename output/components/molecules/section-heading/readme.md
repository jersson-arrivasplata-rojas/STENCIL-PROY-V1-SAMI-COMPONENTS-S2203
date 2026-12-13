# sami-section-heading



<!-- Auto Generated Below -->


## Overview

Encabezado de una sección de sitio web: antetítulo, título (h2 por defecto),
descripción y acciones. Para el título de la página de una app usa
sami-page-header; para la portada, sami-hero.

## Usage

### Html

```html
<sami-section-heading
  eyebrow="Servicios"
  heading="Qué hacemos en Norte Labs"
  description="Tres líneas de trabajo para empresas que necesitan resultados medibles."
>
  <sami-button slot="actions" href="/servicios" icon-end="arrow-right">Ver todos</sami-button>
</sami-section-heading>

<!-- Centrado y con nivel 3 dentro de otra sección -->
<sami-section-heading align="center" level="3" heading="Preguntas frecuentes"></sami-section-heading>
```

- Tamaño del título: `--sami-section-heading-size`; tipografía: `--sami-font-heading`.



## Properties

| Property      | Attribute     | Description                                                                                  | Type                  | Default     |
| ------------- | ------------- | -------------------------------------------------------------------------------------------- | --------------------- | ----------- |
| `align`       | `align`       | Alineación.                                                                                  | `"center" \| "start"` | `'start'`   |
| `description` | `description` | Texto de apoyo bajo el título.                                                               | `string`              | `undefined` |
| `eyebrow`     | `eyebrow`     | Antetítulo corto sobre el título («Servicios», «Blog»).                                      | `string`              | `undefined` |
| `heading`     | `heading`     | Título de la sección.                                                                        | `string`              | `''`        |
| `headingId`   | `heading-id`  | id del título, para enlazarlo (`#…`) o para `aria-labelledby` de la sección que lo contiene. | `string`              | `undefined` |
| `level`       | `level`       | Nivel del título (2–4) para respetar la jerarquía de la página.                              | `2 \| 3 \| 4`         | `2`         |


## Slots

| Slot        | Description                                          |
| ----------- | ---------------------------------------------------- |
|             | Contenido extra bajo la descripción.                 |
| `"actions"` | Enlaces o botones junto al encabezado («Ver todos»). |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
