'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parseMarkdown, renderMarkdown, escapeHtml, slugify } = require('../src/markdown.cjs');

test('parses Czech headings with unique, stable IDs and keeps paragraphs', () => {
  assert.equal(slugify('Čtvrtá kontrola: **paměť** a `XOR`!'), 'ctvrta-kontrola-pamet-a-xor');
  assert.deepEqual(parseMarkdown('# Čtení\r\n\r\nPrvní věta.\r\nDruhá věta.\r\n\r\n## Čtení\r\n## Čtení-2\r\n## Čtení'), [
    { type: 'heading', level: 1, text: 'Čtení', id: 'cteni' },
    { type: 'paragraph', text: 'První věta.\nDruhá věta.' },
    { type: 'heading', level: 2, text: 'Čtení', id: 'cteni-2' },
    { type: 'heading', level: 2, text: 'Čtení-2', id: 'cteni-2-2' },
    { type: 'heading', level: 2, text: 'Čtení', id: 'cteni-3' }
  ]);
});

test('preserves meaningful trailing hashes and escaped heading punctuation', () => {
  const result = renderMarkdown('# Jazyk C#\n\n## Čtení \\*doslova\\* ##');
  assert.equal(result.title, 'Jazyk C#');
  assert.equal(result.toc[1].text, 'Čtení *doslova*');
  assert.match(result.html, /<h1 id="jazyk-c">Jazyk C#<\/h1>/);
  assert.match(result.html, /Čtení \*doslova\*/);
});

test('parses fenced code verbatim, including unclosed and longer fences', () => {
  assert.deepEqual(parseMarkdown('````js\nconst x = "<tag>";\n```\n````\n\n~~~mermaid\nflowchart LR\n A --> B'), [
    { type: 'code', language: 'js', text: 'const x = "<tag>";\n```' },
    { type: 'code', language: 'mermaid', text: 'flowchart LR\n A --> B' }
  ]);
});

test('parses aligned tables without splitting code or escaped pipes', () => {
  assert.deepEqual(parseMarkdown('| Popis | Výraz |\n|:---|---:|\n| a \\| b | `x|y` |\n| další | 2 |'), [
    { type: 'table', headers: ['Popis', 'Výraz'], align: ['left', 'right'], rows: [['a \\| b', '`x|y`'], ['další', '2']] }
  ]);
});

test('keeps list continuation text, ordered items, quotes and horizontal rules', () => {
  assert.deepEqual(parseMarkdown('- první\n  pokračování\n  - vnořená položka\n- druhá\n\n1. jedna\n2. dvě\n\n> citace\n> druhý řádek\n\n---'), [
    { type: 'list', ordered: false, items: ['první\npokračování\n- vnořená položka', 'druhá'] },
    { type: 'list', ordered: true, items: ['jedna', 'dvě'] },
    { type: 'blockquote', text: 'citace\ndruhý řádek' },
    { type: 'hr' }
  ]);
});

test('renders safe inline markup without modifying generated attributes', () => {
  const { html } = renderMarkdown('**silné *vnořené*** a _jemné_ a `a < b & **x**`\n\n[**Odkaz** `x`](MATH.md#Čtení) a ![Obrázek <x>](img/a_b.png) a <https://example.com/a_b?q=1&x=2>');
  assert.match(html, /<strong>silné <em>vnořené<\/em><\/strong>/);
  assert.match(html, /<em>jemné<\/em>/);
  assert.match(html, /<code>a &lt; b &amp; \*\*x\*\*<\/code>/);
  assert.match(html, /href="MATH.md#Čtení"><strong>Odkaz<\/strong> <code>x<\/code><\/a>/);
  assert.match(html, /<img src="img\/a_b.png" alt="Obrázek &lt;x&gt;" loading="lazy">/);
  assert.match(html, /href="https:\/\/example.com\/a_b\?q=1&amp;x=2" rel="noopener noreferrer"/);
});

test('escapes HTML, code and unsafe URL schemes even after URL rewriting', () => {
  assert.equal(escapeHtml('<a "x" & \'y\'>'), '&lt;a &quot;x&quot; &amp; &#39;y&#39;&gt;');
  const { html } = renderMarkdown('<script>alert(1)</script> [bad](javascript:alert(1)) ![bad](data:text/html,evil) [bad](vbscript:evil)\n\n```html\n</code><script>evil</script>\n```');
  assert.doesNotMatch(html, /<script>|href="(?:javascript|vbscript):|src="data:/i);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /&lt;\/code&gt;&lt;script&gt;evil&lt;\/script&gt;/);
  assert.doesNotMatch(renderMarkdown('[link](safe.md)', { rewriteUrl: () => 'java\nscript:evil' }).html, /href=/);
});

test('rewrites complete link targets, supports balanced URL parentheses and hook rendering', () => {
  const urls = [];
  const blocks = parseMarkdown('# **Název**\n\n## Oddíl\n\n[Číst](MATH.md#oddil) [fragment](#oddil) [web](https://example.com/a_(b))\n\n```mermaid\nA --> B\n```');
  const result = renderMarkdown(blocks, {
    omitFirstHeading: true,
    rewriteUrl(url) { urls.push(url); return url.replace('MATH.md', 'MATH.html'); },
    renderCode(block) { return block.language === 'mermaid' ? '<figure>diagram</figure>' : undefined; },
    afterBlock(block, index) { return block.type === 'heading' && index === 1 ? '<aside>ukázka</aside>' : ''; }
  });
  assert.equal(result.title, 'Název');
  assert.deepEqual(result.toc, [{ level: 1, text: 'Název', id: 'nazev' }, { level: 2, text: 'Oddíl', id: 'oddil' }]);
  assert.doesNotMatch(result.html, /<h1/);
  assert.match(result.html, /<h2 id="oddil">Oddíl<\/h2>\n<aside>ukázka<\/aside>/);
  assert.match(result.html, /href="MATH.html#oddil"/);
  assert.match(result.html, /<figure>diagram<\/figure>/);
  assert.deepEqual(urls, ['MATH.md#oddil', '#oddil', 'https://example.com/a_(b)']);
});

test('renders every project guide block without losing its original words', () => {
  const source = fs.readFileSync(path.join(__dirname, '../PRUVODCE.md'), 'utf8');
  const blocks = parseMarkdown(source);
  const { html, title, toc } = renderMarkdown(blocks);
  assert.equal(title, 'Jak si jednoduchý svět pamatuje minulost');
  assert.equal((html.match(/<table>/g) || []).length, blocks.filter(block => block.type === 'table').length);
  assert.equal((html.match(/<pre>/g) || []).length, blocks.filter(block => block.type === 'code').length);
  assert.equal(toc.length, blocks.filter(block => block.type === 'heading').length);
  for (const block of blocks) {
    const texts = block.type === 'table' ? [...block.headers, ...block.rows.flat()] : block.type === 'list' ? block.items : [block.text || ''];
    for (const text of texts) {
      const words = text.replace(/\[[^\]]*\]\([^)]*\)/g, '').match(/[\p{L}\p{N}]{3,}/gu) || [];
      for (const word of words) assert.ok(html.includes(word), `Missing guide word: ${word}`);
    }
  }
});
