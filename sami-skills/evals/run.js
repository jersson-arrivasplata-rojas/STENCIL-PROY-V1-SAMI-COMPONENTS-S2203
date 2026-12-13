#!/usr/bin/env node
/**
 * Pruebas de SAMI Skills con Claude Code (CLI `claude`).
 *
 *   node sami-skills/evals/run.js                  todas, modo rápido (solo activación)
 *   node sami-skills/evals/run.js --full           además deja trabajar al agente y revisa los archivos
 *   node sami-skills/evals/run.js --case login,solo-css --full
 *   node sami-skills/evals/run.js --model sonnet --budget 1.5 --keep
 *   node sami-skills/evals/run.js --repeat 3 --claude-md    3 veces cada caso, con adapters/CLAUDE.md en el proyecto
 *
 * Cada caso:
 * 1. copia el proyecto de ejemplo (fixtures/<fixture>) a una carpeta temporal;
 * 2. instala las skills en <temporal>/.claude/skills/ (como haría un proyecto real);
 * 3. lanza `claude -p` con la petición y lee su salida stream-json;
 * 4. comprueba qué skills invocó (herramienta Skill) y, con --full, los archivos y la respuesta.
 *
 * Modo rápido: corta la sesión en cuanto el agente decide: invoca una skill, o empieza a escribir
 * archivos sin ella (leer y explorar el proyecto antes no cuenta como decisión).
 * `anySkills` en un caso: basta con que se active una de esas skills. Por defecto aísla la sesión de tus ajustes de usuario
 * (--setting-sources project); --user-settings los incluye.
 *
 * Resultado: tabla en consola y JSON en evals/results/<fecha>.json. Sale con código 1 si algo falla.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const HERE = __dirname;
const SKILLS = path.join(HERE, '..', 'skills');
const SKILL_NAMES = fs.readdirSync(SKILLS).filter(n => fs.existsSync(path.join(SKILLS, n, 'SKILL.md')));

/* ------------------------------------------------------------ argumentos */
const argv = process.argv.slice(2);
const flag = n => argv.includes('--' + n);
const opt = (n, d) => {
  const i = argv.indexOf('--' + n);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : d;
};
const FULL = flag('full');
const KEEP = flag('keep');
const MODEL = opt('model', '');
const BUDGET = opt('budget', FULL ? '2' : '0.5');
const TIMEOUT = Number(opt('timeout', FULL ? '600' : '180')) * 1000;
const ONLY = opt('case', '').split(',').filter(Boolean);
const REPEAT = Math.max(1, Number(opt('repeat', '1')));
const CLAUDE_MD = flag('claude-md') ? fs.readFileSync(path.join(HERE, '..', 'adapters', 'CLAUDE.md'), 'utf8') : '';
const { cases } = JSON.parse(fs.readFileSync(path.join(HERE, 'cases.json'), 'utf8'));
const selected = (ONLY.length ? cases.filter(c => ONLY.includes(c.id)) : cases).flatMap(c => Array(REPEAT).fill(c));
if (!selected.length) {
  console.error('Ningún caso coincide con --case ' + ONLY.join(','));
  process.exit(2);
}

/* ---------------------------------------------------------------- util */
function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  fs.readdirSync(from, { withFileTypes: true }).forEach(e => {
    const a = path.join(from, e.name);
    const b = path.join(to, e.name);
    if (e.isDirectory()) copyDir(a, b);
    else fs.copyFileSync(a, b);
  });
}
function listFiles(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    if (e.name === '.claude' || e.name === 'node_modules' || e.name === '.git') return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? listFiles(p, base) : [path.relative(base, p).split(path.sep).join('/')];
  });
}
/** Glob sencillo: **, *, {a,b}. */
function globRe(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') {
      re += '(?:.*/)?';
      i += glob[i + 2] === '/' ? 2 : 1;
    } else if (c === '*') re += '[^/]*';
    else if (c === '{') {
      const j = glob.indexOf('}', i);
      re += '(?:' + glob.slice(i + 1, j).split(',').map(s => s.replace(/[.+^$()|[\]\\]/g, '\\$&')).join('|') + ')';
      i = j;
    } else re += c.replace(/[.+^$()|[\]\\?]/g, '\\$&');
  }
  return new RegExp('^' + re + '$');
}

/* ------------------------------------------------------------- un caso */
function runCase(c) {
  return new Promise(resolve => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), `sami-eval-${c.id}-`));
    copyDir(path.join(HERE, 'fixtures', c.fixture), dir);
    SKILL_NAMES.forEach(n => copyDir(path.join(SKILLS, n), path.join(dir, '.claude', 'skills', n)));
    if (CLAUDE_MD) fs.writeFileSync(path.join(dir, 'CLAUDE.md'), CLAUDE_MD);

    const args = ['-p', '--output-format', 'stream-json', '--verbose', '--permission-mode', 'acceptEdits', '--no-session-persistence', '--max-budget-usd', BUDGET];
    if (!flag('user-settings')) args.push('--setting-sources', 'project');
    if (MODEL) args.push('--model', MODEL);
    const env = Object.assign({}, process.env);
    delete env.CLAUDECODE; // permite lanzar el CLI desde otra sesión de Claude Code

    const started = Date.now();
    // Un solo comando sin datos del usuario (la petición va por stdin): en Windows hace falta el shell para claude.cmd
    const child = spawn(['claude', ...args].join(' '), { cwd: dir, env, shell: true, windowsHide: true });
    const invoked = new Set();
    const tools = [];
    let decided = false;
    let result = '';
    let cost = 0;
    let buf = '';
    let stderr = '';
    const stop = () => {
      if (!child.killed) child.kill();
    };
    const timer = setTimeout(stop, TIMEOUT);

    const onEvent = ev => {
      if (ev.type === 'assistant' && ev.message && Array.isArray(ev.message.content)) {
        ev.message.content.forEach(b => {
          if (b.type !== 'tool_use') return;
          const input = b.input || {};
          tools.push(b.name === 'Skill' ? 'Skill:' + input.skill : b.name);
          if (b.name === 'Skill' && input.skill) invoked.add(String(input.skill).replace(/^.*:/, ''));
          // Leer el SKILL.md a mano también cuenta como activación
          const p = String(input.file_path || input.path || '');
          const m = /[\\/]\.claude[\\/]skills[\\/]([^\\/]+)[\\/]SKILL\.md$/.exec(p);
          if (m) invoked.add(m[1]);
          // Modo rápido: decide al invocar una skill o al escribir sin ella
          if (!FULL && !decided && (invoked.size || /^(Write|Edit|MultiEdit|NotebookEdit)$/.test(b.name))) {
            decided = true;
            stop();
          }
        });
      }
      if (ev.type === 'result') {
        result = ev.result || '';
        cost = ev.total_cost_usd || 0;
      }
    };
    child.stdout.on('data', d => {
      buf += d;
      let nl;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line) continue;
        try {
          onEvent(JSON.parse(line));
        } catch (e) {
          /* línea que no es JSON */
        }
      }
    });
    child.stderr.on('data', d => (stderr += d));
    child.on('error', e => (stderr += String(e)));
    child.stdin.end(c.prompt);
    child.on('close', () => {
      clearTimeout(timer);
      const fails = [];
      (c.skills || []).forEach(s => invoked.has(s) || fails.push(`no se activó ${s}`));
      if (c.anySkills && !c.anySkills.some(s => invoked.has(s))) fails.push(`no se activó ninguna de: ${c.anySkills.join(', ')}`);
      (c.forbid || []).forEach(s => invoked.has(s) && fails.push(`se activó ${s} y no debía`));
      if (!decided && !result && !invoked.size && stderr) fails.push('error del CLI: ' + stderr.trim().split('\n').pop());

      if (FULL) {
        const files = listFiles(dir);
        const read = glob => {
          const re = globRe(glob);
          return files.filter(f => re.test(f)).map(f => fs.readFileSync(path.join(dir, f), 'utf8'));
        };
        (c.checks || []).forEach(k => {
          const re = new RegExp(k.regex, 'i');
          let hay;
          if (k.type === 'response') hay = [result];
          else if (k.type === 'any') hay = [result, ...read('**/*')];
          else hay = read(k.glob);
          const found = hay.some(t => re.test(t));
          if (k.not ? found : !found) fails.push((k.not ? 'aparece: ' : 'falta: ') + (k.desc || k.regex));
        });
      }
      if (!KEEP) fs.rmSync(dir, { recursive: true, force: true });
      resolve({ id: c.id, ok: !fails.length, invoked: [...invoked], tools, fails, cost, seconds: Math.round((Date.now() - started) / 1000), dir: KEEP ? dir : undefined, response: FULL ? result : undefined });
    });
  });
}

/* ------------------------------------------------------------------ run */
(async () => {
  console.log(`SAMI Skills · ${selected.length} casos · modo ${FULL ? 'completo' : 'rápido (activación)'}${MODEL ? ' · modelo ' + MODEL : ''}${CLAUDE_MD ? ' · con CLAUDE.md' : ''}\n`);
  const results = [];
  for (const c of selected) {
    process.stdout.write(`… ${c.id} `);
    const r = await runCase(c);
    results.push(r);
    process.stdout.write(`\r${r.ok ? '✔' : '✘'} ${c.id.padEnd(22)} skills: ${(r.invoked.join(', ') || '—').padEnd(32)} ${r.seconds}s${r.cost ? ' · $' + r.cost.toFixed(3) : ''}\n`);
    r.fails.forEach(f => console.log('    · ' + f));
    if (!r.ok) console.log('    · herramientas: ' + (r.tools.join(' → ') || 'ninguna'));
  }
  const passed = results.filter(r => r.ok).length;
  const cost = results.reduce((a, r) => a + r.cost, 0);
  console.log(`\n${passed}/${results.length} correctos${cost ? ' · coste ≈ $' + cost.toFixed(2) : ''}`);
  const outDir = path.join(HERE, 'results');
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, new Date().toISOString().replace(/[:.]/g, '-') + (FULL ? '-full' : '-trigger') + '.json');
  fs.writeFileSync(file, JSON.stringify({ date: new Date().toISOString(), full: FULL, claudeMd: !!CLAUDE_MD, repeat: REPEAT, model: MODEL || 'por defecto', passed, total: results.length, results }, null, 2));
  console.log('Detalle: ' + path.relative(process.cwd(), file));
  process.exitCode = passed === results.length ? 0 : 1;
})();
