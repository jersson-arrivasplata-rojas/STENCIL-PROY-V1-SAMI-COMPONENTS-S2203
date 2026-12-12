```html
<sami-app-shell storage-key="mi-app-rail">
  <sami-app-sidebar slot="sidebar" heading="Norte Labs" variant="dark">
    <sami-nav id="nav"></sami-nav>
  </sami-app-sidebar>
  <sami-topbar slot="topbar" search-label="Buscar…"></sami-topbar>
  <h1>Resumen</h1>
  <p slot="footer">© 2026 Norte Labs S.A.C.</p>
</sami-app-shell>
```

- `breakpoint` (px, 1024 por defecto): desde ese ancho el rail queda fijo; por debajo es un panel deslizante con fondo, `Esc`, bloqueo del scroll y foco de vuelta al botón que lo abrió. Elegir un enlace lo cierra.
- Lo abre el botón de `sami-topbar` (con `aria-expanded` y `aria-controls`) o `await shell.toggleSidebar()`.
- `samiDrawerToggle` (`{ open }`) avisa al abrir o cerrar el panel.
- Con `sami-app-sidebar` sigue su ancho, su color (`variant`) y su estado contraído.
