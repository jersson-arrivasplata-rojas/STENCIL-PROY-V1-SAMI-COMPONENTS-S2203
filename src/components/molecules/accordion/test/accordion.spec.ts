import { newSpecPage } from '@stencil/core/testing';
import { Accordion } from '../accordion';
import { AccordionItem } from '../../accordion-item/accordion-item';

const html = (multiple = false) => `<sami-accordion ${multiple ? 'multiple' : ''}>
  <sami-accordion-item heading="Uno" open>A</sami-accordion-item>
  <sami-accordion-item heading="Dos">B</sami-accordion-item>
</sami-accordion>`;

describe('sami-accordion', () => {
  it('el botón está dentro de un encabezado y expone aria-expanded', async () => {
    const page = await newSpecPage({ components: [Accordion, AccordionItem], html: html() });
    const items = page.root.querySelectorAll('sami-accordion-item');
    const btn = items[0].querySelector('h3 button');
    expect(btn).not.toBeNull();
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    const panel = items[0].querySelector('[role="region"]');
    expect(btn.getAttribute('aria-controls')).toBe(panel.id);
    expect(panel.getAttribute('aria-labelledby')).toBe(btn.id);
  });

  it('al abrir uno cierra los demás si no es multiple', async () => {
    const page = await newSpecPage({ components: [Accordion, AccordionItem], html: html() });
    const items = page.root.querySelectorAll('sami-accordion-item');
    (items[1].querySelector('button') as HTMLButtonElement).click();
    await page.waitForChanges();
    expect(items[1].hasAttribute('open')).toBe(true);
    expect(items[0].hasAttribute('open')).toBe(false);
  });

  it('con multiple deja varios abiertos', async () => {
    const page = await newSpecPage({ components: [Accordion, AccordionItem], html: html(true) });
    const items = page.root.querySelectorAll('sami-accordion-item');
    (items[1].querySelector('button') as HTMLButtonElement).click();
    await page.waitForChanges();
    expect(items[0].hasAttribute('open')).toBe(true);
    expect(items[1].hasAttribute('open')).toBe(true);
  });

  it('level cambia el nivel del encabezado', async () => {
    const page = await newSpecPage({ components: [AccordionItem], html: `<sami-accordion-item heading="X" level="2"></sami-accordion-item>` });
    expect(page.root.querySelector('h2 button')).not.toBeNull();
  });

  it('toggle-all: expande y contrae todas, y el botón cambia de texto', async () => {
    const page = await newSpecPage({
      components: [Accordion, AccordionItem],
      html: `<sami-accordion toggle-all>
        <span slot="summary">3 posiciones</span>
        <sami-accordion-item heading="Uno" open>A</sami-accordion-item>
        <sami-accordion-item heading="Dos">B</sami-accordion-item>
        <sami-accordion-item heading="Tres">C</sami-accordion-item>
      </sami-accordion>`,
    });
    const items = Array.from(page.root.querySelectorAll('sami-accordion-item'));
    const toggle = page.root.querySelector('.sami-accordion__toggle-all') as HTMLButtonElement;
    expect(page.root.querySelector('.sami-accordion__summary').textContent).toContain('3 posiciones');
    expect(toggle.textContent).toBe('Expandir todo');
    toggle.click();
    await page.waitForChanges();
    expect(items.every(i => i.hasAttribute('open'))).toBe(true);
    expect(toggle.textContent).toBe('Contraer todo');
    // Con toggle-all abrir una no cierra las demás
    toggle.click();
    await page.waitForChanges();
    expect(items.some(i => i.hasAttribute('open'))).toBe(false);
    (items[0].querySelector('button') as HTMLButtonElement).click();
    (items[1].querySelector('button') as HTMLButtonElement).click();
    await page.waitForChanges();
    expect(items[0].hasAttribute('open') && items[1].hasAttribute('open')).toBe(true);
    (items[2].querySelector('button') as HTMLButtonElement).click();
    await page.waitForChanges();
    expect(toggle.textContent).toBe('Contraer todo');
  });

  it('expandAll() y collapseAll()', async () => {
    const page = await newSpecPage({ components: [Accordion, AccordionItem], html: html() });
    const acc = page.root as any;
    await acc.expandAll();
    await page.waitForChanges();
    expect(page.root.querySelectorAll('sami-accordion-item[open]').length).toBe(2);
    await acc.collapseAll();
    await page.waitForChanges();
    expect(page.root.querySelectorAll('sami-accordion-item[open]').length).toBe(0);
  });
});
