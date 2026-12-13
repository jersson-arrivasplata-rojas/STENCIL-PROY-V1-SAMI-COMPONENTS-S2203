# SAMI en cualquier framework

SAMI son **Web Components** (custom elements estándar, sin Shadow DOM). Por eso funcionan en cualquier tecnología que acabe pintando HTML en un navegador: frameworks de JavaScript, metaframeworks con SSR, bibliotecas orientadas a HTML, frameworks de servidor (C#, Java, PHP, Elixir, Python, Rust) y generadores de sitios estáticos.

Esta guía agrupa más de 90 tecnologías según **cómo** se usa SAMI en cada una. Casi todas siguen una de cinco recetas.

## Lo que necesitas en todos los casos

1. **Cargar SAMI una vez por página**:
   - los estilos, `sami.css`;
   - el cargador, `defineCustomElements()` desde un bundler, o `sami.esm.js` y `sami.js` desde una etiqueta `<script>`.
2. **Escribir las etiquetas** `<sami-…>` en tus plantillas, como cualquier etiqueta HTML.
3. **Pasar datos.**
   - Textos y números van como atributos: `label="Correo"`.
   - Listas y objetos van como propiedad (`el.rows = [...]`) o como JSON en el atributo: `rows='[...]'`.
4. **Escuchar eventos.** Todos empiezan por `sami` y llevan el dato en `event.detail`: `samiChange`, `samiInput`, `samiSelect`…

```bash
npm install @jersson-arrivasplata-rojas/sami
```

```js
// Con bundler (Vite, webpack, esbuild, Rollup, Parcel, Turbopack…)
import '@jersson-arrivasplata-rojas/sami/dist/sami/sami.css';
import { defineCustomElements } from '@jersson-arrivasplata-rojas/sami/loader';
defineCustomElements();
```

```html
<!-- Sin bundler: en el <head> de tu plantilla base -->
<link rel="stylesheet" href="https://unpkg.com/@jersson-arrivasplata-rojas/sami/dist/sami/sami.css" />
<script type="module" src="https://unpkg.com/@jersson-arrivasplata-rojas/sami/dist/sami/sami.esm.js"></script>
<script nomodule src="https://unpkg.com/@jersson-arrivasplata-rojas/sami/dist/sami/sami.js"></script>
```

Si solo usas algunos componentes, impórtalos sueltos para que tu bundler deje fuera el resto (*tree-shaking*):

```js
import { defineCustomElement } from '@jersson-arrivasplata-rojas/sami/dist/components/sami-button';
defineCustomElement();
```

### Dos reglas que evitan casi todos los problemas

- **Con SSR, registra en el cliente.**
  - El servidor pinta las etiquetas y su contenido, y el navegador las activa.
  - Llama a `defineCustomElements()` donde solo se ejecute en el navegador: `useEffect`, `onMount`, un *plugin* `.client`, `clientModules`…
  - Pon el texto importante dentro de la etiqueta (slots) o junto a ella: así lo ven los buscadores aunque no ejecuten JavaScript.
- **En plantillas que lee el navegador, los atributos pasan a minúsculas.**
  - Es el caso de Alpine.js, petite-vue, Knockout y otras bibliotecas con plantillas en el propio HTML.
  - `@samiChange` se convierte en `@samichange` y no escucha nada.
  - Usa el modificador que pasa a *camelCase* (`.camel` en Alpine) o `addEventListener('samiChange', …)`.
  - Las plantillas compiladas (JSX, SFC de Vue, Angular, Svelte, Lit) conservan las mayúsculas.

## Recetas

| Receta | Cuándo | Tecnologías |
|---|---|---|
| **A. Etiquetas y script** | El HTML lo pinta el servidor o una biblioteca ligera. | HTML, HTMX, Hotwire (Turbo y Stimulus), Unpoly, Datastar, jQuery, _hyperscript, Alpine.js, petite-vue, Knockout, Backbone, Mithril, Riot, Marko, Ember, Aurelia, Elm, Stencil |
| **B. Framework con componentes** | El framework pinta el DOM en el navegador. | React, Preact, Vue, Angular, Svelte, SolidJS, Qwik, Lit |
| **C. Metaframework con SSR** | Igual que B, pero se registra solo en el cliente. | Next.js, Remix, React Router, Gatsby, TanStack Start, Waku, Vike, Nuxt, SvelteKit, SolidStart, Qwik City, Analog.js, Fresh, Astro |
| **D. Framework de servidor** | La interfaz se escribe en C#, Java, PHP, Elixir, Python o Rust. | Blazor, Vaadin, Jakarta Faces, Apache Wicket, GWT, Phoenix LiveView, Laravel Livewire, Leptos, Yew, Dioxus, Sycamore, Reflex, Streamlit, NiceGUI, Flutter Web, Flet |
| **E. Sitio estático** | Plantilla base + Markdown. | Hugo, Jekyll, Eleventy, Zola, Hexo, Pelican, Sphinx, MkDocs, Docusaurus, VitePress, Starlight, Nextra, Astro |

Las bibliotecas de CSS y de componentes (Tailwind, Bootstrap, Material UI, PrimeNG…) **conviven** con SAMI: ver [Junto a otros frameworks de CSS y componentes](#junto-a-otros-frameworks-de-css-y-componentes).

---

## A. Etiquetas y script

Carga SAMI en el `<head>` (ver arriba) y escribe las etiquetas. Los elementos que llegan después se activan solos, sin código extra: fragmentos de HTMX, Turbo, Unpoly o Datastar, o HTML pintado por jQuery. La API del navegador `customElements` se encarga.

| Tecnología | Atributos y datos | Eventos |
|---|---|---|
| **HTML / JavaScript** | `el.rows = [...]` | `el.addEventListener('samiChange', e => …)` |
| **HTMX** | El servidor devuelve `<sami-…>` con sus atributos. | `hx-trigger="samiChange"` (con `hx-post`, `hx-vals='js:{v: event.detail}'`) |
| **Hotwire · Turbo** | Igual que HTML. Turbo Drive cambia el `<body>` y los elementos se reactivan. Deja el script en el `<head>` con `data-turbo-track="reload"`. | Stimulus: `data-action="samiChange->form#save"` |
| **Unpoly** | Igual que HTML. | `up.compiler('sami-text-field', el => el.addEventListener('samiChange', …))` |
| **Datastar** | Señales a atributos con su sintaxis de atributos. | `addEventListener` en un script, o el binding de eventos de Datastar (el nombre del atributo va en minúsculas). |
| **jQuery** | `$('sami-data-table').prop('rows', filas)` | `$('sami-text-field').on('samiChange', e => e.detail)` |
| **_hyperscript** | Atributos normales. | `_="on samiChange put event.detail into #salida"` |
| **Alpine.js** | `:label="texto"`; objetos con `x-init="$el.rows = filas"` | `x-on:sami-change.camel="valor = $event.detail"` |
| **petite-vue** | `:label="texto"` | `@vue:mounted="$el.addEventListener('samiChange', e => valor = e.detail)"` |
| **Knockout** | `attr: { label: texto }`; objetos con un *custom binding* que asigne la propiedad. | `event: { samiChange: guardar }` |
| **Backbone** | `this.$('sami-data-table')[0].rows = filas` | `events: { 'samiChange sami-text-field': 'guardar' }` |
| **Mithril** | `m('sami-button', { variant: 'primary' })` | `oncreate: v => v.dom.addEventListener('samiChange', …)` |
| **Riot** | Atributos en la plantilla. | `onMounted() { this.$('sami-text-field').addEventListener('samiChange', …) }` |
| **Marko** | Atributos en la plantilla. | `addEventListener` en `onMount()` |
| **Ember** | Atributos en la plantilla; objetos con un *modifier* que asigne la propiedad. | `{{on "samiChange" this.guardar}}` |
| **Aurelia** | Atributos o `rows.bind="filas"` | `addEventListener` en `attached()`, o el binding `.trigger` en minúsculas si tu versión no conserva el *camelCase* |
| **Elm** | `Html.node "sami-data-table" [ Html.Attributes.property "rows" (encodeFilas filas) ] []` | `Html.Events.on "samiChange" (Decode.field "detail" Decode.string)` |
| **Stencil** | Instala SAMI y úsalo en tus JSX como cualquier etiqueta. | `onSamiChange={e => …}` |

```html
<!-- HTMX: guarda al cambiar, el servidor devuelve otro fragmento con componentes SAMI -->
<sami-text-field name="correo" label="Correo"
  hx-post="/perfil" hx-trigger="samiChange delay:400ms" hx-target="#estado"></sami-text-field>

<!-- Alpine.js: .camel convierte sami-change en samiChange -->
<div x-data="{ correo: '' }">
  <sami-text-field label="Correo" x-on:sami-change.camel="correo = $event.detail"></sami-text-field>
  <p x-text="correo"></p>
</div>
```

## B. Framework con componentes

| Framework | Registrar | Datos | Eventos |
|---|---|---|---|
| **React 19** | `defineCustomElements()` en el punto de entrada | `<sami-data-table rows={filas}>`: React 19 asigna propiedades | `ref` + `addEventListener('samiChange', …)`, o los envoltorios. React 19 también acepta `onsamiChange` (el nombre tal cual, en minúscula la «s»), pero los tipos no lo declaran. |
| **React 16–18** | Igual | Envoltorios de `frameworks/react`: `<SamiDataTable rows={filas}>` | `<SamiTextField onSamiChange={…}>` |
| **Preact** | Igual | `rows={filas}`: Preact asigna propiedades si el elemento las tiene | `onsamiChange={e => …}` |
| **Vue 3** | `defineCustomElements()` en `main.js`, más `isCustomElement` | `:rows="filas"` (o `:rows.prop`) | `@samiChange="guardar"` |
| **Angular** | `defineCustomElements()` en `main.ts`, más `CUSTOM_ELEMENTS_SCHEMA`, o las directivas de `frameworks/angular` | `[rows]="filas"` | `(samiChange)="guardar($event.detail)"`; `ngModel` con las directivas |
| **Svelte 5** | `defineCustomElements()` en `main.js` | `rows={filas}` | `onsamiChange={e => …}` |
| **Svelte 4** | Igual | `rows={filas}` | `on:samiChange={e => …}` |
| **SolidJS** | `defineCustomElements()` en `index.tsx` | `prop:rows={filas()}` | `on:samiChange={e => …}` |
| **Qwik** | `useVisibleTask$(() => defineCustomElements())` | Atributos, o la propiedad desde la tarea | `ref` + `addEventListener` dentro de `useVisibleTask$` |
| **Lit** | Importa el cargador una vez | `.rows=${filas}` | `@samiChange=${e => …}` |

```js
// Vue 3 + Vite: que Vue no intente resolver <sami-…> como componentes suyos
// vite.config.js
import vue from '@vitejs/plugin-vue';
export default {
  plugins: [vue({ template: { compilerOptions: { isCustomElement: tag => tag.startsWith('sami-') } } })],
};
```

```ts
// Angular (standalone)
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
@Component({
  selector: 'app-perfil',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<sami-text-field label="Correo" (samiChange)="correo = $event.detail"></sami-text-field>`,
})
export class PerfilComponent {
  correo = '';
}
```

```tsx
// SolidJS
<sami-data-table prop:rows={filas()} on:samiSelect={e => elegir(e.detail)} />
```

**TypeScript con JSX** (React, Preact, Solid y Qwik): declara las etiquetas una vez. Los tipos de cada componente están en `@jersson-arrivasplata-rojas/sami` (`JSX.IntrinsicElements`, `Components.SamiButton`…). Esos tipos nombran los eventos al estilo de Stencil (`onSamiChange`): en Stencil y en los envoltorios de React 16–18 es así; en el resto, escucha con `addEventListener` o con la sintaxis de la tabla.

```ts
// sami-jsx.d.ts
import type { JSX as Sami } from '@jersson-arrivasplata-rojas/sami';
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements extends Sami.IntrinsicElements {}
  }
}
```

## C. Metaframework con SSR

El servidor envía las etiquetas tal cual y el navegador las activa. Registra SAMI **solo en el cliente**:

| Metaframework | Dónde registrar |
|---|---|
| **Next.js** (App Router) y **Nextra** | Un componente `'use client'` que llame a `defineCustomElements()` en `useEffect`, incluido en `app/layout.tsx`. El CSS se importa en el *layout*. |
| **Remix**, **React Router** (framework), **TanStack Start**, **Waku**, **Vike** | `useEffect` en la ruta raíz, o el punto de entrada del cliente (`entry.client.tsx`). |
| **Gatsby** | `gatsby-browser.js`: `export const onClientEntry = () => defineCustomElements();` |
| **Nuxt** | `plugins/sami.client.ts`, más `vue.compilerOptions.isCustomElement` y `css` en `nuxt.config.ts`. |
| **SvelteKit** | `onMount(() => defineCustomElements())` en `+layout.svelte`. |
| **SolidStart** | `onMount` en `app.tsx`. |
| **Qwik City** | `useVisibleTask$` en el *layout* raíz. |
| **Analog.js** | `main.ts` (el del cliente), más `CUSTOM_ELEMENTS_SCHEMA`. |
| **Fresh** (Deno + Preact) | Las etiquetas en el JSX del servidor; el script con `type="module"` desde la CDN en `_app.tsx`; los eventos en una *island*. |
| **Astro** y **Starlight** | Un `<script>` en el *layout* que importe el cargador (Astro lo empaqueta y lo ejecuta en el navegador). Las etiquetas van en `.astro` o `.mdx`. |

```tsx
// Next.js · app/sami-client.tsx
'use client';
import { useEffect } from 'react';
import { defineCustomElements } from '@jersson-arrivasplata-rojas/sami/loader';
export function SamiClient() {
  useEffect(() => void defineCustomElements(), []);
  return null;
}
// app/layout.tsx: import '@jersson-arrivasplata-rojas/sami/dist/sami/sami.css'; y <SamiClient /> dentro del <body>
```

```ts
// Nuxt · nuxt.config.ts
export default defineNuxtConfig({
  css: ['@jersson-arrivasplata-rojas/sami/dist/sami/sami.css'],
  vue: { compilerOptions: { isCustomElement: tag => tag.startsWith('sami-') } },
});
// plugins/sami.client.ts
import { defineCustomElements } from '@jersson-arrivasplata-rojas/sami/loader';
export default defineNuxtPlugin(() => defineCustomElements());
```

```astro
---
// Astro · src/layouts/Base.astro
import '@jersson-arrivasplata-rojas/sami/dist/sami/sami.css';
---
<html lang="es"><body><slot /></body></html>
<script>
  import { defineCustomElements } from '@jersson-arrivasplata-rojas/sami/loader';
  defineCustomElements();
</script>
```

## D. Frameworks de servidor (otros lenguajes)

La idea es la misma en todos:

1. Carga SAMI en la plantilla base.
2. Escribe las etiquetas desde el lenguaje del servidor.
3. Pasa los eventos del navegador al servidor con el mecanismo de cada framework.

| Framework | Cómo |
|---|---|
| **Blazor** (C#) | Las etiquetas van en los `.razor`, y el script y el CSS en `App.razor` o `index.html`. Para `@onsamichange`, registra el evento en JS con `Blazor.registerCustomEventType('samichange', { browserEventName: 'samiChange', createEventArgs: e => ({ value: e.detail }) })` y en C# con `[EventHandler("onsamichange", typeof(SamiChangeArgs), true, true)]`. |
| **Vaadin** (Java) | Una clase `@Tag("sami-button") @NpmPackage(value = "@jersson-arrivasplata-rojas/sami", version = "…") @JsModule("@jersson-arrivasplata-rojas/sami/loader")`. Datos con `getElement().setProperty(…)` y eventos con `getElement().addEventListener("samiChange", e -> …).addEventData("event.detail")`. |
| **Jakarta Faces** y **Apache Wicket** (Java) | Las etiquetas en las vistas (`.xhtml` / `.html`) y el script en la plantilla. Los eventos, en JavaScript o con un *behavior* que llame al servidor. |
| **GWT** (Java) | `DomGlobal.document.createElement("sami-button")` con Elemental2; eventos con `addEventListener`. |
| **Phoenix LiveView** (Elixir) | Las etiquetas en HEEx. Para los componentes con estado, un contenedor con `id` y `phx-update="ignore"`. Los eventos, con un *hook*: `this.el.addEventListener('samiChange', e => this.pushEvent('cambio', { valor: e.detail }))`. |
| **Laravel Livewire** (PHP) | `wire:ignore` en el contenedor; eventos con Alpine: `x-on:sami-change.camel="$wire.set('correo', $event.detail)"`. |
| **Leptos, Yew, Dioxus, Sycamore** (Rust) | Las etiquetas con atributos en `view!`, `html!` o `rsx!`. Objetos con `js_sys::Reflect::set` sobre el elemento, y eventos con `web_sys` (`add_event_listener_with_callback("samiChange", …)`). |
| **NiceGUI** (Python) | `ui.add_head_html(...)` con el CSS y el script; `ui.element('sami-button').props('variant=primary').on('samiChange', manejar, ['detail'])`. |
| **Streamlit** (Python) | Componentes v2 (`st.components.v2.component`): se montan en la propia página, **sin iframe**. Con `isolate_styles=False` reciben los estilos de SAMI, y los valores vuelven a Python con `setStateValue` / `setTriggerValue`. Ver el ejemplo de abajo. Para HTML sin JavaScript basta `st.html`. |
| **Reflex** (Python) | Un componente propio que envuelva la etiqueta, o `rx.html(...)` para contenido estático; el script en `head_components`. |
| **Flutter Web** (Dart) | `HtmlElementView` (*platform view*) con el elemento creado desde `package:web`; el script en `web/index.html`. |
| **Flet** (Python) | Una **extensión de Flet** (`flet create --template extension`) que en web pinta la etiqueta real con `HtmlElementView.fromTagName` y en Android, iOS y macOS usa `flet-webview` con una página de SAMI. Las propiedades van del control de Python al de Dart, y los eventos `sami…` vuelven con `control.triggerEvent`. Ver el esquema de abajo. |

### Streamlit: componentes v2, sin iframe

```python
import streamlit as st

CDN = "https://unpkg.com/@jersson-arrivasplata-rojas/sami/dist/sami"

JS = """
export default function (component) {
  const { parentElement, data, setStateValue } = component;
  // SAMI se carga una sola vez en la página de Streamlit
  if (!document.querySelector('script[data-sami]')) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = data.cdn + '/sami.css';
    const js = document.createElement('script');
    js.type = 'module';
    js.src = data.cdn + '/sami.esm.js';
    js.dataset.sami = '';
    document.head.append(css, js);
  }
  const field = document.createElement('sami-text-field');
  field.setAttribute('label', data.label);
  field.addEventListener('samiChange', e => setStateValue('value', e.detail));
  parentElement.appendChild(field);
  return () => field.remove();
}
"""

# isolate_styles=False: el componente vive en el DOM de la página (sin Shadow DOM), como SAMI espera
sami_text_field = st.components.v2.component("sami_text_field", js=JS, isolate_styles=False)

resultado = sami_text_field(
    data={"label": "Correo", "cdn": CDN},
    default={"value": ""},
    on_value_change=lambda: None,
    key="correo",
)
st.write("Escribiste:", resultado.value)
```

- `setStateValue` guarda un valor que se mantiene entre ejecuciones, como el texto de un campo.
- `setTriggerValue` envía un evento de un solo uso, como un clic en un botón.
- En una app grande, empaqueta el JS con el [componente por paquete](https://docs.streamlit.io/develop/concepts/custom-components/components-v2/package-based) e importa `@jersson-arrivasplata-rojas/sami/loader` en lugar de la CDN.

### Flet: una extensión que envuelve los componentes

Flet dibuja con Flutter, así que SAMI entra como una vista nativa de cada plataforma, dentro de una extensión propia:

```bash
flet create --template extension --project-name flet-sami
```

```python
# src/flet_sami/sami_element.py: el control que se usa desde Python
from typing import Optional
import flet as ft

@ft.control("SamiElement")
class SamiElement(ft.LayoutControl):
    tag: str = "sami-button"            # la etiqueta de SAMI
    attrs: Optional[dict] = None        # atributos: {"label": "Guardar", "variant": "primary"}
    on_sami_event: Optional[ft.EventHandler[ft.Event]] = None  # samiChange, samiClick…

# En la app
page.add(SamiElement(tag="sami-text-field", attrs={"label": "Correo"}, on_sami_event=lambda e: print(e.data)))
```

En el lado de Dart (`lib/src/sami_element.dart`):

- **Web:** `HtmlElementView.fromTagName(tagName: tag, onElementCreated: …)` crea el elemento real en la página. En `onElementCreated` se ponen los atributos y se escucha `sami…`, que se reenvía con `control.triggerEvent("sami_event", {"type": e.type, "detail": …})`. La página web de Flet carga `sami.css` y `sami.esm.js` en `web/index.html`.
- **Android, iOS y macOS:** el mismo control devuelve la vista web de [`flet-webview`](https://pypi.org/project/flet-webview/) (o `webview_flutter`) con una página que carga SAMI. Los eventos llegan por el canal de JavaScript de la vista web.
- Cada propiedad se lee con `control.getString(...)` y se envuelve en `LayoutControl(control: control, child: …)`, como en la plantilla.
- `flet-webview` no funciona en Windows ni en Linux. Allí SAMI solo se puede usar abriendo la app web en el navegador.

Para pantallas enteras hechas con SAMI dentro de una app de Flet, lo más simple es cargar la página completa en `flet-webview`. Para un control suelto dentro de una pantalla de Flet, usa la extensión.

## E. Sitios estáticos y documentación

Añade el CSS y el script a la plantilla base y escribe las etiquetas en las plantillas o en el Markdown (como HTML).

| Generador | Dónde |
|---|---|
| **Hugo** | `layouts/_default/baseof.html`. Para HTML dentro de Markdown, activa `markup.goldmark.renderer.unsafe = true`. |
| **Jekyll** | `_layouts/default.html` |
| **Eleventy** | El *layout* base (Nunjucks, Liquid…) |
| **Zola** | `templates/base.html` |
| **Hexo** | El *layout* del tema |
| **Pelican** | `base.html` del tema |
| **Sphinx** | En `conf.py`: `html_css_files` y `html_js_files = [('https://…/sami.esm.js', {'type': 'module'})]`. Las etiquetas, con `.. raw:: html`. |
| **MkDocs** | `extra_css` y `extra_javascript` (con `type: module`) en `mkdocs.yml` |
| **Docusaurus** | `clientModules` con un archivo que llame a `defineCustomElements()`, el CSS en `customCss`, y las etiquetas en MDX |
| **VitePress** | En `.vitepress/config`: `vue.template.compilerOptions.isCustomElement`. En `enhanceApp`, `if (!import.meta.env.SSR) defineCustomElements()`. |
| **Starlight**, **Astro** | Ver Astro en la receta C. |
| **Nextra** | Ver Next.js en la receta C. |

## Junto a otros frameworks de CSS y componentes

SAMI no usa Shadow DOM y todas sus clases empiezan por `sami-`. Por eso convive con:

- los frameworks de CSS: **Tailwind CSS**, **UnoCSS**, **Bootstrap**, **Bulma**, **Foundation**, **Pico CSS**, **Materialize**, **Semantic UI** y **UIkit**;
- los kits de componentes: **daisyUI**, **Flowbite**, **Material UI**, **Ant Design**, **shadcn/ui**, **Chakra UI**, **Radix UI**, **PrimeReact**, **PrimeVue**, **PrimeNG**, **Vuetify** y **Quasar**.

- **Orden de carga.**
  - Si el otro framework trae un *reset*, como el *preflight* de Tailwind o el *reboot* de Bootstrap, carga `sami.css` **después**. Así los campos y botones de SAMI conservan su aspecto.
  - Si quieres que mande el otro, cárgalo después y usa solo los componentes de SAMI.
- **Un solo color de marca.** Define las variables del otro framework a partir de las de SAMI. Así `applyBrand()` y el editor de tema cambian todo a la vez:

  ```css
  /* Tailwind CSS v4 */
  @theme {
    --color-primary: var(--sami-accent);
    --radius-lg: var(--sami-radius-lg);
  }

  /* Bootstrap 5.3 */
  :root {
    --bs-primary: var(--sami-accent);
    --bs-body-font-family: var(--sami-font);
  }
  ```
- **Quasar** con Vite: `build.viteVuePluginOptions.template.compilerOptions.isCustomElement`.
- **PrimeNG**: las mismas reglas que Angular (`CUSTOM_ELEMENTS_SCHEMA`).
- **PrimeVue** y **Vuetify**: las mismas que Vue (`isCustomElement`).
- **Una pantalla, un lenguaje visual.** Mezclar dos kits en el mismo formulario se nota. Usa SAMI para lo que no tiene el otro (la pizarra, el calendario, el teclado bancario o los widgets) o en pantallas completas.

## Comprobar que funciona

- En la consola: `customElements.get('sami-button')` devuelve una clase.
- Los eventos llegan: `document.addEventListener('samiChange', e => console.log(e.target.tagName, e.detail))`.
- Sin JavaScript, la página sigue mostrando el contenido estático y el `<noscript>`. Ver [Compatibilidad con navegadores](browser-support.md) y [SEO](seo.md).
