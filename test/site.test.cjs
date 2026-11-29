'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const {documents,rewriteUrl} = require('../src/site-content.cjs');
const M = require('../src/markdown.cjs'), C = require('../src/core.cjs'), R = require('../src/relations.cjs');
const root = path.resolve(__dirname,'..'), read = f=>fs.readFileSync(path.join(root,f),'utf8');
test('reader preserves the complete guide and includes six distinct illustrations',()=>{
  const html=read('index.html');
  for (const h of M.parseMarkdown(read('PRUVODCE.md')).filter(b=>b.type==='heading'&&b.level===2)) assert.ok(html.includes(`id="${h.id}"`),h.text);
  for (const id of ['ring','triplet','compare','witness','order','prior']) assert.equal((html.match(new RegExp(`data-demo="${id}"`,'g'))||[]).length,1,id);
  assert.ok(html.includes('href="lab.html"'));
  assert.ok(!html.includes('graph LR'),'Mermaid becomes an actual diagram');
  assert.ok(!/<script[^>]*\bsrc=/.test(html),'scripts work offline');
});
test('all public Markdown documents have linked HTML versions and valid local targets',()=>{
  assert.equal(rewriteUrl('MATH.md#definice'),'math.html#definice');
  assert.equal(rewriteUrl('https://example.com/MATH.md'),'https://example.com/MATH.md');
  for(const file of ['lab.html',...documents.map(d=>d.file)]) {
    const original=read(file), html=original.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');
    for(const match of html.matchAll(/\b(?:href|src)="([^"]*)"/g)) {
      const url=match[1].replaceAll('&amp;','&');
      if(!url||/^(?:[a-z][\w+.-]*:|\/\/)/i.test(url)) continue;
      const [target,fragment]=url.split('#'), local=target.split('?')[0]||file;
      assert.ok(fs.existsSync(path.join(root,decodeURIComponent(local))),`${file}: ${url}`);
      assert.notEqual(local,'ABOUT_ME.md');
      if(fragment && local.endsWith('.html')) assert.ok(read(local).includes(`id="${decodeURIComponent(fragment)}"`),`${file}: broken anchor ${url}`);
      if(local.endsWith('.md')) assert.ok(match[0].startsWith('href=')&&html.slice(match.index,html.indexOf('>',match.index)).includes('download'),`${file}: MD should be a source download only: ${url}`);
    }
    const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,`unique IDs in ${file}`);
    for(const script of original.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) if(!script[1].includes('application/json')) new vm.Script(script[2]);
  }
});
test('illustrated minimum-order examples agree with complete ensemble calculations',()=>{
  const html=read('index.html'), data=JSON.parse(html.match(/<script id="reader-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(data.order.length,9);
  for(const p of data.order) {
    const map=C.evolvedMap(90,16,p.t),space=R.space(map,16),spectrum=R.spectrum(space);
    assert.equal(p.minimumOrder,spectrum.minimumOrder);
    assert.equal(p.entropy,C.distribution(map,16).entropy);
    if(p.mask) { assert.ok(R.contains(space,p.mask)); assert.equal(p.mask.toString(2).replaceAll('0','').length,p.minimumOrder); }
    else assert.equal(p.minimumOrder,null);
  }
  assert.ok(Math.abs(data.prior[10].mapAccuracy-.999989)<.000001);
  assert.equal(C.pasts(90,5,1,10).total,2);
  assert.equal(C.pasts(90,5,1,10,{mask:1,value:0}).total,1);
});
