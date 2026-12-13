<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-process>` — Proceso

**Process** · *Processo* · Categoría: Secciones de sitio web · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-process.html

Proceso de trabajo o trayectoria. `steps`: pasos numerados en rejilla
(«1. Diagnóstico · 2. Propuesta · 3. Ejecución»). `timeline`: línea vertical
con fechas (experiencia profesional, historia de la empresa, hitos).
`milestones`: línea horizontal con un punto por hito (trayectoria por años,
etapas de un trámite); en un espacio estrecho pasa a vertical.
`flow`: nodos en fila unidos por flechas (flujo de un pago, de una reserva,
de un proceso de negocio), con icono o ilustración, número opcional
(`numbered`), insignia y nodo destacado; en un espacio estrecho se apilan.
Es una lista ordenada: los lectores de pantalla anuncian «paso n de N».
Para el progreso de un formulario usa sami-stepper; para actividad
con fechas relativas, sami-timeline.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `connector` | `connector` | `"arrow" \| "chevron"` | `'arrow'` | En `flow`, unión entre nodos: flecha o chevrón. |
| `items` | `items` | `ProcessStep[] \| string` | `[]` | Pasos: array o JSON `[{ "title": "Diagnóstico", "description": "…", "meta": "Semana 1" }]`. |
| `label` | `label` | `string` | — | Nombre accesible de la lista. |
| `level` | `level` | `3 \| 4` | `3` | Nivel de los títulos de cada paso. |
| `numbered` | `numbered` | `boolean` | `false` | En `flow`, numera los nodos. |
| `variant` | `variant` | `"flow" \| "milestones" \| "steps" \| "timeline"` | `'steps'` | Disposición. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ProcessStep`

```ts
export interface ProcessStep {
  /** Título del paso o del hito. */
  title: string;
  /** Explicación. */
  description?: string;
  /** Dato al margen: fecha, periodo o duración («2019 – 2022», «Semana 1»). */
  meta?: string;
  /** Subtítulo (empresa, lugar, responsable). */
  subtitle?: string;
  /** Icono (nombre de sami-icon) en lugar del número. */
  icon?: string;
  /** Etiquetas cortas (tecnologías, entregables). */
  tags?: string[];
  /** Viñetas. */
  items?: string[];
  /** Hito o paso actual: punto resaltado y `aria-current="step"`. */
  current?: boolean;
  /** Ilustración (URL) en lugar del icono, en `flow`. */
  image?: string;
  /** Etiqueta corta destacada bajo el título, en `flow` («Intermediario»). */
  badge?: string;
  /** Nodo destacado, en `flow`. */
  emphasis?: boolean;
}
```

## Usa por dentro

`sami-icon`
