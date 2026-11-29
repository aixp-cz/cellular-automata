'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
let html = read('web/template.html');
const parts = { STYLE: read('web/style.css'), CORE: read('src/core.cjs'), RELATIONS: read('src/relations.cjs'), DATA: read('data/atlas.json'), APP: read('web/app.js') };
for (const [name, source] of Object.entries(parts)) {
  const marker = `/*__${name}__*/`;
  if (html.split(marker).length !== 2) throw new Error(`Expected one marker ${marker}`);
  if (name !== 'STYLE' && /<\/script/i.test(source)) throw new Error(`Unsafe script terminator in ${name}`);
  html = html.replace(marker, () => source);
}
fs.writeFileSync(path.join(root, 'lab.html'), html);
const pages = require('../src/site-build.cjs').build(root);
const files = ['lab.html', ...pages, 'web/reader.css', 'web/reader.js', 'src/markdown.cjs', 'src/illustrations.cjs', 'src/site-content.cjs', 'src/site-build.cjs', 'data/atlas.json', 'data/measurements.csv', 'data/relations.json', 'data/prior.json', 'data/prior.csv', 'data/horizon.json', 'src/core.cjs', 'src/algebra.cjs', 'src/relations.cjs', 'src/prior.cjs', 'src/graph.cjs', 'src/code-distance.cjs'];
const manifest = Object.fromEntries(files.map(file => [file, createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex')]));
fs.writeFileSync(path.join(root, 'data/manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Built full illustrated index.html, lab.html (${Buffer.byteLength(html).toLocaleString('en-US')} bytes), and ${pages.length - 1} HTML appendices. Offline; no runtime dependencies.`);
