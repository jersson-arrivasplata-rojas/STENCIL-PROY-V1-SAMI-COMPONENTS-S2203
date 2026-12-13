/*
  Comercio (marcas ficticias): comida a domicilio «Norte Food» (restaurantes,
  carta con opciones y carrito, seguimiento del pedido), cupones y ofertas,
  inmuebles «Norte Casa» (búsqueda y ficha con simulador de crédito) y casa de
  cambio «Norte Cambio». Todo con componentes de SAMI; datos ilustrativos.
*/
import { esc, j, ok, info, fail, header, panel, cols, $in } from '../kit.js';

const FOOD = n => `demo/img/comida/${n}.svg`;
const HOME = n => `demo/img/inmuebles/${n}.svg`;
const pen = (v, d = 2) => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
const NOTE = `<p class="sami-text-muted sami-fs-sm sami-mt-5">Marcas, precios y datos ficticios, solo para demostrar los componentes.</p>`;
const inH = h => new Date(Date.now() + h * 3600 * 1000).toISOString();

/* ================================================================ comida */
const CUISINES = [
  { value: 'all', label: 'Todo', icon: 'layout-grid' },
  { value: 'criolla', label: 'Criolla', icon: 'utensils' },
  { value: 'pollo', label: 'Pollos', icon: 'flame' },
  { value: 'marina', label: 'Marina', icon: 'waves' },
  { value: 'chifa', label: 'Chifa', icon: 'utensils' },
  { value: 'pizza', label: 'Pizzas', icon: 'pie-chart' },
  { value: 'burger', label: 'Hamburguesas', icon: 'store' },
  { value: 'postres', label: 'Postres', icon: 'gift' },
  { value: 'bebidas', label: 'Bebidas', icon: 'coffee' },
];

export const STORES = [
  { id: 'sabores-norte', name: 'Sabores del Norte', cuisine: 'criolla', label: 'Criolla · Peruana', img: 'lomo', rating: 4.8, count: 2140, time: '25-35 min', fee: 0, min: 20, dist: '1,2 km', promo: '20 % en tu primer pedido', status: 'open' },
  { id: 'lena-norte', name: 'La Leña Norte', cuisine: 'pollo', label: 'Pollos a la brasa', img: 'pollo', rating: 4.7, count: 5320, time: '30-40 min', fee: 4.9, min: 25, dist: '2,4 km', promo: '2×1 en bebidas', status: 'busy' },
  { id: 'mar-azul', name: 'Mar Azul Cevichería', cuisine: 'marina', label: 'Pescados y mariscos', img: 'ceviche', rating: 4.9, count: 980, time: '35-45 min', fee: 5.9, min: 30, dist: '3,1 km', status: 'open' },
  { id: 'wok-oriente', name: 'Wok del Oriente', cuisine: 'chifa', label: 'Chifa', img: 'chaufa', rating: 4.5, count: 1710, time: '25-35 min', fee: 3.9, min: 20, dist: '1,8 km', status: 'open' },
  { id: 'brasa-fina', name: 'Brasa Fina Pizzería', cuisine: 'pizza', label: 'Pizzas artesanales', img: 'pizza', rating: 4.6, count: 860, time: '40-50 min', fee: 0, min: 35, dist: '4,0 km', promo: 'Envío gratis desde S/ 35', status: 'open' },
  { id: 'burger-barrio', name: 'Burger de Barrio', cuisine: 'burger', label: 'Hamburguesas', img: 'hamburguesa', rating: 4.4, count: 2290, time: '20-30 min', fee: 2.9, min: 15, dist: '0,9 km', status: 'paused' },
  { id: 'dulce-rosa', name: 'Dulce Rosa', cuisine: 'postres', label: 'Postres y café', img: 'postre', rating: 4.8, count: 640, time: '20-30 min', fee: 3.5, min: 15, dist: '1,5 km', status: 'closed', opens: '16:00' },
  { id: 'jugos-valle', name: 'Jugos del Valle Norte', cuisine: 'bebidas', label: 'Jugos y refrescos', img: 'bebida', rating: 4.6, count: 410, time: '15-25 min', fee: 1.9, min: 10, dist: '0,7 km', status: 'open' },
];

const SIZE = { id: 'size', label: 'Elige el tamaño', type: 'single', min: 1, max: 1, options: [{ id: 'personal', label: 'Personal' }, { id: 'familiar', label: 'Para compartir', description: '2 a 3 personas', price: 18 }] };
const SIDES = { id: 'sides', label: 'Acompañamientos', description: 'Elige hasta 2', type: 'multi', min: 0, max: 2, options: [{ id: 'arroz', label: 'Arroz blanco' }, { id: 'papas', label: 'Papas fritas', price: 4 }, { id: 'ensalada', label: 'Ensalada fresca', price: 5 }, { id: 'yuca', label: 'Yucas fritas', price: 5, disabled: true, description: 'Agotado por hoy' }] };
const SAUCES = { id: 'sauces', label: 'Cremas', description: 'Hasta 4 en total', type: 'quantity', min: 0, max: 4, options: [{ id: 'aji', label: 'Ají de la casa' }, { id: 'huacatay', label: 'Huacatay' }, { id: 'mayo', label: 'Mayonesa' }, { id: 'rocoto', label: 'Rocoto', price: 1 }] };
const DRINK = { id: 'drink', label: 'Bebida', type: 'single', min: 1, max: 1, options: [{ id: 'chicha', label: 'Chicha morada 500 ml' }, { id: 'limonada', label: 'Limonada 500 ml' }, { id: 'agua', label: 'Agua sin gas' }] };

export const MENU = [
  { section: 'Promociones', items: [
    { id: 'combo-norte', name: 'Combo Norte para 2', desc: 'Lomo saltado + arroz chaufa + 2 bebidas.', img: 'lomo', price: 59.9, old: 74, badge: 'Más pedido', groups: [DRINK, SIDES] },
    { id: 'pollo-medio', name: '1/2 pollo a la brasa', desc: 'Con papas, ensalada y cremas.', img: 'pollo', price: 38, old: 44, groups: [SAUCES] },
  ] },
  { section: 'Platos de fondo', items: [
    { id: 'lomo', name: 'Lomo saltado', desc: 'Res salteada al wok con cebolla, tomate y papas fritas.', img: 'lomo', price: 34, rating: 4.9, count: 820, groups: [SIZE, SIDES] },
    { id: 'chaufa', name: 'Arroz chaufa especial', desc: 'Arroz al wok con pollo, cerdo y tortilla.', img: 'chaufa', price: 28, groups: [SIZE] },
    { id: 'ceviche', name: 'Ceviche clásico', desc: 'Pescado del día con leche de tigre, camote y choclo.', img: 'ceviche', price: 36, tags: ['Picante opcional'], groups: [SIZE] },
    { id: 'sanguche', name: 'Sánguche de chicharrón', desc: 'Con camote frito y salsa criolla.', img: 'sanguche', price: 18 },
  ] },
  { section: 'Postres y bebidas', items: [
    { id: 'postre', name: 'Suspiro de la casa', desc: 'Manjar y merengue al oporto.', img: 'postre', price: 12, soldOut: true },
    { id: 'chicha', name: 'Chicha morada 1 L', desc: 'Preparada en casa.', img: 'bebida', price: 12 },
    { id: 'ensalada', name: 'Ensalada fresca', desc: 'Lechuga, tomate, palta y queso fresco.', img: 'ensalada', price: 16 },
  ] },
];
const MENU_ITEMS = MENU.reduce((a, s) => a.concat(s.items), []);

/* carrito en sesión */
const CART_KEY = 'norte-food-cart';
const getCart = () => {
  try {
    const v = JSON.parse(sessionStorage.getItem(CART_KEY) || 'null');
    if (Array.isArray(v)) return v;
  } catch (e) {}
  return [
    { id: 'lomo#1', name: 'Lomo saltado', image: FOOD('lomo'), options: 'Personal · Arroz blanco', price: 34, quantity: 1, max: 10 },
    { id: 'chicha#1', name: 'Chicha morada 1 L', image: FOOD('bebida'), price: 12, quantity: 2, max: 10 },
  ];
};
const saveCart = items => {
  try {
    sessionStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch (e) {}
};
const promoCheck = code => {
  const c = String(code).toUpperCase();
  if (c === 'NORTE20') return { ok: true, message: '20 % de descuento en productos' };
  if (c === 'ENVIOGRATIS') return { ok: true, message: 'Envío gratis en este pedido' };
  return { ok: false, message: 'Prueba NORTE20 o ENVIOGRATIS.' };
};

function storeCard(s, layout = 'vertical') {
  return `<sami-store-card data-id="${s.id}" heading="${esc(s.name)}" href="#/comida/local?id=${s.id}" image="${FOOD(s.img)}" cuisine="${esc(s.label)}" rating="${s.rating}" rating-count="${s.count}"
    delivery-time="${s.time}" delivery-fee="${s.fee}" min-order="${s.min}" distance="${s.dist}" status="${s.status}"${s.opens ? ` opens-at="${s.opens}"` : ''}${s.promo ? ` promo="${esc(s.promo)}"` : ''} currency="PEN" layout="${layout}"></sami-store-card>`;
}

function comida() {
  return {
    html:
      header('Norte Food', 'Restaurantes cerca de Av. Los Álamos 245, Miraflores', `<sami-button variant="ghost" icon="map-pin" id="cf-addr" label="Cambiar dirección"></sami-button><sami-button icon="shopping-cart" href="#/comida/local?id=sabores-norte" label="Ver carrito"></sami-button>`) +
      `<section class="sami-panel sami-mb-4" aria-label="Categorías"><sami-category-nav id="cf-cats" label="Categorías de comida" value="all" items="${j(CUISINES)}" min-tile="96px"></sami-category-nav></section>
      <div class="sami-hstack sami-flex-wrap sami-items-end sami-gap-3 sami-mb-4">
        <sami-chip-group id="cf-filters" label="Filtros" multiple options="${j([{ value: 'free', label: 'Envío gratis' }, { value: 'promo', label: 'Con promoción' }, { value: 'open', label: 'Abierto ahora' }, { value: 'top', label: '4,7 o más' }])}"></sami-chip-group>
        <sami-select id="cf-sort" size="sm" label="Ordenar por" label-position="inline" value="rel" options="${j([{ value: 'rel', label: 'Relevancia' }, { value: 'time', label: 'Tiempo de entrega' }, { value: 'rating', label: 'Calificación' }, { value: 'fee', label: 'Costo de envío' }])}"></sami-select>
      </div>
      <p id="cf-count" class="sami-text-muted sami-fs-sm sami-mb-3" role="status"></p>
      <div id="cf-list" class="sami-grid-fit" style="--sami-min: 260px"></div>
      <div id="cf-empty" hidden><sami-empty-state icon="store" heading="Sin restaurantes con esos filtros" description="Quita algún filtro o elige otra categoría."></sami-empty-state></div>
      <h2 class="sami-fs-lg sami-mt-6 sami-mb-3">Cupones para ti</h2>
      <div class="sami-grid-fit" style="--sami-min: 300px">
        <sami-coupon value="20 %" heading="En tu primer pedido" description="Tope de S/ 25 de descuento." code="NORTE20" expires="${inH(24 * 6)}" action-label="Usar"></sami-coupon>
        <sami-coupon value="Envío gratis" value-label="" heading="Pedidos desde S/ 30" description="Solo restaurantes con la etiqueta." code="ENVIOGRATIS" expires="${inH(10)}" tone="success" action-label="Usar"></sami-coupon>
        <sami-coupon value="S/ 10" heading="Pollos a la brasa" description="Pedido mínimo S/ 45." code="BRASA10" expires="2026-11-30" status="expired"></sami-coupon>
      </div>` +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      let cat = 'all';
      let filters = [];
      let sort = 'rel';
      const draw = () => {
        let list = STORES.filter(s => cat === 'all' || s.cuisine === cat);
        if (filters.indexOf('free') >= 0) list = list.filter(s => !s.fee);
        if (filters.indexOf('promo') >= 0) list = list.filter(s => s.promo);
        if (filters.indexOf('open') >= 0) list = list.filter(s => s.status === 'open' || s.status === 'busy');
        if (filters.indexOf('top') >= 0) list = list.filter(s => s.rating >= 4.7);
        const t = s => parseInt(s.time, 10);
        if (sort === 'time') list.sort((a, b) => t(a) - t(b));
        if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
        if (sort === 'fee') list.sort((a, b) => a.fee - b.fee);
        $('#cf-list').innerHTML = list.map(s => storeCard(s)).join('');
        $('#cf-empty').hidden = list.length > 0;
        $('#cf-count').textContent = `${list.length} restaurante${list.length === 1 ? '' : 's'}`;
      };
      $('#cf-cats').addEventListener('samiChange', ev => ((cat = ev.detail || 'all'), draw()));
      $('#cf-filters').addEventListener('samiChange', ev => ((filters = [].concat(ev.detail || [])), draw()));
      $('#cf-sort').addEventListener('samiChange', ev => ((sort = ev.detail), draw()));
      $('#cf-list').addEventListener('samiFavorite', ev => {
        const c = ev.target.closest('sami-store-card');
        (ev.detail.favorite ? ok : info)(ev.detail.favorite ? 'Guardado en favoritos' : 'Quitado de favoritos', c.heading);
      });
      root.addEventListener('samiApply', ev => {
        if (ev.target.tagName !== 'SAMI-COUPON') return;
        sessionStorage.setItem('norte-food-promo', ev.detail.code || '');
        ev.target.status = 'applied';
        ok('Cupón listo', `${ev.detail.code} se aplicará en tu carrito.`);
      });
      $('#cf-addr').addEventListener('click', () => info('Dirección', 'Aquí abrirías el selector de direcciones.'));
      draw();
    },
  };
}

function local() {
  const id = new URLSearchParams(location.hash.split('?')[1] || '').get('id') || 'sabores-norte';
  const store = STORES.find(s => s.id === id) || STORES[0];
  const sections = MENU.map((s, i) => ({ value: `sec-${i}`, label: s.section }));
  return {
    html:
      `<sami-breadcrumbs items="${j([{ label: 'Norte Food', href: '#/comida' }, { label: store.name }])}"></sami-breadcrumbs>` +
      `<div class="sami-mt-3 sami-mb-4">${storeCard(store, 'horizontal')}</div>` +
      cols(
        [8, 4],
        `<div class="sami-panel sami-position-sticky" style="top: 0; z-index: 2; padding-block: 4px"><sami-tabs id="cl-tabs" label="Secciones de la carta" variant="pill" value="sec-0" items="${j(sections)}"></sami-tabs></div>
         ${MENU.map(
           (s, i) => `<section id="sec-${i}" aria-labelledby="sec-${i}-h" style="scroll-margin-top: 72px">
             <h2 id="sec-${i}-h" class="sami-fs-lg sami-mb-3">${esc(s.section)}</h2>
             <div class="sami-vstack sami-gap-3">${s.items
               .map(
                 p => `<sami-product-card data-id="${p.id}" layout="horizontal" heading="${esc(p.name)}" description="${esc(p.desc)}" image="${FOOD(p.img)}" price="${p.price}"${p.old ? ` old-price="${p.old}"` : ''} currency="PEN"
                   ${p.badge ? `badge="${esc(p.badge)}"` : ''} ${p.rating ? `rating="${p.rating}" rating-count="${p.count}"` : ''} ${p.tags ? `tags="${j(p.tags)}"` : ''} ${p.soldOut ? 'sold-out' : ''}
                   action="button" action-label="${p.groups ? 'Elegir' : 'Agregar'}" openable></sami-product-card>`,
               )
               .join('')}</div></section>`,
         ).join('')}`,
        `<div class="sami-position-sticky" style="top: 16px"><section class="sami-panel"><sami-cart id="cl-cart" heading="Tu pedido" merchant="${esc(store.name)}" currency="PEN" delivery-fee="${store.fee}" free-delivery-from="60" service-fee="1.5" min-order="${store.min}" promo checkout-label="Ir a pagar"></sami-cart></section></div>`,
      ) +
      `<sami-modal id="cl-modal" heading="" size="md" fullscreen-below="sm">
        <div class="sami-vstack sami-gap-3">
          <img id="cl-img" alt="" class="sami-rounded-md sami-w-100" style="aspect-ratio: 16 / 9; object-fit: cover" />
          <p id="cl-desc" class="sami-text-ink-2 sami-m-0"></p>
          <sami-product-options id="cl-opts" currency="PEN" show-notes show-quantity show-submit></sami-product-options>
        </div>
      </sami-modal>` +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      const cart = $('#cl-cart');
      cart.promoValidate = promoCheck;
      cart.items = getCart();
      const pending = sessionStorage.getItem('norte-food-promo');
      if (pending) {
        const r = promoCheck(pending);
        if (r.ok) cart.promo = pending;
      }
      const setItems = items => {
        cart.items = items;
        saveCart(items);
      };
      cart.addEventListener('samiChange', ev => saveCart(ev.detail.items));
      cart.addEventListener('samiRemove', ev => info('Quitado del pedido', ev.detail.item.name));
      cart.addEventListener('samiCheckout', ev => {
        saveCart(ev.detail.items);
        sessionStorage.setItem('norte-food-total', String(ev.detail.totals.total));
        location.hash = `#/comida/pedido?id=${store.id}`;
      });
      const addLine = (p, d) => {
        const items = cart.items.slice();
        const key = `${p.id}#${d ? d.summary : ''}#${d && d.notes ? d.notes : ''}`;
        const same = items.find(x => x.key === key);
        if (same) same.quantity = Math.min(10, same.quantity + (d ? d.quantity : 1));
        else items.push({ id: `${p.id}#${Date.now()}`, key, name: p.name, image: FOOD(p.img), options: d ? d.summary : '', note: d && d.notes ? d.notes : '', price: d ? d.unitPrice : p.price, quantity: d ? d.quantity : 1, max: 10 });
        setItems(items);
        ok('Agregado al pedido', p.name);
      };
      let current = null;
      const modal = $('#cl-modal');
      const opts = $('#cl-opts');
      const open = p => {
        current = p;
        modal.heading = p.name;
        $('#cl-img').src = FOOD(p.img);
        $('#cl-desc').textContent = p.desc;
        opts.groups = p.groups;
        opts.basePrice = p.price;
        opts.value = {};
        opts.quantity = 1;
        opts.notes = '';
        modal.show();
      };
      opts.addEventListener('samiSubmit', ev => {
        if (!ev.detail.valid || !current) return;
        addLine(current, ev.detail);
        modal.close();
      });
      root.addEventListener('samiAdd', ev => {
        const c = ev.target.closest('sami-product-card');
        if (!c) return;
        const p = MENU_ITEMS.find(x => x.id === c.dataset.id);
        if (p.groups) open(p);
        else addLine(p);
      });
      root.addEventListener('samiOpen', ev => {
        const c = ev.target.closest('sami-product-card');
        if (c) open(MENU_ITEMS.find(x => x.id === c.dataset.id));
      });
      $('#cl-tabs').addEventListener('samiChange', ev => {
        const sec = root.querySelector('#' + ev.detail);
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    },
  };
}

function pedido() {
  const id = new URLSearchParams(location.hash.split('?')[1] || '').get('id') || 'sabores-norte';
  const store = STORES.find(s => s.id === id) || STORES[0];
  const STEPS = ['received', 'confirmed', 'preparing', 'onTheWay', 'delivered'];
  return {
    html:
      header('Tu pedido', `${store.name} · pedido N-${String(Date.now()).slice(-5)}`, `<sami-button variant="ghost" icon="refresh" id="op-reset" label="Reiniciar simulación"></sami-button>`) +
      cols(
        [7, 5],
        `<section class="sami-panel"><sami-order-tracker id="op-track" heading="Estado del pedido" current="received" eta="${new Date(Date.now() + 35 * 60000).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}"
            courier="${j({ name: 'Carlos Mendoza', vehicle: 'Moto', plate: 'NX-1234', rating: 4.9, phone: '+51900000456' })}"></sami-order-tracker>
          <div class="sami-hstack sami-flex-wrap sami-gap-2 sami-mt-4"><sami-button id="op-next" icon="arrow-right" label="Avanzar estado (demostración)"></sami-button><sami-button id="op-cancel" variant="ghost" icon="x" label="Cancelar pedido"></sami-button></div></section>
         <sami-banner tone="info" icon="info" heading="Cómo funciona el seguimiento">El restaurante confirma en unos minutos. Cuando el repartidor recoja tu pedido verás su nombre y podrás escribirle o llamarle.</sami-banner>`,
        `<section class="sami-panel"><sami-cart id="op-cart" heading="Resumen" merchant="${esc(store.name)}" currency="PEN" delivery-fee="${store.fee}" service-fee="1.5" editable="false" hide-checkout></sami-cart></section>
         <section class="sami-panel sami-vstack sami-gap-2"><h2 class="sami-fs-md sami-m-0">¿Te gustó? Compártelo</h2><sami-share variant="buttons" url="https://norte.example/r/${store.id}" text="Pedí en ${esc(store.name)} con Norte Food"></sami-share></section>`,
      ) +
      `<sami-alert-dialog id="op-confirm" tone="danger" heading="¿Cancelar el pedido?" message="El restaurante ya lo está preparando. Se te devolverá el 100 % porque aún no sale a reparto." confirm-label="Cancelar pedido" cancel-label="Volver"></sami-alert-dialog>` +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      const tr = $('#op-track');
      const cart = $('#op-cart');
      cart.items = getCart();
      let i = 0;
      const set = n => {
        i = n;
        tr.current = STEPS[i];
        $('#op-next').disabled = i >= STEPS.length - 1 || tr.status === 'cancelled';
        $('#op-cancel').disabled = i >= 3 || tr.status === 'cancelled';
        if (STEPS[i] === 'delivered') ok('¡Pedido entregado!', '¡Buen provecho!');
      };
      $('#op-next').addEventListener('click', () => set(Math.min(STEPS.length - 1, i + 1)));
      $('#op-reset').addEventListener('click', () => {
        tr.status = 'active';
        set(0);
      });
      $('#op-cancel').addEventListener('click', async () => {
        if (await $('#op-confirm').show()) {
          tr.status = 'cancelled';
          set(i);
          fail('Pedido cancelado', 'El reembolso llega en 3 a 5 días hábiles.');
        }
      });
      tr.addEventListener('samiContact', ev => info(ev.detail.channel === 'call' ? 'Llamando…' : 'Chat con el repartidor', ev.detail.courier.name));
      root.addEventListener('samiShare', ev => ev.detail.network !== 'copy' && info('Compartir', `Abriendo ${ev.detail.network}`));
      set(0);
    },
  };
}

/* ============================================================== cupones */
const DEALS = [
  { id: 'd1', name: 'Parrilla para 2 con postre', merchant: 'Sabores del Norte', img: 'lomo', price: 69, old: 120, sold: 1240, hours: 30, ful: ['local', 'pickup'], rating: 4.7, count: 380, cat: 'restaurantes' },
  { id: 'd2', name: 'Pizza familiar + gaseosa', merchant: 'Brasa Fina Pizzería', img: 'pizza', price: 39.9, old: 62, sold: 3110, hours: 8, ful: ['delivery', 'pickup'], rating: 4.5, count: 920, cat: 'delivery' },
  { id: 'd3', name: 'Ceviche + chilcano para 2', merchant: 'Mar Azul Cevichería', img: 'ceviche', price: 55, old: 88, sold: 640, hours: 54, ful: ['local'], rating: 4.9, count: 210, cat: 'restaurantes', from: true },
  { id: 'd4', name: 'Pollo entero + papas + ensalada', merchant: 'La Leña Norte', img: 'pollo', price: 52, old: 70, sold: 5200, hours: 3, ful: ['delivery', 'pickup', 'local'], rating: 4.6, count: 1630, cat: 'delivery' },
  { id: 'd5', name: 'Box de postres (6 unidades)', merchant: 'Dulce Rosa', img: 'postre', price: 29, old: 42, sold: 410, hours: 72, ful: ['pickup'], rating: 4.8, count: 95, cat: 'postres' },
  { id: 'd6', name: 'Combo hamburguesa doble', merchant: 'Burger de Barrio', img: 'hamburguesa', price: 22, old: 31, sold: 0, hours: 0, ful: ['delivery'], cat: 'delivery', soldOut: true },
];
function cupones() {
  return {
    html:
      header('Norte Cupones', 'Ofertas con descuento en restaurantes y delivery') +
      `<div class="sami-hstack sami-flex-wrap sami-gap-3 sami-mb-4 sami-items-end">
        <sami-segmented id="cu-cat" label="Categoría" value="all" options="${j([{ value: 'all', label: 'Todas' }, { value: 'restaurantes', label: 'En el local' }, { value: 'delivery', label: 'Delivery' }, { value: 'postres', label: 'Postres' }])}"></sami-segmented>
      </div>
      <div id="cu-list" class="sami-grid-fit" style="--sami-min: 250px"></div>` +
      cols(
        [7, 5],
        panel('Mis cupones', 'Cópialos o aplícalos en tu próximo pedido', `<div class="sami-vstack sami-gap-3">
          <sami-coupon value="15 %" heading="Toda la carta" description="Válido de lunes a jueves." code="LUNES15" expires="${inH(48)}" action-label="Aplicar"></sami-coupon>
          <sami-coupon value="S/ 12" heading="Primer pedido en delivery" description="Pedido mínimo S/ 40." code="HOLA12" status="applied" tone="success"></sami-coupon>
          <sami-coupon value="2×1" heading="Bebidas" code="DOSXUNO" status="used"></sami-coupon></div>`),
        panel('¿Tienes un código?', 'Prueba NORTE20 o ENVIOGRATIS', `<sami-promo-code id="cu-promo"></sami-promo-code><p class="sami-text-muted sami-fs-sm sami-mt-3">Versión plegada para el carrito:</p><sami-promo-code collapsed></sami-promo-code>`),
      ) +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      const draw = cat => {
        $('#cu-list').innerHTML = DEALS.filter(d => cat === 'all' || d.cat === cat)
          .map(
            d => `<sami-product-card data-id="${d.id}" heading="${esc(d.name)}" merchant="${esc(d.merchant)}" image="${FOOD(d.img)}" price="${d.price}" old-price="${d.old}" currency="PEN"
              ${d.from ? 'price-from' : ''} ${d.sold ? `sold-count="${d.sold}"` : ''} ${d.hours ? `ends-at="${inH(d.hours)}"` : ''} fulfilment="${j(d.ful)}"
              ${d.rating ? `rating="${d.rating}" rating-count="${d.count}"` : ''} ${d.soldOut ? 'sold-out' : ''} action="button" action-label="Comprar"></sami-product-card>`,
          )
          .join('');
      };
      $('#cu-cat').addEventListener('samiChange', ev => draw(ev.detail));
      root.addEventListener('samiAdd', ev => {
        const c = ev.target.closest('sami-product-card');
        if (c) ok('Cupón comprado', `${c.heading} · te llegará al correo`);
      });
      root.querySelectorAll('sami-promo-code').forEach(p => (p.validate = promoCheck));
      root.addEventListener('samiApply', ev => ev.target.tagName === 'SAMI-COUPON' && ((ev.target.status = 'applied'), ok('Cupón aplicado', ev.detail.code)));
      draw('all');
    },
  };
}

/* ============================================================ inmuebles */
const HOMES = [
  { id: 'dp-alamos', title: 'Departamento con terraza en Miraflores', op: 'venta', type: 'Departamento', img: ['terraza', 'sala', 'cocina', 'dormitorio', 'plano'], price: 920000, usd: 245000, area: 118, beds: 3, baths: 2, parking: 1, district: 'Miraflores', age: 'Estreno', verified: true },
  { id: 'cs-molina', title: 'Casa familiar con jardín', op: 'venta', type: 'Casa', img: ['fachada', 'sala', 'cocina', 'dormitorio'], price: 1350000, usd: 360000, area: 240, beds: 4, baths: 3, parking: 2, district: 'La Molina', age: '8 años', verified: true },
  { id: 'dp-centro', title: 'Departamento cerca al parque', op: 'alquiler', type: 'Departamento', img: ['edificio', 'sala', 'dormitorio'], price: 2800, area: 72, beds: 2, baths: 2, parking: 0, district: 'Jesús María', age: '3 años' },
  { id: 'fl-barranco', title: 'Flat de un dormitorio', op: 'alquiler', type: 'Departamento', img: ['sala', 'cocina', 'dormitorio'], price: 2100, area: 48, beds: 1, baths: 1, parking: 0, district: 'Barranco', age: '12 años' },
  { id: 'pr-norte', title: 'Proyecto Torre Norte', op: 'proyecto', type: 'Proyecto', img: ['edificio', 'plano', 'terraza'], price: 420000, usd: 112000, area: 54, beds: 1, baths: 1, parking: 0, district: 'Surco', age: 'Entrega 2028', from: true, verified: true },
];
const homeFacts = h => [
  { value: `${h.area} m²`, label: 'Área total', icon: 'maximize' },
  { value: String(h.beds), label: h.beds === 1 ? 'Dormitorio' : 'Dormitorios', icon: 'bed' },
  { value: String(h.baths), label: h.baths === 1 ? 'Baño' : 'Baños', icon: 'bath' },
  { value: h.parking ? String(h.parking) : '—', label: 'Estacionamientos', icon: 'car' },
];
function inmuebles() {
  return {
    html:
      header('Norte Casa', 'Departamentos, casas y proyectos en Lima', `<sami-button icon="bell" id="in-alert" label="Crear alerta"></sami-button>`) +
      `<section class="sami-panel sami-mb-4 sami-vstack sami-gap-3">
        <sami-segmented id="in-op" label="Operación" value="venta" options="${j([{ value: 'venta', label: 'Comprar' }, { value: 'alquiler', label: 'Alquilar' }, { value: 'proyecto', label: 'Proyectos' }])}"></sami-segmented>
        <div class="sami-hstack sami-flex-wrap sami-gap-4 sami-items-end">
          <sami-chip-group id="in-beds" label="Dormitorios" show-label options="${j([{ value: '1', label: '1+' }, { value: '2', label: '2+' }, { value: '3', label: '3+' }, { value: '4', label: '4+' }])}"></sami-chip-group>
          <sami-select id="in-district" size="sm" label="Distrito" value="" placeholder="Todos" options="${j(['Miraflores', 'La Molina', 'Jesús María', 'Barranco', 'Surco'])}"></sami-select>
        </div>
      </section>
      <p id="in-count" class="sami-text-muted sami-fs-sm sami-mb-3" role="status"></p>
      <div id="in-list" class="sami-vstack sami-gap-4"></div>` +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      let op = 'venta';
      let beds = 0;
      let district = '';
      const draw = () => {
        const list = HOMES.filter(h => h.op === op && h.beds >= beds && (!district || h.district === district));
        $('#in-count').textContent = `${list.length} inmueble${list.length === 1 ? '' : 's'}`;
        $('#in-list').innerHTML = list.length
          ? list
              .map(
                h => `<div class="sami-vstack sami-gap-2"><sami-listing-card heading="${esc(h.title)}" href="#/inmuebles/detalle?id=${h.id}" layout="horizontal" images="${j(h.img.map((n, i) => ({ src: HOME(n), alt: `${h.title}, foto ${i + 1}` })))}"
                  eyebrow="${esc(h.type)} · ${esc(h.age)}" location="${esc(h.district)}, Lima" ${h.verified ? 'badge="Verificado" badge-icon="shield-check" badge-tone="accent"' : ''}
                  price="${h.price}" currency="PEN" ${h.from ? 'price-from' : ''} price-unit="${h.op === 'alquiler' ? 'al mes' : ''}" ${h.usd ? `price-note="US$ ${h.usd.toLocaleString('es-PE')}"` : ''}
                  meta="${j(homeFacts(h).map(f => ({ icon: f.icon, label: `${f.value} ${f.label.toLowerCase()}` })))}"></sami-listing-card></div>`,
              )
              .join('')
          : `<sami-empty-state icon="home" heading="Sin resultados" description="Prueba con menos dormitorios u otro distrito."></sami-empty-state>`;
      };
      $('#in-op').addEventListener('samiChange', ev => ((op = ev.detail), draw()));
      $('#in-beds').addEventListener('samiChange', ev => ((beds = Number(ev.detail) || 0), draw()));
      $('#in-district').addEventListener('samiChange', ev => ((district = ev.detail), draw()));
      $('#in-alert').addEventListener('click', () => ok('Alerta creada', 'Te avisaremos de inmuebles nuevos con estos filtros.'));
      draw();
    },
  };
}

function inmueble() {
  const id = new URLSearchParams(location.hash.split('?')[1] || '').get('id') || 'dp-alamos';
  const h = HOMES.find(x => x.id === id) || HOMES[0];
  const sale = h.op !== 'alquiler';
  return {
    html:
      `<sami-breadcrumbs items="${j([{ label: 'Norte Casa', href: '#/inmuebles' }, { label: h.district }, { label: h.title }])}"></sami-breadcrumbs>` +
      header(h.title, `${h.district}, Lima · ${h.type} · ${h.age}`, `<sami-share label="Compartir" url="https://norte.example/inmuebles/${h.id}" text="${esc(h.title)}"></sami-share><sami-favorite-button label="Guardar"></sami-favorite-button>`) +
      cols(
        [8, 4],
        `<sami-carousel label="Fotos del inmueble" show-dots>${h.img.map((n, i) => `<img src="${HOME(n)}" alt="${esc(h.title)}, foto ${i + 1}" class="sami-rounded-md sami-w-100" style="aspect-ratio: 16 / 9; object-fit: cover" />`).join('')}</sami-carousel>
         <section class="sami-panel"><sami-facts variant="tiles" label="Características principales" items="${j(homeFacts(h))}"></sami-facts></section>
         ${panel('Descripción', '', `<p class="sami-m-0">Luminoso ${h.type.toLowerCase()} de ${h.area} m² con ${h.beds} dormitorio${h.beds > 1 ? 's' : ''}, cocina abierta y ${h.baths} baño${h.baths > 1 ? 's' : ''}. A dos cuadras de parques, colegios y transporte. Edificio con ascensor, conserjería las 24 horas y zona de parrillas.</p>
           <sami-facts class="sami-mt-4" variant="inline" items="${j([{ value: h.age, label: 'Antigüedad' }, { value: 'S/ 380', label: 'Mantenimiento', hint: 'Mensual' }, { value: 'Piso 7', label: 'Ubicación' }, { value: 'Norte', label: 'Vista' }])}"></sami-facts>`)}
         ${sale ? `<section class="sami-panel"><sami-loan-calculator price="${h.price}" currency="PEN" currencies="${j(['PEN', 'USD'])}" down-payment="20" rate="9.5" years="20" insurance></sami-loan-calculator></section>` : ''}`,
        `<div class="sami-position-sticky sami-vstack sami-gap-4" style="top: 16px">
          <section class="sami-panel"><p class="sami-text-muted sami-fs-sm sami-m-0">${sale ? (h.from ? 'Desde' : 'Precio de venta') : 'Alquiler mensual'}</p><p class="sami-fs-3xl sami-fw-semibold sami-m-0 sami-tabular-nums">${pen(h.price, 0)}</p>${h.usd ? `<p class="sami-text-muted sami-m-0">US$ ${h.usd.toLocaleString('es-PE')}</p>` : ''}</section>
          <sami-contact-card id="id-contact" name="Inmobiliaria Norte Casa" role="Agente: Rosa Villanueva" verified response-time="Responde en menos de 1 hora" hours="Lun a sáb, 9:00 a 19:00"
            phone="+51 900 000 315" mask-phone whatsapp="+51900000315" whatsapp-message="Hola, me interesa ${esc(h.title)} (${h.id})." email="ventas@norte.example" action-label="Solicitar visita" action-icon="calendar"></sami-contact-card>
        </div>`,
      ) +
      `<sami-modal id="id-visit" heading="Solicitar visita" size="sm">
        <form id="id-form" class="sami-vstack sami-gap-3">
          <sami-text-field label="Nombre" name="name" required value="Ana Pérez"></sami-text-field>
          <sami-date-picker label="Fecha" name="date" required></sami-date-picker>
          <sami-segmented label="Horario" name="slot" value="am" options="${j([{ value: 'am', label: 'Mañana' }, { value: 'pm', label: 'Tarde' }])}"></sami-segmented>
          <sami-button type="submit" variant="primary" block label="Enviar solicitud"></sami-button>
        </form>
      </sami-modal>` +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      const c = $('#id-contact');
      c.addEventListener('samiContact', ev => {
        if (ev.detail.channel === 'action') $('#id-visit').show();
      });
      c.addEventListener('samiReveal', () => info('Teléfono visible', 'Dile que lo viste en Norte Casa.'));
      $('#id-form').addEventListener('submit', ev => {
        ev.preventDefault();
        $('#id-visit').close();
        ok('Solicitud enviada', 'La agente te confirmará la visita por WhatsApp.');
      });
    },
  };
}

/* =============================================================== cambio */
const BANKS = [
  { name: 'Norte Cambio', buy: 3.712, sell: 3.738, kind: 'Casa de cambio digital' },
  { name: 'Banco Andino', buy: 3.66, sell: 3.81, kind: 'Banco' },
  { name: 'Banco del Pacífico Sur', buy: 3.655, sell: 3.815, kind: 'Banco' },
  { name: 'Cambia Fácil', buy: 3.705, sell: 3.745, kind: 'Casa de cambio digital' },
  { name: 'Mercado paralelo (promedio)', buy: 3.7, sell: 3.76, kind: 'Referencial' },
];
function cambio() {
  return {
    html:
      header('Norte Cambio', 'Cambia dólares y soles en línea, con transferencia en minutos') +
      cols(
        [5, 7],
        `<section class="sami-panel"><sami-currency-converter id="cx-conv" base="USD" quote="PEN" buy="3.712" sell="3.738" bank-buy="3.66" bank-sell="3.81" amount="1000" direction="buy-base" updated-at="${new Date(Date.now() - 4 * 60000).toISOString()}" refresh="300" coupon action-label="Iniciar operación"></sami-currency-converter></section>
         <sami-banner tone="success" icon="shield-check" heading="Operaciones seguras">Empresa registrada ante la autoridad de supervisión (dato ficticio). Solo transferimos a cuentas a tu nombre.</sami-banner>`,
        `${panel('Compara el tipo de cambio', 'Actualizado hace 4 minutos', `<sami-data-table caption="Tipo de cambio por entidad" searchable="false" page-size="10" columns="${j([{ key: 'name', label: 'Entidad' }, { key: 'kind', label: 'Tipo', hideBelow: 640 }, { key: 'buy', label: 'Compra', align: 'end' }, { key: 'sell', label: 'Venta', align: 'end' }])}" rows="${j(BANKS.map(b => ({ ...b, buy: b.buy.toFixed(3).replace('.', ','), sell: b.sell.toFixed(3).replace('.', ',') })))}"></sami-data-table>`)}
         ${panel('Cómo funciona', '', `<sami-stepper current="0" orientation="vertical" steps="${j([{ label: 'Cotiza', description: 'Elige cuánto envías o recibes.' }, { label: 'Transfiere', description: 'Desde tu banca por internet a nuestra cuenta.' }, { label: 'Recibe', description: 'En tu cuenta en 15 minutos en promedio.' }])}"></sami-stepper>`)}`,
      ) +
      `<section class="sami-panel sami-mt-4"><h2 class="sami-fs-lg sami-mt-0">Preguntas frecuentes</h2><sami-accordion>
        <sami-accordion-item heading="¿Cuánto tarda una operación?">En promedio 15 minutos en horario de atención (lunes a viernes de 9:00 a 19:00 y sábados de 9:00 a 13:00).</sami-accordion-item>
        <sami-accordion-item heading="¿Qué bancos aceptan?">Transferencias inmediatas desde los principales bancos; desde otros, interbancaria (puede tardar hasta 1 día hábil).</sami-accordion-item>
        <sami-accordion-item heading="¿Puedo usar un cupón?">Sí, escribe el código antes de iniciar la operación. Prueba con NORTEFX para una tasa preferencial.</sami-accordion-item>
      </sami-accordion></section>` +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      const conv = $('#cx-conv');
      conv.couponValidate = code => (String(code).toUpperCase() === 'NORTEFX' ? { ok: true, message: 'Tasa preferencial aplicada', bonus: 0.006 } : { ok: false, message: 'Cupón no válido. Prueba NORTEFX.' });
      conv.addEventListener('samiRefresh', () => {
        const d = (Math.random() - 0.5) * 0.01;
        conv.buy = Math.round((3.712 + d) * 1000) / 1000;
        conv.sell = Math.round((3.738 + d) * 1000) / 1000;
        conv.updatedAt = new Date().toISOString();
        info('Tipo de cambio actualizado');
      });
      const fx = (v, c) => new Intl.NumberFormat('es-PE', { style: 'currency', currency: c }).format(v);
      conv.addEventListener('samiSubmit', ev => ok('Operación iniciada', `Transfiere ${fx(ev.detail.send, ev.detail.sendCurrency)} y recibirás ${fx(ev.detail.receive, ev.detail.receiveCurrency)}.`));
    },
  };
}

/* =========================================================== calculadora */
function calculadora() {
  return {
    html:
      header('Calculadoras y teclados', 'Calculadora, clave (PIN) como la de los bancos y teclados en pantalla de números y texto, en orden o al azar') +
      cols(
        [6, 6],
        `${panel('Caja de Norte Market', 'Suma, resta, multiplica, divide y porcentajes; también con el teclado', `<sami-calculator id="calc-caja" label="Calculadora de caja"></sami-calculator>`)}`,
        `${panel('Teclado aleatorio', 'Los números cambian de lugar tras cada pulsación', `<sami-calculator id="calc-rnd" shuffle="press" label="Calculadora con teclado aleatorio"></sami-calculator>`)}
         <sami-banner tone="info" icon="shield-check" heading="¿Para qué sirve?">Si alguien mira la pantalla o graba dónde haces clic, no puede deducir los números: cada vez están en otro lugar. Con shuffle="load" se mezclan solo al abrir.</sami-banner>`,
      ) +
      panel('Historial', 'Los últimos cálculos de las dos calculadoras', `<ol id="calc-hist" class="sami-m-0"></ol><p id="calc-empty" class="sami-text-muted sami-m-0">Aún no hay cálculos.</p>`) +
      cols(
        [4, 4, 4],
        panel('Clave de internet', 'Seis dígitos con los números en orden', `<sami-pin-pad id="pin-web" label="Clave de internet" length="6"></sami-pin-pad>`),
        panel('Clave de la tarjeta', 'Los números cambian de lugar tras cada dígito. Clave de prueba: 2580', `<sami-pin-pad id="pin-card" label="Clave de la tarjeta" length="4" shuffle="press" auto-submit="false" revealable></sami-pin-pad>`),
        panel('Clave de 6 dígitos al azar', 'Se mezclan al abrir y no se mueven mientras escribes. Clave de prueba: 482916', `<sami-pin-pad id="pin-load" label="Clave de 6 dígitos al azar" length="6" shuffle="load"></sami-pin-pad>`),
      ) +
      cols(
        [5, 7],
        panel(
          'Teclado numérico',
          'Escribe en el campo sin abrir el teclado del teléfono',
          `<div class="sami-vstack sami-gap-3"><sami-text-field id="vk-amount" label="Monto a transferir (S/)" inputmode="none" placeholder="0,00"></sami-text-field>
           <sami-virtual-keyboard id="vk-num" layout="numeric" decimal target="vk-amount" label="Teclado numérico"></sami-virtual-keyboard></div>`,
        ),
        panel(
          'Teclado de texto',
          'Letras con ñ, mayúsculas, números y símbolos; el segundo con las teclas al azar',
          `<div class="sami-vstack sami-gap-3"><sami-text-field id="vk-user" label="Usuario" inputmode="none" autocomplete="off"></sami-text-field>
           <sami-virtual-keyboard id="vk-text" target="vk-user" label="Teclado de texto"></sami-virtual-keyboard>
           <sami-virtual-keyboard id="vk-pass" heading="Clave alfanumérica" shuffle="load" masked maxlength="12"></sami-virtual-keyboard></div>`,
        ),
      ) +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      const hist = $('#calc-hist');
      const empty = $('#calc-empty');
      const add = ev => {
        if (isNaN(ev.detail.value)) return fail('No se puede dividir entre cero');
        const li = document.createElement('li');
        li.textContent = `${ev.detail.expression} = ${ev.detail.value}`;
        hist.insertBefore(li, hist.firstChild);
        while (hist.children.length > 8) hist.removeChild(hist.lastChild);
        empty.hidden = true;
      };
      $('#calc-caja').addEventListener('samiCalculate', add);
      $('#calc-rnd').addEventListener('samiCalculate', add);
      $('#pin-web').addEventListener('samiComplete', ev => {
        ok('Clave de internet recibida', `${ev.detail.value.length} dígitos (la clave no se guarda ni se muestra).`);
        ev.target.clear();
      });
      $('#pin-card').addEventListener('samiComplete', ev => {
        const pad = ev.target;
        if (ev.detail.value === '2580') {
          ok('Clave correcta', 'Tarjeta desbloqueada.');
          pad.clear();
        } else pad.error = 'Clave incorrecta. Inténtalo de nuevo.';
      });
      $('#pin-load').addEventListener('samiComplete', ev => {
        const pad = ev.target;
        if (ev.detail.value === '482916') {
          ok('Clave correcta', 'Las teclas no se movieron mientras escribías.');
          pad.clear();
        } else pad.error = 'Clave incorrecta. Inténtalo de nuevo.';
      });
      $('#vk-num').addEventListener('samiEnter', ev => info(`Monto: S/ ${ev.detail.value || '0'}`));
      $('#vk-text').addEventListener('samiEnter', ev => info(`Usuario: ${ev.detail.value || '—'}`));
      $('#vk-pass').addEventListener('samiEnter', ev => ok('Clave alfanumérica lista', `${ev.detail.value.length} caracteres.`));
    },
  };
}

export const COMMERCE_PAGES = {
  '#/comida': comida,
  '#/comida/local': local,
  '#/comida/pedido': pedido,
  '#/cupones': cupones,
  '#/inmuebles': inmuebles,
  '#/inmuebles/detalle': inmueble,
  '#/cambio': cambio,
  '#/calculadora': calculadora,
};
