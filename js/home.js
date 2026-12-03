/* KESTREL — home page features */
(() => {
  const { $, $$, reduce, C } = window.KS;
  const hero = $('#hero');

  /* ---------- hero video ---------- */
  const v = $('#hero-video');
  const saveData = navigator.connection && navigator.connection.saveData;
  if (!reduce && !saveData) {
    addEventListener('load', () => {
      v.src = matchMedia('(max-width: 760px)').matches ? v.dataset.srcSm : v.dataset.srcLg;
      v.addEventListener('playing', () => v.classList.add('is-on'), { once: true });
      new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(hero);
    });
  }

  /* ---------- live telemetry ---------- */
  const ticks = $$('[data-tick]');
  const ease = t => 1 - Math.pow(1 - t, 3);
  ticks.forEach(el => { el._v = parseFloat(el.dataset.tick); });
  let heroOn = true;
  new IntersectionObserver(([e]) => { heroOn = e.isIntersecting; }).observe(hero);
  setInterval(() => {
    if (document.hidden || !heroOn) return;
    ticks.forEach(el => {
      const min = +el.dataset.min, max = +el.dataset.max, dec = +el.dataset.dec;
      const from = el._v, to = Math.min(max, Math.max(min, from + (Math.random() - .5) * (max - min) * .35));
      el._v = to;
      if (el.dataset.meter) $('#' + el.dataset.meter).style.transform = `scaleX(${((to - min) / (max - min) * .5 + .4).toFixed(3)})`;
      if (reduce) { el.textContent = to.toFixed(dec); return; }
      const t0 = performance.now();
      const run = now => { const k = Math.min(1, (now - t0) / 700); el.textContent = (from + (to - from) * ease(k)).toFixed(dec); if (k < 1) requestAnimationFrame(run); };
      requestAnimationFrame(run);
    });
  }, 1600);

  /* ---------- fleet selector ---------- */
  const drones = C.products.filter(p => p.kind === 'drone');
  const tabsEl = $('#fleet-tabs'), imgsEl = $('#fleet-imgs'), infoEl = $('#fleet-info'), codeEl = $('#fleet-code');
  tabsEl.innerHTML = drones.map((p, i) => `<button class="ftab" type="button" role="tab" id="ftab-${p.id}" aria-selected="${i === 1}" tabindex="${i === 1 ? 0 : -1}" data-i="${i}">
    <b>${p.code}</b><span><strong>${p.name.replace(p.code + ' ', '')}</strong><small>${p.tag}</small></span><em>${C.euro(p.price)}</em></button>`).join('');
  imgsEl.innerHTML = drones.map((p, i) => `<img src="${p.img[0]}" alt="${p.name}" width="1400" height="1050" class="${i === 1 ? 'is-on' : ''}" ${i === 1 ? '' : 'loading="lazy"'}>`).join('');
  let cur = -1;
  const infoHTML = p => `
    <p class="fi-tag">${p.tag}</p>
    <h3 class="fi-name">${p.name}</h3>
    <p class="fi-lede">${p.lede}</p>
    <dl class="fi-specs">${p.hero.map(([n, u, k]) => `<div><dt>${k}</dt><dd><b>${n}</b>${u ? `<small>${u}</small>` : ''}</dd></div>`).join('')}</dl>
    <div class="fi-buy"><span class="fi-price">${C.euro(p.price)}<small>excl. VAT</small></span>
      <div class="fi-btns"><button class="btn btn--red" type="button" data-add="${p.id}">Add to cart<svg class="ico"><use href="#i-plus"/></svg></button>
      <a class="btn btn--line" href="product.html?id=${p.id}">Details<svg class="ico"><use href="#i-arrow"/></svg></a></div></div>`;
  const show = (i, first) => {
    if (i === cur) return; const p = drones[i]; cur = i;
    $$('.ftab', tabsEl).forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    infoEl.setAttribute('aria-labelledby', 'ftab-' + p.id);
    $$('img', imgsEl).forEach((im, k) => im.classList.toggle('is-on', k === i));
    // the big model code rolls to the new one
    codeEl.classList.add('is-out');
    setTimeout(() => { codeEl.textContent = p.code; codeEl.classList.remove('is-out'); }, first ? 0 : 260);
    if (first) { infoEl.innerHTML = infoHTML(p); return; }
    infoEl.classList.add('is-out');
    setTimeout(() => { infoEl.innerHTML = infoHTML(p); infoEl.classList.remove('is-out'); }, 240);
  };
  show(1, true);
  tabsEl.addEventListener('click', e => { const b = e.target.closest('.ftab'); if (b) show(+b.dataset.i); });
  tabsEl.addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const n = (cur + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) + drones.length) % drones.length;
    show(n); $$('.ftab', tabsEl)[n].focus();
  });
  document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) window.KS.added(b.dataset.add); });

  /* ---------- parts grid ---------- */
  $('#parts-grid').innerHTML = C.products.filter(p => p.kind === 'part').map((p, i) => `
    <article class="part rv" style="--d:${i}">
      <a class="part-ph" href="product.html?id=${p.id}"><img src="${p.img[0]}" alt="${p.name}" width="1400" height="1050" loading="lazy"></a>
      <div class="part-txt">
        <div><h3><a href="product.html?id=${p.id}">${p.name}</a></h3><p>${p.tag}</p></div>
        <div class="part-buy"><b>${C.euro(p.price)}</b><button class="add-sq" type="button" data-add="${p.id}" aria-label="Add ${p.name} to cart"><svg class="ico"><use href="#i-plus"/></svg></button></div>
      </div>
    </article>`).join('');
  $$('#parts-grid .rv').forEach(window.KS.observe);

  /* ---------- fleet calculator ---------- */
  const ha = $('#ha'), haOut = $('#ha-out b');
  const crop = window.KS.chips($('[data-group="crop"]'), () => calc());
  const win = window.KS.chips($('[data-group="window"]'), () => calc());
  const RATE = { cereal: 1, corn: .9, vine: .55, orchard: .5 }; // field speed factor
  let kit = [];
  const setFill = () => { const p = (ha.value - ha.min) / (ha.max - ha.min) * 100; ha.style.setProperty('--fill', p + '%'); };
  function calc() {
    const area = +ha.value, f = RATE[crop()], hours = +win();
    haOut.textContent = area.toLocaleString('en-GB');
    setFill();
    // choose sprayers: Titans for big areas, Sprayers otherwise; aim to finish within 2 days
    const k2day = 21 * f * hours, k3day = 40 * f * hours;
    let k3 = 0, k2 = 0;
    if (area > k2day * 2.2) { k3 = Math.max(1, Math.floor(area / (k3day * 2))); const rest = area - k3 * k3day * 2; k2 = rest > 0 ? Math.ceil(rest / (k2day * 2)) : 0; }
    else k2 = Math.max(1, Math.ceil(area / (k2day * 2)));
    const sprayers = k2 + k3;
    const perDay = k2 * k2day + k3 * k3day;
    const days = area / perDay;
    kit = [['k1', 1], ['k2', k2], ['k3', k3], ['power', sprayers * 2], ['station', 1], ['link', Math.max(0, sprayers - 1)]].filter(([, q]) => q > 0);
    $('#calc-list').innerHTML = kit.map(([id, q]) => { const p = C.find(id); return `<li><span class="mq">${q}×</span><span class="mn">${p.name}<small>${p.tag}</small></span><b>${C.euro(p.price * q)}</b></li>`; }).join('');
    $('#calc-total').textContent = C.euro(kit.reduce((s, [id, q]) => s + C.find(id).price * q, 0));
    const d = Math.floor(days), h = Math.round((days - d) * hours);
    $('#calc-days').textContent = days < 1 ? `${Math.max(1, Math.round(days * hours))} h to cover` : `${d} day${d > 1 ? 's' : ''}${h ? ` ${h} h` : ''} to cover`;
  }
  ha.addEventListener('input', calc);
  calc();
  $('#calc-add').addEventListener('click', () => {
    kit.forEach(([id, q]) => window.KS.cart.add(id, q));
    window.KS.toast(`Kit added: ${kit.reduce((s, [, q]) => s + q, 0)} items`);
    setTimeout(window.KS.openCart, 500);
  });

  /* ---------- FAQ accordion (smooth grid-rows) ---------- */
  $$('.acc-q').forEach(q => q.addEventListener('click', () => {
    const open = q.getAttribute('aria-expanded') !== 'true';
    $$('.acc-q').forEach(o => { if (o !== q) { o.setAttribute('aria-expanded', 'false'); o.parentElement.classList.remove('is-open'); } });
    q.setAttribute('aria-expanded', String(open)); q.parentElement.classList.toggle('is-open', open);
  }));

  /* ---------- demo form ---------- */
  const farm = window.KS.chips($('[data-group="farm"]'));
  const form = $('#demo-form'), msg = $('#demo-msg');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    $$('input[required]', form).forEach(i => {
      const bad = !i.value.trim() || (i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value));
      i.closest('.field').classList.toggle('is-bad', bad); if (bad && ok) { ok = false; i.focus(); }
    });
    if (!ok) { msg.textContent = 'Please fill in the highlighted fields.'; msg.className = 'form-msg is-bad'; return; }
    form.classList.add('is-sent');
    msg.className = 'form-msg is-ok';
    msg.textContent = `Booked. We'll call within two working days to fix a date for your ${farm()} farm.`;
    $('button[type="submit"]', form).disabled = true;
  });
  $$('input', form).forEach(i => i.addEventListener('input', () => i.closest('.field').classList.remove('is-bad')));

  /* ---------- field lens ---------- */
  const stage = $('#lens-stage'), G = window.FIELD_GRID;
  if (!stage || !G) return;
  const IW = 1600, IH = 1199;
  const zoneEl = $('#ro-zone'), stressEl = $('#ro-stress'), doseEl = $('#ro-dose'), noteEl = $('#ro-note'), barEl = $('#ro-bar');
  const tagZone = $('#lt-zone'), tagVal = $('#lt-val'), fullBtn = $('#lens-full');
  const cols = 'ABCDEFGHJKLMNPQR';
  let W = 1, H = 1, ox = 0, oy = 0, dw = 1, dh = 1, x = .5, y = .5, tx = .5, ty = .5, r = 0, tr = 0, last = '', idleT = 0, pointerIn = false, full = false, running = false, drifting = false, t0 = 0;
  const measure = () => {
    const b = stage.getBoundingClientRect(); W = b.width; H = b.height;
    const s = Math.max(W / IW, H / IH); dw = IW * s; dh = IH * s; ox = (W - dw) / 2; oy = (H - dh) / 2; // object-fit: cover
    tr = full ? Math.hypot(W, H) : (innerWidth <= 600 ? 86 : Math.min(150, Math.max(96, Math.min(W, H) * .2)));
  };
  const readout = () => {
    const u = Math.min(1, Math.max(0, (x * W - ox) / dw)), v = Math.min(1, Math.max(0, (y * H - oy) / dh));
    const s = G.v[Math.round(v * (G.h - 1))][Math.round(u * (G.w - 1))];
    const zone = cols[Math.min(15, Math.floor(u * 16))] + '-' + String(Math.min(12, Math.floor(v * 12) + 1)).padStart(2, '0');
    const key = zone + s; if (key === last) return; last = key;
    const dose = Math.max(-30, Math.round((s - 45) * .6));
    zoneEl.textContent = zone; tagZone.textContent = zone;
    stressEl.textContent = s; tagVal.textContent = s + '%';
    doseEl.textContent = (dose > 0 ? '+' : '') + dose;
    noteEl.textContent = s >= 60 ? 'Spot-spray this zone' : s >= 40 ? 'Watch · light dose' : 'Healthy · skip';
    barEl.style.transform = `scaleX(${(s / 100).toFixed(3)})`;
  };
  const frame = () => {
    const k = reduce ? 1 : .16;
    x += (tx - x) * k; y += (ty - y) * k; r += (tr - r) * (reduce ? 1 : .12);
    stage.style.setProperty('--x', (x * 100).toFixed(2) + '%');
    stage.style.setProperty('--y', (y * 100).toFixed(2) + '%');
    stage.style.setProperty('--r', r.toFixed(1) + 'px');
    readout();
    if (drifting || Math.abs(tx - x) > .0005 || Math.abs(ty - y) > .0005 || Math.abs(tr - r) > .3) requestAnimationFrame(frame); else running = false;
  };
  const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  const drift = now => { if (!drifting) return; const t = (now - t0) / 1000; tx = .5 + Math.sin(t * .35) * .32; ty = .5 + Math.sin(t * .7) * .26; requestAnimationFrame(drift); };
  const startDrift = () => { if (reduce || full || drifting) return; drifting = true; t0 = performance.now() - 2000; requestAnimationFrame(drift); kick(); };
  const stopDrift = () => { drifting = false; };
  const local = e => { const b = stage.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), Math.min(1, Math.max(0, (e.clientY - b.top) / b.height))]; };
  stage.addEventListener('pointermove', e => { stopDrift(); pointerIn = true; stage.classList.add('was-used'); [tx, ty] = local(e); clearTimeout(idleT); kick(); });
  stage.addEventListener('pointerdown', e => { stopDrift(); stage.classList.add('was-used'); [tx, ty] = local(e); kick(); });
  stage.addEventListener('pointerleave', () => { pointerIn = false; clearTimeout(idleT); idleT = setTimeout(startDrift, 2500); });
  fullBtn.addEventListener('click', () => {
    full = !full; fullBtn.setAttribute('aria-pressed', String(full));
    $('span', fullBtn).textContent = full ? 'Back to lens' : 'Full scan';
    stage.classList.toggle('is-full', full);
    if (full) stopDrift(); else if (!pointerIn) idleT = setTimeout(startDrift, 1200);
    measure(); kick();
  });
  new ResizeObserver(() => { measure(); kick(); }).observe(stage);
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { measure(); if (!pointerIn) startDrift(); kick(); } else stopDrift(); }, { threshold: .2 }).observe(stage);
  measure(); r = tr; kick();
})();
