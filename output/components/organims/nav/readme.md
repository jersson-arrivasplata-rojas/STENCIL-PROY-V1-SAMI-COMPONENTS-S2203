# sami-nav



<!-- Auto Generated Below -->


## Overview

Navegación lateral agrupada: secciones, ítems con icono y contador,
subgrupos plegables (aria-expanded) y filtro "Ir a una página".
El grupo que contiene el ítem activo se abre solo; aria-current="page" en el activo.
Pensada para el rail oscuro de <sami-app-shell> (tokens --sami-rail-*);
`variant="light"` la adapta a una barra lateral clara sobre la superficie.
`collapsed` la reduce a iconos: cada ítem muestra su nombre en un tooltip y los
subgrupos se abren en un menú lateral (sami-popover placement="right-start").
- `indicator="bar"` marca el activo con una barra a la izquierda (sin relleno).
- Grupos con `collapsible: true` pliegan su lista desde el título.
- `scrollspy` marca solo el enlace a la sección visible (`href="#id"`) al
  desplazarse por la página, para sitios de una página o índices.
- `remember` conserva la barra al cambiar de página (sitios de varias páginas HTML):
  la página nueva abre con la barra en el mismo scroll y el foco en el enlace activo.

## Usage

### Html

```html
<sami-nav id="nav" filterable label="Navegación del espacio"></sami-nav>
<script>
  document.getElementById('nav').data = [
    { items: [
      { label: 'Inicio', icon: 'home', href: '/', active: true },
      { label: 'Bandeja', icon: 'inbox', href: '/bandeja', badge: 12, badgeTone: 'accent' },
    ] },
    { heading: 'Trabajo', items: [
      { label: 'Clientes', icon: 'users', children: [
        { label: 'Empresas', href: '/empresas' },
        { label: 'Contactos', href: '/contactos' },
      ] },
    ] },
  ];
</script>
```

### Sitio de una página: barra indicadora, grupos plegables y sección activa

```html
<sami-nav id="site-nav" indicator="bar" scrollspy spy-offset="96" variant="light"></sami-nav>
<script>
  document.getElementById('site-nav').data = [
    { heading: 'Sobre nosotros', collapsible: true, items: [
      { label: 'Perfil', href: '#perfil' },
      { label: 'Servicios', href: '#servicios' },
      { label: 'Contacto', href: '#contacto' },
    ] },
    { heading: 'Publicaciones', collapsible: true, collapsed: true, items: [
      { label: 'Blog', href: '/blog' },
    ] },
  ];
  document.getElementById('site-nav').addEventListener('samiSpyChange', e => {
    history.replaceState(null, '', e.detail.href); // opcional: la URL sigue la sección
  });
</script>
```

- `indicator`: `fill` (fondo tintado, por defecto) o `bar` (barra a la izquierda y texto en negrita).
- Grupo con `collapsible: true`: el título es un botón con `aria-expanded`; `collapsed: true` lo cierra al inicio salvo que contenga el ítem activo.
- `scrollspy`: marca el enlace `#id` de la sección cuyo inicio ya pasó `spy-offset` px desde arriba (alto de tu cabecera fija + margen), la primera arriba del todo y la última al final de la página. Emite `samiSpyChange`.
- Colores: hereda los de `sami-app-sidebar` (todas sus variantes) o usa `variant="rail|light"` suelta.



## Properties

| Property     | Attribute    | Description                                                                                                                                                                                                                                          | Type                   | Default     |
| ------------ | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ----------- |
| `collapsed`  | `collapsed`  | Solo iconos (barra lateral contraída). El contenedor decide el ancho (~64 px).                                                                                                                                                                       | `boolean`              | `false`     |
| `data`       | `data`       | Grupos de navegación (array o JSON).                                                                                                                                                                                                                 | `NavGroup[] \| string` | `[]`        |
| `filterable` | `filterable` | Muestra el filtro de páginas.                                                                                                                                                                                                                        | `boolean`              | `false`     |
| `indicator`  | `indicator`  | Cómo se marca el ítem activo: fill (fondo tintado) o bar (barra a la izquierda y texto en negrita).                                                                                                                                                  | `"bar" \| "fill"`      | `'fill'`    |
| `label`      | `label`      | Nombre accesible del <nav>.                                                                                                                                                                                                                          | `string`               | `undefined` |
| `remember`   | `remember`   | Conserva la barra al pasar a otra página con un enlace del menú: la página nueva abre con la barra en el mismo scroll, el enlace activo a la vista y el foco en él. El valor es la clave en sessionStorage (vacío: `sami-nav`). Ver `rememberNav()`. | `string`               | `undefined` |
| `scrollspy`  | `scrollspy`  | Marca como activo el enlace `#id` de la sección visible al desplazarse.                                                                                                                                                                              | `boolean`              | `false`     |
| `spyOffset`  | `spy-offset` | Distancia en px desde arriba a la que una sección pasa a ser la actual (alto de la cabecera fija + margen).                                                                                                                                          | `number`               | `120`       |
| `variant`    | `variant`    | rail: fondo oscuro de la app (por defecto). light: barra lateral clara.                                                                                                                                                                              | `"light" \| "rail"`    | `'rail'`    |


## Events

| Event           | Description                                                             | Type                                                         |
| --------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------ |
| `samiNavigate`  | Se emite al activar un ítem (útil en SPA: haz preventDefault y navega). | `CustomEvent<{ item: NavItem; originalEvent: MouseEvent; }>` |
| `samiSpyChange` | Con `scrollspy`, al cambiar la sección actual.                          | `CustomEvent<{ href: string; item: NavItem; }>`              |


## Dependencies

### Depends on

- [sami-tooltip](../../molecules/tooltip)
- [sami-icon](../../atoms/icon)
- [sami-popover](../../molecules/popover)
- [sami-menu-item](../../molecules/menu-item)

### Graph
```mermaid
graph TD;
  sami-nav --> sami-tooltip
  sami-nav --> sami-icon
  sami-nav --> sami-popover
  sami-nav --> sami-menu-item
  sami-menu-item --> sami-icon
  style sami-nav fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
