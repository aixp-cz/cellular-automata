'use strict';
(() => {
  const F = ReadingFigures, C = Automata;
  const data = JSON.parse(document.getElementById('reader-data').textContent);
  const $ = s => document.querySelector(s);
  let seed = 4, rule = 90, ringTime = 0, triplet = 6, compareTime = 0, orderTime = 0;
  const players = new Map();
  function stop(id) {
    const timer = players.get(id);
    if (timer) clearInterval(timer);
    players.delete(id);
    const button = $(`[data-play="${id}"]`);
    if (button) button.textContent = 'Spustit animaci';
  }
  const stopAll = () => [...players.keys()].forEach(stop);
  const ringRender = () => {
    const x = C.trajectory(seed, 5, rule, ringTime)[ringTime];
    $('[data-ring-picture]').innerHTML = F.ring(x);
    $('[data-ring-time]').textContent = ringTime;
    $('[data-ring-state]').textContent = F.bits(x, 5);
    $('[data-ring-formula]').textContent = rule === 90 ? 'Pravidlo 90: každý porovná oba sousedy.' : 'Pravidlo 150: každý spočítá lichost celé trojice.';
    document.querySelectorAll('[data-seed]').forEach(b => { const v = (seed >>> Number(b.dataset.seed)) & 1; b.textContent = v; b.setAttribute('aria-pressed', Boolean(v)); });
  };
  const compareRender = () => {
    $('#compare-time').value = compareTime;
    $('[data-compare-time]').textContent = compareTime;
    [16,17].forEach(n => { $(`[data-grid="${n}"]`).innerHTML = F.grid(n, compareTime); $(`[data-entropy="${n}"]`).textContent = compareTime === 0 ? n : n === 16 ? 16 - 2 * compareTime : 16; });
  };
  const orderRender = () => {
    const p = data.order[orderTime];
    $('#order-time').value = orderTime;
    $('[data-order-time]').textContent = orderTime;
    $('[data-order-memory]').textContent = p.entropy;
    $('[data-order-size]').textContent = p.minimumOrder === null ? 'žádná' : p.minimumOrder;
    $('[data-order-mask]').innerHTML = F.lamps(p.mask, 16, true);
    $('[data-order-question]').textContent = p.minimumOrder === null ? 'Nezůstala žádná netriviální čitelná XOR otázka o počátku.' : 'Vybrané pozice určují jednu nejkratší čitelnou otázku: je na nich lichý počet původních jedniček?';
  };
  const actions = {
    ring: { step() { ringTime++; ringRender(); }, reset() { ringTime = 0; ringRender(); }, end: () => ringTime >= 32 },
    compare: { step() { compareTime++; compareRender(); }, reset() { compareTime = 0; compareRender(); }, end: () => compareTime >= 8 },
    order: { step() { orderTime++; orderRender(); }, reset() { orderTime = 0; orderRender(); }, end: () => orderTime >= 8 }
  };
  function step(id) { const a = actions[id]; if (a.end()) a.reset(); else a.step(); if (a.end()) stop(id); }
  document.querySelectorAll('.demo button,.demo input').forEach(e => { e.disabled = false; });
  document.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.play;
    if (players.has(id)) { stop(id); return; }
    stopAll();
    if (actions[id].end()) actions[id].reset();
    b.textContent = 'Pozastavit animaci';
    players.set(id, setInterval(() => step(id), 1000));
  }));
  document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => { stopAll(); step(b.dataset.step); }));
  document.querySelectorAll('[data-reset]').forEach(b => b.addEventListener('click', () => { stopAll(); actions[b.dataset.reset].reset(); }));
  document.querySelectorAll('[data-seed]').forEach(b => b.addEventListener('click', () => { stop('ring'); seed ^= 1 << Number(b.dataset.seed); ringTime = 0; ringRender(); }));
  document.querySelectorAll('[name=ring-rule]').forEach(e => e.addEventListener('change', () => { stop('ring'); rule = Number(e.value); ringTime = 0; ringRender(); }));
  function tripletRender() {
    $('[data-triplet-word]').textContent = triplet.toString(2).padStart(3, '0');
    document.querySelectorAll('[data-triplet-index]').forEach(e => { e.textContent = triplet; });
    document.querySelectorAll('[data-triplet]').forEach(b => { const v = (triplet >>> Number(b.dataset.triplet)) & 1; b.querySelector('strong').textContent = v; b.setAttribute('aria-pressed', Boolean(v)); });
    [90,150].forEach(r => { $(`[data-triplet-output="${r}"]`).textContent = (r >>> triplet) & 1; $(`[data-word="${r}"]`).querySelectorAll(':scope > span').forEach((b,i) => b.classList.toggle('active', 7-i === triplet)); });
  }
  document.querySelectorAll('[data-triplet]').forEach(b => b.addEventListener('click', () => { triplet ^= 1 << Number(b.dataset.triplet); tripletRender(); }));
  $('#compare-time').addEventListener('input', e => { stop('compare'); compareTime = Number(e.target.value); compareRender(); });
  $('#order-time').addEventListener('input', e => { stop('order'); orderTime = Number(e.target.value); orderRender(); });
  $('#witness-bit').addEventListener('change', e => {
    const known = e.target.checked;
    const actual = C.pasts(90, 5, 1, 10, { mask: known ? 1 : 0, value: 0 });
    $('[data-past-count]').textContent = actual.total;
    $('[data-past="27"]').classList.toggle('ruled-out', known);
    $('[data-past="27"]').setAttribute('aria-label', known ? 'Minulost B je vyloučena svědectvím' : 'Minulost B je možná');
    $('[data-witness-note]').textContent = known ? '· svědectví vybralo minulost A' : '· celá přítomnost je nerozliší';
  });
  $('#prior-p').addEventListener('input', e => {
    const p = Number(e.target.value) / 100, point = data.prior[Number(e.target.value)];
    $('[data-prior-p]').textContent = F.fmt(p, 2);
    $('[data-prior-accuracy]').textContent = F.fmt(100 * point.mapAccuracy, 4) + ' %';
    $('[data-prior-uncertainty]').textContent = F.fmt(point.pastUncertainty, 4);
    $('[data-prior-chart]').innerHTML = F.priorChart(data.prior, p);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAll(); });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (!entry.isIntersecting) stop(entry.target.dataset.demo); }));
    document.querySelectorAll('[data-demo]').forEach(e => observer.observe(e));
  }
})();
