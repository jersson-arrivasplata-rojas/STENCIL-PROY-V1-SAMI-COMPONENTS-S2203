/**
 * Resaltado de código mínimo y seguro: divide el texto en fragmentos con tipo
 * (etiqueta, atributo, cadena, comentario…) que el componente pinta como texto.
 * Nunca produce HTML, así que un ejemplo con `<script>` se muestra, no se ejecuta.
 */

export type CodeTokenType = 'plain' | 'tag' | 'attr' | 'string' | 'comment' | 'keyword' | 'number' | 'punct' | 'prop';

export interface CodeToken {
  type: CodeTokenType;
  text: string;
}

/** Quita la sangría común y las líneas vacías de los extremos. */
export function dedent(code: string): string {
  const lines = String(code || '')
    .replace(/\r\n?/g, '\n')
    .replace(/\t/g, '  ')
    .split('\n');
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  let min = Infinity;
  lines.forEach(l => {
    if (!l.trim()) return;
    const m = /^ */.exec(l);
    min = Math.min(min, m ? m[0].length : 0);
  });
  if (!isFinite(min) || min === 0) return lines.join('\n');
  return lines.map(l => l.slice(min)).join('\n');
}

function push(out: CodeToken[], type: CodeTokenType, text: string) {
  if (!text) return;
  const last = out[out.length - 1];
  if (last && last.type === type) last.text += text;
  else out.push({ type, text });
}

/** Recorre `src` con reglas (regex con flag y) y devuelve fragmentos. */
function scan(src: string, rules: Array<[CodeTokenType, RegExp]>): CodeToken[] {
  const out: CodeToken[] = [];
  let i = 0;
  // Sin flag «y» (Safari 10, ES5): se prueba con ^ sobre el resto
  while (i < src.length) {
    const rest = src.slice(i);
    let matched = false;
    for (let r = 0; r < rules.length; r++) {
      const m = rules[r][1].exec(rest);
      if (m && m.index === 0 && m[0].length) {
        push(out, rules[r][0], m[0]);
        i += m[0].length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      push(out, 'plain', src[i]);
      i++;
    }
  }
  return out;
}

const JS_KEYWORDS =
  'await|async|break|case|catch|class|const|continue|default|delete|do|else|export|extends|false|finally|for|from|function|if|import|in|instanceof|interface|let|new|null|of|return|static|super|switch|this|throw|true|try|type|typeof|undefined|var|void|while|yield';

const JS_RULES: Array<[CodeTokenType, RegExp]> = [
  ['comment', /^\/\/[^\n]*/],
  ['comment', /^\/\*[\s\S]*?(\*\/|$)/],
  ['string', /^`(?:\\[\s\S]|[^\\`])*`?/],
  ['string', /^"(?:\\.|[^\\"\n])*"?/],
  ['string', /^'(?:\\.|[^\\'\n])*'?/],
  ['keyword', new RegExp('^(?:' + JS_KEYWORDS + ')\\b')],
  ['number', /^\d[\d_.]*(?:e[+-]?\d+)?/i],
  ['prop', /^[A-Za-z_$][\w$]*(?=\s*:)/],
  ['plain', /^[A-Za-z_$][\w$]*/],
  ['punct', /^[{}()[\];,.<>=+\-*/!?:&|]/],
];

const CSS_RULES: Array<[CodeTokenType, RegExp]> = [
  ['comment', /^\/\*[\s\S]*?(\*\/|$)/],
  ['string', /^"(?:\\.|[^\\"\n])*"?/],
  ['string', /^'(?:\\.|[^\\'\n])*'?/],
  ['prop', /^--?[A-Za-z][\w-]*(?=\s*:)/],
  ['tag', /^[.#]?[A-Za-z][\w-]*(?=[^;{}]*\{)/],
  ['number', /^-?\d[\d.]*(?:px|rem|em|%|ms|s|vh|vw|deg)?/],
  ['punct', /^[{}();:,]/],
];

const JSON_RULES: Array<[CodeTokenType, RegExp]> = [
  ['prop', /^"(?:\\.|[^\\"\n])*"(?=\s*:)/],
  ['string', /^"(?:\\.|[^\\"\n])*"?/],
  ['keyword', /^(?:true|false|null)\b/],
  ['number', /^-?\d[\d.]*(?:e[+-]?\d+)?/i],
  ['punct', /^[{}[\],:]/],
];

const SHELL_RULES: Array<[CodeTokenType, RegExp]> = [
  ['comment', /^#[^\n]*/],
  ['string', /^"(?:\\.|[^\\"\n])*"?/],
  ['string', /^'[^'\n]*'?/],
  ['keyword', /^(?:npm|npx|yarn|pnpm|cd|git|node)\b/],
  ['attr', /^--?[\w-]+/],
];

/** HTML: etiquetas, atributos, valores y comentarios; el contenido de <script>/<style> se resalta como JS/CSS. */
function tokenizeHtml(src: string): CodeToken[] {
  const out: CodeToken[] = [];
  let i = 0;
  while (i < src.length) {
    if (src.substr(i, 4) === '<!--') {
      const end = src.indexOf('-->', i + 4);
      const stop = end < 0 ? src.length : end + 3;
      push(out, 'comment', src.slice(i, stop));
      i = stop;
      continue;
    }
    const open = /^<\/?([A-Za-z][\w:-]*)/.exec(src.slice(i));
    if (src[i] === '<' && open) {
      push(out, 'punct', src[i + 1] === '/' ? '</' : '<');
      push(out, 'tag', open[1]);
      i += open[0].length;
      // Atributos hasta el cierre
      while (i < src.length && src[i] !== '>') {
        const rest = src.slice(i);
        let m: RegExpExecArray | null;
        if ((m = /^\s+/.exec(rest))) push(out, 'plain', m[0]);
        else if ((m = /^\/(?=>)/.exec(rest))) push(out, 'punct', m[0]);
        else if ((m = /^[^\s=>\/"']+/.exec(rest))) push(out, 'attr', m[0]);
        else if ((m = /^=/.exec(rest))) push(out, 'punct', m[0]);
        else if ((m = /^"[^"]*"?|^'[^']*'?/.exec(rest))) push(out, 'string', m[0]);
        if (m) {
          i += m[0].length;
        } else {
          push(out, 'plain', rest[0]);
          i++;
        }
      }
      if (src[i] === '>') {
        push(out, 'punct', '>');
        i++;
      }
      // Contenido de <script> o <style>
      const name = open[1].toLowerCase();
      if (open[0][1] !== '/' && (name === 'script' || name === 'style')) {
        const close = src.toLowerCase().indexOf('</' + name, i);
        const stop = close < 0 ? src.length : close;
        scan(src.slice(i, stop), name === 'script' ? JS_RULES : CSS_RULES).forEach(tk => push(out, tk.type, tk.text));
        i = stop;
      }
      continue;
    }
    const text = /^[^<]+/.exec(src.slice(i));
    const chunk = text ? text[0] : src[i];
    push(out, 'plain', chunk);
    i += chunk.length;
  }
  return out;
}

/** Lenguajes añadidos con `registerLanguage()`. */
const LANGUAGES: Record<string, (code: string) => CodeToken[]> = {};

/**
 * Añade (o reemplaza) un lenguaje: una función que divide el código en fragmentos
 * con tipo. Lo usan sami-code-snippet, highlight() y highlightAll().
 *
 *   registerLanguage('sql', code => [{ type: 'plain', text: code }]);
 */
export function registerLanguage(name: string | string[], tokenizer: (code: string) => CodeToken[]): void {
  (Array.isArray(name) ? name : [name]).forEach(n => (LANGUAGES[n.toLowerCase()] = tokenizer));
}

/** Fragmentos con tipo para `code` en `language`. */
export function tokenize(code: string, language: string = 'html'): CodeToken[] {
  const lang = (language || '').toLowerCase();
  if (LANGUAGES[lang]) return LANGUAGES[lang](code);
  if (lang === 'html' || lang === 'vue' || lang === 'angular' || lang === 'xml' || lang === 'svg') return tokenizeHtml(code);
  if (lang === 'js' || lang === 'javascript' || lang === 'ts' || lang === 'typescript' || lang === 'jsx' || lang === 'tsx' || lang === 'react') return scan(code, JS_RULES);
  if (lang === 'css' || lang === 'scss') return scan(code, CSS_RULES);
  if (lang === 'json') return scan(code, JSON_RULES);
  if (lang === 'shell' || lang === 'bash' || lang === 'sh') return scan(code, SHELL_RULES);
  return [{ type: 'plain', text: code }];
}

const VOID_TAGS = ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'];
const HTML_TOKEN = /<!--[\s\S]*?-->|<\/[a-zA-Z][\w:-]*\s*>|<[a-zA-Z][\w:-]*(?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*\s*\/?>|[^<]+|</g;

const ATTR = /\s+([^\s=>/]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s>]+))?/g;

/** Etiqueta de apertura legible: JSON con comillas simples y, si es larga, un atributo por línea. */
function prettyTag(tag: string, pad: string, indent: string): string {
  const head = /^<([a-zA-Z][\w:-]*)/.exec(tag);
  if (!head) return tag;
  const end = /\/>$/.test(tag) ? ' />' : '>';
  const body = tag.slice(head[0].length, tag.length - (end === ' />' ? 2 : 1));
  const attrs: string[] = [];
  let m: RegExpExecArray | null;
  ATTR.lastIndex = 0;
  while ((m = ATTR.exec(body))) {
    let v = m[2];
    if (v && v[0] === '"' && v.indexOf('&quot;') >= 0 && v.indexOf("'") < 0) v = "'" + v.slice(1, -1).replace(/&quot;/g, '"') + "'";
    attrs.push(v === undefined ? m[1] : `${m[1]}=${v}`);
  }
  const one = `<${head[1]}${attrs.map(a => ' ' + a).join('')}${end === ' />' ? ' />' : '>'}`;
  if (one.length + pad.length <= 110 || attrs.length < 2) return one;
  return `<${head[1]}\n${attrs.map(a => pad + indent + a).join('\n')}\n${pad}${end.trim()}`;
}

/**
 * Ordena HTML generado (plantillas, innerHTML) con una etiqueta por línea y
 * sangría de dos espacios. Un elemento con solo texto corto queda en una línea.
 * No cambia atributos ni texto (salvo espacios en blanco entre etiquetas).
 */
export function formatHtml(html: string, indent = '  '): string {
  const toks = String(html || '').match(HTML_TOKEN) || [];
  const lines: string[] = [];
  let depth = 0;
  const name = (tk: string) => ((/^<\/?([a-zA-Z][\w:-]*)/.exec(tk) || [])[1] || '').toLowerCase();
  const pad = () => new Array(Math.max(0, depth) + 1).join(indent);
  for (let i = 0; i < toks.length; i++) {
    const tk = toks[i];
    if (tk.substr(0, 4) === '<!--') {
      lines.push(pad() + tk.trim());
    } else if (tk.substr(0, 2) === '</') {
      depth--;
      lines.push(pad() + tk);
    } else if (tk[0] === '<' && tk.length > 1) {
      const n = name(tk);
      const tag = prettyTag(tk.replace(/\s+/g, ' ').replace(/ (\/?)>$/, '$1>'), pad(), indent);
      const selfClose = VOID_TAGS.indexOf(n) >= 0 || /\/>$/.test(tk);
      // <x>texto corto</x> en una línea
      const next = toks[i + 1];
      const after = toks[i + 2];
      if (!selfClose && next !== undefined && next[0] !== '<' && after && after.substr(0, 2) === '</' && name(after) === n) {
        const text = next.replace(/\s+/g, ' ').trim();
        if (text.length <= 80) {
          lines.push(pad() + tag + text + after);
          i += 2;
          continue;
        }
      }
      if (!selfClose && next && next.substr(0, 2) === '</' && name(next) === n) {
        lines.push(pad() + tag + next);
        i += 1;
        continue;
      }
      lines.push(pad() + tag);
      if (!selfClose) depth++;
      // <script>/<style>/<pre>: contenido tal cual hasta su cierre
      if (n === 'script' || n === 'style' || n === 'pre' || n === 'textarea') {
        let body = '';
        while (i + 1 < toks.length && !(toks[i + 1].substr(0, 2) === '</' && name(toks[i + 1]) === n)) body += toks[++i];
        if (body.trim()) lines.push(n === 'pre' || n === 'textarea' ? body : dedent(body).split('\n').map(l => pad() + l).join('\n'));
      }
    } else {
      const text = tk.replace(/\s+/g, ' ').trim();
      if (text) lines.push(pad() + text);
    }
  }
  return lines.join('\n');
}

const escapeCode = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Código resaltado como HTML seguro: todo el texto va escapado y cada fragmento
 * en `<span class="sami-tk sami-tk--tipo">`. Los colores están en el CSS global de SAMI.
 */
export function highlight(code: string, language: string = 'html'): string {
  return tokenize(code, language)
    .map(tk => (tk.type === 'plain' ? escapeCode(tk.text) : `<span class="sami-tk sami-tk--${tk.type}">${escapeCode(tk.text)}</span>`))
    .join('');
}

/** Lenguaje de un bloque: `class="language-js"`, `lang-js` o `data-language="js"` (en el code o en su pre). */
function languageOf(el: Element): string {
  const from = (node: Element | null) => {
    if (!node) return '';
    const data = node.getAttribute('data-language');
    if (data) return data;
    const m = (node.getAttribute('class') || '').match(/(?:^|\s)(?:language|lang)-([\w-]+)/);
    return m ? m[1] : '';
  };
  return from(el) || from(el.parentElement) || 'plain';
}

/** Resalta un `<code>` (o `<pre>`) en su sitio. Devuelve el lenguaje usado. */
export function highlightElement(el: HTMLElement, language?: string): string {
  const lang = language || languageOf(el);
  el.innerHTML = highlight(el.textContent || '', lang);
  el.setAttribute('data-highlighted', lang);
  const pre = el.tagName === 'PRE' ? el : el.parentElement && el.parentElement.tagName === 'PRE' ? el.parentElement : null;
  if (pre) pre.classList.add('sami-pre', 'sami-pre--code');
  return lang;
}

/**
 * Resalta todos los bloques de código de la página (como `hljs.highlightAll()`):
 * por defecto `pre code[class*="language-"]` y `pre code[data-language]` que aún no se resaltaron.
 * Devuelve cuántos resaltó.
 */
export function highlightAll(selector = 'pre code[class*="language-"], pre code[class*="lang-"], pre code[data-language]', root?: Document | Element): number {
  const r: any = root || (typeof document !== 'undefined' ? document : null);
  if (!r) return 0;
  const list: HTMLElement[] = Array.prototype.slice.call(r.querySelectorAll(selector));
  let n = 0;
  list.forEach(el => {
    if (el.hasAttribute('data-highlighted')) return;
    highlightElement(el);
    n++;
  });
  return n;
}
