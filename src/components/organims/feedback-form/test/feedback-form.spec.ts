import { newSpecPage } from '@stencil/core/testing';
import { FeedbackForm } from '../feedback-form';

const fill = async (page, host, title: string, description: string) => {
  const root = host as any;
  const comp = page.rootInstance as any;
  comp.value = { ...comp.value, title, description };
  await page.waitForChanges();
  return root;
};

describe('sami-feedback-form', () => {
  it('trae cuatro tipos de solicitud y los campos del formulario', async () => {
    const page = await newSpecPage({ components: [FeedbackForm], html: `<sami-feedback-form></sami-feedback-form>` });
    const kinds = JSON.parse(JSON.stringify((page.root.querySelector('sami-radio-group') as any).options));
    expect(kinds.map(k => k.value)).toEqual(['feature', 'improvement', 'bug', 'docs']);
    expect(page.root.querySelector('[data-fb="title"]')).not.toBeNull();
    expect(page.root.querySelector('[data-fb="description"]')).not.toBeNull();
    expect(page.root.querySelector('sami-text-field[name="topic"]')).not.toBeNull();
  });

  it('con topics, «¿Sobre qué?» es un combobox', async () => {
    const page = await newSpecPage({ components: [FeedbackForm], html: `<sami-feedback-form topics='["sami-button","sami-data-table"]'></sami-feedback-form>` });
    expect(page.root.querySelector('sami-combobox[name="topic"]')).not.toBeNull();
  });

  it('no envía sin título ni descripción y muestra los errores', async () => {
    const page = await newSpecPage({ components: [FeedbackForm], html: `<sami-feedback-form></sami-feedback-form>` });
    const spy = jest.fn();
    page.root.addEventListener('samiSubmit', spy);
    const out = await (page.root as any).submit();
    await page.waitForChanges();
    expect(out).toBeNull();
    expect(spy).not.toHaveBeenCalled();
    const err = (sel: string) => {
      const f = page.root.querySelector(sel) as any;
      return f.error || f.getAttribute('error');
    };
    expect(err('[data-fb="title"]')).toBeTruthy();
    expect(err('[data-fb="description"]')).toBeTruthy();
  });

  it('envía la solicitud en Markdown y abre issue-url con título y cuerpo', async () => {
    const page = await newSpecPage({
      components: [FeedbackForm],
      html: `<sami-feedback-form kind="improvement" issue-url="https://github.com/norte-labs/ui/issues/new"></sami-feedback-form>`,
    });
    const opened: string[] = [];
    (page.win as any).open = (u: string) => opened.push(u);
    (global as any).window.open = (u: string) => opened.push(u);
    const comp = page.rootInstance as any;
    comp.value = { ...comp.value, topic: 'sami-data-table', title: 'Columnas fijas', description: 'Necesito fijar la primera columna al hacer scroll horizontal.' };
    await page.waitForChanges();
    let detail = null;
    page.root.addEventListener('samiSubmit', (e: CustomEvent) => (detail = e.detail));
    const req = await (page.root as any).submit();
    await page.waitForChanges();
    expect(req.kind).toBe('improvement');
    expect(detail.title).toBe('Columnas fijas');
    expect(req.markdown).toContain('sami-data-table');
    expect(req.markdown).toContain('Necesito fijar la primera columna');
    expect(opened.length).toBe(1);
    expect(opened[0]).toContain('https://github.com/norte-labs/ui/issues/new?title=');
    expect(decodeURIComponent(opened[0])).toContain('[sami-data-table] Columnas fijas');
    // Tras enviar, aviso de gracias y «Nueva solicitud»
    expect(page.root.querySelector('sami-alert')).not.toBeNull();
  });

  it('preventDefault en samiSubmit no abre issue-url', async () => {
    const page = await newSpecPage({ components: [FeedbackForm], html: `<sami-feedback-form issue-url="https://github.com/norte-labs/ui/issues/new"></sami-feedback-form>` });
    const opened: string[] = [];
    (global as any).window.open = (u: string) => opened.push(u);
    page.root.addEventListener('samiSubmit', (e: CustomEvent) => e.preventDefault());
    await fill(page, page.root, 'Algo', 'Una descripción con más de veinte caracteres.');
    await (page.root as any).submit();
    expect(opened.length).toBe(0);
  });

  it('rechaza un enlace que no es http(s)', async () => {
    const page = await newSpecPage({ components: [FeedbackForm], html: `<sami-feedback-form></sami-feedback-form>` });
    const comp = page.rootInstance as any;
    comp.value = { ...comp.value, title: 'T', description: 'Una descripción con más de veinte caracteres.', link: 'javascript:alert(1)' };
    await page.waitForChanges();
    expect(await (page.root as any).validate()).toBe(false);
  });
});
