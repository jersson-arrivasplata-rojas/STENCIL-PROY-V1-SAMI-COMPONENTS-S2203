# sami-post-card



<!-- Auto Generated Below -->


## Overview

Tarjeta de artículo, noticia o entrada de blog: imagen, categoría, fecha
(formateada con Intl en el idioma de la página), tiempo de lectura, extracto,
etiquetas y autor. Un único enlace (en el título) cubre toda la tarjeta.

## Usage

### Html

```html
<sami-post-card
  heading="Cómo construir formularios accesibles con patrones"
  href="/blog/formularios-accesibles"
  image="/img/blog-formularios.jpg"
  category="Frontend"
  date="2026-03-14"
  read-time="6"
  excerpt="Validación con pattern, mensajes claros y foco en el primer error."
  tags='["Accesibilidad","Formularios"]'
  author="Norte Labs"
></sami-post-card>

<sami-post-card layout="horizontal" heading="Guía de conciliación" href="/blog/conciliacion" date="2026-02-02"></sami-post-card>
```

- La fecha se escribe con `Intl` en el idioma de `<html lang>`.
- Tokens: `--sami-post-media-ratio`, `--sami-post-lines` (líneas del extracto), `--sami-post-media-width` (horizontal).



## Properties

| Property   | Attribute   | Description                                                 | Type                         | Default      |
| ---------- | ----------- | ----------------------------------------------------------- | ---------------------------- | ------------ |
| `author`   | `author`    | Autor.                                                      | `string`                     | `undefined`  |
| `category` | `category`  | Categoría o sección («Arquitectura», «Derecho de familia»). | `string`                     | `undefined`  |
| `date`     | `date`      | Fecha de publicación (ISO `2026-03-14`).                    | `string`                     | `undefined`  |
| `excerpt`  | `excerpt`   | Extracto (2–3 líneas; se recorta con puntos suspensivos).   | `string`                     | `undefined`  |
| `heading`  | `heading`   | Título del artículo.                                        | `string`                     | `''`         |
| `href`     | `href`      | Destino del artículo.                                       | `string`                     | `undefined`  |
| `image`    | `image`     | Imagen de portada (URL); decorativa.                        | `string`                     | `undefined`  |
| `layout`   | `layout`    | `vertical` (rejilla) u `horizontal` (lista).                | `"horizontal" \| "vertical"` | `'vertical'` |
| `level`    | `level`     | Nivel del título.                                           | `2 \| 3 \| 4`                | `3`          |
| `readTime` | `read-time` | Minutos de lectura.                                         | `number`                     | `undefined`  |
| `tags`     | `tags`      | Etiquetas: array o JSON `["Stencil", "Accesibilidad"]`.     | `string \| string[]`         | `[]`         |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
