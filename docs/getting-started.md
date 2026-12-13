# Guía de inicio

SAMI es una librería de Web Components (etiquetas `<sami-…>`) para construir paneles de negocio, tiendas online, reservas, cursos, formularios y documentos. Las etiquetas funcionan en HTML puro y en React, Angular y Vue. Además:

- es accesible (WAI-ARIA y teclado completo);
- está en tres idiomas: español, inglés y portugués;
- sanea enlaces y HTML.

Cada componente de la galería (`demo/components.html`) trae su recuadro **«Cómo usar»** con el código listo para copiar.

## 1. Instalar

```bash
npm install @jersson-arrivasplata-rojas/sami
```

Sin bundler (CDN, una vez publicado el paquete):

```html
<link rel="stylesheet" href="https://unpkg.com/@jersson-arrivasplata-rojas/sami/dist/sami/sami.css" />
<script type="module" src="https://unpkg.com/@jersson-arrivasplata-rojas/sami/dist/sami/sami.esm.js"></script>
<script nomodule src="https://unpkg.com/@jersson-arrivasplata-rojas/sami/dist/sami/sami.js"></script>
```

Las tres etiquetas van **una sola vez** por página:

- `sami.css` trae los tokens, la tipografía, los campos y la rejilla.
- `sami.esm.js` carga cada componente cuando aparece en la página.
- `sami.js` es la versión ES5 para navegadores antiguos.

## 2. Primer uso

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>Mi panel</title>
    <link rel="stylesheet" href="node_modules/@jersson-arrivasplata-rojas/sami/dist/sami/sami.css" />
    <script type="module" src="node_modules/@jersson-arrivasplata-rojas/sami/dist/sami/sami.esm.js"></script>
    <script nomodule src="node_modules/@jersson-arrivasplata-rojas/sami/dist/sami/sami.js"></script>
  </head>
  <body class="sami-body">
    <sami-text-field label="Correo" type="email" autocomplete="email" required></sami-text-field>
    <sami-button variant="primary" icon="send">Enviar</sami-button>
  </body>
</html>
```

### Pasar datos

Las props que reciben listas u objetos (`items`, `columns`, `rows`, `options`, `workspaces`…) aceptan dos formas:

- **JSON en el atributo**, con comillas simples por fuera:
  ```html
  <sami-segmented value="mes" options='[{"value":"semana","label":"Semana"},{"value":"mes","label":"Mes"}]'></sami-segmented>
  ```
- **Por JavaScript**, asignando la propiedad:
  ```js
  document.querySelector('sami-data-table').rows = [{ id: 1, nombre: 'Norte Labs S.A.C.' }];
  ```

### Escuchar eventos

Todos los eventos empiezan por `sami`:

```js
document.querySelector('sami-text-field').addEventListener('samiChange', e => console.log(e.detail));
```

## 3. Con frameworks

| Entorno | Cómo |
|---|---|
| React 19 | Usa las etiquetas `<sami-…>` directamente. Para eventos, `ref` + `addEventListener`, o los envoltorios. |
| React 16–18 | `frameworks/react`: `<SamiTextField onSamiChange={…}>`, con tipos. |
| Angular | `frameworks/angular` (directivas y `ngModel`) o `CUSTOM_ELEMENTS_SCHEMA` + `defineCustomElements()`. |
| Vue 3 | `frameworks/vue` (con `v-model`) o `app.config.compilerOptions.isCustomElement = t => t.startsWith('sami-')`. |

Svelte, Solid, Qwik, Lit, Next.js, Nuxt, SvelteKit, Astro, HTMX, Alpine.js, Hotwire, Blazor, Phoenix LiveView, Rust, Python, generadores de sitios estáticos y más: [SAMI en cualquier framework](frameworks.md).

Con un bundler (Vite, webpack…):

```js
import '@jersson-arrivasplata-rojas/sami/dist/sami/sami.css';
import { defineCustomElements } from '@jersson-arrivasplata-rojas/sami/loader';
defineCustomElements();
```

## 4. Una aplicación completa en minutos

`sami-app-shell` monta la estructura y `sami-app-sidebar` la barra lateral. La barra lateral:

- trae selector de espacio de trabajo y menú de ayuda;
- tiene 4 anchos, `sm` 232, `md` 272, `lg` 312 y `xl` 352 px, o un número en px;
- se puede contraer a 64 px y ensanchar arrastrando el borde;
- recuerda su estado en `localStorage`.

```html
<sami-app-shell>
  <sami-app-sidebar
    slot="sidebar"
    heading="Norte Labs"
    subheading="Plan Growth"
    logo="img/logo.svg"
    width="md"
    resizable
    storage-key="mi-app-sidebar"
    footer-heading="Ayuda"
    footer-icon="help-circle"
  >
    <sami-nav id="nav"></sami-nav>
    <sami-usage-card slot="extra" heading="Créditos" value="320" max="500" value-text="320 de 500"></sami-usage-card>
  </sami-app-sidebar>

  <sami-topbar slot="topbar" search-label="Buscar…">
    <sami-language-switcher slot="actions" storage-key="mi-app-lang"></sami-language-switcher>
    <sami-theme-toggle slot="actions"></sami-theme-toggle>
  </sami-topbar>

  <main>…</main>
</sami-app-shell>
```

Al contraer la barra, los hijos se adaptan solos:

- `sami-nav` pasa a iconos;
- `sami-usage-card` pasa a un anillo compacto.

Por JavaScript se controla con:

- los métodos `toggle()`, `setWidth(px)` y `getWidth()`;
- los eventos `samiCollapse`, `samiResize`, `samiWorkspaceChange` y `samiMenuSelect`.

## 5. Mostrar código en tu propia documentación

`sami-code-snippet` pinta código con resaltado, pestañas y botón de copiar. El código siempre se trata como texto, nunca como HTML.

```html
<sami-code-snippet heading="Instalación" collapsible>
  <script type="text/plain" data-label="npm" data-language="shell">npm install @jersson-arrivasplata-rojas/sami</script>
  <script type="text/plain" data-label="HTML" data-language="html"><sami-button variant="primary">Hola</sami-button></script>
</sami-code-snippet>
```

Si el código incluye un cierre de script, escríbelo como `<\/script>` dentro de la etiqueta `<script type="text/plain">`; el componente lo restaura al mostrarlo.

## 6. Siguientes pasos

- [Idiomas (es / en / pt)](i18n.md)
- [Seguridad](security.md)
- [SEO y buscadores](seo.md)
- [Compatibilidad con navegadores](browser-support.md)
- La referencia de cada componente (props, eventos, métodos y CSS) está en `src/components/**/readme.md` y en la galería.
