(function () {
  'use strict';
  const C = window.Automata;
  const R = window.RetentionRelations;
  const dataset = JSON.parse(document.getElementById('data-source').textContent);
  const $ = id => document.getElementById(id);
  const nf = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 3 });
  const whole = new Intl.NumberFormat('cs-CZ');
  const bits = (x, n) => Array.from({ length: n }, (_, i) => (x >>> i) & 1).join('');
  const state = { rule: 90, n: 17, t: 8, initial: 0x12dad, witness: false };
  const cache = new Map([...dataset.rules, ...dataset.cases].map(entry => [`${entry.rule}:${entry.n}`, entry]));
  let current = null, comparison = null, history = [], renderEpoch = 0, pastEpoch = 0, pastTimer = 0;
  let pastRunning = false, latestPast = null, randomState = 0x0badcafe;

  const source = $('core-source').textContent + '\n' + $('relations-source').textContent + `\nself.onmessage = function(event) {
    const {id, kind, args} = event.data;
    try {
      const result = kind === 'analyze' ? Automata.analyze(args.rule, args.n, 32, {observables:[1,3]})
        : Automata.pasts(args.rule, args.n, args.t, args.future, {mask:args.mask, value:args.value, limit:8});
      if(kind !== 'analyze') {
        result.relations = RetentionRelations.space(Automata.evolvedMap(args.rule,args.n,args.t),args.n);
        result.spectrum = RetentionRelations.spectrum(result.relations);
      }
      self.postMessage({id, result});
    } catch(error) { self.postMessage({id, error:error.message}); }
  };`;
  let worker = null, nextRequest = 0;
  const pending = new Map();
  try {
    const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
    worker = new Worker(url);
    URL.revokeObjectURL(url);
    worker.onmessage = event => {
      const { id, result, error } = event.data;
      const request = pending.get(id);
      if (!request) return;
      pending.delete(id);
      if (error) request.reject(new Error(error)); else request.resolve(result);
    };
    worker.onerror = event => {
      for (const request of pending.values()) request.reject(new Error(event.message || 'Výpočetní vlákno selhalo.'));
      pending.clear();
      worker.terminate();
      worker = null;
    };
  } catch (_) { worker = null; }

  async function calculate(kind, args) {
    if (!worker) {
      await new Promise(resolve => requestAnimationFrame(resolve));
      if (kind === 'analyze') return C.analyze(args.rule, args.n, 32, { observables: [1, 3] });
      const result = C.pasts(args.rule, args.n, args.t, args.future, { mask: args.mask, value: args.value, limit: 8 });
      result.relations = R.space(C.evolvedMap(args.rule, args.n, args.t), args.n);
      result.spectrum = R.spectrum(result.relations);
      return result;
    }
    const id = ++nextRequest;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      worker.postMessage({ id, kind, args });
    });
  }
  async function analysis(rule, n) {
    const key = `${rule}:${n}`;
    if (!cache.has(key)) cache.set(key, await calculate('analyze', { rule, n }));
    return cache.get(key);
  }
  function comparisonLength() {
    if (state.rule === 90) return state.n === 17 ? 16 : state.n + 1;
    if (state.rule === 150) return state.n % 3 ? state.n - state.n % 3 : state.n + 1;
    return null;
  }
  function showError(message) {
    $('error').textContent = message;
    $('error').hidden = !message;
  }
  function updateTruth() {
    $('truth').replaceChildren();
    for (let pattern = 7; pattern >= 0; pattern--) {
      const item = document.createElement('span');
      item.className = 'truth-item';
      item.setAttribute('role', 'img');
      const input = document.createElement('span');
      input.className = 'truth-input';
      input.textContent = pattern.toString(2).padStart(3, '0');
      const output = document.createElement('span');
      const on = (state.rule >>> pattern) & 1;
      item.setAttribute('aria-label', `${pattern.toString(2).padStart(3, '0')} → ${on}`);
      input.setAttribute('aria-hidden', 'true');
      output.className = `truth-output${on ? ' on' : ''}`;
      output.setAttribute('aria-hidden', 'true');
      item.append(input, output);
      $('truth').append(item);
    }
  }
  function updateSeed() {
    const children = [...$('seed').children];
    if (children.length !== state.n) {
      $('seed').replaceChildren();
      for (let i = 0; i < state.n; i++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.addEventListener('click', () => { state.initial ^= 1 << i; updateTrajectory(); requestPasts(); });
        $('seed').append(b);
      }
    }
    [...$('seed').children].forEach((button, i) => {
      const value = (state.initial >>> i) & 1;
      button.textContent = value;
      button.setAttribute('aria-pressed', String(Boolean(value)));
      button.setAttribute('aria-label', `Počáteční buňka ${i + 1}: ${value}; přepnout`);
    });
    $('seed-code').textContent = bits(state.initial, state.n);
    $('witness-value').textContent = state.initial & 1;
  }
  function updateTrajectory() {
    updateSeed();
    history = C.trajectory(state.initial, state.n, state.rule, 32);
    $('world-label').textContent = `r${state.rule} / n${state.n}`;
    const canvas = $('trajectory'), ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = '#f4f1e9'; ctx.fillRect(0, 0, w, h);
    const left = 46, top = 35, dx = (w - 72) / state.n, dy = (h - 62) / 33;
    ctx.font = '12px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillStyle = '#576b69'; ctx.fillText('t', 18, 21);
    for (let i = 0; i < state.n; i++) {
      ctx.fillText(String(i + 1), left + dx * (i + .5), 21);
    }
    for (let t = 0; t <= 32; t++) {
      if (t === state.t) {
        ctx.fillStyle = '#ecd2bf'; ctx.fillRect(2, top + t * dy - 2, w - 4, dy + 3);
      }
      if (t % 4 === 0 || t === state.t) {
        ctx.fillStyle = t === state.t ? '#ae4228' : '#576b69';
        ctx.fillText(String(t), 19, top + (t + .76) * dy);
      }
      for (let i = 0; i < state.n; i++) {
        const on = (history[t] >>> i) & 1;
        ctx.fillStyle = on ? (t === state.t ? '#ae4228' : t > state.t ? '#79918b' : '#172c2d') : (t > state.t ? '#e4e8dd' : '#dbe1d5');
        ctx.fillRect(left + i * dx + 1, top + t * dy + 1, dx - 2, dy - 2);
      }
    }
    canvas.setAttribute('aria-label', `Jedna historie pravidla ${state.rule} na ${state.n} buňkách, počátek ${bits(state.initial, state.n)}, vybraný čas ${state.t}. Úplné řádky jsou v tabulce pod obrázkem.`);
    const tbody = $('trajectory-table').tBodies[0];
    tbody.replaceChildren();
    history.forEach((x, t) => {
      const row = tbody.insertRow();
      row.insertCell().textContent = t;
      row.insertCell().textContent = bits(x, state.n);
    });
  }
  function svgEl(name, attrs, text) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attrs || {})) el.setAttribute(key, value);
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function drawChart() {
    const svg = $('entropy-chart');
    while (svg.children.length > 2) svg.lastElementChild.remove();
    if (!current) return;
    const max = Math.max(state.n, comparison?.n || 0), x = t => 42 + t / 32 * 568, y = v => 212 - v / max * 170;
    for (let fraction = 0; fraction <= 4; fraction++) {
      const value = max * fraction / 4;
      svg.append(svgEl('line', { x1: 42, y1: y(value), x2: 610, y2: y(value), stroke: '#d9ded3', 'stroke-width': 1 }));
      svg.append(svgEl('text', { x: 30, y: y(value) + 4, fill: '#576b69', 'font-size': 10, 'text-anchor': 'end' }, nf.format(value)));
    }
    for (const t of [0, 8, 16, 24, 32]) svg.append(svgEl('text', { x: x(t), y: 233, fill: '#576b69', 'font-size': 10, 'text-anchor': 'middle' }, t));
    svg.append(svgEl('text', { x: 42, y: 13, fill: '#576b69', 'font-size': 10 }, 'H [bit]'));
    svg.append(svgEl('text', { x: 610, y: 253, fill: '#576b69', 'font-size': 10, 'text-anchor': 'end' }, 'čas →'));
    function line(entry, color, dash) {
      const points = entry.series.map(p => `${x(p.t)},${y(p.entropy)}`).join(' ');
      svg.append(svgEl('polyline', { points, fill: 'none', stroke: color, 'stroke-width': 2.5, ...(dash ? { 'stroke-dasharray': '5 4' } : {}) }));
    }
    if (comparison) line(comparison, '#27676c', true);
    line(current, '#ae4228', false);
    svg.append(svgEl('line', { x1: x(state.t), y1: 28, x2: x(state.t), y2: 214, stroke: '#8e9b8d', 'stroke-width': 1, 'stroke-dasharray': '3 4' }));
    svg.append(svgEl('circle', { cx: x(state.t), cy: y(current.series[state.t].entropy), r: 4, fill: '#ae4228' }));
    const p = current.series[state.t];
    $('entropy-desc').textContent = `Pravidlo ${state.rule}, délka ${state.n}. Na začátku ${state.n} bitů; v čase ${state.t} zbývá ${nf.format(p.entropy)} bitů. ${comparison ? `Přerušovaná křivka ukazuje délku ${comparison.n}.` : ''}`;
    $('chart-caption').textContent = `Plná křivka: ${state.n} buněk. ${comparison ? `Přerušovaná: ${comparison.n} buněk, stejné pravidlo. ` : ''}H(Xₜ) v bitech; hodnoty jsou i v tabulce. Výřez 0–32 kroků: zapomínání může pokračovat.`;
  }
  function updateMeasurements() {
    if (!current) return;
    const point = current.series[state.t];
    $('retained').textContent = nf.format(point.entropy);
    $('retained-detail').textContent = `z ${state.n} počátečních bitů · krok ${state.t}`;
    $('lost').textContent = nf.format(state.n - point.entropy);
    $('support').textContent = whole.format(point.support);
    $('support-detail').textContent = `z ${whole.format(2 ** state.n)}`;
    $('bit-memory').value = point.memory[0];
    $('xor-memory').value = point.memory[1];
    $('bit-value').textContent = `${nf.format(point.memory[0])} bit`;
    $('xor-value').textContent = `${nf.format(point.memory[1])} bit`;
    drawChart();
    const tbody = $('entropy-table').tBodies[0];
    tbody.replaceChildren();
    current.series.forEach(p => {
      const row = tbody.insertRow();
      [p.t, nf.format(p.entropy), whole.format(p.support), nf.format(p.memory[0]), nf.format(p.memory[1])].forEach(v => { row.insertCell().textContent = v; });
    });
  }
  function requestPasts() {
    const epoch = ++pastEpoch;
    latestPast = { epoch, rule: state.rule, n: state.n, t: state.t, future: history[state.t], mask: state.witness ? 1 : 0, value: state.initial & 1, initial: state.initial };
    clearTimeout(pastTimer);
    $('past-count').textContent = '…';
    $('past-list').replaceChildren();
    $('past-explanation').textContent = 'Hledám počátky slučitelné s tímto stavem…';
    $('known-bits').textContent = '—';
    $('past-more').textContent = '';
    $('relation-dimension').textContent = '—'; $('relation-order').textContent = '—';
    $('relation-explanation').textContent = 'Počítám všechny otázky pro tento svět a čas…';
    $('relation-basis').replaceChildren(); $('relation-table').tBodies[0].replaceChildren();
    while ($('relation-chart').children.length > 2) $('relation-chart').lastElementChild.remove();
    pastTimer = setTimeout(processPasts, 65);
  }
  async function processPasts() {
    if (pastRunning || !latestPast) return;
    const args = latestPast;
    pastRunning = true;
    try {
      const result = await calculate('pasts', args);
      if (args.epoch === pastEpoch) renderPasts(result, args);
    } catch (error) { showError(error.message); }
    finally {
      pastRunning = false;
      if (latestPast && latestPast.epoch !== args.epoch) processPasts();
    }
  }
  function renderPasts(result, args) {
    $('past-count').textContent = whole.format(result.total);
    $('past-caption').textContent = args.mask ? 'počátků slučitelných s přítomností i prozrazeným bitem' : 'možných počátků pro tento konkrétní stav';
    let explanation = result.total === 1 ? 'Minulost tohoto stavu je jednoznačná.' : `Pravidlo i přítomnost známe přesně. Přesto zůstává ${whole.format(result.total)} různých minulostí.`;
    if (args.rule === 90 && args.n % 2 && args.t > 0) {
      explanation = args.mask ? 'Jeden bit zvenčí rozhodl mezi dvěma komplementárními minulostmi. Teď znáte celý počátek.' : 'Obě minulosti se liší v každé buňce. Neznáte žádný původní bit, ale všechny vzájemné XOR ano.';
    }
    $('past-explanation').textContent = explanation;
    $('past-list').replaceChildren();
    result.examples.forEach(x => {
      const row = document.createElement('div'), code = document.createElement('code');
      code.textContent = bits(x, args.n); row.append(code);
      if (x === args.initial) { const badge = document.createElement('span'); badge.className = 'badge'; badge.textContent = 'VÁŠ POČÁTEK'; row.append(badge); }
      $('past-list').append(row);
    });
    $('past-more').textContent = result.total > result.examples.length ? `Zobrazeno ${result.examples.length} z ${whole.format(result.total)} možností, v číselném pořadí.` : '';
    $('known-bits').textContent = result.knownBits ? result.knownBits.map(v => v === null ? '?' : v).join('') : 'žádná slučitelná minulost';
    renderRelations(result.relations, result.spectrum, args);
  }
  function renderRelations(space, spectrum, args) {
    $('relation-dimension').textContent = space.dimension;
    $('relation-order').textContent = spectrum.minimumOrder === null ? 'žádná' : spectrum.minimumOrder;
    const svg = $('relation-chart'), dx = 280 / args.n, start = 40;
    let pairs = 0;
    for (let i = 0; i < args.n; i++) {
      svg.append(svgEl('text', { x: start + (i + .5) * dx, y: 28, fill: '#576b69', 'font-size': 9, 'text-anchor': 'middle' }, i + 1));
      svg.append(svgEl('text', { x: 27, y: start + (i + .7) * dx, fill: '#576b69', 'font-size': 9, 'text-anchor': 'end' }, i + 1));
      for (let j = 0; j < args.n; j++) {
        const known = i !== j && R.contains(space, (1 << i) | (1 << j));
        if (known && i < j) pairs++;
        svg.append(svgEl('rect', { x: start + i * dx + 1, y: start + j * dx + 1, width: dx - 2, height: dx - 2, fill: i === j ? '#cdd2c8' : known ? '#27676c' : '#eef0e7' }));
      }
    }
    const totalPairs = args.n * (args.n - 1) / 2;
    $('relation-description').textContent = `Pravidlo ${args.rule}, ${args.n} buněk, čas ${args.t}. Z ${totalPairs} různých dvojic je ${pairs} dokonale čitelných. Nezávislých čitelných parit je ${space.dimension}; nejmenší otázka má ${spectrum.minimumOrder ?? 'žádné'} buňky.`;
    $('relation-caption').textContent = `${pairs} z ${totalPairs} dvojic je dokonale čitelných. Tmavý bod: XOR této dvojice lze vždy určit. U světlých bodů může zůstat částečná informace. Šedá diagonála se nepočítá.`;
    const nQuestions = whole.format(spectrum.nonconstantQuestions);
    $('relation-explanation').textContent = space.dimension ? `${space.dimension} nezávislých paritních odpovědí dohromady dává ${nQuestions} nekonstantních čitelných otázek. ${spectrum.minimumOrder > 2 ? 'Žádný jednotlivý bit ani XOR dvojice nestačí: paměť žije ve vztazích vyššího řádu.' : ''}` : 'Neexistuje žádná nekonstantní původní parita, kterou by šlo vždy bez chyby určit. To neznamená, že se ztratila veškerá informace: mohou zůstávat nelineární vztahy nebo částečně čitelné otázky.';
    $('relation-basis').replaceChildren();
    space.basis.forEach(mask => {
      const item = document.createElement('li');
      item.textContent = Array.from({ length: args.n }, (_, i) => i).filter(i => (mask >>> i) & 1).map(i => `x${i + 1}`).join(' ⊕ ');
      $('relation-basis').append(item);
    });
    const tbody = $('relation-table').tBodies[0]; tbody.replaceChildren();
    spectrum.weights.forEach((count, weight) => {
      if (!weight || !count) return;
      const row = tbody.insertRow(); row.insertCell().textContent = weight; row.insertCell().textContent = whole.format(count);
    });
  }
  async function updateWorld() {
    const epoch = ++renderEpoch;
    current = null; comparison = null;
    for (const id of ['retained', 'lost', 'support', 'bit-value', 'xor-value']) $(id).textContent = '—';
    $('retained-detail').textContent = 'Počítám nový svět…';
    $('support-detail').textContent = '';
    $('bit-memory').value = 0; $('xor-memory').value = 0;
    $('entropy-table').tBodies[0].replaceChildren();
    $('chart-caption').textContent = 'Čekám na měření nového světa.';
    $('entropy-desc').textContent = 'Výpočet probíhá.';
    drawChart();
    showError('');
    state.initial &= (1 << state.n) - 1;
    $('rule').value = state.rule; $('length').value = state.n; $('time').value = state.t;
    $('time-value').textContent = state.t; $('witness').checked = state.witness;
    document.querySelectorAll('[data-preset]').forEach(b => b.classList.toggle('active', b.dataset.preset === activePreset()));
    document.querySelectorAll('#rule-grid button').forEach(b => b.classList.toggle('selected', Number(b.dataset.rule) === state.rule));
    updateTruth(); updateTrajectory(); requestPasts();
    $('compute-status').textContent = 'Počítám všechny počátky…';
    document.querySelector('.memory-panel').setAttribute('aria-busy', 'true');
    try {
      const other = comparisonLength();
      const [a, b] = await Promise.all([analysis(state.rule, state.n), other ? analysis(state.rule, other) : null]);
      if (epoch !== renderEpoch) return;
      current = a; comparison = b;
      updateMeasurements();
      $('compute-status').textContent = `${whole.format(2 ** state.n)} počátků · hotovo`;
    } catch (error) { if (epoch === renderEpoch) showError(error.message); }
    finally { if (epoch === renderEpoch) document.querySelector('.memory-panel').setAttribute('aria-busy', 'false'); }
  }
  function activePreset() {
    return Object.entries(presets).find(([, p]) => p.rule === state.rule && p.n === state.n && p.t === state.t)?.[0] || '';
  }
  const presets = {
    forget: { rule: 90, n: 16, t: 8 }, relations: { rule: 90, n: 17, t: 8 },
    reversible: { rule: 150, n: 16, t: 8 }, unequal: { rule: 110, n: 10, t: 16 },
    hidden: { rule: 90, n: 16, t: 5 }, traffic: { rule: 184, n: 10, t: 32 }
  };
  document.querySelectorAll('[data-preset]').forEach(button => button.addEventListener('click', () => {
    Object.assign(state, presets[button.dataset.preset], { witness: false });
    if (['hidden', 'traffic'].includes(button.dataset.preset)) $('anatomy').open = true;
    updateWorld();
  }));
  for (let n = 3; n <= 17; n++) { const option = document.createElement('option'); option.value = n; option.textContent = n; $('length').append(option); }
  $('rule').addEventListener('change', () => {
    if (!$('rule').checkValidity()) { showError('Zadejte celé číslo pravidla od 0 do 255.'); return; }
    state.rule = Number($('rule').value); updateWorld();
  });
  $('length').addEventListener('change', () => { state.n = Number($('length').value); updateWorld(); });
  $('time').addEventListener('input', () => {
    state.t = Number($('time').value); $('time-value').textContent = state.t;
    document.querySelectorAll('[data-preset]').forEach(b => b.classList.toggle('active', b.dataset.preset === activePreset()));
    updateTrajectory(); updateMeasurements(); requestPasts();
  });
  $('single').addEventListener('click', () => { state.initial = 1 << Math.floor(state.n / 2); updateTrajectory(); requestPasts(); });
  $('random').addEventListener('click', () => {
    randomState ^= randomState << 13; randomState ^= randomState >>> 17; randomState ^= randomState << 5;
    state.initial = (randomState >>> 0) & ((1 << state.n) - 1); updateTrajectory(); requestPasts();
  });
  $('witness').addEventListener('change', () => { state.witness = $('witness').checked; requestPasts(); });
  const grid = $('rule-grid');
  let gridFocus = 90;
  function focusRule(index) {
    grid.children[gridFocus].tabIndex = -1;
    gridFocus = Math.max(0, Math.min(255, index));
    grid.children[gridFocus].tabIndex = 0;
    grid.children[gridFocus].focus();
  }
  const luminance = rgb => rgb.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
  dataset.rules.forEach(entry => {
    const h = entry.series[32].entropy, f = h / 10;
    const rgb = [237, 240, 229].map((v, i) => Math.round(v * (1 - f) + [23, 44, 45][i] * f));
    const lum = luminance(rgb), whiteContrast = 1.05 / (lum + .05), blackContrast = (lum + .05) / .05;
    const button = document.createElement('button');
    button.type = 'button'; button.textContent = entry.rule; button.dataset.rule = entry.rule;
    button.style.backgroundColor = `rgb(${rgb.join(',')})`; button.style.color = whiteContrast >= blackContrast ? '#fff' : '#000';
    button.tabIndex = entry.rule === gridFocus ? 0 : -1;
    button.setAttribute('aria-label', `Pravidlo ${entry.rule}: ${nf.format(h)} z 10 bitů po 32 krocích. Otevřít v laboratoři.`);
    button.title = `r${entry.rule} · ${nf.format(h)} bitů`;
    button.addEventListener('focus', () => { grid.children[gridFocus].tabIndex = -1; gridFocus = entry.rule; button.tabIndex = 0; });
    button.addEventListener('click', () => {
      Object.assign(state, { rule: entry.rule, n: 10, t: 32, witness: false });
      updateWorld(); $('laborator-title').focus(); $('laborator').scrollIntoView({ block: 'start' });
    });
    button.addEventListener('keydown', event => {
      const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns, Home: -gridFocus, End: 255 - gridFocus };
      if (Object.hasOwn(moves, event.key)) { event.preventDefault(); focusRule(gridFocus + moves[event.key]); }
    });
    grid.append(button);
  });
  $('bijective-count').textContent = dataset.rules.filter(r => r.series[1].support === 1024).length;
  updateWorld();
})();
