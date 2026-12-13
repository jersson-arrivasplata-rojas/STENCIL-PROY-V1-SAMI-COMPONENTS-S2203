# SAMI Skills

Habilidades (*skills*) para agentes de IA que hacen que cualquier proyecto **diseñe y construya con SAMI**. Cuando un agente (Claude, GitHub Copilot, Cursor, Codex…) trabaja en tu proyecto, estas skills le enseñan el lenguaje de diseño de SAMI y sus más de 180 componentes, para que no invente colores, props ni componentes que SAMI ya tiene.

Son dos skills, una por nivel de adopción:

| Skill | Nivel | Qué enseña | Cuándo se activa |
|---|---|---|---|
| [`sami-design`](skills/sami-design/SKILL.md) | **Diseño** | Tokens `--sami-*`, marca (`applyBrand`), tema completo (`applyTheme`, `sami-theme-editor`), claro/oscuro, tipografía, espacios, radios, sombras, movimiento, estados, rejilla y kit solo CSS. Incluye un formato de revisión. | Diseñar, dar estilo, tematizar o revisar una interfaz, con o sin los componentes. |
| [`sami-components`](skills/sami-components/SKILL.md) | **Componentes** | Instalar y cargar SAMI, elegir el componente correcto, pasar datos, escuchar eventos `sami*`, integrarlo en React, Vue, Angular, Svelte, Next, Nuxt, Astro, HTMX… y pantallas completas listas para adaptar. | Escribir marcado con `<sami-…>`, integrar SAMI en un framework o migrar componentes deprecados. |

Las dos se complementan: un proyecto que solo carga `sami.css` usa `sami-design`; uno que usa las etiquetas usa las dos.

## Contenido

```
sami-skills/
├── .claude-plugin/            plugin y marketplace de Claude Code
├── skills/
│   ├── sami-design/
│   │   ├── SKILL.md
│   │   └── references/        tokens (generado), marca y tema, estados, movimiento y accesibilidad, rejilla y CSS, revisión
│   └── sami-components/
│       ├── SKILL.md
│       └── references/        catálogo, api/<etiqueta>.md con tipos de datos, iconos y API de JavaScript (generados);
│                              frameworks, patrones, móvil, idiomas, seguridad y SEO
├── adapters/                  (generado) las mismas reglas para GitHub Copilot, Cursor y AGENTS.md
├── evals/                     pruebas: casos, proyectos de ejemplo y el runner con Claude Code
└── zip/                       (generado) un ZIP por skill para subirlo a Claude.ai
```

Lo marcado como *generado* sale de la librería, así que siempre coincide con la versión publicada:

| Generado | Fuente |
|---|---|
| Catálogo y fichas de API (props con sus valores válidos, eventos, métodos, slots y **tipos de datos** como `NavItem` o `DataTableColumn`) | `path/to/docs.json`, `src/demo/docs-map.js` |
| Iconos por categoría | `src/utils/icons.ts`, `src/demo/dev.js` |
| API de JavaScript (firmas y JSDoc) y `window.sami` | `src/index.ts`, `src/global/app.ts` (compilador de TypeScript) |
| Tokens en claro y oscuro | `src/global/tokens.scss`, `src/global/component-tokens.scss` |

## Instalar

### Claude Code

**Como plugin desde GitHub** (recomendado: se actualiza con el repositorio):

```text
/plugin marketplace add jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203
/plugin install sami-skills@sami
```

Para recibir las novedades: `/plugin marketplace update sami`. El marketplace está en la raíz del repositorio (`.claude-plugin/marketplace.json`) y apunta a esta carpeta.

**Como plugin desde una copia local** (o desde la carpeta del paquete npm):

```text
/plugin marketplace add ./node_modules/@jersson-arrivasplata-rojas/sami/sami-skills
/plugin install sami-skills@sami
```

**Copiando las skills** en el proyecto (las comparte todo el equipo) o en tu usuario (todas tus sesiones):

```bash
# en el proyecto
mkdir -p .claude/skills && cp -r sami-skills/skills/* .claude/skills/
# o para tu usuario
mkdir -p ~/.claude/skills && cp -r sami-skills/skills/* ~/.claude/skills/
```

```powershell
# Windows (PowerShell)
New-Item -ItemType Directory -Force .claude\skills | Out-Null
Copy-Item -Recurse sami-skills\skills\* .claude\skills\
```

Claude las carga solas cuando la tarea encaja con su descripción; también puedes pedirlas por su nombre («usa sami-design para revisar esta pantalla»).

**Recomendado: añade [`adapters/CLAUDE.md`](adapters/CLAUDE.md) al `CLAUDE.md` de tu proyecto** (son cinco líneas). En las pruebas, cuando el proyecto ya tiene etiquetas `<sami-…>`, el agente a veces lee el HTML y escribe sin cargar la skill; esas líneas le indican que la cargue siempre antes de tocar la interfaz.

```bash
cat sami-skills/adapters/CLAUDE.md >> CLAUDE.md
```

### Claude.ai y Claude Desktop

1. Descarga los ZIP ya hechos desde la [página de SAMI Skills](https://sami.jerssonarrivasplata.com/demo/components-skills.html#sami-docs-skills-install) o desde [`zip/`](zip/) (`sami-design.zip` y `sami-components.zip`). Si prefieres crearlos tú, comprime cada carpeta de skill por separado, con la carpeta en la raíz del ZIP:

   ```bash
   cd sami-skills/skills && zip -r sami-design.zip sami-design && zip -r sami-components.zip sami-components
   ```
   ```powershell
   Compress-Archive sami-skills\skills\sami-design sami-design.zip
   Compress-Archive sami-skills\skills\sami-components sami-components.zip
   ```
2. En Claude: **Configuración → Capacidades → Skills → Subir skill**, y sube cada ZIP.
3. En un proyecto de Claude, añade además `sami.css` o tu tema como conocimiento si quieres que lo tenga a mano.

### GitHub Copilot

- **Instrucciones** (Copilot Chat, Copilot coding agent y code review): copia `adapters/github/` en la carpeta `.github/` de tu repositorio:

  ```bash
  mkdir -p .github && cp -r sami-skills/adapters/github/* .github/
  ```
  Quedan `.github/copilot-instructions.md` (reglas generales) y `.github/instructions/sami-*.instructions.md` (se aplican según el tipo de archivo con `applyTo`).
- **Agent Skills** (VS Code con Copilot y otros clientes compatibles con el formato abierto `SKILL.md`): copia `skills/*` en la carpeta de skills que use tu cliente, por ejemplo `.github/skills/`.

### Cursor

```bash
mkdir -p .cursor/rules && cp sami-skills/adapters/cursor/rules/*.mdc .cursor/rules/
```

### Codex, Jules, Aider, Windsurf, Zed y otros agentes con `AGENTS.md`

Copia `adapters/AGENTS.md` en la raíz del proyecto (o añade su contenido a tu `AGENTS.md`).

```bash
cp sami-skills/adapters/AGENTS.md ./AGENTS.md
```

Los adaptadores enlazan las referencias (catálogo, fichas de API, tokens) en GitHub, así que funcionan aunque no copies la carpeta completa.

### Desde npm

El paquete `@jersson-arrivasplata-rojas/sami` incluye esta carpeta. En un proyecto que ya lo tiene instalado:

```bash
cp -r node_modules/@jersson-arrivasplata-rojas/sami/sami-skills/skills/* .claude/skills/
```

## Probar que funciona

`evals/` tiene 15 casos reales (13 que deben activar una skill y 2 de control que no) sobre cinco proyectos de ejemplo: panel en HTML, proyecto con componentes deprecados y CSS con valores sueltos, app React, sitio sin SAMI y página sin JavaScript. Necesita el CLI `claude` (Claude Code).

```bash
npm run skills:test                                   # activación: ¿se usa la skill correcta? (≈ $0,30 por caso, unos $5 los 15)
npm run skills:test -- --full                         # además deja trabajar al agente y revisa los archivos que escribe
npm run skills:test -- --case login,solo-css --full   # solo algunos casos
npm run skills:test -- --model sonnet --keep          # otro modelo; --keep conserva las carpetas temporales
```

Cada caso copia su proyecto a una carpeta temporal, instala las skills en `.claude/skills/`, lanza `claude -p` y comprueba qué skills invocó y, con `--full`, lo que escribió (por ejemplo, que la tabla use `sami-data-table` con una columna `badge`, que el login use `sami-password-field` o que la página sin JavaScript use el kit `sami-btn`). El detalle queda en `evals/results/`. Para añadir un caso, edita `evals/cases.json`.

A mano, en un proyecto con SAMI:

- «Crea una pantalla de facturas con filtros, tabla y botón para exportar.» → debe usar `sami-page-header`, `sami-data-table` y `sami-button`, sin CSS de colores fijos.
- «Cambia la marca a verde #0f766e.» → debe usar `applyBrand()` / `brandCss()`, no editar `sami.css`.
- «Revisa este CSS.» → debe responder con la tabla `Antes | Después | Por qué` y tokens de SAMI.

## Mantener (para quien desarrolla SAMI)

```bash
npm run docs:data      # actualiza path/to/docs.json
npm run docs:site      # actualiza src/demo/docs-map.js (categorías)
npm run skills:build   # regenera catálogo, fichas de API, iconos, API de JS, tokens, adaptadores, manifiestos y ZIP
npm run skills:test    # pruebas de activación (necesita el CLI claude)
```

- Edita a mano solo los `SKILL.md` y las referencias que no dicen «Generado».
- `skills:build` **valida** los ejemplos escritos a mano contra la librería: cada `<sami-…>`, atributo, valor de una prop con lista cerrada (`variant`, `tone`, `size`…), evento, icono, `import`, función citada, `window.sami.…` y enlace relativo tiene que existir. Si algo no cuadra, muestra archivo y línea, sale con error y no genera los ZIP.
- Los adaptadores se generan desde los `SKILL.md`: no los edites, cambia la skill y regenera.
- Las descripciones (`description:` del frontmatter) deciden cuándo se activa cada skill: si añades capacidades, añade también sus palabras clave.

## Licencia

MIT, como SAMI. Autor: [Jersson G. Arrivasplata Rojas](https://jerssonarrivasplata.com).
