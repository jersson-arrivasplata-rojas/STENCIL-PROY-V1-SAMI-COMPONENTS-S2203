# SAMI en cada framework

SAMI son custom elements estándar sin Shadow DOM: funcionan en cualquier cosa que pinte HTML. Siempre son los mismos cuatro pasos:

1. Cargar `sami.css` y el cargador **una vez** (bundler: `defineCustomElements()`; sin bundler: `<script type="module" src="…/sami.esm.js">`).
2. Escribir las etiquetas `<sami-…>`.
3. Textos por atributo; listas y objetos por propiedad (o JSON en el atributo).
4. Escuchar eventos `sami*` (el dato en `event.detail`).

Para cargar solo algunos componentes (tree-shaking):

```js
import { defineCustomElement } from '@jersson-arrivasplata-rojas/sami/dist/components/sami-button';
defineCustomElement();
```

## Dos reglas que evitan casi todos los problemas

- **SSR → registrar en el cliente.** `defineCustomElements()` solo donde se ejecute en el navegador (`useEffect`, `onMount`, plugin `.client`…). El texto importante va dentro de la etiqueta para que se vea sin JS.
- **Plantillas que lee el navegador pasan los atributos a minúsculas** (Alpine, petite-vue, Knockout, Livewire): `@samiChange` se convierte en `@samichange` y no escucha nada. Usa el modificador `.camel` (`x-on:sami-change.camel`) o `addEventListener`. JSX, SFC de Vue, Angular, Svelte y Lit conservan las mayúsculas.

## Frameworks de componentes

| Framework | Registrar | Datos | Eventos |
|---|---|---|---|
| React 19 | `defineCustomElements()` en el punto de entrada | `<sami-data-table rows={filas}>` (asigna la propiedad) | `ref` + `addEventListener('samiChange', …)` |
| React 16–18 | Igual | Propiedad vía `ref` (`ref.current.rows = filas`) | `ref` + `addEventListener`. El repositorio trae envoltorios (`frameworks/react/src`) con `onSamiChange` si prefieres copiarlos. |
| Preact | Igual | `rows={filas}` | `onsamiChange={…}` |
| Vue 3 | `defineCustomElements()` en `main.js` + `isCustomElement` | `:rows="filas"` | `@samiChange="guardar"` |
| Angular | `defineCustomElements()` en `main.ts` + `schemas: [CUSTOM_ELEMENTS_SCHEMA]` | `[rows]="filas"` | `(samiChange)="guardar($event.detail)"` |
| Svelte 5 | `defineCustomElements()` en `main.js` | `rows={filas}` | `onsamiChange={e => …}` |
| Svelte 4 | Igual | `rows={filas}` | `on:samiChange={e => …}` |
| SolidJS | En `index.tsx` | `prop:rows={filas()}` | `on:samiChange={e => …}` |
| Qwik | `useVisibleTask$(() => defineCustomElements())` | Atributos o propiedad en la tarea | `addEventListener` en `useVisibleTask$` |
| Lit | Importa el cargador | `.rows=${filas}` | `@samiChange=${e => …}` |

### React 19

```tsx
import { useEffect, useRef } from 'react';
import '@jersson-arrivasplata-rojas/sami/dist/sami/sami.css';
import { defineCustomElements } from '@jersson-arrivasplata-rojas/sami/loader';
defineCustomElements();

export function Correo({ onChange }: { onChange: (v: string) => void }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const h = (e: Event) => onChange((e as CustomEvent<string>).detail);
    el.addEventListener('samiChange', h);
    return () => el.removeEventListener('samiChange', h);
  }, [onChange]);
  return <sami-text-field ref={ref} label="Correo" type="email" autocomplete="email" required />;
}
```

Tipos para JSX (React, Preact, Solid, Qwik):

```ts
// sami-jsx.d.ts
import type { JSX as Sami } from '@jersson-arrivasplata-rojas/sami';
declare module 'react' {
  namespace JSX { interface IntrinsicElements extends Sami.IntrinsicElements {} }
}
```

### Vue 3 + Vite

```js
// vite.config.js
import vue from '@vitejs/plugin-vue';
export default { plugins: [vue({ template: { compilerOptions: { isCustomElement: tag => tag.startsWith('sami-') } } })] };
```

```vue
<sami-select label="Periodo" :options="periodos" :value="periodo" @samiChange="periodo = $event.detail" />
```

### Angular (standalone)

```ts
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
@Component({
  selector: 'app-perfil',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<sami-text-field label="Correo" (samiChange)="correo = $event.detail"></sami-text-field>`,
})
export class PerfilComponent { correo = ''; }
// main.ts: import { defineCustomElements } from '@jersson-arrivasplata-rojas/sami/loader'; defineCustomElements();
// angular.json → styles: ["node_modules/@jersson-arrivasplata-rojas/sami/dist/sami/sami.css"]
```

## Metaframeworks con SSR (registrar solo en el cliente)

| Metaframework | Dónde |
|---|---|
| Next.js (App Router) | Componente `'use client'` con `defineCustomElements()` en `useEffect`, incluido en `app/layout.tsx`; el CSS se importa en el layout. |
| Remix / React Router / TanStack Start | `useEffect` en la ruta raíz o `entry.client.tsx`. |
| Nuxt | `plugins/sami.client.ts` + `vue.compilerOptions.isCustomElement` + `css` en `nuxt.config.ts`. |
| SvelteKit | `onMount(() => defineCustomElements())` en `+layout.svelte`. |
| Astro / Starlight | `<script>` en el layout que importe el cargador. |
| Gatsby | `gatsby-browser.js`: `export const onClientEntry = () => defineCustomElements();` |

```tsx
// Next.js · app/sami-client.tsx
'use client';
import { useEffect } from 'react';
import { defineCustomElements } from '@jersson-arrivasplata-rojas/sami/loader';
export function SamiClient() {
  useEffect(() => void defineCustomElements(), []);
  return null;
}
// app/layout.tsx: import '@jersson-arrivasplata-rojas/sami/dist/sami/sami.css'; y <SamiClient /> dentro de <body>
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
import '@jersson-arrivasplata-rojas/sami/dist/sami/sami.css';
---
<html lang="es"><body><slot /></body></html>
<script>
  import { defineCustomElements } from '@jersson-arrivasplata-rojas/sami/loader';
  defineCustomElements();
</script>
```

## HTML del servidor y bibliotecas ligeras

Carga SAMI en el `<head>` y escribe las etiquetas. Lo que llega después (fragmentos de HTMX, Turbo, Unpoly, jQuery) se activa solo.

```html
<!-- HTMX: guarda al cambiar -->
<sami-text-field name="correo" label="Correo"
  hx-post="/perfil" hx-trigger="samiChange delay:400ms" hx-target="#estado"></sami-text-field>

<!-- Alpine.js: .camel convierte sami-change en samiChange -->
<div x-data="{ correo: '' }">
  <sami-text-field label="Correo" x-on:sami-change.camel="correo = $event.detail"></sami-text-field>
</div>

<!-- Hotwire / Stimulus -->
<sami-text-field label="Correo" data-action="samiChange->form#save"></sami-text-field>
```

| Servidor | Cómo |
|---|---|
| Laravel Livewire | `wire:ignore` en el contenedor; eventos con Alpine: `x-on:sami-change.camel="$wire.set('correo', $event.detail)"`. |
| Phoenix LiveView | `phx-update="ignore"` en el contenedor con `id`; hook con `this.el.addEventListener('samiChange', e => this.pushEvent(…))`. |
| Blazor | Etiquetas en `.razor`; registra el evento con `Blazor.registerCustomEventType('samichange', { browserEventName: 'samiChange', createEventArgs: e => ({ value: e.detail }) })`. |
| Django, Rails, Flask, Spring (Thymeleaf), ASP.NET MVC, PHP | Etiquetas en la plantilla base; formularios clásicos: los campos SAMI con `name` envían su valor con el `<form>`. |
| Hugo, Jekyll, Eleventy, MkDocs, Docusaurus, VitePress | CSS y script en la plantilla base; etiquetas en las plantillas o en Markdown/MDX. |

## Junto a Tailwind, Bootstrap, Material UI…

- Si el otro trae un reset (preflight de Tailwind, reboot de Bootstrap), carga `sami.css` **después**.
- Un solo color de marca: define sus variables a partir de las de SAMI (`--color-primary: var(--sami-accent)` en Tailwind v4, `--bs-primary: var(--sami-accent)` en Bootstrap) para que `applyBrand()` lo cambie todo.
- No mezcles dos kits en el mismo formulario: una pantalla, un lenguaje visual.

## Comprobar

- `customElements.get('sami-button')` devuelve una clase.
- `document.addEventListener('samiChange', e => console.log(e.target.tagName, e.detail))` muestra los eventos.

Guía completa (más de 90 tecnologías: Blazor, Vaadin, Rust, Streamlit, Flet…): `node_modules/@jersson-arrivasplata-rojas/sami/docs/frameworks.md` o https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203/blob/master/docs/frameworks.md
