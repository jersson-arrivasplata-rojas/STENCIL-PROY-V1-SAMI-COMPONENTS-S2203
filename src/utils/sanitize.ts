/**
 * Saneado de HTML para el editor de texto enriquecido: deja solo un conjunto
 * pequeño de etiquetas sin atributos (salvo `href` seguro en enlaces). Lo demás
 * se desenvuelve (se conserva su texto) o, si es peligroso, se elimina entero.
 */

const ALLOWED: Record<string, string> = {
  P: 'p',
  DIV: 'p',
  BR: 'br',
  STRONG: 'strong',
  B: 'strong',
  EM: 'em',
  I: 'em',
  U: 'u',
  S: 's',
  STRIKE: 's',
  DEL: 's',
  H1: 'h2',
  H2: 'h2',
  H3: 'h3',
  H4: 'h3',
  UL: 'ul',
  OL: 'ol',
  LI: 'li',
  BLOCKQUOTE: 'blockquote',
  A: 'a',
  CODE: 'code',
  KBD: 'code',
  TT: 'code',
  PRE: 'pre',
  HR: 'hr',
};

/** Se eliminan con todo su contenido. */
const DROP = ['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'TEMPLATE', 'NOSCRIPT', 'SVG', 'MATH', 'TITLE', 'META', 'LINK', 'HEAD', 'FORM', 'INPUT', 'BUTTON', 'SELECT', 'TEXTAREA'];

/** Solo http(s) y mailto; nada de javascript:, data:, vbscript:… */
export function safeHref(href?: string | null): string | null {
  const v = (href || '').trim();
  if (/^(https?:\/\/|mailto:)/i.test(v)) return v;
  return null;
}

function clean(node: Node, doc: Document): Node[] {
  // El espacio de ancho cero que el editor usa para salir de <code> no se guarda
  if (node.nodeType === 3) return [doc.createTextNode((node.textContent || '').replace(/\u200b/g, ''))];
  if (node.nodeType !== 1) return [];
  const el = node as Element;
  const tag = el.nodeName.toUpperCase();
  if (DROP.indexOf(tag) >= 0) return [];
  const kids: Node[] = [];
  Array.from(el.childNodes).forEach(c => clean(c, doc).forEach(n => kids.push(n)));
  const mapped = ALLOWED[tag];
  if (!mapped) return kids;
  if (mapped === 'a') {
    const href = safeHref(el.getAttribute('href'));
    if (!href) return kids;
    const a = doc.createElement('a');
    a.setAttribute('href', href);
    a.setAttribute('rel', 'noopener noreferrer nofollow');
    kids.forEach(k => a.appendChild(k));
    return [a];
  }
  const out = doc.createElement(mapped);
  kids.forEach(k => out.appendChild(k));
  return [out];
}

/**
 * Documento inerte para analizar HTML sin ejecutar nada: en él no se cargan
 * imágenes ni se disparan onerror. Respaldo: <template>, también inerte.
 */
function parse(html: string): { doc: Document; box: Element } {
  if (document.implementation && document.implementation.createHTMLDocument) {
    const doc = document.implementation.createHTMLDocument('');
    const box = doc.createElement('div');
    box.innerHTML = html;
    return { doc, box };
  }
  const tpl = document.createElement('template') as HTMLTemplateElement;
  tpl.innerHTML = html;
  const box = document.createElement('div');
  const src: Node = (tpl as any).content || tpl;
  Array.from(src.childNodes).forEach(n => box.appendChild(n));
  return { doc: document, box };
}

/** Devuelve el HTML saneado. */
export function sanitizeHtml(html: string): string {
  if (!html) return '';
  const { doc, box } = parse(html);
  const out = doc.createElement('div');
  Array.from(box.childNodes).forEach(c => clean(c, doc).forEach(n => out.appendChild(n)));
  // Un editor vacío deja "<p><br></p>": se trata como vacío
  const result = out.innerHTML.trim();
  return /^(<p>(<br>)?<\/p>|<br>)$/.test(result) ? '' : result;
}

/** Texto plano de un HTML (para contar caracteres). */
export function htmlText(html: string): string {
  if (!html) return '';
  return (parse(html).box.textContent || '').replace(/\s+/g, ' ').trim();
}
