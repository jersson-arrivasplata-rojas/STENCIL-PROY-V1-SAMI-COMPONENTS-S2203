```html
<!-- split: texto e imagen lado a lado -->
<sami-hero
  eyebrow="Norte Labs · Consultoría"
  heading="Productos digitales accesibles, rápidos y fáciles de mantener"
  description="Diseñamos y construimos interfaces con componentes web que funcionan en cualquier framework."
  image="/img/equipo.jpg"
  image-alt="Equipo de Norte Labs revisando un prototipo"
  stats='[{"value":"+120","label":"Proyectos"},{"value":"12 años","label":"De experiencia"}]'
>
  <sami-button slot="actions" variant="primary" href="#contacto">Hablemos</sami-button>
  <sami-button slot="actions" href="#servicios">Ver servicios</sami-button>
</sami-hero>

<!-- cover: imagen de fondo con velo (--sami-hero-overlay) -->
<sami-hero layout="cover" heading="Estructuras metálicas a medida" image="/img/planta.jpg"></sami-hero>

<!-- center, con contenido propio en el slot media de split -->
<sami-hero layout="center" heading="Clases particulares de Derecho" description="Elige tu paquete y reserva tu horario."></sami-hero>
```

Tokens: `--sami-hero-overlay`, `--sami-hero-min-height`, `--sami-hero-bg`, `--sami-hero-title-size`, `--sami-hero-max`, `--sami-hero-media-ratio`.
