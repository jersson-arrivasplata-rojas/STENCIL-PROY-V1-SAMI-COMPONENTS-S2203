import { createBus } from './bus';

describe('bus', () => {
  it('dos buses con el mismo nombre se oyen (como dos microapps con su propio bundle)', () => {
    const a = createBus('t1', { source: 'carrito' });
    const b = createBus('t1', { source: 'cabecera' });
    const got: any[] = [];
    b.on('carrito:actualizado', (d, m) => got.push([d.total, m.source]));
    a.emit('carrito:actualizado', { total: 120 });
    expect(got).toEqual([[120, 'carrito']]);
    a.destroy();
    b.destroy();
  });

  it('replay entrega el último valor a quien llega tarde; last() lo devuelve', () => {
    const a = createBus('t2');
    a.emit('usuario', { name: 'Lucía' });
    const late = createBus('t2');
    const got: any[] = [];
    late.on('usuario', d => got.push(d.name), { replay: true });
    expect(got).toEqual(['Lucía']);
    expect(late.last('usuario')).toEqual({ name: 'Lucía' });
  });

  it('buses con otro nombre no se mezclan; once() se dispara una vez; off() deja de oír', () => {
    const a = createBus('t3');
    const other = createBus('t3-otro');
    const seen: string[] = [];
    other.on('x', () => seen.push('otro'));
    a.once('x', () => seen.push('once'));
    const off = a.on('x', () => seen.push('on'));
    a.emit('x', 1);
    off();
    a.emit('x', 2);
    expect(seen).toEqual(['once', 'on']);
  });

  it('ignoreSelf, comodín * y forward de eventos DOM', () => {
    const a = createBus('t4', { source: 'yo' });
    const seen: string[] = [];
    a.on('tema', () => seen.push('self'), { ignoreSelf: true });
    a.on('*', (_d, m) => seen.push('*' + m.topic));
    const el = document.createElement('div');
    a.forward(el, 'samiChange', 'idioma');
    el.dispatchEvent(new CustomEvent('samiChange', { detail: { value: 'en' } }));
    a.emit('tema', 1);
    expect(seen).toEqual(['*idioma', '*tema']);
    expect(a.last('idioma')).toEqual({ value: 'en' });
  });

  it('valida el tema y exige un origen concreto para iframes', () => {
    const a = createBus('t5');
    expect(() => a.emit('tema con espacios')).toThrow();
    expect(() => a.connectFrame(window, '*')).toThrow();
  });
});
