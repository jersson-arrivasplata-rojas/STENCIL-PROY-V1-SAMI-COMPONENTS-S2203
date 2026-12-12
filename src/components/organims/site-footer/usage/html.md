```html
<sami-site-footer
  brand="Norte Labs"
  description="Consultoría y desarrollo de productos digitales. Lima, Perú."
  columns='[
    {"heading":"Servicios","links":[{"label":"Consultoría","href":"/consultoria"},{"label":"Desarrollo","href":"/desarrollo"}]},
    {"heading":"Empresa","links":[{"label":"Nosotros","href":"/nosotros"},{"label":"Blog","href":"/blog"}]}
  ]'
  social='[
    {"label":"Correo","href":"mailto:hola@norte.example","icon":"mail"},
    {"label":"Teléfono","href":"tel:+51900000000","icon":"phone"},
    {"label":"Sitio","href":"https://norte.example","icon":"globe","external":true}
  ]'
  legal='[{"label":"Privacidad","href":"/privacidad"},{"label":"Libro de reclamaciones","href":"/reclamaciones"}]'
></sami-site-footer>
```

- Colores en `:root`: `--sami-footer-bg`, `--sami-footer-ink`, `--sami-footer-muted`, `--sami-footer-line`, `--sami-footer-link-hover`. `variant="surface"` usa los colores de la página.
- Iconos de redes con marca (LinkedIn, GitHub…): regístralos tú con `registerIcons({ linkedin: '<path …/>' })` respetando su licencia; SAMI solo trae iconos genéricos.
