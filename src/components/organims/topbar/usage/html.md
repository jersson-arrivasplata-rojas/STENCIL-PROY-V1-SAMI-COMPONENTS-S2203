```html
<sami-app-shell>
  <sami-topbar slot="topbar" search-label="Buscar o ir a…">
    <sami-breadcrumbs items='[{"label":"Inicio","href":"/"},{"label":"Ventas"}]'></sami-breadcrumbs>
    <sami-theme-toggle slot="actions"></sami-theme-toggle>
  </sami-topbar>
</sami-app-shell>
```

### Barra solo para móvil con botón «Menú» (sitios con barra lateral fija)

```html
<sami-app-shell breakpoint="1100">
  <sami-app-sidebar slot="sidebar" variant="muted">…</sami-app-sidebar>
  <sami-topbar slot="topbar" mobile-only menu-label="Menú" menu-placement="end">
    <a href="#inicio">Norte Labs</a>
  </sami-topbar>
</sami-app-shell>
```

- `menu-label`: texto visible junto al icono (sin él, solo el icono con nombre accesible).
- `menu-placement="end"`: el botón va a la derecha.
- `mobile-only`: la barra se oculta cuando la barra lateral está fija. Dentro de `sami-app-shell` sigue su `breakpoint`; suelta, se oculta desde 1024 px.
- El shell pone en el botón `aria-expanded` y `aria-controls`.
