# sami-hero



<!-- Auto Generated Below -->


## Overview

Portada de un sitio o de una página de servicio: antetítulo, título (h1),
descripción, acciones, cifras y una imagen. Tres disposiciones: `split`
(texto e imagen lado a lado), `cover` (imagen de fondo con velo) y `center`.
Colores y medidas en tokens: --sami-hero-overlay, --sami-hero-min-height.

## Usage

### Html

```html
<!-- split: texto e imagen lado a lado -->
<sami-hero
  eyebrow="Norte Labs · Consultoría"
  heading="Productos digitales accesibles, rápidos y fáciles de mantener"
  description="Diseñamos y construimos interfaces con componentes web que funcionan en cualquier framework."
  image="/img/equipo.jpg"
  image-alt="Equipo de Norte Labs revisando un prototipo"
  stats='[{"value":"+120","label":"Proyectos"},{"value":"12 años","label":"De experiencia"}]'
>
  <sami-button slot="actions" variant="primary" href="#contacto">Hablemos</sami-button>
  <sami-button slot="actions" href="#servicios">Ver servicios</sami-button>
</sami-hero>

<!-- cover: imagen de fondo con velo (--sami-hero-overlay) -->
<sami-hero layout="cover" heading="Estructuras metálicas a medida" image="/img/planta.jpg"></sami-hero>

<!-- center, con contenido propio en el slot media de split -->
<sami-hero layout="center" heading="Clases particulares de Derecho" description="Elige tu paquete y reserva tu horario."></sami-hero>
```

Tokens: `--sami-hero-overlay`, `--sami-hero-min-height`, `--sami-hero-bg`, `--sami-hero-title-size`, `--sami-hero-max`, `--sami-hero-media-ratio`.



## Properties

| Property      | Attribute     | Description                                                                           | Type                             | Default     |
| ------------- | ------------- | ------------------------------------------------------------------------------------- | -------------------------------- | ----------- |
| `description` | `description` | Texto de apoyo.                                                                       | `string`                         | `undefined` |
| `eyebrow`     | `eyebrow`     | Antetítulo («Consultoría», «Ingeniería industrial»).                                  | `string`                         | `undefined` |
| `heading`     | `heading`     | Título principal.                                                                     | `string`                         | `''`        |
| `image`       | `image`       | Imagen (URL): lateral en `split`, de fondo en `cover`.                                | `string`                         | `undefined` |
| `imageAlt`    | `image-alt`   | Texto alternativo de la imagen en `split` (en `cover` es decorativa).                 | `string`                         | `''`        |
| `layout`      | `layout`      | Disposición.                                                                          | `"center" \| "cover" \| "split"` | `'split'`   |
| `level`       | `level`       | Nivel del título: 1 en la portada, 2 si va dentro de una página.                      | `1 \| 2`                         | `1`         |
| `stats`       | `stats`       | Cifras bajo las acciones: array o JSON `[{ "value": "+120", "label": "Proyectos" }]`. | `HeroStat[] \| string`           | `[]`        |


## Slots

| Slot        | Description                                                    |
| ----------- | -------------------------------------------------------------- |
|             | Contenido extra bajo la descripción.                           |
| `"actions"` | Botones o enlaces (la acción principal primero).               |
| `"media"`   | Sustituye a la imagen en `split` (vídeo, carrusel, terminal…). |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
