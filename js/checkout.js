/* KESTREL — checkout ("flight plan"), demo only */
(() => {
  const { $, $$, reduce, C } = window.KS;
  const cart = window.KS.cart;
  const grid = $('#co-grid'), empty = $('#co-empty');

  const radio = group => {
    const el = $(`[data-group="${group}"]`);
    $$('.opt', el).forEach(o => o.addEventListener('click', () => {
      $$('.opt', el).forEach(x => x.setAttribute('aria-checked', String(x === o))); update();
    }));
    el.addEventListener('keydown', e => {
      if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      const opts = $$('.opt', el), i = opts.findIndex(o => o.getAttribute('aria-checked') === 'true');
      const n = opts[(i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) + opts.length) % opts.length];
      n.click(); n.focus();
    });
    return () => $('[aria-checked="true"]', el).dataset.v;
  };
  const ship = radio('ship'), pay = radio('pay');
  const country = window.KS.chips($('[data-group="country"]'), () => update());
  const sw = id => { const b = $('#' + id); b.addEventListener('click', () => { b.setAttribute('aria-checked', String(b.getAttribute('aria-checked') !== 'true')); update(); }); return () => b.getAttribute('aria-checked') === 'true'; };
  const biz = sw('biz'), training = sw('training'), agree = sw('agree');

  const money = C.euro;
  let totals = {};
  function update() {
    if (!cart.items.length) { grid.hidden = true; empty.hidden = false; return; }
    grid.hidden = false; empty.hidden = true;
    $('#sum-list').innerHTML = cart.items.map(i => {
      const p = C.find(i.id); if (!p) return '';
      return `<li data-id="${p.id}"><span class="sum-ph"><img src="${p.img[0]}" alt="" width="1400" height="1050"></span>
        <span class="sum-n"><b>${p.name}</b><span class="qty"><button type="button" data-q="-1" aria-label="Fewer ${p.name}"><svg class="ico"><use href="#i-minus"/></svg></button><span>${i.qty}</span><button type="button" data-q="1" aria-label="More ${p.name}"><svg class="ico"><use href="#i-plus"/></svg></button></span></span>
        <b class="sum-p">${money(p.price * i.qty)}</b></li>`;
    }).join('');
    const sub = cart.subtotal();
    const fr = C.delivery.freight;
    const freight = sub >= fr.freeOver ? 0 : fr.price;
    $('#ship-price').textContent = freight ? money(freight) : 'Free';
    const shipCost = ship() === 'freight' ? freight : 0;
    const tr = training() ? 690 : 0;
    const vat = Math.round((sub + shipCost + tr) * C.vat);
    const total = sub + shipCost + tr + vat;
    totals = { sub, shipCost, tr, vat, total };
    $('#sum-sub').textContent = money(sub);
    $('#sum-ship').textContent = shipCost ? money(shipCost) : 'Free';
    $('#sum-tr-row').hidden = !tr;
    $('#sum-vat').textContent = money(vat);
    $('#sum-total').textContent = money(total);
    $('#addr').classList.toggle('is-off', ship() === 'pickup');
    $$('#addr input').forEach(i => { i.required = ship() !== 'pickup'; });
    $('#biz-fields').hidden = !biz();
    const lease = Math.round(total * 1.06 / 36);
    $('#lease-note').textContent = `36 × ${money(lease)}`;
    const lp = $('#sum-lease'); lp.hidden = pay() !== 'lease'; lp.textContent = `Leasing: 36 monthly payments of ${money(lease)}, service included.`;
    const notes = {
      card: 'After you place the order you\'d pay on a secure card page. In this demo nothing is charged.',
      bank: 'You\'ll get our bank details by email. The order ships when the transfer arrives.',
      invoice: 'Invoice with 30 days to pay. Available for businesses with a VAT ID.',
      lease: 'Our leasing partner sends the contract to sign online. Service is included for the full term.'
    };
    $('#pay-note').textContent = notes[pay()];
    $('[data-v="invoice"]').classList.toggle('is-dim', !biz());
  }
  $('#sum-list').addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    const id = b.closest('li').dataset.id, it = cart.items.find(i => i.id === id);
    cart.setQty(id, it.qty + +b.dataset.q);
  });
  document.addEventListener('cart:change', update);

  /* validation */
  const form = $('#co-form'), msg = $('#co-msg');
  const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const check = i => {
    let bad = i.required && !i.value.trim();
    if (!bad && i.type === 'email') bad = !isEmail(i.value);
    if (!bad && i.type === 'tel') bad = i.value.replace(/\D/g, '').length < 7;
    if (!bad && i.id === 'a-zip' && i.required) bad = !/^\d{4,5}$/.test(i.value.trim());
    i.closest('.field').classList.toggle('is-bad', bad);
    return !bad;
  };
  $$('input', form).forEach(i => { i.addEventListener('blur', () => { if (i.value) check(i); }); i.addEventListener('input', () => i.closest('.field').classList.remove('is-bad')); });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const inputs = $$('input', form).filter(i => i.offsetParent !== null);
    const bad = inputs.filter(i => !check(i));
    let err = '';
    if (bad.length) err = 'Please check the highlighted fields.';
    else if (pay() === 'invoice' && (!biz() || !$('#c-vat').value.trim())) err = 'Invoice needs a business order with a VAT ID.';
    else if (!agree()) err = 'Please accept the terms of sale to place the order.';
    if (err) {
      msg.textContent = err; msg.className = 'form-msg is-bad';
      const target = bad[0] || (err.includes('VAT') ? $('#biz') : $('#agree'));
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      setTimeout(() => target.focus({ preventScroll: true }), reduce ? 0 : 400);
      return;
    }
    msg.textContent = '';
    place();
  });

  function place() {
    const no = 'KS-' + String(Date.now()).slice(-5);
    const items = cart.items.map(i => ({ ...i }));
    const hasDrone = items.some(i => C.find(i.id).kind === 'drone');
    const name = $('#c-first').value.trim();
    try { localStorage.setItem('kestrel-last-order', JSON.stringify({ no, items, totals, at: new Date().toISOString() })); } catch (e) {}
    cart.clear();
    const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
    const steps = hasDrone
      ? [['Assembly', 'Your drones are built and calibrated in Vienna', day(1)], ['Test flight', 'Every unit flies 20 minutes before it ships', day(2)], [ship() === 'pickup' ? 'Pick-up' : 'Freight', ship() === 'pickup' ? 'Collect at our Vienna hub' : 'Delivered to your farm on a pallet', day(5)], ['Training', 'A pilot trains your team on your own field', day(7)]]
      : [['Packed', 'Parts leave Vienna the same day', day(0)], [ship() === 'pickup' ? 'Pick-up' : 'In transit', ship() === 'pickup' ? 'Ready at our Vienna hub' : 'Tracked parcel to your farm', day(1)], ['Delivered', 'Usually within 48 hours', day(2)]];
    $('#done-no').textContent = no;
    $('#done-lede').textContent = `Thanks, ${name}. ${money(totals.total)} · confirmation sent to ${$('#c-email').value.trim()}.`;
    $('#track').innerHTML = steps.map(([t, d, when], i) => `<li style="--i:${i}"><span class="tr-dot"></span><b>${t}</b><span>${d}</span><em>${when}</em></li>`).join('');
    grid.hidden = true; $('.co-head').hidden = true;
    const done = $('#done'); done.hidden = false;
    requestAnimationFrame(() => setTimeout(() => done.classList.add('is-in'), 30));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  update();
})();
