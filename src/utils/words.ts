/**
 * Números en letras para comprobantes y cheques («SON: MIL DOSCIENTOS CON 50/100 SOLES»).
 * Español (con apócope: «VEINTIÚN MIL», «UN MILLÓN») e inglés.
 */

const ES_UNITS = ['CERO', 'UNO', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE', 'DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISÉIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE', 'VEINTE', 'VEINTIUNO', 'VEINTIDÓS', 'VEINTITRÉS', 'VEINTICUATRO', 'VEINTICINCO', 'VEINTISÉIS', 'VEINTISIETE', 'VEINTIOCHO', 'VEINTINUEVE'];
const ES_TENS = ['', '', '', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
const ES_HUNDREDS = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];

const esUnder100 = (n: number) => (n < 30 ? ES_UNITS[n] : ES_TENS[Math.floor(n / 10)] + (n % 10 ? ` Y ${ES_UNITS[n % 10]}` : ''));
const esUnder1000 = (n: number) => {
  if (n === 100) return 'CIEN';
  const h = Math.floor(n / 100);
  const r = n % 100;
  return [h ? ES_HUNDREDS[h] : '', r ? esUnder100(r) : ''].filter(Boolean).join(' ');
};
const apocope = (s: string) => s.replace(/VEINTIUNO$/, 'VEINTIÚN').replace(/UNO$/, 'UN');

function esWords(n: number): string {
  if (n === 0) return 'CERO';
  const parts: string[] = [];
  const billions = Math.floor(n / 1e9);
  const millions = Math.floor((n % 1e9) / 1e6);
  const thousands = Math.floor((n % 1e6) / 1000);
  const rest = n % 1000;
  if (billions) parts.push(billions === 1 ? 'MIL MILLONES' : `${apocope(esUnder1000(billions))} MIL MILLONES`);
  if (millions) parts.push(millions === 1 && !billions ? 'UN MILLÓN' : `${apocope(esUnder1000(millions))} ${millions === 1 ? 'MILLÓN' : 'MILLONES'}`);
  if (thousands) parts.push(thousands === 1 ? 'MIL' : `${apocope(esUnder1000(thousands))} MIL`);
  if (rest) parts.push(esUnder1000(rest));
  return parts.join(' ');
}

const EN_UNITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const enUnder1000 = (n: number) => {
  const h = Math.floor(n / 100);
  const r = n % 100;
  const tail = r < 20 ? (r ? EN_UNITS[r] : '') : EN_TENS[Math.floor(r / 10)] + (r % 10 ? `-${EN_UNITS[r % 10]}` : '');
  return [h ? `${EN_UNITS[h]} hundred` : '', tail].filter(Boolean).join(' ');
};
function enWords(n: number): string {
  if (n === 0) return 'ZERO';
  const scales: Array<[number, string]> = [
    [1e9, 'billion'],
    [1e6, 'million'],
    [1e3, 'thousand'],
    [1, ''],
  ];
  const parts: string[] = [];
  let rest = n;
  scales.forEach(([v, name]) => {
    const k = Math.floor(rest / v);
    rest %= v;
    if (k) parts.push(`${enUnder1000(k)}${name ? ` ${name}` : ''}`);
  });
  return parts.join(' ').toUpperCase();
}

/** Entero no negativo en letras (mayúsculas). */
export function numberToWords(n: number, lang: string = 'es'): string {
  const v = Math.floor(Math.abs(Number(n) || 0));
  return String(lang).slice(0, 2).toLowerCase() === 'en' ? enWords(v) : esWords(v);
}

/**
 * Importe en letras con céntimos en fracción: amountInWords(3068, 'SOLES') → «TRES MIL SESENTA Y OCHO CON 00/100 SOLES».
 * En inglés: «… AND 00/100 DOLLARS».
 */
export function amountInWords(amount: number, currency: string = 'SOLES', lang: string = 'es'): string {
  const v = Math.abs(Number(amount) || 0);
  let whole = Math.floor(v);
  let cents = Math.round((v - whole) * 100);
  if (cents === 100) {
    whole += 1;
    cents = 0;
  }
  const join = String(lang).slice(0, 2).toLowerCase() === 'en' ? 'AND' : 'CON';
  return `${numberToWords(whole, lang)} ${join} ${String(cents).padStart(2, '0')}/100 ${currency}`.trim();
}
