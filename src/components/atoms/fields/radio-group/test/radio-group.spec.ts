import { newSpecPage } from '@stencil/core/testing';
import { RadioGroup } from '../radio-group';

const OPTIONS = JSON.stringify([
  { value: 'm', label: 'Mensual' },
  { value: 'a', label: 'Anual', hint: '2 meses gratis' },
  { value: 'x', label: 'Empresa', disabled: true },
]);

describe('sami-radio-group', () => {
  it('agrupa con fieldset y legend y marca el valor', async () => {
    const page = await newSpecPage({ components: [RadioGroup], html: `<sami-radio-group label="Plan" value="a" options='${OPTIONS}'></sami-radio-group>` });
    expect(page.root.querySelector('fieldset legend').textContent).toContain('Plan');
    const radios = page.root.querySelectorAll('input[type="radio"]');
    expect(radios.length).toBe(3);
    expect(radios[1].hasAttribute('checked')).toBe(true);
    expect(radios[2].hasAttribute('disabled')).toBe(true);
    // Todas comparten name para que el navegador las agrupe
    expect(radios[0].getAttribute('name')).toBe(radios[1].getAttribute('name'));
  });

  it('emite samiChange al elegir', async () => {
    const page = await newSpecPage({ components: [RadioGroup], html: `<sami-radio-group label="Plan" options='${OPTIONS}'></sami-radio-group>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    page.root.querySelectorAll('input')[0].dispatchEvent(new Event('change'));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('m');
    expect(page.root.getAttribute('value')).toBe('m');
  });

  it('variant cards: tarjetas con descripción, insignia y precio', async () => {
    const opts = JSON.stringify([
      { value: '4', label: 'Paquete 4 clases', description: 'Una por semana', meta: 'S/ 200' },
      { value: '8', label: 'Paquete 8 clases', badge: '-10 %', meta: 'S/ 360', icon: 'calendar' },
    ]);
    const page = await newSpecPage({ components: [RadioGroup], html: `<sami-radio-group label="Paquete" variant="cards" value="8" options='${opts}'></sami-radio-group>` });
    const cards = page.root.querySelectorAll('label.sami-choice');
    expect(cards.length).toBe(2);
    expect(cards[1].classList.contains('is-checked')).toBe(true);
    expect(cards[1].querySelector('.sami-choice__badge').textContent).toBe('-10 %');
    expect(cards[0].querySelector('.sami-choice__meta').textContent).toBe('S/ 200');
    const input = cards[0].querySelector('input');
    expect(input.getAttribute('aria-describedby')).toBe(cards[0].querySelector('.sami-choice__desc').id);
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: any) => spy(e.detail));
    input.dispatchEvent(new Event('change'));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('4');
  });

  it('required: checkValidity pide elegir una opción y setFocus enfoca un radio', async () => {
    const page = await newSpecPage({ components: [RadioGroup], html: `<sami-radio-group label="Envío" required options='["Normal","Express"]'></sami-radio-group>` });
    expect(await (page.root as any).checkValidity()).toBe(false);
    await page.waitForChanges();
    expect(page.root.textContent).toContain('Elige una opción.');
    (page.root as any).value = 'Express';
    await page.waitForChanges();
    expect(page.root.textContent).not.toContain('Elige una opción.');
    await (page.root as any).setFocus();
  });
});
