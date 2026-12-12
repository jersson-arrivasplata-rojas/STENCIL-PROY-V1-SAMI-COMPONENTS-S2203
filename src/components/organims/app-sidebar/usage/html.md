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
    workspace="norte-labs"
    workspaces='[{"value":"norte-labs","label":"Norte Labs","description":"Plan Growth"},{"value":"norte-retail","label":"Norte Retail","description":"Plan Pro"}]'
    footer-heading="Ayuda y recursos"
    footer-icon="help-circle"
    footer-menu='[{"label":"Centro de ayuda","icon":"book-open","href":"/ayuda"},{"label":"Atajos de teclado","icon":"keyboard","value":"atajos"}]'
  >
    <sami-nav id="nav"></sami-nav>
    <sami-usage-card slot="extra" heading="Créditos" value="320" max="500" value-text="320 de 500"></sami-usage-card>
  </sami-app-sidebar>
  <main>…</main>
</sami-app-shell>

<script>
  const side = document.querySelector('sami-app-sidebar');
  side.addEventListener('samiMenuSelect', e => console.log('menú', e.detail.value));
  side.addEventListener('samiWorkspaceChange', e => console.log('espacio', e.detail.value));
  // side.toggle();       contrae o expande
  // side.setWidth(320);  ancho en px (200–440)
</script>
```

Anchos: `sm` 232 px, `md` 272 px, `lg` 312 px, `xl` 352 px o un número. `variant="light"` la pone sobre la superficie clara.
