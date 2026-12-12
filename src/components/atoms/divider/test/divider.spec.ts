import { newSpecPage } from '@stencil/core/testing';
import { Divider } from '../divider';

describe('sami-divider', () => {
  it('sin texto: separador horizontal', async () => {
    const page = await newSpecPage({ components: [Divider], html: `<sami-divider></sami-divider>` });
    const sep = page.root.querySelector('[role="separator"]');
    expect(sep.getAttribute('aria-orientation')).toBe('horizontal');
    expect(sep.classList.contains('sami-divider--label')).toBe(false);
    expect(sep.classList.contains('sami-divider--space-md')).toBe(true);
  });

  it('con texto: lo muestra y lo usa como nombre', async () => {
    const page = await newSpecPage({ components: [Divider], html: `<sami-divider label="o" spacing="sm"></sami-divider>` });
    const sep = page.root.querySelector('[role="separator"]');
    expect(sep.getAttribute('aria-label')).toBe('o');
    expect(sep.querySelector('.sami-divider__label').textContent).toBe('o');
    expect(sep.classList.contains('sami-divider--space-sm')).toBe(true);
  });

  it('vertical ignora el texto', async () => {
    const page = await newSpecPage({ components: [Divider], html: `<sami-divider orientation="vertical" label="o"></sami-divider>` });
    const sep = page.root.querySelector('[role="separator"]');
    expect(sep.getAttribute('aria-orientation')).toBe('vertical');
    expect(sep.querySelector('.sami-divider__label')).toBeNull();
  });
});
