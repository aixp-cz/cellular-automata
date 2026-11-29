'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const { documents } = require('../src/site-content.cjs');
const types = { '.html':'text/html; charset=utf-8', '.md':'text/plain; charset=utf-8', '.json':'application/json; charset=utf-8', '.csv':'text/csv; charset=utf-8', '.png':'image/png', '.svg':'image/svg+xml' };
const routes = new Map();
function add(file) { routes.set('/' + file, [file, types[path.extname(file)]]); }
for (const file of ['lab.html', ...documents.flatMap(d=>[d.file,d.source])]) add(file);
// Only the scientific data and evidence directories are public. Never expose
// the workspace root, private profile, Git, or tooling as a generic static tree.
function addArtifacts(directory) {
  for (const item of fs.readdirSync(path.join(root,directory),{withFileTypes:true})) {
    const file = directory + '/' + item.name;
    if (item.isSymbolicLink()) continue;
    if (item.isDirectory()) addArtifacts(file);
    else if (types[path.extname(file)]) add(file);
  }
}
addArtifacts('data'); addArtifacts('evidence');
routes.set('/', routes.get('/index.html'));
const port = Number(process.env.ATLAS_PORT || 4173);
const server = http.createServer((req, res) => {
  const route = routes.get(new URL(req.url, 'http://127.0.0.1').pathname);
  if (!route || !['GET', 'HEAD'].includes(req.method)) { res.writeHead(404); res.end('Not found'); return; }
  const [file, type] = route;
  const content = fs.readFileSync(path.join(root, file));
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': content.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(req.method === 'HEAD' ? undefined : content);
});
server.listen(port, '127.0.0.1', () => console.log(`Atlas: http://127.0.0.1:${port} (loopback only; Ctrl+C to stop)`));
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
