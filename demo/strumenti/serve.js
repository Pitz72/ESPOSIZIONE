/* Server statico minimo per provare i prototipi: node tools/serve.js → http://localhost:8765
 * Gli indirizzi che cominciano con /TEATRO/ vengono letti dalla cartella accanto (../TEATRO),
 * così v2 usa il motore vivo senza tenerne copie. */
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), TEATRO = path.resolve(ROOT, '..', 'TEATRO'), PORT = process.env.PORT || 8765;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2'
};
http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]);
  const motore = rel.startsWith('/TEATRO/');
  const base = motore ? TEATRO : ROOT;
  const pulito = motore ? rel.slice(8) : (rel.endsWith('/') ? rel + 'index.html' : rel);
  const file = path.resolve(base, pulito.replace(/^\/+/, ''));
  if (file !== base && !file.startsWith(base + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Non trovato'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(PORT, () => console.log('http://localhost:' + PORT));
