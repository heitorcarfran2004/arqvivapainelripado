// Servidor local da LP do Painel Ripado (funis/painel-ripado).
//   node servidor.cjs   ->  http://localhost:4251
const http = require('http'), fs = require('fs'), path = require('path');
const TIPOS = { '.html':'text/html; charset=utf-8', '.webp':'image/webp', '.png':'image/png',
  '.jpg':'image/jpeg', '.css':'text/css', '.js':'text/javascript', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.mp4':'video/mp4', '.webm':'video/webm' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  // imita o cleanUrls da Vercel: /promo serve promo.html
  if (p === '/') p = '/index.html';
  else if (!path.extname(p) && fs.existsSync(path.join(__dirname, p + '.html'))) p += '.html';
  const arq = path.join(__dirname, p);
  if (!arq.startsWith(__dirname) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) {
    res.writeHead(404); return res.end('nao encontrado: ' + p);
  }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq)] || 'application/octet-stream' });
  fs.createReadStream(arq).pipe(res);
}).listen(4251, () => console.log('http://localhost:4251'));
