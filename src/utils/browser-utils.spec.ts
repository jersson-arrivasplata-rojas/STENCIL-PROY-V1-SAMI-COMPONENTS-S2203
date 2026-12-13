import { copyFrom, copyText, readCopySource } from './clipboard';
import { deviceInfo, isAndroid, isApple, isIOS, isMobile, registerDeviceCheck, registerMobilePattern } from './device';
import { byId, filterElements, normalizeText, qsa } from './dom';
import { dataUrlToBlob, timestampName } from './download';
import { canNativeShare, nativeShare, registerShareNetwork, shareNetworks, shareUrl } from './links';
import { highlight, highlightAll, registerLanguage, tokenize } from './code';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36';
const DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36';

describe('device', () => {
  it('reconoce el dispositivo por user agent', () => {
    expect(isMobile(IPHONE)).toBe(true);
    expect(isMobile(ANDROID)).toBe(true);
    expect(isMobile(DESKTOP)).toBe(false);
    expect(isIOS(IPHONE)).toBe(true);
    expect(isAndroid(ANDROID)).toBe(true);
    expect(isApple('Macintosh; Intel Mac OS X')).toBe(true);
    expect(isApple(DESKTOP)).toBe(false);
  });

  it('se puede ampliar con patrones y comprobaciones propias', () => {
    expect(isMobile('NorteKiosk/2.0')).toBe(false);
    registerMobilePattern(/NorteKiosk/);
    expect(isMobile('NorteKiosk/2.0')).toBe(true);
    registerDeviceCheck('kiosk', () => true);
    const info = deviceInfo();
    expect(info.kiosk).toBe(true);
    expect(typeof info.width).toBe('number');
  });
});

describe('dom', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <ul id="lista">
        <li class="item CAFE"><span>Café de Norte</span></li>
        <li class="item TE"><span>Té verde</span></li>
        <li class="item CAFE"><span data-tags="frío, hielo">Café helado</span></li>
      </ul>`;
  });

  it('byId y qsa devuelven elementos y arrays', () => {
    expect(byId('lista').tagName).toBe('UL');
    expect(qsa('li').map(li => li.className.split(' ')[1])).toEqual(['CAFE', 'TE', 'CAFE']);
  });

  it('normalizeText quita tildes y mayúsculas', () => {
    expect(normalizeText('  Árbol  Ñandú ')).toBe('arbol nandu');
  });

  it('filterElements oculta por texto sin distinguir tildes', () => {
    const r = filterElements('#lista li', 'cafe');
    expect(r.shown).toBe(2);
    expect(r.total).toBe(3);
    expect(qsa<HTMLElement>('#lista li').map(li => li.hidden)).toEqual([false, true, false]);
    expect(filterElements('#lista li', '').shown).toBe(3);
  });

  it('filterElements por clase, atributo y ocultando al padre', () => {
    expect(filterElements('#lista li', 'TE', { by: 'class' }).shown).toBe(1); // palabra completa: «te» no está en «item»
    expect(filterElements('#lista li', 'te', { by: 'class', match: 'includes' }).shown).toBe(3);
    const r = filterElements('#lista span', 'hielo', { by: 'data-tags', target: 'parent' });
    expect(r.shown).toBe(1);
    expect(qsa<HTMLElement>('#lista li').map(li => li.hidden)).toEqual([true, true, false]);
    expect(filterElements('#lista span', 'te verde', { exact: true }).shown).toBe(0); // exact: distingue tildes y mayúsculas
    filterElements('#lista span', 'Té', { target: 'li', exact: true });
    expect(qsa<HTMLElement>('#lista li').map(li => li.hidden)).toEqual([true, false, true]);
  });
});

// mock-doc no tiene textarea.select()
beforeAll(() => {
  const proto = Object.getPrototypeOf(document.createElement('textarea'));
  if (typeof proto.select !== 'function') proto.select = () => undefined;
});

describe('clipboard', () => {
  it('copia con el método antiguo cuando no hay Clipboard API', async () => {
    (document as any).execCommand = jest.fn(() => true);
    expect(await copyText('20999000123')).toBe(true);
    expect((document as any).execCommand).toHaveBeenCalledWith('copy');
    expect(await copyText('')).toBe(false);
  });

  it('lee el valor de un campo o el texto de un bloque', async () => {
    document.body.innerHTML = `<div id="campo"><input value="RUC 20999000456"></div><p id="texto"> Norte Labs </p>`;
    expect(readCopySource(document.querySelector('#campo'))).toBe('RUC 20999000456');
    expect(readCopySource(document.querySelector('#texto'))).toBe('Norte Labs');
    (document as any).execCommand = jest.fn(() => true);
    expect(await copyFrom('#texto')).toBe(true);
  });
});

describe('download', () => {
  it('convierte data URL en Blob', () => {
    if (typeof Blob === 'undefined') return; // el entorno de pruebas no siempre tiene Blob
    const b = dataUrlToBlob('data:text/plain;base64,SG9sYQ==');
    expect(b.type).toBe('text/plain');
    expect(b.size).toBe(4);
  });

  it('nombre con fecha', () => {
    expect(timestampName('recibo', 'png', new Date(2026, 11, 12, 9, 5, 7))).toBe('recibo_20261212-090507.png');
  });
});

describe('share', () => {
  it('registra redes nuevas y reemplaza las de serie', () => {
    registerShareNetwork('norte', { label: 'Norte Social', icon: 'globe', build: (url, text) => `https://social.norte.example/?u=${encodeURIComponent(url)}&t=${encodeURIComponent(text)}` });
    expect(shareNetworks()).toContain('norte');
    expect(shareUrl('norte', 'https://n.example/x', 'Hola')).toBe('https://social.norte.example/?u=' + encodeURIComponent('https://n.example/x') + '&t=Hola');
    expect(shareUrl('linkedin', 'https://n.example/x')).toContain('linkedin.com');
  });

  it('sin menú del sistema devuelve unsupported o usa el respaldo', async () => {
    expect(canNativeShare()).toBe(false);
    expect(await nativeShare({ url: 'https://n.example/x' })).toBe('unsupported');
    (document as any).execCommand = jest.fn(() => true);
    expect(await nativeShare({ url: 'https://n.example/x' }, 'copy')).toBe('fallback');
  });
});

describe('code', () => {
  it('highlight escapa el código y marca los fragmentos', () => {
    const html = highlight('<script>alert(1)</script>', 'html');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;</span><span class="sami-tk sami-tk--tag">script</span>');
    expect(html).toContain('sami-tk--tag');
  });

  it('highlightAll resalta los bloques una sola vez', () => {
    document.body.innerHTML = `<pre><code class="language-js">const a = 1;</code></pre><pre><code>texto</code></pre>`;
    expect(highlightAll()).toBe(1);
    expect(highlightAll()).toBe(0);
    const pre = document.querySelector('pre');
    expect(pre.classList.contains('sami-pre--code')).toBe(true);
    expect(pre.textContent).toBe('const a = 1;');
    expect(pre.querySelector('.sami-tk--keyword').textContent).toBe('const');
  });

  it('registerLanguage añade lenguajes', () => {
    registerLanguage(['sql', 'mysql'], code => [{ type: 'keyword', text: code }]);
    expect(tokenize('SELECT', 'mysql')).toEqual([{ type: 'keyword', text: 'SELECT' }]);
  });
});
