/**
 * Números en letras para comprobantes y cheques («SON: MIL DOSCIENTOS CON 50/100 SOLES»).
 * Español (con apócope: «VEINTIÚN MIL», «UN MILLÓN»), inglés y portugués.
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

const PT_UNITS = ['ZERO', 'UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO', 'SEIS', 'SETE', 'OITO', 'NOVE', 'DEZ', 'ONZE', 'DOZE', 'TREZE', 'CATORZE', 'QUINZE', 'DEZESSEIS', 'DEZESSETE', 'DEZOITO', 'DEZENOVE'];
const PT_TENS = ['', '', 'VINTE', 'TRINTA', 'QUARENTA', 'CINQUENTA', 'SESSENTA', 'SETENTA', 'OITENTA', 'NOVENTA'];
const PT_HUNDREDS = ['', 'CENTO', 'DUZENTOS', 'TREZENTOS', 'QUATROCENTOS', 'QUINHENTOS', 'SEISCENTOS', 'SETECENTOS', 'OITOCENTOS', 'NOVECENTOS'];
const ptUnder100 = (n: number) => (n < 20 ? PT_UNITS[n] : PT_TENS[Math.floor(n / 10)] + (n % 10 ? ` E ${PT_UNITS[n % 10]}` : ''));
const ptUnder1000 = (n: number) => {
  if (n === 100) return 'CEM';
  const h = Math.floor(n / 100);
  const r = n % 100;
  return [h ? PT_HUNDREDS[h] : '', r ? ptUnder100(r) : ''].filter(Boolean).join(' E ');
};
function ptWords(n: number): string {
  if (n === 0) return 'ZERO';
  const groups: Array<[number, string, string]> = [
    [1e9, 'BILHÃO', 'BILHÕES'],
    [1e6, 'MILHÃO', 'MILHÕES'],
    [1e3, 'MIL', 'MIL'],
    [1, '', ''],
  ];
  const parts: Array<{ text: string; value: number }> = [];
  let rest = n;
  groups.forEach(([v, one, many]) => {
    const k = Math.floor(rest / v);
    rest %= v;
    if (!k) return;
    const words = v === 1e3 && k === 1 ? 'MIL' : `${ptUnder1000(k)}${one ? ` ${k === 1 ? one : many}` : ''}`;
    parts.push({ text: words, value: k * v });
  });
  // «E» antes del último grupo si es menor que 100 o centena exacta («MIL E DUZENTOS», «MIL E CINCO»)
  return parts
    .map((p, i) => {
      const last = i === parts.length - 1 && i > 0;
      const r = p.value;
      return last && (r < 100 || r % 100 === 0) && r < 1000 ? `E ${p.text}` : p.text;
    })
    .join(' ');
}

const langOf = (lang: string) => String(lang).slice(0, 2).toLowerCase();

/** Entero no negativo en letras (mayúsculas). */
export function numberToWords(n: number, lang: string = 'es'): string {
  const v = Math.floor(Math.abs(Number(n) || 0));
  const l = langOf(lang);
  return l === 'en' ? enWords(v) : l === 'pt' ? ptWords(v) : esWords(v);
}

/**
 * Importe en letras con céntimos en fracción: amountInWords(3068, 'SOLES') → «TRES MIL SESENTA Y OCHO CON 00/100 SOLES».
 * En inglés: «… AND 00/100 DOLLARS»; en portugués: «… E 00/100 REAIS».
 */
export function amountInWords(amount: number, currency: string = 'SOLES', lang: string = 'es'): string {
  const v = Math.abs(Number(amount) || 0);
  let whole = Math.floor(v);
  let cents = Math.round((v - whole) * 100);
  if (cents === 100) {
    whole += 1;
    cents = 0;
  }
  const l = langOf(lang);
  const join = l === 'en' ? 'AND' : l === 'pt' ? 'E' : 'CON';
  return `${numberToWords(whole, lang)} ${join} ${String(cents).padStart(2, '0')}/100 ${currency}`.trim();
}
