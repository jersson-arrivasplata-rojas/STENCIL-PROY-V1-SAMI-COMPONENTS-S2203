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
- convierte en absolutas las URL de `canonical`, `hreflang`, `og:url`, `og:image` y del JSON-LD, porque los buscadores y las redes no aceptan URL relativas en esas etiquetas;
- incluye en el sitemap todas las páginas de `demo/` (la galería entera y el sitio de ejemplo).

## Cada buscador y qué necesita

Los buscadores se diferencian en una cosa importante: **si ejecutan JavaScript o solo leen el HTML**. Las páginas de SAMI cubren los dos casos:

- el contenido, los títulos, el `<h1>` y los enlaces están en el HTML;
- los componentes se activan después.

Con `npx stencil build --prerender`, además, cada página sale ya hidratada.

| Grupo | Buscadores | Cómo leen la página | Qué hace SAMI |
|---|---|---|---|
| **Ejecutan JavaScript** | Google Search, Google AI Mode, Google Images, Lens, News, Videos, Shopping, Flights y Hotels; Microsoft Bing (Images, Videos, News, Visual Search) y Copilot Search; Apple (Applebot) | Renderizan la página como un navegador | Light DOM: el texto de los componentes queda en el DOM; JSON-LD, `hreflang`, `canonical` |
| **Usan el índice de Bing o de Google** | Yahoo! Search, DuckDuckGo, Ecosia, Startpage, Qwant (en parte), Swisscows, MetaGer, Lilo, Goodsearch, GiveWater, OceanHero, Ekoru, Search for Trees, Yahoo! Japan, BIGLOBE, Goo, Whoogle, Kiddle, KidRex, Safe Search Kids | Heredan lo que indexó Bing o Google | Lo mismo: envía el sitemap a Bing Webmaster Tools y a Google Search Console |
| **Índice propio, sobre todo HTML** | Yandex, Baidu, Naver, Daum, Nate, Seznam, Sogou, 360 Search, Shenma, Cốc Cốc, Petal, Mail.ru, Rambler, Brave Search, Mojeek, Kagi, Yep, Stract, Right Dao, Marginalia, Wiby, Million Short, Presearch, Gibiru, Search.ch, SAPO, Najdi.si, Egerin, Fireball, Leit.is, Walla!, Rediff, Qmamu, Qwant Junior, Kidtopia | Leen el HTML; algunos ejecutan poco o nada de JavaScript | `<h1>`, descripción, textos y enlaces en el HTML; paginador con índice de todas las páginas; `<noscript>`; prerender recomendado |
| **Metabuscadores y autoalojados** | SearXNG, Searx, YaCy, Dogpile, MetaCrawler, WebCrawler, Info.com, Excite, Lycos, HotBot, eTools.ch, All the Internet, Search Encrypt, LibreY, LibreX, 4get, Fagan Finder, Search All, Gopher (Veronica-2) | Muestran resultados de los buscadores de arriba (YaCy tiene rastreador propio, solo HTML) | Nada extra: si estás en Google, Bing y los índices propios, apareces aquí |
| **Respuestas con IA** | ChatGPT Search, Perplexity, You.com, Microsoft Copilot, Genspark, Komo, Phind, Andi, iAsk, Felo, Grok, Gemini, Claude, Mistral Le Chat, DeepSeek, Qwen, Kagi Assistant, Brave Answer with AI, Consensus, Elicit | Sus rastreadores leen sobre todo el HTML; algunos usan el índice de Bing, de Google o de Brave | `robots.txt` abierto a todos, `llms.txt`, HTML semántico, JSON-LD y descripciones claras por página |
| **APIs de búsqueda para agentes** | Exa, Tavily, Linkup, Firecrawl Search | Descargan el HTML; algunos renderizan | Igual que el grupo anterior |
| **Imágenes, vídeo y audio** | Google Images y Lens, Bing Images, Yandex Images, Baidu Images, TinEye, Pinterest Lens, Openverse, YouTube, Vimeo, Dailymotion… | Leen `alt`, el texto cercano y `og:image` | `alt` en las imágenes de los componentes; `og:image` de 1200×630 |
| **Código y paquetes** | npm Search, Libraries.io, GitHub Code Search, GitLab, Sourcegraph, grep.app, searchcode, Stack Overflow, MDN, DevDocs, Docker Hub, Artifact Hub, Maven Central, PyPI, crates.io, NuGet, RubyGems, Packagist, pkg.go.dev | Leen el repositorio y el `package.json` | `keywords`, `description` y `README` en el paquete; JSON-LD `SoftwareSourceCode` |
| **Especializados** | Académicos (Google Scholar, Semantic Scholar, PubMed…), datos (Google Dataset Search, Kaggle, Zenodo…), noticias, patentes y leyes, empleo, mapas, viajes, compras e inmuebles, redes sociales | Indexan un tipo de contenido concreto | Depende de tu página: añade el tipo de schema.org que corresponda (abajo) |
| **Históricos** | AltaVista, Ask Jeeves, Archie, Infoseek, Inktomi, AlltheWeb, Teoma, Cuil, Blekko, Neeva, Gigablast y los demás ya cerrados | Ya no rastrean | Nada que hacer |

### Datos estructurados según lo que muestres

Los buscadores especializados y los resultados enriquecidos de Google y Bing usan [schema.org](https://schema.org). Combínalos con los componentes de SAMI:

| Si tu página tiene… | Componentes de SAMI | Tipo de schema.org |
|---|---|---|
| Productos y precios | `sami-product-card`, `sami-price-breakdown`, `sami-cart` | `Product`, `Offer` |
| Cursos | `sami-course-card`, `sami-progress` | `Course` |
| Eventos y reservas | `sami-calendar`, `sami-range-calendar`, `sami-event-form` | `Event` |
| Ofertas de empleo | formularios y listas | `JobPosting` (Google for Jobs, Indeed, LinkedIn) |
| Un negocio con dirección | `sami-map` | `LocalBusiness` |
| Preguntas frecuentes | `sami-accordion` | `FAQPage` |
| Artículos o documentación | secciones de sitio | `Article` / `TechArticle` + `BreadcrumbList` (como las páginas de la galería) |
| Conjuntos de datos | `sami-data-table`, gráficos | `Dataset` (Google Dataset Search) |
| Publicaciones científicas | — | metadatos `citation_*` (Google Scholar) |

### Herramientas de cada buscador

- Envía el sitemap y revisa los errores en:
  - [Google Search Console](https://search.google.com/search-console);
  - [Bing Webmaster Tools](https://www.bing.com/webmasters), que alimenta a Yahoo, DuckDuckGo, Ecosia y Copilot;
  - [Yandex Webmaster](https://webmaster.yandex.com);
  - [Baidu](https://ziyuan.baidu.com);
  - [Naver Search Advisor](https://searchadvisor.naver.com);
  - [Seznam Webmaster](https://search.seznam.cz/wmt).
- [IndexNow](https://www.indexnow.org) avisa al momento de los cambios a Bing, Yandex, Seznam, Naver y Yep.

### Lo que lleva cada página de la galería

- `title`, `description`, `author`, `canonical`, `hreflang` (es, en, pt y x-default) y `robots`.
- Open Graph y Twitter con el título y la descripción de esa página.
- Icono SVG, `apple-touch-icon` PNG de 180 px y `manifest` con iconos PNG de 192 y 512 px.
- JSON-LD `TechArticle` + `BreadcrumbList`; la portada lleva el suyo.
- Un `<h1>`.
- Compatibilidad:
  - `X-UA-Compatible` para Internet Explorer;
  - `renderer` para los navegadores chinos de doble motor;
  - `color-scheme` y `theme-color`.
- Paginador e índice de páginas en el HTML, y `<noscript>`.

`scripts/gallery-snippets.js` lo mantiene al día: al añadir una página, se generan solos su paginador, su índice, su JSON-LD y sus metadatos sociales. `npm run seo -- --site https://tu-dominio.com` incluye todas las páginas en el sitemap y vuelve absolutas las URL, también las del JSON-LD.

## Lista de comprobación

- [ ] Un solo `<h1>` por página y títulos en orden (`h2` → `h3`).
- [ ] `title` y `description` únicos por página e idioma.
- [ ] `alt` en todas las imágenes con contenido; `alt=""` en las decorativas.
- [ ] Enlaces con texto que diga adónde llevan (no «clic aquí»).
- [ ] `hreflang` recíprocos entre idiomas y `x-default`.
- [ ] Sitemap enviado a Google Search Console y Bing Webmaster Tools. Bing alimenta también a DuckDuckGo, Ecosia y Yahoo.
- [ ] Prueba con [PageSpeed Insights](https://pagespeed.web.dev) y con la [prueba de resultados enriquecidos](https://search.google.com/test/rich-results).
