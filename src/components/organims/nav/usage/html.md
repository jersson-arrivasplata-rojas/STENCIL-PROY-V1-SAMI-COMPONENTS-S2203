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
