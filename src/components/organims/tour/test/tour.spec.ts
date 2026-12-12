import { newSpecPage } from '@stencil/core/testing';
import { Tour } from '../tour';

const steps = [{ title: 'Uno', text: 'Primero' }, { title: 'Dos' }, { title: 'Tres' }];

describe('sami-tour', () => {
  beforeEach(() => localStorage.clear());

  it('start, next y prev recorren los pasos con su contador', async () => {
    const page = await newSpecPage({ components: [Tour], html: `<sami-tour></sami-tour>` });
    page.root.steps = steps;
    await page.root.start();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-tour__title').textContent).toBe('Uno');
    expect(page.root.querySelector('.sami-tour__count').textContent).toBe('Paso 1 de 3');
    await page.root.next();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-tour__title').textContent).toBe('Dos');
    await page.root.prev();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-tour__title').textContent).toBe('Uno');
  });

  it('el último paso termina, emite samiFinish y recuerda que se vio', async () => {
    const page = await newSpecPage({ components: [Tour], html: `<sami-tour storage-key="nuevo"></sami-tour>` });
    page.root.steps = steps.slice(0, 1);
    const fin = jest.fn();
    page.root.addEventListener('samiFinish', fin);
    await page.root.start();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-tour__primary').getAttribute('label')).toBe('Entendido');
    await page.root.next();
    await page.waitForChanges();
    expect(fin).toHaveBeenCalled();
    expect(page.root.open).toBe(false);
    expect(localStorage.getItem('sami-tour:nuevo')).not.toBeNull();
  });
});
