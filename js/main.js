/* KESTREL — shared: chrome (bar, index, cart, footer, dialogs), cart, motion helpers */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const page = $('#page');
  const isHome = document.body.dataset.page === 'home';
  const base = isHome ? '' : 'index.html';
  const C = window.KESTREL;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KS = window.KS = { $, $$, reduce, C };

  /* ================= Chrome ================= */
  const icons = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <symbol id="i-plus" viewBox="0 0 96 96"><path d="M48 20v56M20 48h56"/></symbol>
    <symbol id="i-minus" viewBox="0 0 96 96"><path d="M20 48h56"/></symbol>
    <symbol id="i-arrow" viewBox="0 0 96 96"><path d="M20 48h56M54 26l22 22-22 22"/></symbol>
    <symbol id="i-cart" viewBox="0 0 96 96"><path d="M14 22h12l8 40h40l8-28H32"/><circle cx="40" cy="76" r="5"/><circle cx="68" cy="76" r="5"/></symbol>
    <symbol id="i-scan" viewBox="0 0 96 96"><path d="M18 34V18h16M62 18h16v16M78 62v16H62M34 78H18V62M30 48h36"/></symbol>
    <symbol id="i-close" viewBox="0 0 96 96"><path d="M26 26l44 44M70 26L26 70"/></symbol>
    <symbol id="i-check" viewBox="0 0 96 96"><path d="M22 50l16 16 36-36"/></symbol>
  </svg>`;
  const chrome = `${icons}
  <header class="bar${isHome ? '' : ' is-solid'}" id="bar">
    <a class="brand" href="${isHome ? '#top' : 'index.html'}" aria-label="KESTREL home"><i aria-hidden="true"></i>KESTREL</a>
    <p class="bar-coord" aria-hidden="true"><span>48.21° N</span><span>16.37° E</span><span id="clock">06:42:10</span></p>
    <nav class="bar-nav" aria-label="Main">
      <a href="${base}#fleet">Fleet</a><a href="${base}#lens">Field lens</a><a href="${base}#parts">Parts</a><a href="${base}#support">Support</a>
    </nav>
    <div class="bar-end">
      <button class="bar-cart" type="button" id="cart-open" aria-controls="cart" aria-expanded="false"><svg class="ico"><use href="#i-cart"/></svg><span class="sr-only">Cart, </span><span id="cart-n">0</span></button>
      <button class="bar-index" type="button" id="index-open" aria-expanded="false" aria-controls="index"><span class="sq" aria-hidden="true"></span>Index</button>
    </div>
  </header>
  <div class="index" id="index" role="dialog" aria-modal="true" aria-label="Site index" aria-hidden="true">
    <div class="index-top">
      <span class="brand brand--ink"><i aria-hidden="true"></i>KESTREL</span>
      <button class="index-close" type="button" id="index-close"><svg class="ico"><use href="#i-close"/></svg>Close</button>
    </div>
    <ol class="index-list">
      <li style="--i:0"><a href="${base}#fleet"><b>01</b><span>Fleet</span><em>K1 · K2 · K3</em></a></li>
      <li style="--i:1"><a href="${base}#lens"><b>02</b><span>Field lens</span><em>Scan a real field</em></a></li>
      <li style="--i:2"><a href="${base}#parts"><b>03</b><span>Parts &amp; power</span><em>Station, hub, controller</em></a></li>
      <li style="--i:3"><a href="${base}#calc"><b>04</b><span>Fleet calculator</span><em>Hectares to kit</em></a></li>
      <li style="--i:4"><a href="${base}#support"><b>05</b><span>Support</span><em>Training, service, parts</em></a></li>
      <li style="--i:5"><a href="${base}#demo"><b>06</b><span>Field demo</span><em>On your own field</em></a></li>
    </ol>
    <div class="index-foot"><a href="mailto:sales@kestrel.farm">sales@kestrel.farm</a><span>Mon–Sat · 06:00–20:00</span></div>
  </div>
  <div class="scrim" id="scrim" aria-hidden="true"></div>
  <aside class="cart" id="cart" role="dialog" aria-modal="true" aria-labelledby="cart-t" aria-hidden="true">
    <div class="cart-head"><h2 id="cart-t">Flight manifest</h2><button class="icon-btn" type="button" id="cart-close" aria-label="Close cart"><svg class="ico"><use href="#i-close"/></svg></button></div>
    <div class="cart-body" id="cart-body"></div>
    <div class="cart-foot" id="cart-foot">
      <div class="cart-row"><span>Subtotal</span><b id="cart-sub">€0</b></div>
      <p class="cart-note" id="cart-note"></p>
      <a class="btn btn--red" href="checkout.html" id="cart-go">Checkout<svg class="ico"><use href="#i-arrow"/></svg></a>
    </div>
  </aside>
  <div class="toast" id="toast" role="status" aria-live="polite"><svg class="ico"><use href="#i-check"/></svg><span></span></div>
  <dialog class="dlg" id="dlg" aria-labelledby="dlg-title"><div class="dlg-in"><button class="icon-btn dlg-x" type="button" id="dlg-close" aria-label="Close"><svg class="ico"><use href="#i-close"/></svg></button><div id="dlg-content"></div></div></dialog>`;
  $('#chrome').innerHTML = chrome;

  const footer = $('#footer');
  if (footer) footer.outerHTML = `<footer class="foot">
    <div class="foot-top">
      <a class="brand" href="${isHome ? '#top' : 'index.html'}"><i aria-hidden="true"></i>KESTREL</a>
      <p>Agri-drones, sold direct. Built and serviced in Vienna.</p>
    </div>
    <div class="foot-grid">
      <div class="foot-col"><h4>Shop</h4>${C.products.map(p => `<a href="product.html?id=${p.id}">${p.name}</a>`).join('')}</div>
      <div class="foot-col"><h4>Explore</h4><a href="${base}#lens">Field lens</a><a href="${base}#calc">Fleet calculator</a><a href="${base}#support">Support</a><a href="${base}#demo">Field demo</a></div>
      <div class="foot-col"><h4>Contact</h4><a href="mailto:sales@kestrel.farm">sales@kestrel.farm</a><a href="tel:+43190021450">+43 1 900 214 50</a><span>Lobaugasse 9, 1220 Vienna</span></div>
      <div class="foot-col"><h4>Follow</h4><a href="https://www.youtube.com/" target="_blank" rel="noopener">YouTube</a><a href="https://www.instagram.com/" target="_blank" rel="noopener">Instagram</a><a href="https://www.linkedin.com/" target="_blank" rel="noopener">LinkedIn</a></div>
    </div>
    <div class="foot-legal"><span>© 2026 KESTREL Aerial Systems GmbH</span>
      <nav aria-label="Legal"><button type="button" data-legal="terms">Terms of sale</button><button type="button" data-legal="warranty">Warranty</button><button type="button" data-legal="privacy">Privacy</button><button type="button" data-legal="imprint">Imprint</button></nav>
    </div>
  </footer>`;

  /* ================= Headlines split by real line ================= */
  const splits = $$('.split');
  splits.forEach(el => { el._src = $$('.ln-in', el).map(n => ({ cls: n.className.replace('ln-in', '').trim(), text: n.textContent.trim() })); });
  function buildSplit(el) {
    el.innerHTML = '';
    const words = [];
    el._src.forEach((l, li) => l.text.split(/\s+/).forEach(w => {
      const s = document.createElement('span');
      s.textContent = w; s.className = l.cls; s.dataset.p = li; s.style.display = 'inline-block';
      words.push(s); el.append(s, ' ');
    }));
    const rows = [];
    words.forEach(w => {
      const top = Math.round(w.offsetTop), last = rows[rows.length - 1];
      if (last && last.top === top && last.p === w.dataset.p) last.w.push(w); else rows.push({ top, p: w.dataset.p, w: [w] });
    });
    el.innerHTML = '';
    rows.forEach((r, i) => {
      const ln = document.createElement('span'); ln.className = 'ln';
      const inn = document.createElement('span'); inn.className = ('ln-in ' + r.w[0].className).trim();
      inn.style.setProperty('--l', i); inn.textContent = r.w.map(w => w.textContent).join(' ');
      ln.append(inn); el.append(ln);
    });
  }
  const resplit = () => splits.forEach(buildSplit);
  resplit();
  let rw = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - rw) > 40) { rw = innerWidth; resplit(); } });

  let ready = false;
  const onReady = () => {
    if (ready) return; ready = true;
    resplit();
    setTimeout(() => { page.classList.add('is-ready'); $$('.split[data-now]').forEach(s => s.classList.add('in')); const h = $('#hero-title'); if (h) h.classList.add('in'); }, 30);
  };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(onReady);
  setTimeout(onReady, 1500);

  /* ================= Reveal ================= */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
  const pending = [];
  KS.observe = el => { pending.push(el); io.observe(el); };
  $$('.rv, .split:not(#hero-title):not([data-now])').forEach(KS.observe);
  let sweepT = 0;
  const sweep = () => {
    pending.forEach(el => {
      if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight * .95) { el.classList.add('in'); io.unobserve(el); }
    });
    if (KS.countSweep) KS.countSweep();
  };
  addEventListener('scroll', () => { clearTimeout(sweepT); sweepT = setTimeout(sweep, 140); }, { passive: true });
  addEventListener('load', () => setTimeout(sweep, 200));
  addEventListener('hashchange', () => setTimeout(sweep, 500));
  KS.sweep = sweep;

  /* ================= Bar ================= */
  const bar = $('#bar');
  const heroBody = $('.hero-body');
  if (isHome && heroBody) {
    const solid = () => bar.classList.toggle('is-solid', heroBody.getBoundingClientRect().bottom < 72);
    new IntersectionObserver(solid, { rootMargin: '-72px 0px 0px 0px', threshold: [0, 1] }).observe(heroBody);
    addEventListener('scroll', solid, { passive: true }); solid();
  }
  const clock = $('#clock');
  const tickClock = () => { clock.textContent = new Date().toLocaleTimeString('en-GB', { hour12: false }); };
  tickClock(); setInterval(tickClock, 1000);

  /* ================= Overlays (index, cart) ================= */
  let lastFocus = null;
  const lock = on => { root.classList.toggle('is-locked', on); };
  const trap = (box, e) => {
    if (e.key !== 'Tab') return;
    const f = $$('a[href],button:not([disabled]),input,[tabindex="0"]', box).filter(x => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  const idx = $('#index'), idxOpen = $('#index-open'), idxClose = $('#index-close');
  const setIndex = open => {
    idx.classList.toggle('is-open', open); idx.setAttribute('aria-hidden', String(!open));
    idxOpen.setAttribute('aria-expanded', String(open)); lock(open);
    if (open) { lastFocus = document.activeElement; setTimeout(() => idxClose.focus(), 320); } else if (lastFocus) lastFocus.focus();
  };
  idxOpen.addEventListener('click', () => setIndex(true));
  idxClose.addEventListener('click', () => setIndex(false));
  $$('a', idx).forEach(a => a.addEventListener('click', () => setIndex(false)));
  idx.addEventListener('keydown', e => { if (e.key === 'Escape') setIndex(false); trap(idx, e); });

  const cartEl = $('#cart'), scrim = $('#scrim'), cartOpen = $('#cart-open');
  const setCart = open => {
    cartEl.classList.toggle('is-open', open); scrim.classList.toggle('is-on', open);
    cartEl.setAttribute('aria-hidden', String(!open)); cartOpen.setAttribute('aria-expanded', String(open)); lock(open);
    if (open) { lastFocus = document.activeElement; renderCart(); setTimeout(() => $('#cart-close').focus(), 300); } else if (lastFocus) lastFocus.focus();
  };
  KS.openCart = () => setCart(true);
  cartOpen.addEventListener('click', () => setCart(true));
  $('#cart-close').addEventListener('click', () => setCart(false));
  scrim.addEventListener('click', () => setCart(false));
  cartEl.addEventListener('keydown', e => { if (e.key === 'Escape') setCart(false); trap(cartEl, e); });

  /* ================= Cart ================= */
  const KEY = 'kestrel-cart';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const cart = KS.cart = {
    items: read(),
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.items)); } catch (e) {} badge(); document.dispatchEvent(new CustomEvent('cart:change')); },
    add(id, qty = 1) { const it = this.items.find(i => i.id === id); if (it) it.qty = Math.min(20, it.qty + qty); else this.items.push({ id, qty }); this.save(); },
    setQty(id, q) { const it = this.items.find(i => i.id === id); if (!it) return; if (q <= 0) this.remove(id); else { it.qty = Math.min(20, q); this.save(); } },
    remove(id) { this.items = this.items.filter(i => i.id !== id); this.save(); },
    clear() { this.items = []; this.save(); },
    count() { return this.items.reduce((s, i) => s + i.qty, 0); },
    subtotal() { return this.items.reduce((s, i) => s + (C.find(i.id) ? C.find(i.id).price * i.qty : 0), 0); }
  };
  const badgeEl = $('#cart-n');
  function badge() {
    const n = cart.count();
    if (badgeEl.textContent !== String(n)) { badgeEl.textContent = n; badgeEl.classList.remove('bump'); void badgeEl.offsetWidth; badgeEl.classList.add('bump'); }
  }
  badgeEl.textContent = cart.count();
  function renderCart() {
    const body = $('#cart-body'), foot = $('#cart-foot');
    if (!cart.items.length) {
      body.innerHTML = `<div class="cart-empty"><p>The manifest is empty.</p><a class="btn btn--line" href="${base}#fleet" data-close-cart>Browse the fleet<svg class="ico"><use href="#i-arrow"/></svg></a></div>`;
      foot.hidden = true; return;
    }
    foot.hidden = false;
    body.innerHTML = cart.items.map(i => {
      const p = C.find(i.id); if (!p) return '';
      return `<div class="line" data-id="${p.id}">
        <a class="line-ph" href="product.html?id=${p.id}"><img src="${p.img[0]}" alt="" width="1400" height="1050"></a>
        <div class="line-txt"><a href="product.html?id=${p.id}"><b>${p.name}</b></a><span>${p.tag}</span>
          <div class="qty"><button type="button" data-q="-1" aria-label="Fewer"><svg class="ico"><use href="#i-minus"/></svg></button><span>${i.qty}</span><button type="button" data-q="1" aria-label="More"><svg class="ico"><use href="#i-plus"/></svg></button></div>
        </div>
        <div class="line-end"><b>${C.euro(p.price * i.qty)}</b><button type="button" class="line-rm" data-rm>Remove</button></div>
      </div>`;
    }).join('');
    const sub = cart.subtotal();
    $('#cart-sub').textContent = C.euro(sub);
    const fr = C.delivery.freight;
    $('#cart-note').textContent = sub >= fr.freeOver ? 'Freight to your farm is free on this order.' : `Add ${C.euro(fr.freeOver - sub)} more for free freight.`;
  }
  $('#cart-body').addEventListener('click', e => {
    const line = e.target.closest('.line');
    if (e.target.closest('[data-close-cart]')) { setCart(false); return; }
    if (!line) return;
    const id = line.dataset.id, it = cart.items.find(i => i.id === id);
    const q = e.target.closest('[data-q]');
    if (q && it) { cart.setQty(id, it.qty + +q.dataset.q); renderCart(); }
    if (e.target.closest('[data-rm]')) {
      line.classList.add('is-out');
      setTimeout(() => { cart.remove(id); renderCart(); }, 320);
    }
  });

  /* toast */
  const toastEl = $('#toast'); let toastT = 0;
  KS.toast = msg => {
    $('span', toastEl).textContent = msg;
    toastEl.classList.add('is-on'); clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
  };
  KS.added = (id, qty = 1) => { cart.add(id, qty); const p = C.find(id); KS.toast(`${qty > 1 ? qty + ' × ' : ''}${p.name} added to the manifest`); };

  /* ================= Dialog (legal) ================= */
  const LEGAL = {
    terms: ['Terms of sale', [['Orders', 'Orders placed online are binding once we confirm them by email. Drones are assembled and test-flown before they ship.'], ['Prices', 'Prices are in euro, excluding VAT on business orders. Freight is free to farms in Austria and Germany on orders over €10,000.'], ['Returns', 'Unused parts can be returned within 30 days. Drones can be returned within 14 days if they have not flown a commercial mission.']]],
    warranty: ['Warranty', [['Two years', 'Every airframe, battery and controller carries a two-year warranty against manufacturing faults.'], ['Wear parts', 'Nozzles, propellers and pump seals are wear parts and are covered for six months.'], ['Claims', 'Write to service@kestrel.farm with the serial number. We reply within one working day.']]],
    privacy: ['Privacy', [['What we keep', 'Your order, delivery address and contact details, for as long as the law requires for invoices.'], ['Flight data', 'Field maps stay on your controller unless you choose to sync them. We never sell farm data.'], ['Your rights', 'Ask privacy@kestrel.farm to see, correct or delete what we hold about you.']]],
    imprint: ['Imprint', [['Company', 'KESTREL Aerial Systems GmbH, Lobaugasse 9, 1220 Vienna, Austria'], ['Contact', 'sales@kestrel.farm · +43 1 900 214 50'], ['Register', 'FN 000000k, Commercial Court Vienna · VAT ATU00000001'], ['Note', 'Demo company for a portfolio project.']]]
  };
  const dlg = $('#dlg');
  KS.dialog = html => { $('#dlg-content').innerHTML = html; if (!dlg.open) { dlg.showModal(); lock(true); } $('.dlg-in', dlg).scrollTop = 0; };
  dlg.addEventListener('close', () => lock(false));
  $('#dlg-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-legal]'); if (!b) return;
    const [t, rows] = LEGAL[b.dataset.legal];
    KS.dialog(`<p class="eyebrow">KESTREL Aerial Systems</p><h3 id="dlg-title">${t}</h3><div class="dlg-body">${rows.map(([h, p]) => `<h4>${h}</h4><p>${p}</p>`).join('')}</div>`);
  });

  /* ================= Chips (shared) ================= */
  KS.chips = (group, onChange) => {
    $$('.chip', group).forEach(btn => btn.addEventListener('click', () => {
      $$('.chip', group).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      if (onChange) onChange(btn.dataset.v, btn);
    }));
    return () => ($('[aria-pressed="true"]', group) || {}).dataset?.v;
  };

  /* count-up for [data-count] when visible */
  const runCount = el => {
    if (el._done) return; el._done = true; cio.unobserve(el);
    const to = +el.dataset.count, D = 1400, t0 = performance.now();
    if (reduce) { el.textContent = to; return; }
    const run = now => { const k = Math.min(1, (now - t0) / D), v = to * (1 - Math.pow(1 - k, 4)); el.textContent = Math.round(v); if (k < 1) requestAnimationFrame(run); };
    requestAnimationFrame(run);
  };
  const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) runCount(e.target); }), { threshold: .4 });
  const counts = $$('[data-count]');
  counts.forEach(el => cio.observe(el));
  KS.countSweep = () => counts.forEach(el => { if (!el._done && el.getBoundingClientRect().top < innerHeight * .9) runCount(el); });
})();
