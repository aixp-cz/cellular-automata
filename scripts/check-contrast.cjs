'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const atlas = JSON.parse(fs.readFileSync(path.join(root, 'data/atlas.json'), 'utf8'));
const luminance = rgb => rgb.map(v => { const c=v/255; return c<=.04045?c/12.92:((c+.055)/1.055)**2.4; }).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
const rgb = hex => [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const ratio = (a,b) => {const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
const pairs = [['muted/paper','#576b69','#f4f1e9'],['muted/panel','#576b69','#fdfbf6'],['muted/wash','#576b69','#e5ebe2'],['accent/paper','#ae4228','#f4f1e9'],['blue/paper','#27676c','#f4f1e9'],['ink/paper','#172c2d','#f4f1e9']].map(([name,foreground,background])=>({name,foreground,background,ratio:ratio(rgb(foreground),rgb(background))}));
let minimumAtlasContrast=Infinity;
for(const entry of atlas.rules) {
  const f=entry.series[32].entropy/10;
  const background=[237,240,229].map((v,i)=>Math.round(v*(1-f)+[23,44,45][i]*f));
  minimumAtlasContrast=Math.min(minimumAtlasContrast,Math.max(ratio(background,[0,0,0]),ratio(background,[255,255,255])));
}
for(const p of pairs) assert.ok(p.ratio>=4.5,`${p.name} fails the chosen text threshold`);
assert.ok(minimumAtlasContrast>=4.5);
const result={method:'WCAG relative-luminance formula on specified colors; not a rendered-pixel or full accessibility audit',source:'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html',pairs,minimumAtlasContrast,unresolvedSvgText:{foreground:'#576b69',background:'#fdfbf6',ratio:ratio(rgb('#576b69'),rgb('#fdfbf6')),assumption:'Entropy and relation SVGs are drawn on the panel background from web/style.css'},decorativeMark:'The aria-hidden mark was classified by axe as non-text content; it carries no unique information.'};
fs.writeFileSync(path.join(root,'evidence/contrast.json'),JSON.stringify(result,null,2)+'\n');
console.log(`Nominal contrast verified: SVG text ${result.unresolvedSvgText.ratio.toFixed(3)}:1; minimum of 256 atlas labels ${minimumAtlasContrast.toFixed(3)}:1.`);
