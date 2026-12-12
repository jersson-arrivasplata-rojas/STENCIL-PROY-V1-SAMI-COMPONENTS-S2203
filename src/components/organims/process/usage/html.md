```html
<!-- Pasos numerados -->
<sami-process items='[
  {"title":"Diagnóstico","description":"Revisamos tu caso y objetivos.","meta":"Semana 1"},
  {"title":"Propuesta","description":"Alcance, plazos y costo cerrado."},
  {"title":"Ejecución","description":"Entregas cada dos semanas."}
]'></sami-process>

<!-- Trayectoria / experiencia -->
<sami-process variant="timeline" label="Experiencia" items='[
  {"meta":"2022 – hoy","title":"Líder técnico","subtitle":"Norte Labs S.A.C.","tags":["Stencil","Angular"]},
  {"meta":"2018 – 2022","title":"Desarrollador frontend","subtitle":"Norte Retail","items":["Sistema de diseño","Accesibilidad AA"]}
]'></sami-process>
```

- Tokens: `--sami-process-marker` (tamaño del número), `--sami-process-min` (ancho mínimo de cada paso).
