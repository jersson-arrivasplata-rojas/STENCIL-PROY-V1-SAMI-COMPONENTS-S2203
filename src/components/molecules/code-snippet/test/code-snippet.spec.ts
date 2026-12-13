import { newSpecPage } from '@stencil/core/testing';
import { CodeSnippet } from '../code-snippet';
import { dedent, tokenize } from '../../../../utils/code';

describe('sami-code-snippet', () => {
  it('lee el código de <script type="text/plain"> sin ejecutarlo ni pintarlo como HTML', async () => {
    const page = await newSpecPage({
      components: [CodeSnippet],
      html: `<sami-code-snippet><script type="text/plain" data-language="html">
        <sami-button label="Guardar"></sami-button>
        <img src=x onerror="alert(1)">
      </script></sami-code-snippet>`,
    });
    const code = page.root.querySelector('code');
    expect(code.textContent).toBe('<sami-button label="Guardar"></sami-button>\n<img src=x onerror="alert(1)">');
    expect(code.querySelector('img')).toBeNull();
    expect(code.querySelector('.sami-code-snippet__tk--tag').textContent).toBe('sami-button');
    expect(page.root.querySelector('sami-copy-button').getAttribute('text')).toContain('<sami-button label="Guardar">');
    expect(await page.root.getCode()).toContain('onerror');
  });

  it('varias fuentes: pestañas accesibles con flechas', async () => {
    const page = await newSpecPage({
      components: [CodeSnippet],
      html: `<sami-code-snippet heading="Ejemplo">
        <script type="text/plain" data-language="html"><sami-chart></sami-chart></script>
        <script type="text/plain" data-language="js">document.querySelector('sami-chart').data = [1, 2];</script>
      </sami-code-snippet>`,
    });
    const tabs = page.root.querySelectorAll('[role="tab"]');
    expect(tabs.length).toBe(2);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await page.waitForChanges();
    expect(page.root.querySelectorAll('[role="tab"]')[1].getAttribute('aria-selected')).toBe('true');
    expect(page.root.querySelector('code').textContent).toContain('.data = [1, 2]');
    expect(page.root.querySelector('.sami-code-snippet__tk--keyword')).toBeNull();
    expect(page.root.querySelector('.sami-code-snippet__tk--string').textContent).toBe("'sami-chart'");
  });

  it('plegable con <details> y prop code', async () => {
    const page = await newSpecPage({ components: [CodeSnippet], html: `<sami-code-snippet collapsible code="npm i @scope/pkg" language="shell"></sami-code-snippet>` });
    expect(page.root.querySelector('details')).not.toBeNull();
    expect(page.root.querySelector('summary').textContent).toContain('Cómo usarlo');
    expect(page.root.querySelector('.sami-code-snippet__lang').textContent).toBe('Terminal');
  });
});

describe('utils/code', () => {
  it('dedent quita la sangría común', () => {
    expect(dedent('\n    <a>\n      <b></b>\n    </a>\n  ')).toBe('<a>\n  <b></b>\n</a>');
  });
  it('tokenize reconstruye el texto exacto', () => {
    const src = '<!-- c --><div class="x" data-a=\'1\' hidden>t</div><script>const a = "s"; // n\n</script>';
    expect(tokenize(src, 'html').map(t => t.text).join('')).toBe(src);
    const js = "const x = { a: 1, b: 'z' }; /* c */";
    expect(tokenize(js, 'js').map(t => t.text).join('')).toBe(js);
    expect(tokenize('{"a": [1, true]}', 'json').map(t => t.text).join('')).toBe('{"a": [1, true]}');
  });
});

describe('formatHtml', () => {
  it('una etiqueta por línea, texto corto en línea', () => {
    const { formatHtml } = require('../../../../utils/code');
    expect(formatHtml('<div class="a"><sami-badge  tone="info">Beta</sami-badge><img src="x.png" alt=""><p>\n  Hola\n</p><span></span></div>')).toBe(
      '<div class="a">\n  <sami-badge tone="info">Beta</sami-badge>\n  <img src="x.png" alt="">\n  <p>Hola</p>\n  <span></span>\n</div>',
    );
  });
});

describe('formatHtml: atributos', () => {
  it('JSON con comillas simples y atributos largos en varias líneas', () => {
    const { formatHtml } = require('../../../../utils/code');
    const out = formatHtml('<sami-select label="País" options="[{&quot;value&quot;:&quot;pe&quot;,&quot;label&quot;:&quot;Perú&quot;}]" required placeholder="Elige un país de la lista"></sami-select>');
    expect(out).toBe(`<sami-select\n  label="País"\n  options='[{"value":"pe","label":"Perú"}]'\n  required\n  placeholder="Elige un país de la lista"\n></sami-select>`);
  });

  it('ventana de editor: sin cabecera, «Ejecutar» emite samiRun y abre la salida', async () => {
    const page = await newSpecPage({
      components: [CodeSnippet],
      html: `<sami-code-snippet hide-heading runnable heading="Perfil">
        <script type="text/plain" data-label="perfil.yaml" data-language="text">nombre: Norte</script>
        <script type="text/plain" data-label="stack.yaml" data-language="text">java: 21</script>
        <p slot="output">¡Hola!</p>
      </sami-code-snippet>`,
    });
    expect(page.root.querySelector('figcaption')).toBeNull();
    expect(page.root.querySelector('figure').getAttribute('aria-label')).toBe('Perfil');
    expect(Array.from(page.root.querySelectorAll('[role="tab"]')).map(b => b.textContent)).toEqual(['perfil.yaml', 'stack.yaml']);
    const out = page.root.querySelector('.sami-code-snippet__output') as HTMLElement;
    expect(out.hasAttribute('hidden')).toBe(true);
    const run = jest.fn();
    page.root.addEventListener('samiRun', run);
    const btn = page.root.querySelector('.sami-code-snippet__run') as HTMLButtonElement;
    expect(btn.textContent).toBe('Ejecutar');
    expect(btn.getAttribute('aria-controls')).toBe(out.id);
    btn.click();
    await page.waitForChanges();
    expect(run).toHaveBeenCalled();
    expect(run.mock.calls[0][0].detail.label).toBe('perfil.yaml');
    expect(out.hasAttribute('hidden')).toBe(false);
    expect(out.getAttribute('role')).toBe('status');
    expect(out.textContent).toContain('¡Hola!');
  });
});
