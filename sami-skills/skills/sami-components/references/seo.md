# SEO y buscadores

Los componentes de SAMI no usan Shadow DOM: su texto está en el DOM normal y los buscadores que ejecutan JavaScript lo indexan. Pintan HTML semántico (`<nav>`, `<aside>`, `<table>` con `<caption>`, `<button>`, `<a href>` reales), dejan el contenido de acordeones y pestañas en el DOM, ponen `loading="lazy"` y dimensiones fijas a sus imágenes (sin saltos de diseño) y descargan cada componente solo cuando aparece.

Lo que falta para que una página pública posicione depende de ti.

## Reglas para el agente

1. **El texto importante va en el HTML**, dentro de las etiquetas (slots) o junto a ellas, no solo en props que se asignan por JavaScript. Ejemplo: el título de un `sami-hero` en `heading="…"` (atributo, presente en el HTML) y no asignado después por JS.
2. **Un `<h1>` por página** (`sami-page-header` o `sami-hero` con `level="1"`) y títulos en orden: `sami-section-heading level="2"`, tarjetas con `level="3"`.
3. **Enlaces reales:** usa `href` en `sami-button`, `sami-feature-card`, `sami-post-card`, `sami-nav`… para navegar. Un botón con `onclick` que cambia de página no se rastrea.
4. **`alt` siempre:** rellena `image-alt`, `alt` o `label` en los componentes con imagen; `alt=""` solo en imágenes decorativas.
5. **Textos de enlace que digan adónde llevan** (no «clic aquí»).
6. **SSR o prerender** en páginas públicas (tienda, catálogo, blog, producto): `npx stencil build --prerender` si el sitio está hecho con Stencil, o el SSR de tu metaframework (registrando SAMI en el cliente). Los paneles tras un inicio de sesión no lo necesitan.
7. **`<noscript>`** con lo esencial (qué es la página y enlaces a las secciones), con la clase `sami-noscript`.

## `<head>` modelo

```html
<html lang="es" dir="ltr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>Título único de 50–60 caracteres</title>
  <meta name="description" content="Resumen de 120–160 caracteres que invite a entrar." />
  <link rel="canonical" href="https://tu-dominio.com/" />
  <link rel="alternate" hreflang="es" href="https://tu-dominio.com/?lang=es" />
  <link rel="alternate" hreflang="en" href="https://tu-dominio.com/?lang=en" />
  <link rel="alternate" hreflang="x-default" href="https://tu-dominio.com/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="…" />
  <meta property="og:description" content="…" />
  <meta property="og:image" content="https://tu-dominio.com/og.png" /> <!-- 1200×630 -->
  <meta name="twitter:card" content="summary_large_image" />
  <script type="application/ld+json">{ "@context": "https://schema.org", "@type": "WebSite", "name": "…" }</script>
  <link rel="stylesheet" href="…/sami.css" />
  <script type="module" src="…/sami.esm.js"></script>
</head>
```

En una SPA, actualiza `document.title`, la `description` y `og:*` en cada cambio de vista.

## Datos estructurados según el componente

| Si la página muestra… | Componentes | schema.org |
|---|---|---|
| Productos y precios | `sami-product-card`, `sami-price-breakdown`, `sami-pricing` | `Product`, `Offer` |
| Cursos | `sami-course-card`, `sami-curriculum` | `Course` |
| Eventos y reservas | `sami-event-card`, `sami-calendar`, `sami-ticket-selector` | `Event` |
| Negocio con dirección | `sami-map`, `sami-contact-card` | `LocalBusiness` |
| Preguntas frecuentes | `sami-accordion` | `FAQPage` |
| Artículos y blog | `sami-post-card`, `sami-prose` | `Article` + `BreadcrumbList` (con `sami-breadcrumbs`) |
| Opiniones | `sami-review-score`, `sami-rating-breakdown` | `AggregateRating` |
| Tablas de datos públicas | `sami-data-table`, `sami-chart` | `Dataset` |

## Comprobar

- [ ] `title` y `description` únicos por página e idioma.
- [ ] `hreflang` recíprocos y `x-default` si hay varios idiomas.
- [ ] Un `<h1>`, títulos en orden, `alt` en imágenes con contenido.
- [ ] La página muestra lo esencial con JavaScript desactivado (o está prerenderizada).
- [ ] Sitemap enviado a Google Search Console y Bing Webmaster Tools.
