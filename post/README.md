# Posts de SAMI para redes

Los posts y sus imágenes viven en https://media.jerssonarrivasplata.com (`sami.jerssonarrivasplata.com/posts`)
y de ahí los lee el publicador (SE-SOCIAL-MEDIA-PUBLISHER). **No se guardan en este repositorio.**

Aquí solo quedan los scripts que generan `portada.jpg` y `cta.jpg`. Trabajan con un `post.json` en la raíz
(lista de posts con `titulo`, `descripcion`, `fecha`, `url`, `temas` y `ruta`) y una carpeta `post/AAAA-MM-DD/NN/`
por post: créalos en una copia temporal del repositorio, sube el resultado a MEDIA y no hagas commit de ellos.

| Archivo | Quién lo crea | Uso |
|---|---|---|
| `contenido.json` | generación del post | el mismo objeto que en `post.json` |
| `cover.png` | generación del post | portada hecha a mano (1080×1080); LinkedIn |
| `cover.jpg` | generación del post | la misma portada en JPEG; respaldo de Instagram |
| `demo.gif` | generación del post | animación de apoyo (las APIs publican imágenes fijas) |
| `demo.png` | generación del post | **el componente en acción**, sin fondo de página: la misma pieza que muestra `cover.png` |
| `portada.json` | generación del post (opcional) | piezas literales de `cover.png` para las portadas variadas |
| `portada.jpg` | `npm run post:portada` | portada de Instagram y Facebook, en uno de 12 formatos |
| `cta.jpg` | `npm run post:cta` | cierre del carrusel de Instagram («Enlace en la bio») |

`post/portadas.json` guarda el formato y la huella de cada `portada.jpg`.

## portada.json

```json
{
  "gancho": "Copia y confirma en un solo clic",
  "acento": "confirma",
  "tag": "sami-copy-button",
  "nota": "Icono ✓ + aviso accesible"
}
```

- `gancho`: el titular de `cover.png`. Sin él se usa `titulo`.
- `acento`: la parte del gancho que va en azul (debe aparecer tal cual en el gancho).
- `tag`: la etiqueta del componente. Sin ella se deduce de la `url` (`componente-x.html` → `sami-x`).
- `nota`: la línea pequeña del pie.

## Formatos y rotación

`npm run post:portada -- --formatos` los lista: Clásico, Oscuro, Demo protagonista, Dividido, Acento,
Navegador, Código + demo, Móvil, Tipográfico, Pregunta, Puntos y Chips. Cada post nuevo recibe el
que hace más tiempo que no se usa (por fecha) entre los que le sirven: «Pregunta» necesita que
`descripcion` empiece con una pregunta, «Chips» tres temas además de SAMI y «Móvil» una captura de
la `url` (con red). El formato no cambia al regenerar; para cambiarlo a mano:

```bash
npm run post:portada -- --ruta post/2026-12-15/02 --formato movil
```

## Al añadir un post

```bash
npm run post:portada   # portada.jpg (necesita demo.png)
npm run post:cta       # cta.jpg
npm run post:portada -- --check && npm run post:cta -- --check
```

Sin `demo.png` el post no tiene `portada.jpg`: Instagram y Facebook publican `cover.jpg` / `cover.png`.
