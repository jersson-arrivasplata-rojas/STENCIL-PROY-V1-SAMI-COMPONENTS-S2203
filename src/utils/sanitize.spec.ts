import { htmlText, safeHref, sanitizeHtml } from './sanitize';

describe('utils/sanitize', () => {
  it('quita scripts, estilos, atributos y enlaces peligrosos', () => {
    const out = sanitizeHtml('<p style="color:red" onclick="x()">Hola <b>mundo</b><script>alert(1)</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">malo</a></p>');
    expect(out).toBe('<p>Hola <strong>mundo</strong>malo</p>');
  });

  it('conserva el formato básico y normaliza etiquetas', () => {
    expect(sanitizeHtml('<h1>T</h1><div>a <i>b</i> <strike>c</strike></div>')).toBe('<h2>T</h2><p>a <em>b</em> <s>c</s></p>');
    expect(sanitizeHtml('<a href="https://sami.dev" target="_blank">x</a>')).toBe('<a href="https://sami.dev" rel="noopener noreferrer nofollow">x</a>');
  });

  it('trata como vacío un párrafo sin texto', () => {
    expect(sanitizeHtml('<p><br></p>')).toBe('');
  });

  it('solo admite http(s) y mailto', () => {
    expect(safeHref('mailto:ana@example.com')).toBe('mailto:ana@example.com');
    expect(safeHref(' https://x.y ')).toBe('https://x.y');
    expect(safeHref('data:text/html,hi')).toBeNull();
    expect(htmlText('<p>Hola   <b>mundo</b></p>')).toBe('Hola mundo');
  });
});
