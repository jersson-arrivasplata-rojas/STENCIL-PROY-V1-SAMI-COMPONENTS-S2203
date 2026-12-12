import { newSpecPage } from '@stencil/core/testing';
import { RichText } from '../rich-text';

describe('sami-rich-text', () => {
  it('barra de herramientas accesible con un solo botón tabulable', async () => {
    const page = await newSpecPage({ components: [RichText], html: `<sami-rich-text label="Notas"></sami-rich-text>` });
    const bar = page.root.querySelector('[role="toolbar"]');
    const editor = page.root.querySelector('[role="textbox"]');
    expect(bar.getAttribute('aria-controls')).toBe(editor.id);
    expect(editor.getAttribute('aria-multiline')).toBe('true');
    const tools = page.root.querySelectorAll('.sami-rte__tool');
    expect(tools.length).toBe(12);
    expect(page.root.querySelectorAll('.sami-rte__tool[tabindex="0"]').length).toBe(1);
    expect(tools[0].getAttribute('aria-pressed')).toBe('false');
  });

  it('sanea el valor recibido y cuenta caracteres de texto', async () => {
    const page = await newSpecPage({ components: [RichText], html: `<sami-rich-text label="Notas" maxlength="20"></sami-rich-text>` });
    page.root.value = '<p onclick="x()">Hola <b>mundo</b><script>alert(1)</script></p>';
    await page.waitForChanges();
    const editor = page.root.querySelector('.sami-rte__editor');
    expect(editor.innerHTML).toBe('<p>Hola <strong>mundo</strong></p>');
    expect(page.root.querySelector('.sami-rte__count').textContent).toBe('10 de 20 caracteres');
  });

  it('toolbar configurable', async () => {
    const page = await newSpecPage({ components: [RichText], html: `<sami-rich-text label="Notas" toolbar="bold italic | link"></sami-rich-text>` });
    expect(page.root.querySelectorAll('.sami-rte__tool').length).toBe(3);
    expect(page.root.querySelectorAll('.sami-rte__sep').length).toBe(1);
  });
});
