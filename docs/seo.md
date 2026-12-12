# SEO y buscadores

SAMI está pensado para sitios que deben encontrarse en buscadores, aunque tengan partes interactivas: tiendas, reservas, cursos o páginas de producto. Eso incluye:

- los buscadores clásicos: Google, Bing, Yandex, Baidu, Naver, Seznam…;
- los que se apoyan en otros: DuckDuckGo, Ecosia, Startpage, Brave, Qwant, Yahoo…;
- los buscadores con IA: ChatGPT search, Perplexity, Copilot, Gemini…;
- los navegadores de texto (Lynx, w3m) y los lectores de pantalla.

## Qué hacen los componentes

- **HTML semántico.** Los componentes usan los elementos que cada cosa es:
  - `sami-app-sidebar` pinta un `<aside>` con `aria-label`;
  - `sami-nav`, un `<nav>`;
  - `sami-breadcrumbs`, un `<nav>` con `<ol>`;
  - las tablas son `<table>` con `<caption>` y `<th scope>`;
  - los botones son `<button>` y los enlaces, `<a href>` reales (no `div` con `onclick`).

  Los rastreadores siguen esos enlaces.
- **Light DOM.** Los componentes no usan Shadow DOM: su texto está en el DOM normal, así que los buscadores que ejecutan JavaScript lo indexan como cualquier otro contenido.
- **Imágenes con texto alternativo.** Las imágenes de tarjetas, galerías y productos tienen `alt`. Si el componente lo recibe como prop (`alt`, `image-alt`, `label`), rellénalo: es lo que leen buscadores y lectores de pantalla.
- **Contenido que no se esconde.** Los acordeones, pestañas y el «Ver más» dejan el texto en el DOM, sin cargarlo a demanda.
- **Rendimiento.** Cada componente se descarga solo cuando aparece en la página. Las imágenes usan `loading="lazy"` y dimensiones fijas, así no hay saltos de diseño (CLS).

## Qué debe llevar tu página

Las dos demos (`src/index.html` y `src/demo/components.html`) son una plantilla completa. Copia su `<head>`:

```html
<html lang="es" dir="ltr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>Título único de 50–60 caracteres</title>
  <meta name="description" content="Resumen de 120–160 caracteres que invite a entrar." />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <meta name="theme-color" content="#2f6bea" />

  <link rel="canonical" href="https://tu-dominio.com/" />
  <link rel="alternate" hreflang="es" href="https://tu-dominio.com/?lang=es" />
  <link rel="alternate" hreflang="en" href="https://tu-dominio.com/?lang=en" />
  <link rel="alternate" hreflang="pt" href="https://tu-dominio.com/?lang=pt" />
  <link rel="alternate" hreflang="x-default" href="https://tu-dominio.com/" />

  <meta property="og:type" content="website" />
  <meta property="og:title" content="…" />
  <meta property="og:description" content="…" />
  <meta property="og:image" content="https://tu-dominio.com/og.png" /> <!-- PNG o JPG de 1200×630 -->
  <meta property="og:locale" content="es_ES" />
  <meta name="twitter:card" content="summary_large_image" />

  <script type="application/ld+json">{ "@context": "https://schema.org", "@type": "WebSite", "name": "…" }</script>
</head>
```

Y en `<body>`, un `<noscript>` con lo esencial: qué es la página y enlaces a las secciones. Lo leen los navegadores de texto y los rastreadores que no ejecutan JavaScript.

```html
<noscript>
  <div class="sami-noscript">
    <h1>Mi tienda</h1>
    <p>Para ver el catálogo interactivo activa JavaScript. También puedes ir a <a href="/catalogo.html">el catálogo en HTML</a>.</p>
  </div>
</noscript>
```

## Páginas de una sola aplicación (SPA)

Si cambias de vista sin recargar, actualiza el título y la descripción en cada cambio. La demo lo hace con `src/demo/seo.js`, que puedes copiar:

```js
import { applySeo } from './seo.js';
applySeo({ title: 'Clientes · Mi app', description: 'Lista de clientes…', href: '#/clientes' });
```

`applySeo()` cambia:

- `document.title`;
- la meta `description`, recortada a 160 caracteres;
- `og:title`, `og:description`, `og:url` y `og:locale`;
- las etiquetas de Twitter.

## Prerenderizado (HTML listo sin JavaScript)

Para que todo el contenido llegue en el HTML, incluso a los rastreadores que no ejecutan JavaScript, Stencil puede generar páginas estáticas ya hidratadas:

```bash
npx stencil build --prerender
```

La configuración está en `prerender.config.ts`. Es lo más recomendable para páginas públicas: tienda, catálogo, blog o páginas de producto. Los paneles detrás de un inicio de sesión no lo necesitan.

## Archivos del sitio

| Archivo | Qué hace |
|---|---|
| `robots.txt` | Permite rastrear todo el sitio, incluidos los buscadores con IA. |
| `sitemap.xml` | Lo genera `npm run seo -- --site https://tu-dominio.com` tras el build, con alternativas por idioma. |
| `manifest.webmanifest` | Nombre, iconos y colores para instalar como app. |
| `llms.txt` | Resumen y enlaces a la documentación para asistentes de IA ([llmstxt.org](https://llmstxt.org)). |
| `demo/img/sami-og.png` | Imagen de 1200×630 para compartir en redes. |

Después de `npm run build`, ejecuta:

```bash
npm run seo -- --site https://tu-dominio.com
```

El comando:

- escribe `www/sitemap.xml`;
- añade la línea `Sitemap:` a `robots.txt`;
- convierte en absolutas las URL de `canonical`, `hreflang`, `og:url` y `og:image`, porque los buscadores y las redes no aceptan URL relativas en esas etiquetas.

## Lista de comprobación

- [ ] Un solo `<h1>` por página y títulos en orden (`h2` → `h3`).
- [ ] `title` y `description` únicos por página e idioma.
- [ ] `alt` en todas las imágenes con contenido; `alt=""` en las decorativas.
- [ ] Enlaces con texto que diga adónde llevan (no «clic aquí»).
- [ ] `hreflang` recíprocos entre idiomas y `x-default`.
- [ ] Sitemap enviado a Google Search Console y Bing Webmaster Tools. Bing alimenta también a DuckDuckGo, Ecosia y Yahoo.
- [ ] Prueba con [PageSpeed Insights](https://pagespeed.web.dev) y con la [prueba de resultados enriquecidos](https://search.google.com/test/rich-results).
