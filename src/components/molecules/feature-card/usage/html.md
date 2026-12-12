```html
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px">
  <sami-feature-card number="01" heading="Estructuras metálicas" description="Diseño, fabricación y montaje."
    items='["Planos de taller","Montaje en obra"]' href="/servicios/estructuras"></sami-feature-card>
  <sami-feature-card icon="scale" heading="Conciliación" badge="Popular" description="Acuerdos sin juicio." href="/conciliacion" link-label="Ver costos"></sami-feature-card>
  <sami-feature-card image="/img/sector-mineria.jpg" heading="Minería" variant="filled"></sami-feature-card>
</div>
```

- Con `href` toda la tarjeta es clicable con un solo enlace (en el título).
- Tokens: `--sami-feature-radius`, `--sami-feature-pad`, `--sami-feature-media-ratio`.
