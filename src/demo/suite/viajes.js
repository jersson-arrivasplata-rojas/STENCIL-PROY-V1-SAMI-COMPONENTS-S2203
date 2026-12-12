/*
  Viajes y reservas (marca ficticia «Norte Viajes»): inicio con buscador por
  segmentos, resultados con filtros en pastillas y mapa de precios, ficha de
  un servicio con calendario de tarifas y resumen de precio, y «Mi viaje» con
  itinerario, estados de reserva y modalidades de pago.
  Todo con componentes de SAMI; los datos y los importes son ilustrativos.
*/
import { esc, j, ok, info, fail, header, panel, cols, labeled, $in } from '../kit.js';

const IMG = n => `demo/img/viajes/${n}.svg`;
/** Valor de un sami-range doble (puede llegar como array o como texto JSON). */
const rangeOf = el => {
  const v = el.value;
  const a = typeof v === 'string' ? JSON.parse(v || '[]') : [].concat(v);
  return [Number(a[0]) || 0, Number(a[1] != null ? a[1] : 500)];
};
const pen = v => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', maximumFractionDigits: 0 }).format(v);

/* ----------------------------------------------------------------- datos */
export const TRAVEL_CATS = [
  { value: 'alojamiento', label: 'Alojamiento', icon: 'bed' },
  { value: 'tours', label: 'Tours', icon: 'compass' },
  { value: 'gastronomia', label: 'Gastronomía', icon: 'utensils' },
  { value: 'aventura', label: 'Aventura', icon: 'mountain' },
  { value: 'playas', label: 'Playas', icon: 'waves' },
  { value: 'cultura', label: 'Cultura', icon: 'landmark' },
  { value: 'naturaleza', label: 'Naturaleza', icon: 'tree-pine' },
  { value: 'transporte', label: 'Transporte', icon: 'bus' },
];
const CAT = Object.fromEntries(TRAVEL_CATS.map(c => [c.value, c]));

/** kind: service (reservable) | place (informativo). */
export const LISTINGS = [
  { id: 'hs-sol-piedra', kind: 'service', cat: 'alojamiento', title: 'Hostal Sol de Piedra', city: 'Cusco', img: ['habitacion', 'ruinas', 'comida'], rating: 4.8, reviews: 312, price: 180, unit: 'por noche', lat: -13.5165, lng: -71.9785, free: true, meta: [{ icon: 'users', label: '2 huéspedes' }, { icon: 'wifi', label: 'Wifi' }] },
  { id: 'tr-valle', kind: 'service', cat: 'tours', title: 'Tour Valle Escondido', city: 'Cusco', img: ['ruinas', 'montana', 'lago'], rating: 4.9, reviews: 864, price: 420, old: 480, unit: 'por persona', lat: -13.33, lng: -72.08, free: true, meta: [{ icon: 'clock', label: 'Día completo' }, { icon: 'users', label: 'Grupo de 12' }] },
  { id: 'gs-mesa-andina', kind: 'service', cat: 'gastronomia', title: 'Mesa Andina: degustación', city: 'Arequipa', img: ['comida', 'ciudad'], rating: 4.7, reviews: 158, price: 135, unit: 'por persona', lat: -16.3989, lng: -71.535, meta: [{ icon: 'clock', label: '2 h 30 min' }] },
  { id: 'av-kayak', kind: 'service', cat: 'aventura', title: 'Kayak en el cañón', city: 'Arequipa', img: ['kayak', 'montana'], rating: 4.6, reviews: 97, price: 210, unit: 'por persona', lat: -15.6, lng: -71.88, meta: [{ icon: 'clock', label: '5 h' }, { icon: 'shield-check', label: 'Seguro incluido' }] },
  { id: 'pl-bahia', kind: 'service', cat: 'alojamiento', title: 'Casa Bahía Serena', city: 'Paracas', img: ['playa', 'habitacion', 'desierto'], rating: 4.5, reviews: 76, price: 260, unit: 'por noche', lat: -13.8317, lng: -76.25, free: true, meta: [{ icon: 'users', label: '4 huéspedes' }, { icon: 'waves', label: 'Frente al mar' }] },
  { id: 'dz-dunas', kind: 'service', cat: 'aventura', title: 'Tubulares en las dunas', city: 'Ica', img: ['desierto', 'playa'], rating: 4.4, reviews: 203, price: 95, unit: 'por persona', lat: -14.087, lng: -75.763, meta: [{ icon: 'clock', label: '2 h' }] },
  { id: 'sv-lodge', kind: 'service', cat: 'naturaleza', title: 'Lodge Río Verde', city: 'Iquitos', img: ['selva', 'kayak', 'habitacion'], rating: 4.8, reviews: 141, price: 390, unit: 'por noche', lat: -3.7491, lng: -73.2538, meta: [{ icon: 'utensils', label: 'Pensión completa' }] },
  { id: 'tp-bus', kind: 'service', cat: 'transporte', title: 'Bus panorámico al lago', city: 'Puno', img: ['lago', 'montana'], rating: 4.2, reviews: 59, price: 70, unit: 'por asiento', lat: -15.8402, lng: -70.0219, meta: [{ icon: 'clock', label: '7 h' }, { icon: 'wifi', label: 'Wifi a bordo' }] },
  { id: 'lg-mirador', kind: 'place', cat: 'naturaleza', title: 'Mirador del Lago', city: 'Puno', img: ['lago'], rating: 4.7, reviews: 420, lat: -15.79, lng: -69.98, meta: [{ icon: 'map-pin', label: 'Acceso libre' }] },
  { id: 'cu-terrazas', kind: 'place', cat: 'cultura', title: 'Terrazas de piedra', city: 'Cusco', img: ['ruinas', 'montana'], rating: 4.9, reviews: 1210, lat: -13.41, lng: -72.15, meta: [{ icon: 'clock', label: 'De 7:00 a 17:00' }] },
  { id: 'pl-playa-roja', kind: 'place', cat: 'playas', title: 'Playa de arena roja', city: 'Paracas', img: ['playa', 'desierto'], rating: 4.6, reviews: 388, lat: -13.89, lng: -76.31, meta: [{ icon: 'waves', label: 'Sin salvavidas' }] },
  { id: 'ci-centro', kind: 'place', cat: 'cultura', title: 'Centro histórico', city: 'Arequipa', img: ['ciudad'], rating: 4.8, reviews: 965, lat: -16.3988, lng: -71.5369, meta: [{ icon: 'landmark', label: 'Patrimonio' }] },
];
const BY_ID = Object.fromEntries(LISTINGS.map(l => [l.id, l]));
const DESTS = ['Cusco', 'Arequipa', 'Paracas', 'Ica', 'Iquitos', 'Puno'];
const DEST_IMG = { Cusco: 'ruinas', Arequipa: 'ciudad', Paracas: 'playa', Ica: 'desierto', Iquitos: 'selva', Puno: 'lago' };

/* ------------------------------------------------ «Mi viaje» (en sesión) */
const TRIP_KEY = 'norte-viajes-trip';
const defaultTrip = () => [
  { title: 'Llegada a Cusco', date: '2027-01-14', items: [{ id: 'hs-sol-piedra', title: 'Hostal Sol de Piedra', image: IMG('habitacion'), time: '14:00', meta: '3 noches', kind: 'booking', status: 'confirmed' }] },
  { title: 'Valle y terrazas', date: '2027-01-15', items: [
    { id: 'tr-valle', title: 'Tour Valle Escondido', image: IMG('ruinas'), time: '07:30', meta: '2 personas', kind: 'service', status: 'pending' },
    { id: 'cu-terrazas', title: 'Terrazas de piedra', image: IMG('montana'), time: '15:00', kind: 'place' },
  ] },
  { title: 'Día libre', date: '2027-01-16', items: [] },
];
export function getTrip() {
  try {
    const v = JSON.parse(sessionStorage.getItem(TRIP_KEY) || 'null');
    if (Array.isArray(v)) return v;
  } catch (e) {}
  return defaultTrip();
}
function saveTrip(days) {
  try {
    sessionStorage.setItem(TRIP_KEY, JSON.stringify(days));
  } catch (e) {}
}
function addToTrip(l, extra = {}) {
  const days = getTrip();
  if (days.some(d => d.items.some(it => it.id === l.id))) {
    info('Ya está en Mi viaje', l.title);
    return false;
  }
  const day = days.find(d => !d.items.length) || days[days.length - 1];
  day.items.push({ id: l.id, title: l.title, image: IMG(l.img[0]), meta: l.city, kind: l.kind === 'place' ? 'place' : 'service', ...extra });
  saveTrip(days);
  ok('Agregado a Mi viaje', `${l.title} · ${day.title || 'Día ' + (days.indexOf(day) + 1)}`);
  return true;
}
const tripCount = () => getTrip().reduce((a, d) => a + d.items.length, 0);

/* ----------------------------------------------------------------- piezas */
function card(l, o = {}) {
  const svc = l.kind === 'service';
  const href = `#/viajes/detalle?id=${l.id}`;
  return `<sami-listing-card data-id="${l.id}" heading="${esc(l.title)}" href="${href}" layout="${o.layout || 'vertical'}"
    images="${j(l.img.map((n, i) => ({ src: IMG(n), alt: `${l.title}, foto ${i + 1}` })))}"
    eyebrow="${svc ? 'Servicio reservable' : 'Lugar para visitar'}" eyebrow-icon="${CAT[l.cat].icon}"
    location="${esc(l.city)}, Perú" badge="${svc ? 'Reservable' : 'Informativo'}" badge-icon="${svc ? 'calendar-check' : 'info'}" badge-tone="${svc ? 'accent' : 'surface'}"
    image-tag="${esc(CAT[l.cat].label)}" rating="${l.rating}" reviews="${l.reviews}" meta="${j(l.meta || [])}"
    ${svc ? `price="${l.price}" price-from price-unit="${esc(l.unit)}" price-note="Importe ilustrativo"${l.old ? ` old-price="${l.old}"` : ''}` : 'price-text="Visita libre"'}
    ${l.free ? `tags="${j(['Cancelación gratis'])}"` : ''}>
    ${o.actions === false ? '' : `<div slot="actions" class="sami-hstack sami-flex-wrap sami-gap-2">
      <sami-button size="sm" variant="ghost" icon="plus" class="sami-demo-trip-add" data-id="${l.id}" label="Mi viaje"></sami-button>
      ${svc ? `<sami-button size="sm" variant="primary" href="${href}" label="Reservar"></sami-button>` : `<sami-button size="sm" href="${href}" label="Ver lugar"></sami-button>`}
    </div>`}
  </sami-listing-card>`;
}
/** Botones «+ Mi viaje» y corazones de las tarjetas (delegado en el contenedor). */
function wireCards(box, onTrip) {
  box.addEventListener('click', ev => {
    const b = ev.target.closest('.sami-demo-trip-add');
    if (!b) return;
    ev.preventDefault();
    if (addToTrip(BY_ID[b.dataset.id]) && onTrip) onTrip();
  });
  box.addEventListener('samiFavorite', ev => {
    const c = ev.target.closest('sami-listing-card');
    if (c) (ev.detail ? ok : info)(ev.detail ? 'Guardado en favoritos' : 'Quitado de favoritos', c.heading);
  });
}

const searchBar = (id, o = {}) => `<sami-search-bar id="${id}" size="${o.size || 'lg'}" label="Buscar viajes"${o.submit ? ` submit-label="${esc(o.submit)}"` : ''}>
  <sami-search-field name="destino" label="Destino" icon="map-pin" type="text" placeholder="¿A dónde vas?" value="${esc(o.dest || '')}"
    suggestions="${j(DESTS.map(d => ({ value: d, label: d, description: 'Perú', icon: 'map-pin', group: 'Destinos' })).concat([{ value: 'Cerca de mí', label: 'Cerca de mí', description: 'Usa tu ubicación', icon: 'locate', group: 'Sugerencias' }]))}"></sami-search-field>
  <sami-search-field name="fechas" label="Fechas" icon="calendar" placeholder="Agrega fechas" panel-width="720px">
    <sami-range-calendar months="2" flexible-options="1,2,3,7" prices="${j(farePrices(180))}" label="Fechas del viaje"></sami-range-calendar>
  </sami-search-field>
  <sami-search-field name="viajeros" label="Viajeros" icon="users" placeholder="¿Cuántos?" panel-width="340px">
    <sami-guest-picker value="${j({ adults: 2 })}" max-total="16"></sami-guest-picker>
  </sami-search-field>
  ${o.service ? `<sami-search-field name="servicio" label="Servicio" icon="compass" type="text" placeholder="Tour, hotel…" suggestions="${j(TRAVEL_CATS.map(c => ({ value: c.label, label: c.label, icon: c.icon })))}"></sami-search-field>` : ''}
</sami-search-bar>`;

/** Tarifas por día de los próximos 75 días (calendario con precios). */
function farePrices(base) {
  const out = {};
  const d = new Date();
  for (let i = 0; i < 75; i++) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
    const wk = x.getDay();
    const k = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    out[k] = Math.round(base * (wk === 5 || wk === 6 ? 1.25 : 1) * (1 + 0.12 * Math.sin(i / 4)));
  }
  return out;
}

const LOCALE = `<sami-locale-picker id="vj-locale" compact value="${j({ country: 'PE', language: 'es', currency: 'PEN' })}"
  countries="${j([{ value: 'PE', label: 'Perú', hint: 'PE' }, { value: 'CL', label: 'Chile', hint: 'CL' }, { value: 'CO', label: 'Colombia', hint: 'CO' }, { value: 'MX', label: 'México', hint: 'MX' }, { value: 'ES', label: 'España', hint: 'ES' }])}"
  languages="${j([{ value: 'es', label: 'Español' }, { value: 'en', label: 'English' }, { value: 'pt', label: 'Português' }])}"
  currencies="${j([{ value: 'PEN', label: 'Sol peruano', hint: 'S/' }, { value: 'USD', label: 'Dólar estadounidense', hint: 'US$' }, { value: 'EUR', label: 'Euro', hint: '€' }])}"></sami-locale-picker>`;

const FOOT_NOTE = `<sami-banner class="sami-mt-6" tone="neutral" icon="info" message="Norte Viajes es una marca ficticia de demostración. Los precios, reseñas y disponibilidad son ilustrativos."></sami-banner>`;

function tripButton() {
  return `<sami-button id="vj-trip-btn" icon="route" href="#/viajes/itinerario" label="Mi viaje (${tripCount()})"></sami-button>`;
}

/* ================================================================= inicio */
function inicio() {
  const places = LISTINGS.filter(l => l.kind === 'place');
  const featured = LISTINGS.filter(l => l.kind === 'service').slice(0, 4);
  return {
    html:
      header('Norte Viajes', 'Reserva servicios y descubre lugares del Perú. Arma tu viaje día a día y paga como prefieras.', `${LOCALE}<sami-button id="vj-news" variant="ghost" icon="sparkles" label="Novedades"></sami-button>${tripButton()}`) +
      `<sami-banner class="sami-mb-4" tone="accent" icon="sparkles" heading="15 % menos en tours de enero" message="Reserva antes del 31 de diciembre con cancelación gratis." action-label="Ver tours" action-href="#/viajes/resultados?cat=tours" dismissible storage-key="viajes-promo-enero"></sami-banner>
      <section class="sami-panel sami-bg-accent-soft" aria-labelledby="vj-hero-t">
        <div class="sami-vstack sami-gap-4 sami-p-2">
          <div class="sami-hstack sami-flex-wrap sami-justify-between sami-items-end sami-gap-3">
            <div><h2 id="vj-hero-t" class="sami-fs-2xl sami-fw-bold sami-m-0">¿A dónde quieres ir?</h2><p class="sami-text-muted sami-m-0">Busca por destino, fechas y número de viajeros.</p></div>
            <sami-segmented id="vj-mode" label="Qué buscas" value="service" options="${j([{ value: 'service', label: 'Reservar servicios', icon: 'calendar-check' }, { value: 'place', label: 'Descubrir lugares', icon: 'compass' }])}"></sami-segmented>
          </div>
          <div id="vj-search-wrap">${searchBar('vj-search')}</div>
          <div class="sami-hstack sami-flex-wrap sami-gap-2" role="group" aria-label="Atajos">
            <sami-button size="sm" shape="pill" icon="locate" id="vj-here" label="Estoy aquí"></sami-button>
            <sami-button size="sm" shape="pill" icon="camera" id="vj-photo" label="Buscar con foto"></sami-button>
            <sami-button size="sm" shape="pill" icon="map" href="#/viajes/resultados?vista=mapa" label="Explorar el mapa"></sami-button>
            <sami-button size="sm" shape="pill" icon="sparkles" id="vj-ideas" label="Ideas de viaje"></sami-button>
          </div>
        </div>
      </section>
      <section class="sami-mt-6" aria-labelledby="vj-cats-t">
        <h2 id="vj-cats-t" class="sami-fs-lg sami-fw-semibold sami-mb-3">Explora por categoría</h2>
        <sami-category-nav id="vj-cats" label="Categorías de viaje" items="${j(TRAVEL_CATS.map(c => ({ ...c, href: `#/viajes/resultados?cat=${c.value}` })))}"></sami-category-nav>
      </section>
      <section class="sami-mt-6" aria-labelledby="vj-dest-t">
        <div class="sami-hstack sami-justify-between sami-items-center sami-mb-3"><h2 id="vj-dest-t" class="sami-fs-lg sami-fw-semibold sami-m-0">Destinos populares</h2><sami-button variant="ghost" size="sm" icon-end="arrow-right" href="#/viajes/resultados" label="Ver todo"></sami-button></div>
        <sami-carousel label="Destinos populares" per-view="4" per-view-mobile="1" peek="40">
          ${DESTS.map(d => `<a class="sami-panel sami-panel--flush sami-d-block sami-text-ink" style="text-decoration:none" href="#/viajes/resultados?destino=${encodeURIComponent(d)}"><img class="sami-panel__media" src="${IMG(DEST_IMG[d])}" alt="" /><span class="sami-panel__body sami-vstack sami-gap-0"><strong>${esc(d)}</strong><span class="sami-text-muted sami-fs-sm">${(n => `${n} experiencia${n === 1 ? '' : 's'}`)(LISTINGS.filter(l => l.city === d).length)}</span></span></a>`).join('')}
        </sami-carousel>
      </section>
      <section class="sami-mt-6" aria-labelledby="vj-feat-t">
        <h2 id="vj-feat-t" class="sami-fs-lg sami-fw-semibold sami-mb-3">Servicios recomendados</h2>
        <div id="vj-feat" class="sami-grid-fit" style="--sami-min: 250px">${featured.map(l => card(l)).join('')}</div>
      </section>
      <section class="sami-mt-6" aria-labelledby="vj-places-t">
        <h2 id="vj-places-t" class="sami-fs-lg sami-fw-semibold sami-mb-3">Lugares para descubrir</h2>
        <div id="vj-places" class="sami-grid-fit" style="--sami-min: 250px">${places.map(l => card(l)).join('')}</div>
      </section>
      ${FOOT_NOTE}
      <sami-tour id="vj-tour" storage-key="norte-viajes-novedades" auto-start steps="${j([
        { target: '#vj-trip-btn', title: 'Nuevo: Mi viaje', text: 'Guarda lugares y servicios, ordénalos por día y paga cada reserva como prefieras.', image: IMG('kayak'), imageAlt: '', actionLabel: 'Abrir', href: '#/viajes/itinerario' },
        { target: '#vj-search', title: 'Busca en un solo paso', text: 'Elige destino, fechas (con precios por día) y viajeros. Al terminar un campo se abre el siguiente.' },
        { target: '#vj-cats', title: 'Explora por categoría', text: 'Tours, alojamiento, gastronomía… cada categoría abre sus resultados filtrados.' },
        { target: '#vj-locale', title: 'País, idioma y moneda', text: 'Cambia la moneda en la que ves los precios.' },
      ])}"></sami-tour>`,
    init(root) {
      const $ = s => $in(root, s);
      wireCards(root, () => ($('#vj-trip-btn').label = `Mi viaje (${tripCount()})`));
      $('#vj-news').addEventListener('click', () => $('#vj-tour').start());
      $('#vj-search').addEventListener('samiSearch', ev => {
        const v = ev.detail;
        sessionStorage.setItem('norte-viajes-q', JSON.stringify({ ...v, mode: $('#vj-mode').value }));
        location.hash = `#/viajes/resultados${v.destino ? `?destino=${encodeURIComponent(v.destino)}` : ''}`;
      });
      $('#vj-here').addEventListener('click', () => info('Buscando cerca de ti', 'En la demo se usa Cusco como ubicación.'));
      $('#vj-photo').addEventListener('click', () => info('Buscar con foto', 'Sube una foto de un lugar y te sugerimos destinos parecidos (demostración).'));
      $('#vj-ideas').addEventListener('click', () => (location.hash = '#/viajes/resultados?cat=aventura'));
      $('#vj-locale').addEventListener('samiChange', ev => info('Preferencias actualizadas', `${ev.detail.country} · ${ev.detail.language} · ${ev.detail.currency}`));
    },
  };
}

/* ============================================================== resultados */
function resultados() {
  const q = new URLSearchParams((location.hash.split('?')[1] || ''));
  const st = { mode: 'all', cat: q.get('cat') || '', dest: q.get('destino') || '', price: [0, 500], types: [], rating: '', free: false, sort: 'rec', view: q.get('vista') === 'mapa' ? 'map' : 'list', amen: [] };
  const facet = (id, heading, icon, opts, extra = '') => `<sami-facet id="${id}" heading="${heading}" icon="${icon}" options="${j(opts)}"${extra}></sami-facet>`;
  const count = fn => LISTINGS.filter(fn).length;
  return {
    html:
      header('Resultados', 'Filtra por categoría, precio y calificación. Agrega lo que te guste a Mi viaje.', `${tripButton()}`) +
      `<div class="sami-vstack sami-gap-3">
        ${searchBar('vr-search', { size: 'md', dest: st.dest, service: true })}
        <div class="sami-hstack sami-flex-wrap sami-justify-between sami-items-center sami-gap-3">
          <sami-segmented id="vr-mode" size="sm" label="Tipo de resultado" value="all" options="${j([{ value: 'all', label: 'Todo' }, { value: 'service', label: 'Reservar servicios', icon: 'calendar-check' }, { value: 'place', label: 'Descubrir lugares', icon: 'compass' }])}"></sami-segmented>
          <sami-segmented id="vr-view" size="sm" label="Vista" value="${st.view}" options="${j([{ value: 'list', label: 'Lista', icon: 'list' }, { value: 'map', label: 'Mapa', icon: 'map' }])}"></sami-segmented>
        </div>
        <sami-category-nav id="vr-cats" variant="tabs" deselectable label="Categorías" value="${st.cat}" items="${j(TRAVEL_CATS)}"></sami-category-nav>
        <div class="sami-hstack sami-flex-wrap sami-gap-2" role="group" aria-label="Filtros">
          <sami-filter-pill id="fp-price" label="Precio" icon="wallet" actions panel-width="340px">
            <sami-range id="fp-price-range" label="Rango de precio" dual min="0" max="500" step="10" value="${j([0, 500])}" value-format="currency" currency="PEN"></sami-range>
          </sami-filter-pill>
          <sami-filter-pill id="fp-type" label="Categoría" icon="layout-grid" actions>
            ${facet('fp-type-f', 'Categoría', 'layout-grid', TRAVEL_CATS.map(c => ({ value: c.value, label: c.label, icon: c.icon, count: count(l => l.cat === c.value) })), ' collapsible="false" limit="8"')}
          </sami-filter-pill>
          <sami-filter-pill id="fp-rating" label="Calificación" icon="star">
            <sami-chip-group id="fp-rating-c" label="Calificación mínima" options="${j([{ value: '4.5', label: '4,5 o más' }, { value: '4', label: '4 o más' }, { value: '3.5', label: '3,5 o más' }])}"></sami-chip-group>
          </sami-filter-pill>
          <sami-filter-pill id="fp-free" label="Cancelación gratis" icon="calendar-check" toggle></sami-filter-pill>
          <sami-button id="vr-adv" size="sm" shape="pill" icon="sliders-horizontal" label="Filtros avanzados"></sami-button>
          <span class="sami-flex-grow-1"></span>
          <sami-select id="vr-sort" label="Ordenar" hide-label size="sm" value="rec" options="${j([{ value: 'rec', label: 'Recomendados' }, { value: 'price', label: 'Precio: menor a mayor' }, { value: 'rating', label: 'Mejor calificados' }])}"></sami-select>
        </div>
        <p id="vr-count" class="sami-text-muted sami-fs-sm sami-m-0" role="status"></p>
      </div>` +
      cols(
        [8, 4],
        `<div id="vr-list" class="sami-vstack sami-gap-3"></div>
         <sami-empty-state id="vr-empty" hidden icon="search" heading="No hay resultados con esos filtros" description="Prueba con otra categoría o amplía el rango de precio."><sami-button slot="actions" id="vr-reset" label="Limpiar filtros"></sami-button></sami-empty-state>
         <div id="vr-map-wrap" hidden><sami-map id="vr-map" label="Mapa de resultados" height="560px" fit-markers map-style="muted"></sami-map></div>`,
        `<div class="sami-sticky-top sami-vstack sami-gap-4" style="top: 80px"><sami-itinerary id="vr-trip" heading="Mi itinerario" dates="14 – 16 ene 2027"></sami-itinerary>
         <section class="sami-panel" aria-labelledby="vr-also-t"><h3 id="vr-also-t" class="sami-panel__title sami-mb-3">Explora también</h3><sami-category-nav id="vr-also" min-tile="96px" label="Explora también" items="${j(TRAVEL_CATS.slice(4))}"></sami-category-nav></section></div>`,
      ) +
      FOOT_NOTE +
      `<sami-drawer id="vr-adv-d" heading="Filtros avanzados" size="sm">
        <div class="sami-vstack sami-gap-4">
          <sami-range id="adv-price" label="Precio" dual min="0" max="500" step="10" value="${j([0, 500])}" value-format="currency" currency="PEN"></sami-range>
          ${facet('adv-cat', 'Categoría', 'layout-grid', TRAVEL_CATS.map(c => ({ value: c.value, label: c.label, count: count(l => l.cat === c.value) })), ' limit="4"')}
          ${facet('adv-city', 'Destino', 'map-pin', DESTS.map(d => ({ value: d, label: d, count: count(l => l.city === d) })), ' limit="4"')}
          ${facet('adv-amen', 'Incluye', 'check', [{ value: 'wifi', label: 'Wifi' }, { value: 'shield-check', label: 'Seguro' }, { value: 'utensils', label: 'Comidas' }, { value: 'waves', label: 'Frente al mar' }], ' hide-counts')}
          ${facet('adv-rating', 'Calificación', 'star', [{ value: '4.5', label: '4,5 o más' }, { value: '4', label: '4 o más' }], ' multiple="false" hide-counts')}
        </div>
        <div slot="footer" class="sami-hstack sami-justify-between sami-w-100"><sami-button id="adv-clear" variant="ghost" label="Limpiar"></sami-button><sami-button id="adv-apply" variant="primary" label="Aplicar"></sami-button></div>
      </sami-drawer>`,
    init(root) {
      const $ = s => $in(root, s);
      const list = $('#vr-list');
      const trip = $('#vr-trip');
      const drawTrip = () => {
        trip.days = getTrip();
        $('#vj-trip-btn').label = `Mi viaje (${tripCount()})`;
      };
      drawTrip();
      wireCards(list, drawTrip);
      const match = l =>
        (st.mode === 'all' || l.kind === st.mode) &&
        (!st.cat || l.cat === st.cat) &&
        (!st.types.length || st.types.includes(l.cat)) &&
        (!st.dest || st.dest === 'Cerca de mí' || l.city.toLowerCase() === st.dest.toLowerCase()) &&
        (l.kind === 'place' || (l.price >= st.price[0] && l.price <= st.price[1])) &&
        (!st.rating || l.rating >= Number(st.rating)) &&
        (!st.free || l.free) &&
        (!st.amen.length || st.amen.every(a => (l.meta || []).some(m => m.icon === a)));
      const draw = () => {
        let rows = LISTINGS.filter(match);
        if (st.sort === 'price') rows = rows.slice().sort((a, b) => (a.price || 0) - (b.price || 0));
        if (st.sort === 'rating') rows = rows.slice().sort((a, b) => b.rating - a.rating);
        list.innerHTML = rows.map(l => card(l, { layout: 'horizontal' })).join('');
        $('#vr-count').textContent = `${rows.length} resultado${rows.length === 1 ? '' : 's'}${st.dest ? ` en ${st.dest}` : ''}`;
        $('#vr-empty').hidden = rows.length > 0;
        $('#vr-map').markers = rows.map(l => ({ id: l.id, lat: l.lat, lng: l.lng, label: l.title, description: l.kind === 'service' ? `Desde ${pen(l.price)} ${l.unit}` : `${CAT[l.cat].label} · ${l.city}`, href: `#/viajes/detalle?id=${l.id}`, variant: 'pill', text: l.kind === 'service' ? pen(l.price) : CAT[l.cat].label, tone: l.kind === 'service' ? 'accent' : 'neutral' }));
        // Resumen de las pastillas
        const pr = $('#fp-price');
        pr.active = st.price[0] > 0 || st.price[1] < 500;
        pr.summary = pr.active ? `${pen(st.price[0])} – ${pen(st.price[1])}` : '';
        const ty = $('#fp-type');
        ty.count = st.types.length;
        ty.active = st.types.length > 0;
        const ra = $('#fp-rating');
        ra.active = !!st.rating;
        ra.summary = st.rating ? `${String(st.rating).replace('.', ',')}+` : '';
      };
      const setView = v => {
        st.view = v;
        list.hidden = v === 'map';
        $('#vr-map-wrap').hidden = v !== 'map';
        if (v === 'map') requestAnimationFrame(() => $('#vr-map').fitToMarkers && $('#vr-map').fitToMarkers());
      };
      // Valores de la búsqueda del inicio
      try {
        const sq = JSON.parse(sessionStorage.getItem('norte-viajes-q') || 'null');
        if (sq && sq.mode && !st.cat) {
          st.mode = sq.mode;
          $('#vr-mode').value = sq.mode;
        }
      } catch (e) {}
      $('#vr-mode').addEventListener('samiChange', ev => ((st.mode = ev.detail), draw()));
      $('#vr-view').addEventListener('samiChange', ev => setView(ev.detail));
      $('#vr-cats').addEventListener('samiChange', ev => ((st.cat = ev.detail || ''), draw()));
      $('#vr-also').addEventListener('samiChange', ev => {
        st.cat = ev.detail;
        $('#vr-cats').value = ev.detail;
        $('#vr-also').value = undefined;
        draw();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      $('#vr-sort').addEventListener('samiChange', ev => ((st.sort = ev.detail), draw()));
      $('#vr-search').addEventListener('samiSearch', ev => {
        st.dest = ev.detail.destino || '';
        const s = ev.detail.servicio && TRAVEL_CATS.find(c => c.label === ev.detail.servicio);
        if (s) ((st.cat = s.value), ($('#vr-cats').value = s.value));
        draw();
      });
      // Pastillas
      $('#fp-price').addEventListener('samiApply', () => ((st.price = rangeOf($('#fp-price-range'))), draw()));
      $('#fp-price').addEventListener('samiClear', () => (($('#fp-price-range').value = [0, 500]), (st.price = [0, 500]), draw()));
      $('#fp-type').addEventListener('samiApply', () => ((st.types = [].concat($('#fp-type-f').value || [])), draw()));
      $('#fp-type').addEventListener('samiClear', () => ($('#fp-type-f').clear(), (st.types = []), draw()));
      $('#fp-rating-c').addEventListener('samiChange', ev => {
        st.rating = ev.detail || '';
        draw();
        $('#fp-rating').hide();
      });
      $('#fp-free').addEventListener('samiToggle', ev => ((st.free = ev.detail), draw()));
      // Panel de filtros avanzados
      const adv = $('#vr-adv-d');
      $('#vr-adv').addEventListener('click', () => adv.show());
      $('#adv-apply').addEventListener('click', () => {
        st.price = rangeOf($('#adv-price'));
        st.types = [].concat($('#adv-cat').value || []);
        const c = [].concat($('#adv-city').value || []);
        st.dest = c.length === 1 ? c[0] : '';
        st.amen = [].concat($('#adv-amen').value || []);
        st.rating = [].concat($('#adv-rating').value || [])[0] || '';
        $('#fp-price-range').value = st.price.slice();
        $('#fp-type-f').value = st.types.slice();
        draw();
        adv.close();
        ok('Filtros aplicados');
      });
      const reset = () => {
        Object.assign(st, { cat: '', dest: '', price: [0, 500], types: [], rating: '', free: false, amen: [] });
        ['#adv-cat', '#adv-city', '#adv-amen', '#adv-rating', '#fp-type-f'].forEach(s => $(s).clear());
        $('#adv-price').value = [0, 500];
        $('#fp-price-range').value = [0, 500];
        $('#vr-cats').value = '';
        $('#fp-free').active = false;
        $('#fp-rating-c').value = '';
        draw();
      };
      $('#adv-clear').addEventListener('click', reset);
      $('#vr-reset').addEventListener('click', reset);
      // Itinerario lateral
      trip.addEventListener('samiAdd', () => info('Agrega desde los resultados', 'Pulsa «Mi viaje» en cualquier tarjeta.'));
      trip.addEventListener('samiEdit', () => (location.hash = '#/viajes/itinerario'));
      trip.addEventListener('samiItemAction', ev => tripAction(ev.detail, drawTrip));
      draw();
      setView(st.view);
    },
  };
}

/** Acciones del menú de cada actividad del itinerario (abrir, subir, bajar, quitar). */
function tripAction(d, redraw) {
  const days = getTrip();
  const day = days[d.day];
  const i = day ? day.items.findIndex(x => x.id === d.item.id) : -1;
  if (i < 0) return;
  if (d.action === 'open') {
    location.hash = `#/viajes/detalle?id=${d.item.id}`;
    return;
  }
  const [it] = day.items.splice(i, 1);
  if (d.action === 'up') {
    if (i > 0) day.items.splice(i - 1, 0, it);
    else if (d.day > 0) days[d.day - 1].items.push(it);
    else day.items.splice(0, 0, it);
  } else if (d.action === 'down') {
    if (i < day.items.length) day.items.splice(i + 1, 0, it);
    else if (d.day < days.length - 1) days[d.day + 1].items.unshift(it);
    else day.items.push(it);
  } else if (d.action === 'remove') {
    info('Quitado de Mi viaje', it.title);
  }
  saveTrip(days);
  redraw();
}

/* ================================================================= detalle */
function detalle() {
  const id = new URLSearchParams(location.hash.split('?')[1] || '').get('id') || 'hs-sol-piedra';
  const l = BY_ID[id] || LISTINGS[0];
  const svc = l.kind === 'service';
  const price = l.price || 0;
  const photos = [...l.img, ...['montana', 'lago', 'comida', 'ciudad', 'selva'].filter(n => !l.img.includes(n))].slice(0, 7);
  const amen = [
    { label: 'Wifi', icon: 'wifi', group: 'Conectividad' },
    { label: 'Desayuno incluido', icon: 'coffee', description: 'De 6:30 a 9:30', group: 'Comidas' },
    { label: 'Cocina compartida', icon: 'utensils', group: 'Comidas' },
    { label: 'Estacionamiento gratuito', icon: 'square-parking', group: 'Servicios' },
    { label: 'Agua caliente', icon: 'bath', group: 'Baño' },
    { label: 'Televisor', icon: 'tv', group: 'Entretenimiento' },
    { label: 'Calefacción', icon: 'flame', group: 'Clima' },
    { label: 'Lavandería', icon: 'washing-machine', description: 'Con costo adicional', group: 'Servicios' },
    { label: 'Cerradura con clave', icon: 'key-round', group: 'Seguridad' },
    { label: 'Botiquín', icon: 'shield-check', group: 'Seguridad' },
    { label: 'Aire acondicionado', icon: 'snowflake', available: false },
    { label: 'Se admiten mascotas', icon: 'paw-print', available: false },
    { label: 'Acceso para silla de ruedas', icon: 'accessibility', available: false },
  ];
  return {
    html:
      `<sami-breadcrumbs items="${j([{ label: 'Norte Viajes', href: '#/viajes' }, { label: 'Resultados', href: '#/viajes/resultados' }, { label: l.title }])}"></sami-breadcrumbs>` +
      header(l.title, `${CAT[l.cat].label} · ${l.city}, Perú`, `<sami-button icon="share" id="vd-share" variant="ghost" label="Compartir"></sami-button><sami-favorite-button id="vd-fav" show-label label="Guardar ${esc(l.title)}"></sami-favorite-button>`) +
      `<div class="sami-vstack sami-gap-2 sami-mb-4">
        <sami-lightbox id="vd-photos" label="Fotos de ${esc(l.title)}" columns="4" max="4" images="${j(photos.map((n, i) => ({ src: IMG(n), alt: `${l.title}, foto ${i + 1}`, caption: `Foto ${i + 1} de ${photos.length}` })))}"></sami-lightbox>
        <div class="sami-hstack sami-justify-end"><sami-button id="vd-all" size="sm" icon="layout-grid" label="Mostrar todas las fotos"></sami-button></div>
      </div>` +
      cols(
        [8, 4],
        `<section class="sami-panel">
          <div class="sami-hstack sami-flex-wrap sami-justify-between sami-items-center sami-gap-3">
            <div class="sami-vstack sami-gap-1"><span class="sami-text-muted sami-fs-sm">${svc ? 'Servicio reservable' : 'Lugar informativo'} · ${esc(l.city)}</span><strong class="sami-fs-lg">${(l.meta || []).map(m => esc(m.label)).join(' · ')}</strong></div>
            <sami-review-score score="${(l.rating * 2).toFixed(1)}" scale="10" reviews="${l.reviews}" layout="stacked"></sami-review-score>
          </div>
          <sami-divider class="sami-my-4"></sami-divider>
          <div class="sami-hstack sami-gap-3 sami-items-center"><sami-avatar name="Rosa Mamani" size="48"></sami-avatar><div class="sami-vstack sami-gap-0"><strong>Anfitriona: Rosa Mamani</strong><span class="sami-text-muted sami-fs-sm">Superanfitriona · 6 años recibiendo viajeros · Responde en menos de 1 h</span></div></div>
          <sami-divider class="sami-my-4"></sami-divider>
          <p class="sami-m-0">Casa de piedra restaurada a cinco cuadras de la plaza. Habitaciones con calefacción, desayuno andino y una terraza con vista a los cerros. Te ayudamos a coordinar traslados y tours.</p>
        </section>
        <section class="sami-panel"><sami-amenities heading="Lo que ofrece este lugar" limit="8" items="${j(amen)}"></sami-amenities></section>
        ${svc ? `<section class="sami-panel" aria-labelledby="vd-cal-t"><h3 id="vd-cal-t" class="sami-panel__title">Elige tus fechas</h3><p class="sami-panel__sub sami-mb-3">Los precios de cada día son por ${esc(l.unit.replace('por ', ''))}. El más bajo del mes aparece resaltado.</p>
          <sami-range-calendar id="vd-cal" months="2" min-nights="${l.unit === 'por noche' ? 2 : 1}" prices="${j(farePrices(price))}" label="Fechas de la reserva"></sami-range-calendar></section>` : ''}
        <section class="sami-panel"><sami-rating-breakdown heading="Reseñas" average="${l.rating}" distribution="${j([Math.round(l.reviews * 0.78), Math.round(l.reviews * 0.15), Math.round(l.reviews * 0.04), Math.round(l.reviews * 0.02), Math.round(l.reviews * 0.01)])}" categories="${j([{ label: 'Limpieza', value: 4.9, icon: 'sparkles' }, { label: 'Exactitud', value: 4.8, icon: 'check' }, { label: 'Comunicación', value: 5, icon: 'message-square' }, { label: 'Ubicación', value: 4.7, icon: 'map-pin' }, { label: 'Llegada', value: 4.9, icon: 'key-round' }, { label: 'Calidad-precio', value: 4.6, icon: 'tag' }])}"></sami-rating-breakdown></section>
        <section class="sami-panel" aria-labelledby="vd-map-t"><h3 id="vd-map-t" class="sami-panel__title sami-mb-3">Dónde está</h3><sami-map label="Ubicación de ${esc(l.title)}" height="300px" center="${l.lat},${l.lng}" zoom="13" markers="${j([{ id: l.id, lat: l.lat, lng: l.lng, label: l.title, description: l.city }])}"></sami-map></section>
        <section class="sami-panel" aria-labelledby="vd-faq-t"><h3 id="vd-faq-t" class="sami-panel__title sami-mb-3">Preguntas frecuentes</h3>
          <sami-accordion><sami-accordion-item heading="¿Puedo cancelar sin costo?">Sí, hasta 48 horas antes de la fecha. Después se cobra la primera noche o el 50 % del servicio.</sami-accordion-item><sami-accordion-item heading="¿Cómo llego desde el aeropuerto?">Coordinamos un traslado por un importe adicional, o puedes tomar un taxi autorizado (25 minutos).</sami-accordion-item><sami-accordion-item heading="¿Qué documentos necesito?">DNI o pasaporte de cada viajero al registrarte.</sami-accordion-item></sami-accordion></section>`,
        svc
          ? `<aside class="sami-panel sami-sticky-top sami-vstack sami-gap-4" style="top: 80px" aria-label="Reserva">
            <div class="sami-hstack sami-items-baseline sami-gap-2"><span class="sami-fs-2xl sami-fw-bold">${pen(price)}</span><span class="sami-text-muted">${esc(l.unit)}</span></div>
            <sami-search-bar id="vd-book" size="md" label="Datos de la reserva" submit-label="Reservar">
              <sami-search-field name="fechas" label="Fechas" icon="calendar" placeholder="Agrega fechas" anchor="bar" panel-width="360px"><sami-range-calendar months="1" min-nights="${l.unit === 'por noche' ? 2 : 1}" prices="${j(farePrices(price))}" label="Fechas de la reserva"></sami-range-calendar></sami-search-field>
              <sami-search-field name="viajeros" label="Viajeros" icon="users" value="2 adultos" anchor="bar" panel-width="320px"><sami-guest-picker value="${j({ adults: 2 })}" max-total="6"></sami-guest-picker></sami-search-field>
            </sami-search-bar>
            <sami-price-breakdown id="vd-price" currency="PEN" heading="Detalle del precio"></sami-price-breakdown>
            <p class="sami-text-muted sami-fs-sm sami-m-0 sami-text-center">Aún no se te cobrará nada.</p>
          </aside>`
          : `<aside class="sami-panel sami-vstack sami-gap-3" aria-label="Visita"><h3 class="sami-panel__title">Lugar informativo</h3><p class="sami-m-0 sami-text-muted">No requiere reserva. Agrégalo a tu itinerario para tenerlo a mano.</p><sami-button variant="primary" icon="plus" id="vd-add" label="Agregar a Mi viaje"></sami-button></aside>`,
      ) +
      FOOT_NOTE +
      `<sami-alert-dialog id="vd-confirm" tone="question" heading="¿Confirmar la reserva?" confirm-label="Confirmar y continuar" cancel-label="Revisar"></sami-alert-dialog>
       <sami-alert-dialog id="vd-done" tone="success" heading="¡Reserva creada!" message="La encontrarás en Mi viaje como pendiente de pago." auto-close="4000" confirm-label="Ir a Mi viaje"></sami-alert-dialog>`,
    init(root) {
      const $ = s => $in(root, s);
      $('#vd-all').addEventListener('click', () => $('#vd-photos').show(0));
      $('#vd-share').addEventListener('click', () => ok('Enlace copiado', 'Compártelo con quien viaja contigo.'));
      $('#vd-fav').addEventListener('samiChange', ev => (ev.detail ? ok : info)(ev.detail ? 'Guardado en favoritos' : 'Quitado de favoritos', l.title));
      if (!svc) {
        $('#vd-add').addEventListener('click', () => addToTrip(l));
        return;
      }
      const st = { start: '', end: '', nights: 0, guests: 2 };
      const perNight = l.unit === 'por noche';
      const draw = () => {
        const units = perNight ? st.nights : st.guests;
        const base = price * Math.max(units, 0);
        const lines = units
          ? [
              { label: `${pen(price)} × ${units} ${perNight ? (units === 1 ? 'noche' : 'noches') : units === 1 ? 'persona' : 'personas'}`, amount: base },
              ...(perNight && st.nights >= 3 ? [{ label: 'Descuento por 3 noches o más', amount: -Math.round(base * 0.08), tone: 'discount', icon: 'tag' }] : []),
              { label: 'Tarifa de servicio', amount: Math.round(base * 0.06), hint: 'Ayuda a operar la plataforma', info: 'Se calcula sobre el subtotal' },
              { label: 'Impuestos', amount: 0, tone: 'muted', hint: 'Incluidos en el precio' },
            ]
          : [];
        const p = $('#vd-price');
        p.lines = lines;
        p.total = lines.reduce((a, x) => a + x.amount, 0);
        p.hidden = !units;
      };
      const setRange = (v, from) => {
        st.start = v.start || '';
        st.end = v.end || '';
        st.nights = v.nights || 0;
        const val = st.start && st.end ? `${st.start}/${st.end}` : st.start;
        const cals = [$('#vd-cal'), $('#vd-book sami-range-calendar')];
        cals.forEach(c => c && c !== from && (c.value = val || ''));
        draw();
      };
      $('#vd-cal').addEventListener('samiChange', ev => {
        setRange(ev.detail, $('#vd-cal'));
        const f = $('#vd-book sami-search-field[name="fechas"]');
        const fmt = s => new Date(s + 'T00:00').toLocaleDateString('es', { day: 'numeric', month: 'short' });
        f.value = st.start ? (st.end ? `${fmt(st.start)} – ${fmt(st.end)}` : fmt(st.start)) : '';
        f.data = { start: st.start, end: st.end };
      });
      $('#vd-book sami-range-calendar').addEventListener('samiChange', ev => setRange(ev.detail, $('#vd-book sami-range-calendar')));
      $('#vd-book sami-guest-picker').addEventListener('samiChange', ev => {
        const v = ev.detail.value;
        st.guests = (v.adults || 0) + (v.children || 0);
        draw();
      });
      $('#vd-book').addEventListener('samiSearch', async () => {
        if (perNight ? !st.nights : !st.start) {
          fail('Elige las fechas', perNight ? 'Selecciona la llegada y la salida.' : 'Selecciona el día del servicio.');
          $('#vd-book sami-search-field[name="fechas"]').show(true);
          return;
        }
        const conf = $('#vd-confirm');
        conf.message = `${l.title} · ${$('#vd-book sami-search-field[name="fechas"]').value} · ${$('#vd-book sami-search-field[name="viajeros"]').value}. Total ${pen($('#vd-price').total)}.`;
        if (!(await conf.show())) return;
        const days = getTrip();
        if (!days.some(d => d.items.some(it => it.id === l.id))) {
          days[0].items.push({ id: l.id, title: l.title, image: IMG(l.img[0]), meta: perNight ? `${st.nights} noches` : `${st.guests} personas`, kind: 'booking', status: 'pending' });
          saveTrip(days);
        }
        if (await $('#vd-done').show()) location.hash = '#/viajes/itinerario';
      });
      draw();
    },
  };
}

/* ======================================================= Mi viaje y pagos */
function itinerario() {
  const MODES = [
    { id: 'full', label: 'Pago total', description: 'Pagas todo ahora. Comisión de la plataforma: 5 %.', icon: 'credit-card' },
    { id: 'deposit', label: 'Adelanto del 30 %', description: 'El saldo se cobra 7 días antes. Comisión: 6 %.', icon: 'hand-coins' },
    { id: 'onsite', label: 'Pago en destino', description: 'Reservas gratis y pagas al proveedor. Comisión: 8 % al proveedor.', icon: 'map-pin' },
  ];
  const STATES = [
    ['Pendiente', 'warning', 'Creada; falta el pago.'],
    ['Confirmada', 'success', 'Pagada y aceptada por el proveedor.'],
    ['Pago parcial', 'info', 'Se pagó el adelanto.'],
    ['Saldo pendiente', 'warning', 'Falta pagar el resto antes del servicio.'],
    ['Cancelada', 'danger', 'Anulada por ti o por el proveedor.'],
    ['Reembolsada', 'neutral', 'El dinero volvió a tu medio de pago.'],
  ];
  const BOOKINGS = [
    { id: 'R-20931', service: 'Hostal Sol de Piedra', date: '2027-01-14T12:00:00', total: 540, state: 'Confirmada' },
    { id: 'R-20944', service: 'Tour Valle Escondido', date: '2027-01-15T12:00:00', total: 840, state: 'Pendiente' },
    { id: 'R-20958', service: 'Mesa Andina: degustación', date: '2027-01-17T12:00:00', total: 270, state: 'Pago parcial' },
    { id: 'R-20802', service: 'Bus panorámico al lago', date: '2026-11-03T12:00:00', total: 140, state: 'Reembolsada' },
  ];
  const tones = Object.fromEntries(STATES.map(([k, t]) => [k, t]));
  return {
    html:
      header('Mi viaje', 'Cusco y Valle Sagrado · 14 – 16 de enero de 2027 · 2 viajeros', `<sami-button icon="plus" href="#/viajes/resultados" label="Agregar actividades"></sami-button>`) +
      `<section class="sami-panel sami-mb-4" aria-label="Cómo funciona"><sami-stepper current="2" steps="${j([{ label: 'Explora', description: 'Lugares y servicios' }, { label: 'Arma tu viaje', description: 'Ordena por días' }, { label: 'Reserva', description: 'Elige fechas y viajeros' }, { label: 'Paga', description: 'Total, adelanto o en destino' }, { label: 'Disfruta', description: 'Comprobante y contacto' }])}"></sami-stepper></section>` +
      cols(
        [4, 8],
        `<sami-itinerary id="vi-trip" heading="Mi itinerario" dates="14 – 16 ene 2027"><sami-button variant="ghost" size="sm" icon="download" id="vi-export" label="Descargar itinerario"></sami-button></sami-itinerary>`,
        panel('Reservas', 'Cada reserva tiene su estado. Pulsa una para ver el detalle.', `<sami-data-table id="vi-book" currency="PEN" caption="Reservas del viaje" searchable="false" page-size="6" row-clickable columns="${j([{ key: 'id', label: 'Código' }, { key: 'service', label: 'Servicio' }, { key: 'date', label: 'Fecha', type: 'date' }, { key: 'total', label: 'Total', type: 'currency' }, { key: 'state', label: 'Estado', type: 'badge', tones }])}" rows="${j(BOOKINGS)}"></sami-data-table>
          <div class="sami-hstack sami-flex-wrap sami-gap-2 sami-mt-4" aria-label="Estados posibles">${STATES.map(([k, t, d]) => `<sami-tooltip text="${esc(d)}"><sami-badge tone="${t}" dot>${esc(k)}</sami-badge></sami-tooltip>`).join('')}</div>`) +
          `<div class="sami-grid sami-items-start">
            <div class="sami-g-col-12 sami-g-col-xl-7 sami-min-w-0">${panel('Modalidad de pago', 'Tour Valle Escondido · 2 personas', `<sami-list-group id="vi-mode" mode="single" label="Modalidad de pago" value="full" items="${j(MODES)}"></sami-list-group>`)}</div>
            <div class="sami-g-col-12 sami-g-col-xl-5 sami-min-w-0 sami-vstack sami-gap-4"><section class="sami-panel"><sami-price-breakdown id="vi-price" heading="Resumen del pago" currency="PEN"></sami-price-breakdown><sami-button id="vi-pay" class="sami-mt-4" variant="primary" block icon="lock" label="Pagar"></sami-button></section></div>
          </div>
          <sami-banner tone="info" icon="shield-check" heading="Reglas clave">
            <ul class="sami-m-0 sami-ps-4"><li>Los lugares informativos no se reservan ni se pagan: solo se agregan a tu itinerario.</li><li>Una reserva pasa a «Confirmada» cuando el proveedor la acepta y el pago está completo.</li><li>Con adelanto, el saldo se cobra automáticamente 7 días antes; si falla, la reserva queda en «Saldo pendiente».</li><li>Cancelar con más de 48 h de anticipación devuelve el 100 % («Reembolsada»).</li></ul>
          </sami-banner>`,
      ) +
      FOOT_NOTE +
      `<sami-alert-dialog id="vi-paying" tone="info" heading="Procesando el pago…" message="No cierres esta ventana." loading persistent></sami-alert-dialog>
       <sami-alert-dialog id="vi-cancel" tone="danger" heading="¿Cancelar esta reserva?" message="Se devolverá el 100 % porque faltan más de 48 horas. Esta acción no se puede deshacer." confirm-text="CANCELAR" confirm-label="Cancelar reserva" cancel-label="Volver"></sami-alert-dialog>`,
    init(root) {
      const $ = s => $in(root, s);
      const trip = $('#vi-trip');
      const table = $('#vi-book');
      let bookings = BOOKINGS.map(r => ({ ...r }));
      const setBookings = rows => ((bookings = rows), (table.rows = rows));
      setBookings(bookings);
      const drawTrip = () => (trip.days = getTrip());
      drawTrip();
      trip.addEventListener('samiItemAction', ev => tripAction(ev.detail, drawTrip));
      trip.addEventListener('samiAdd', ev => (location.hash = `#/viajes/resultados?dia=${ev.detail.day + 1}`));
      trip.addEventListener('samiEdit', () => info('Edita arrastrando', 'Usa el menú de cada actividad para moverla o quitarla.'));
      $('#vi-export').addEventListener('click', () => ok('Itinerario descargado', 'mi-viaje-cusco.pdf (demostración)'));
      const base = 840;
      let mode = 'full';
      const draw = () => {
        const rate = { full: 0.05, deposit: 0.06, onsite: 0 }[mode];
        const p = $('#vi-price');
        const fee = Math.round(base * rate);
        const lines = [{ label: 'Tour Valle Escondido × 2', amount: base }, { label: `Comisión de la plataforma (${Math.round(rate * 100)} %)`, amount: fee, info: 'Cubre la gestión de la reserva y el soporte' }];
        if (mode === 'deposit') lines.push({ label: 'Saldo a pagar el 8 de enero', amount: -Math.round((base + fee) * 0.7), tone: 'muted', icon: 'calendar' });
        if (mode === 'onsite') lines.push({ label: 'A pagar en destino', amount: -base, tone: 'muted', icon: 'map-pin' });
        p.lines = lines;
        p.total = lines.reduce((a, x) => a + x.amount, 0);
        p.totalLabel = mode === 'full' ? 'Total a pagar hoy' : mode === 'deposit' ? 'Adelanto a pagar hoy' : 'A pagar hoy';
        p.dueLabel = mode === 'deposit' ? 'Total del servicio' : undefined;
        p.dueAmount = mode === 'deposit' ? base + fee : undefined;
        $('#vi-pay').label = mode === 'onsite' ? 'Confirmar sin pagar' : `Pagar ${pen(p.total)}`;
      };
      $('#vi-mode').addEventListener('samiChange', ev => ((mode = [].concat(ev.detail)[0] || 'full'), draw()));
      $('#vi-pay').addEventListener('click', () => {
        const d = $('#vi-paying');
        Object.assign(d, { tone: 'info', heading: 'Procesando el pago…', message: 'No cierres esta ventana.', loading: true, persistent: true, autoClose: 0 });
        d.show();
        setTimeout(() => {
          Object.assign(d, { tone: 'success', heading: mode === 'deposit' ? 'Adelanto recibido' : mode === 'onsite' ? 'Reserva confirmada' : 'Pago recibido', message: mode === 'deposit' ? 'La reserva queda en «Pago parcial». Te avisaremos antes de cobrar el saldo.' : 'La reserva pasó a «Confirmada». Te enviamos el comprobante por correo.', loading: false, persistent: false, autoClose: 5000 });
          setBookings(bookings.map(r => (r.id === 'R-20944' ? { ...r, state: mode === 'deposit' ? 'Pago parcial' : 'Confirmada' } : r)));
        }, 1600);
      });
      $('#vi-book').addEventListener('samiRowClick', async ev => {
        const r = ev.detail.row || ev.detail;
        if (r.state === 'Cancelada' || r.state === 'Reembolsada') return info(r.service, `Estado: ${r.state}`);
        const d = $('#vi-cancel');
        d.heading = `¿Cancelar ${r.service}?`;
        if (await d.show()) {
          setBookings(bookings.map(x => (x.id === r.id ? { ...x, state: 'Reembolsada' } : x)));
          ok('Reserva cancelada', `${r.id} · reembolso de ${pen(r.total)} en 5 a 7 días`);
        }
      });
      draw();
    },
  };
}

export const TRAVEL_PAGES = {
  '#/viajes': inicio,
  '#/viajes/resultados': resultados,
  '#/viajes/detalle': detalle,
  '#/viajes/itinerario': itinerario,
};
