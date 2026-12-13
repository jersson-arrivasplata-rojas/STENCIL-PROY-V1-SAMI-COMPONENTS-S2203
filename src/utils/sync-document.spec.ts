import { createBus } from './bus';
import { syncDocument } from './sync-document';

const tick = () => new Promise(r => setTimeout(r, 0));

describe('bus: petición y respuesta, ámbitos', () => {
  it('request() recibe lo que devuelve reply() (también una promesa)', async () => {
    const pagos = createBus('r1', { source: 'pagos' });
    const shell = createBus('r1', { source: 'shell' });
    const off = shell.reply('usuario:actual', (d: any) => Promise.resolve({ id: 7, rol: d.rol }));
    await expect(pagos.request('usuario:actual', { rol: 'admin' })).resolves.toEqual({ id: 7, rol: 'admin' });
    off();
    pagos.destroy();
    shell.destroy();
  });

  it('request() se rechaza si quien contesta lanza un error o si nadie contesta', async () => {
    const a = createBus('r2');
    a.reply('falla', () => {
      throw new Error('sin permiso');
    });
    await expect(a.request('falla')).rejects.toThrow('sin permiso');
    await expect(a.request('nadie', null, { timeout: 10 })).rejects.toThrow('nadie respondió');
    a.destroy();
  });

  it('scope() pone los temas bajo «prefijo/» y su comodín solo oye los suyos', async () => {
    const bus = createBus('r3');
    const pagos = bus.scope('pagos');
    const seen: string[] = [];
    pagos.on('*', (_d, m) => seen.push(m.topic));
    bus.on('pagos/cobrado', d => seen.push('global:' + d));
    pagos.emit('cobrado', 120);
    bus.emit('otro', 1);
    expect(seen).toEqual(['cobrado', 'global:120']);
    expect(bus.last('pagos/cobrado')).toBe(120);
    pagos.reply('saldo', () => 50);
    await expect(bus.request('pagos/saldo')).resolves.toBe(50);
    bus.destroy();
  });
});

describe('syncDocument', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.setAttribute('lang', 'es');
  });

  it('el shell contesta con su idioma y su tema', async () => {
    const html = document.documentElement;
    html.setAttribute('lang', 'pt');
    html.setAttribute('data-theme', 'dark');
    const shellBus = createBus('s1', { source: 'shell' });
    const stop = syncDocument(shellBus, { announce: true });
    await expect(createBus('s1').request('sami:document')).resolves.toEqual({ lang: 'pt', theme: 'dark' });
    stop();
  });

  it('la app que llega (p. ej. en un iframe) pide el idioma y el tema y los aplica', async () => {
    const html = document.documentElement;
    // Un shell en otro documento: aquí lo simula quien contesta la petición
    const shell = createBus('s3', { source: 'shell' });
    shell.reply('sami:document', () => ({ lang: 'pt', theme: 'dark' }));
    const changes: string[] = [];
    const stop = syncDocument(createBus('s3', { source: 'app' }), { onChange: (k, v) => changes.push(k + '=' + v) });
    await tick();
    await tick();
    expect(changes).toEqual(['lang=pt', 'theme=dark']);
    expect(html.getAttribute('lang')).toBe('pt');
    expect(html.getAttribute('data-theme')).toBe('dark');
    stop();
    shell.destroy();
  });

  it('un cambio que llega por el bus se aplica sin volver a emitirse', () => {
    const html = document.documentElement;
    const other = createBus('s2', { source: 'otra' });
    const mine = createBus('s2', { source: 'mia' });
    const stop = syncDocument(mine, { announce: true });
    const emitted: string[] = [];
    other.on('*', (_d, m) => emitted.push(m.source + ':' + m.topic));
    other.emit('sami:theme', { theme: 'dark' });
    expect(html.getAttribute('data-theme')).toBe('dark');
    expect(emitted).toEqual(['otra:sami:theme']);
    stop();
  });
});
