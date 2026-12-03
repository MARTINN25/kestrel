/* KESTREL — product page */
(() => {
  const { $, $$, reduce, C } = window.KS;
  const id = new URLSearchParams(location.search).get('id');
  const p = C.find(id) || C.find('k2');
  document.title = `${p.name} — KESTREL`;
  const md = document.querySelector('meta[name="description"]'); if (md) md.content = `${p.name}: ${p.tag}. ${p.lede}`;

  $('#crumb-cat').textContent = p.kind === 'drone' ? 'Fleet' : 'Parts & power';
  $('#crumb-cat').href = p.kind === 'drone' ? 'index.html#fleet' : 'index.html#parts';
  $('#crumb-name').textContent = p.name;
  $('#pp-tag').textContent = p.tag;
  $('#pp-name').textContent = p.name;
  $('#pp-lede').textContent = p.lede;
  $('#pp-price').textContent = C.euro(p.price);
  $('#pp-hero').innerHTML = p.hero.map(([n, u, k]) => `<div><dt>${k}</dt><dd><b>${n}</b>${u ? `<small>${u}</small>` : ''}</dd></div>`).join('');
  $('#pp-box').innerHTML = p.box.map(x => `<li>${x}</li>`).join('');
  $('#pp-specs').innerHTML = p.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  const fr = C.delivery.freight;
  $('#pp-ship').textContent = p.price >= fr.freeOver ? 'Free freight to your farm' : `Freight ${C.euro(fr.price)} · free over ${C.euro(fr.freeOver)}`;

  /* gallery with inspect-zoom */
  const main = $('#pp-main'), thumbs = $('#pp-thumbs');
  main.innerHTML = p.img.map((src, i) => `<img src="${src}" alt="${p.name}, photo ${i + 1}" width="1400" height="1050" class="${i ? '' : 'is-on'}">`).join('') + `<span class="pp-code" aria-hidden="true">${p.code}</span>`;
  thumbs.innerHTML = p.img.length > 1 ? p.img.map((src, i) => `<button type="button" role="tab" aria-selected="${!i}" aria-label="Photo ${i + 1}"><img src="${src}" alt="" width="1400" height="1050"></button>`).join('') : '';
  thumbs.hidden = p.img.length < 2;
  let curImg = 0;
  const showImg = i => {
    curImg = i;
    $$('img', main).forEach((im, k) => im.classList.toggle('is-on', k === i));
    $$('button', thumbs).forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
  };
  thumbs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showImg($$('button', thumbs).indexOf(b)); });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    main.addEventListener('pointermove', e => {
      const r = main.getBoundingClientRect();
      main.style.setProperty('--ox', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      main.style.setProperty('--oy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      main.classList.add('is-zoom');
    });
    main.addEventListener('pointerleave', () => main.classList.remove('is-zoom'));
  }
  // swipe between photos on touch
  let sx = null;
  main.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  main.addEventListener('touchend', e => {
    if (sx === null || p.img.length < 2) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 40) showImg((curImg + (dx < 0 ? 1 : -1) + p.img.length) % p.img.length);
  });

  /* quantity + add */
  let q = 1;
  const qv = $('#q-val');
  $('#q-minus').addEventListener('click', () => { q = Math.max(1, q - 1); qv.textContent = q; });
  $('#q-plus').addEventListener('click', () => { q = Math.min(20, q + 1); qv.textContent = q; });
  const addBtn = $('#pp-add');
  addBtn.addEventListener('click', () => {
    window.KS.added(p.id, q);
    addBtn.classList.add('is-done');
    addBtn.innerHTML = 'Added<svg class="ico"><use href="#i-check"/></svg>';
    setTimeout(() => { addBtn.classList.remove('is-done'); addBtn.innerHTML = 'Add to cart<svg class="ico"><use href="#i-plus"/></svg>'; }, 1800);
  });
  $('#pp-buy').addEventListener('click', e => {
    e.preventDefault();
    window.KS.cart.add(p.id, q);
    location.href = 'checkout.html';
  });

  /* related */
  const rel = C.products.filter(x => x.id !== p.id).sort((a, b) => (a.kind === p.kind) - (b.kind === p.kind)).slice(0, 4);
  $('#rel-grid').innerHTML = rel.map((x, i) => `
    <article class="part part--dark rv" style="--d:${i}">
      <a class="part-ph" href="product.html?id=${x.id}"><img src="${x.img[0]}" alt="${x.name}" width="1400" height="1050" loading="lazy"></a>
      <div class="part-txt"><div><h3><a href="product.html?id=${x.id}">${x.name}</a></h3><p>${x.tag}</p></div>
        <div class="part-buy"><b>${C.euro(x.price)}</b><button class="add-sq" type="button" data-add="${x.id}" aria-label="Add ${x.name} to cart"><svg class="ico"><use href="#i-plus"/></svg></button></div></div>
    </article>`).join('');
  $$('#rel-grid .rv').forEach(window.KS.observe);
  document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) window.KS.added(b.dataset.add); });
})();
