'use strict';
const fs = require('node:fs'), path = require('node:path');
const { documents, rewriteUrl } = require('./site-content.cjs');
const M = require('./markdown.cjs'), F = require('./illustrations.cjs');
const C = require('./core.cjs'), R = require('./relations.cjs');
const esc = M.escapeHtml;
function script(source, id) {
  if (/<\/script/i.test(source)) throw new Error('Unsafe script terminator');
  return `<script id="${id}">${source}</script>`;
}
function heroArt() {
  return `<div class="hero-art"><svg viewBox="0 0 390 290" role="img" aria-label="Pravidlo 90 po osmi krocích: 16 buněk nemá žádný bit paměti, 17 buněk uchová 16 bitů"><g fill="none" stroke="#c9cec3" stroke-width="2"><circle cx="100" cy="110" r="70"/><circle cx="290" cy="110" r="70"/></g>${[16,17].map((n,j) => Array.from({length:n},(_,i) => { const a=i*2*Math.PI/n; return `<circle cx="${100+j*190+70*Math.sin(a)}" cy="${110-70*Math.cos(a)}" r="7" fill="${j ? '#27676c' : '#c9cec3'}"/>`; }).join('')).join('')}<g text-anchor="middle" fill="#172c2d" font-family="Georgia,serif"><text x="100" y="123" font-size="43">0</text><text x="290" y="123" font-size="43">16</text><text x="100" y="150" font-size="15">bitů paměti</text><text x="290" y="150" font-size="15">bitů paměti</text><text x="100" y="220" font-size="19">16 buněk</text><text x="290" y="220" font-size="19">17 buněk</text></g><path d="M188 110h17m-5-5 5 5-5 5" stroke="#a33c25" stroke-width="2" fill="none"/><text x="195" y="267" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" fill="#526663">STEJNÉ PRAVIDLO · STEJNÝ ČAS · JINÝ SVĚT</text></svg><p>Stačí přidat jednu lampičku.<br><strong>Proč se změní skoro všechno?</strong></p></div>`;
}
const descriptions = {
  'MATH.md': 'Přesné definice, výpočty a algebra za obrázky.',
  'CODES.md': 'Proč paměť přechází z dvojic do čtveřic a osmic.',
  'PRIOR.md': 'Co se změní, když některým počátkům věříme více.',
  'HORIZON.md': 'Kam vede svět, když necháme hodiny běžet déle.'
};
function cards() {
  return `<section class="appendices" id="prilohy" aria-labelledby="prilohy-title"><p class="eyebrow">POD POVRCHEM PŘÍBĚHU</p><h2 id="prilohy-title">Od intuice k důkazům.</h2><div class="document-grid">${documents.filter(d => d.group === 'výsledky').map(d => `<a class="document-card" href="${d.file}"><strong>${d.label} ↗</strong><span>${descriptions[d.source]}</span></a>`).join('')}</div><nav class="records" aria-label="Záznamy projektu">${documents.filter(d => d.group === 'záznamy').map(d => `<a href="${d.file}">${d.label}</a>`).join('')}</nav></section>`;
}
function build(root) {
  const read = file => fs.readFileSync(path.join(root,file),'utf8');
  const readerData = {
    prior: JSON.parse(read('data/prior.json')).points,
    order: JSON.parse(read('data/relations.json')).hidden.map(point => {
      const space = R.space(C.evolvedMap(90,16,point.t),16);
      let mask = 0;
      if (point.minimumOrder !== null) {
        for (let v=1;v<65536;v++) if (v.toString(2).replaceAll('0','').length === point.minimumOrder && R.contains(space,v)) { mask=v; break; }
        if (!mask) throw new Error('Missing witness for minimum order');
      }
      return { t:point.t, entropy:point.entropy, minimumOrder:point.minimumOrder, mask };
    })
  };
  const widgets = F.widgets(readerData);
  for (const doc of documents) {
    const guide = doc.file === 'index.html';
    const blocks = M.parseMarkdown(read(doc.source));
    let context = '';
    if (guide && blocks[1]?.type === 'heading' && blocks[1].text.startsWith('Kam to patří:')) {
      const end = blocks.findIndex((b,i)=>i>1 && b.type === 'heading' && b.level === 2);
      if (end < 0) throw new Error('Missing guide introduction after context inset');
      const inset = blocks.splice(1,end-1);
      context = `<details class="context-box" id="souvislosti"><summary>${esc(inset[0].text)}</summary><div class="context-body">${M.renderMarkdown(inset.slice(1),{rewriteUrl}).html}</div></details>`;
    }
    const result = M.renderMarkdown(blocks, {
      rewriteUrl, omitFirstHeading:true,
      renderCode:b => b.language === 'mermaid' ? F.forkDiagram() : undefined,
      afterBlock:b => {
        if (!guide) return '';
        if (b.type === 'paragraph' && b.text.startsWith('Na papíře kruh rozstřihneme')) return F.ringNotation();
        if (b.type === 'code' && b.text.includes('Po 4 krocích:')) return widgets.ring;
        if (b.type === 'table' && b.headers[0].startsWith('Triplet')) return widgets.triplet;
        if (b.type === 'heading' && b.level === 2 && b.text.startsWith('5 ')) return widgets.compare;
        if (b.type === 'code' && b.text.includes('Počátek A')) return widgets.witness;
        if (b.type === 'heading' && b.level === 2 && b.text.startsWith('7 ')) return widgets.order;
        if (b.type === 'heading' && b.level === 2 && b.text.startsWith('11 ')) return widgets.prior;
        return '';
      }
    });
    const toc = result.toc.filter(h=>h.level===2);
    const hero = guide
      ? `<section class="hero"><div><p class="eyebrow">MALÉ SVĚTY · VELKÉ OTÁZKY</p><h1>${esc(result.title)}.</h1><p class="lede">Znáte každou lampičku i přesná pravidla světa. Dokážete zjistit, jak vypadal na začátku?</p><div class="hero-links"><a class="button-link" href="#text">Začít číst ↓</a><a href="lab.html">Otevřít laboratoř ↗</a><span>Celý výklad · 6 živých ukázek</span></div></div>${heroArt()}</section>`
      : `<section class="hero doc-hero"><p class="eyebrow">PŘÍLOHA PRŮZKUMU · ${esc(doc.label.toUpperCase())}</p><h1>${esc(result.title)}</h1><p class="lede"><a href="index.html">← Zpět k průvodci</a> &nbsp;·&nbsp; <a href="lab.html">Otevřít laboratoř ↗</a></p></section>`;
    const scripts = guide ? script(read('src/core.cjs'),'reader-core') + script(read('src/illustrations.cjs'),'reader-figures') + `<script id="reader-data" type="application/json">${JSON.stringify(readerData).replaceAll('<','\\u003c')}</script>` + script(read('web/reader.js'),'reader-app') : '';
    const page = `<!doctype html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="description" content="${esc(guide ? 'Srozumitelný průvodce pamětí jednoduchých světů. Lampičky, pravidla 90 a 150 a šest ovládaných ukázek. Funguje offline.' : result.title)}"><title>${esc(result.title)} · Malé světy</title><style>${read('web/reader.css')}</style></head><body>
<a class="skip" href="#text">Přejít k výkladu</a><header class="masthead"><a class="wordmark" href="index.html"><span aria-hidden="true">◉</span> MALÉ SVĚTY</a><nav aria-label="Hlavní navigace"><a href="index.html"${guide ? ' aria-current="page"' : ''}>Průvodce</a><a href="lab.html">Laboratoř ↗</a><a href="#prilohy">Přílohy</a></nav><span class="edition">EXPERIMENT 001 / 2026</span></header>
${hero}<main class="reading-layout"><aside class="contents"><details open><summary>Obsah ${guide ? 'průvodce' : 'přílohy'}</summary><ol>${toc.map(h=>`<li><a href="#${esc(h.id)}">${esc(h.text)}</a></li>`).join('')}</ol></details><a class="small-link" href="lab.html">Vyzkoušet v laboratoři ↗</a><a class="source-link" href="${doc.source}" download>Zdrojový Markdown ↓</a></aside><article class="article" id="text" aria-label="${esc(result.title)}">${context}${result.html}</article></main>${cards()}<footer class="footer"><span>Atlas ztracených minulostí · Malé světy / 2026<br>Úplné výčty konečných světů. Otevřené zdroje, data a ověření.</span><span><a href="readme.html">Jak projekt spustit</a> · <a href="evidence.html">Co bylo ověřeno</a><br>Čtení i pokusy fungují bez připojení.</span></footer>${scripts}</body></html>`;
    fs.writeFileSync(path.join(root,doc.file),page);
  }
  return documents.map(d=>d.file);
}
module.exports = { build };
