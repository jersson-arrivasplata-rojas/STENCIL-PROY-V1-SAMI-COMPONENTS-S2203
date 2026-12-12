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
});
