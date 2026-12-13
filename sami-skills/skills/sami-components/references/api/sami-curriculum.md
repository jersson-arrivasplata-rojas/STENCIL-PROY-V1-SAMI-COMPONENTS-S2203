<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-curriculum>` — Temario

**Curriculum** · *Conteúdo do curso* · Categoría: Listas y árboles · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-curriculum.html

Temario de un curso: módulos plegables con sus clases (vídeo, lectura,
cuestionario, proyecto, en vivo), duración, clases completadas, la actual
(«Viendo ahora»), bloqueadas y de muestra. Arriba, totales y progreso;
«Expandir todo» abre o cierra todos los módulos.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `current` | `current` | `string` | — | Clase actual (si no, la que tenga `status: 'current'`). |
| `expanded` | `expanded` | `boolean` | `false` | Abre todos los módulos al cargar (si no, solo el de la clase actual o el primero). |
| `heading` | `heading` | `string` | — | Título. |
| `modules` | `modules` | `CurriculumModule[] \| string` | `[]` | Módulos (array o JSON). |
| `show-summary` | `showSummary` | `boolean` | `true` | Muestra totales y progreso. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiLocked` | `{ lesson: Lesson; module: CurriculumModule; }` | Al pulsar una clase bloqueada. |
| `samiSelect` | `{ lesson: Lesson; module: CurriculumModule; }` | Al elegir una clase disponible. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `CurriculumModule`

```ts
export interface CurriculumModule {
  id: string;
  title: string;
  description?: string;
  lessons: Lesson[];
}
```

### `Lesson`

```ts
export interface Lesson {
  id: string;
  title: string;
  type?: LessonType;
  /** Duración en minutos (o texto). */
  duration?: number | string;
  status?: LessonStatus;
  /** Clase de muestra (se puede ver sin inscribirse). */
  preview?: boolean;
  href?: string;
}
```

## Usa por dentro

`sami-icon`
