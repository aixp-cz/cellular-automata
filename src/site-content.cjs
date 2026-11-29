'use strict';
const documents = [
  ['PRUVODCE.md', 'index.html', 'Průvodce', 'čtení'],
  ['MATH.md', 'math.html', 'Matematika', 'výsledky'],
  ['CODES.md', 'codes.html', 'Otázky a kódy', 'výsledky'],
  ['PRIOR.md', 'prior.html', 'Pravděpodobnější minulost', 'výsledky'],
  ['HORIZON.md', 'horizon.html', 'Za hranicí 32 kroků', 'výsledky'],
  ['REPORT.md', 'report.html', 'Závěrečná zpráva', 'záznamy'],
  ['EVIDENCE.md', 'evidence.html', 'Důkazy a ověření', 'záznamy'],
  ['JOURNAL.md', 'journal.html', 'Deník průzkumu', 'záznamy'],
  ['PLAN.md', 'plan.html', 'Původní plán', 'záznamy'],
  ['README.md', 'readme.html', 'Jak projekt spustit', 'záznamy']
].map(([source, file, label, group]) => ({ source, file, label, group }));
const mapping = new Map(documents.map(d => [d.source, d.file]));
function rewriteUrl(url) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(url)) return url;
  const match = url.match(/^(?:\.\/)?([^?#]+)(.*)$/);
  return match && mapping.has(match[1]) ? mapping.get(match[1]) + match[2] : url;
}
module.exports = { documents, rewriteUrl };
