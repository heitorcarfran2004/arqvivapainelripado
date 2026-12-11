// Conferência da LP do Painel Ripado (adaptada do conferir do pergolados).
// Enquanto o produto não estiver na Wiapy, os checkouts são TROCAR-* e o conferir avisa (não é erro de montagem).
//   node conferir.cjs            -> index.html e promo.html
const fs = require('fs'); process.chdir(__dirname);
const ESPERADO = { 'index.html': ['https://pay.wiapy.com/0BCi5oTUGJn', 'https://pay.wiapy.com/EGVnHjTCp4'], 'promo.html': ['https://pay.wiapy.com/gLKTxNe01Pa'] };
let erros = 0; const erro = m => { erros++; console.log('  ERRO: ' + m); };
for (const ARQ of ['index.html', 'promo.html']) {
  const h = fs.readFileSync(ARQ, 'utf8'), sc = h.replace(/<!--[\s\S]*?-->/g, '');
  console.log('\n== ' + ARQ);
  const refs = new Set();
  for (const m of sc.matchAll(/(?:src|href|poster|data-zoom)="((?:img|fonts)\/[^"']+)"/g)) refs.add(m[1]);
  for (const m of sc.matchAll(/url\((fonts\/[^)]+)\)/g)) refs.add(m[1]);
  // imagens montadas pelo script (carrosséis da prévia e depoimentos)
  for (const m of sc.matchAll(/\['(P\d\d)','/g)) ['1', '2'].forEach(p => refs.add('img/carrossel/' + m[1] + '-' + p + '.webp'));
  const dep = /var DEPOS = (\[[^;]+\]);/.exec(sc); if (dep) JSON.parse(dep[1].replace(/'/g, '"')).forEach(d => refs.add('img/depoimentos/depo-' + d[0] + '.webp'));
  const falta = [...refs].filter(r => !fs.existsSync(r));
  console.log('arquivos referenciados:', refs.size, '| faltando:', falta.length ? falta : 'nenhum'); if (falta.length) erro('arquivo faltando');
  const ids = {}; for (const m of sc.matchAll(/ id="([^"]+)"/g)) ids[m[1]] = (ids[m[1]] || 0) + 1;
  const dup = Object.entries(ids).filter(([, v]) => v > 1); console.log('ids duplicados:', dup.length ? dup : 'nenhum'); if (dup.length) erro('id duplicado');
  const usos = [...new Set([...sc.matchAll(/href="#(i-[a-z]+)"/g)].map(m => m[1]))], sym = [...sc.matchAll(/symbol id="(i-[a-z]+)"/g)].map(m => m[1]);
  const semIco = usos.filter(u => !sym.includes(u)); console.log('ícones sem symbol:', semIco.length ? semIco : 'nenhum'); if (semIco.length) erro('ícone sem symbol');
  const ancoras = [...new Set([...sc.matchAll(/href="#([a-z][\w-]*)"/g)].map(m => m[1]))].filter(a => !a.startsWith('i-') && !ids[a]);
  console.log('âncoras sem destino:', ancoras.length ? ancoras : 'nenhuma'); if (ancoras.length) erro('âncora sem destino');
  const tr = h.split(/\r?\n/).map((l, i) => [i + 1, l]).filter(([, l]) => /TROCAR/.test(l));
  console.log('marcadores TROCAR (inclusive em comentário):', tr.length ? '' : 'nenhum'); tr.forEach(([n, l]) => console.log('  linha ' + n + ': ' + l.trim().slice(0, 110)));
  // só o código (o link da promo aparece em comentário no topo do index)
  const links = [...new Set(sc.replace(/(^|[^:])\/\/[^\n]*/g, '$1').match(/https:\/\/pay\.wiapy\.com\/[A-Za-z0-9_-]+/g) || [])];
  console.log('links de checkout (fora de comentário):', links.join(' '));
  for (const l of ESPERADO[ARQ]) if (!links.includes(l)) erro('falta o checkout ' + l);
  for (const l of links) if (!ESPERADO[ARQ].includes(l)) erro('checkout estranho ' + l);
  console.log('pixel da Meta ligado na página:', /fbq\('init', ?'\d+'\)|facebook\.com\/tr\?id=\d/.test(sc) ? 'SIM (não pode)' : 'não (ok, vai pela Cashflow)');
  if (/fbq\('init', ?'\d+'\)|facebook\.com\/tr\?id=\d/.test(sc)) erro('pixel da Meta na página');
  console.log('repasse de UTMs (UTMify):', /cdn\.utmify\.com\.br\/scripts\/utms\/latest\.js/.test(sc) ? 'ok' : 'FALTA'); if (!/utms\/latest\.js/.test(sc)) erro('sem UTMify');
  if (ARQ === 'index.html') {
    const cf = /cashflow\.mentoriaprocesso\.com\/t\/p\.js\?w=[0-9a-f-]{36}&o=[0-9a-f-]{36}/.test(h);
    console.log('cashflow:', cf ? 'ok' : 'FALTA'); if (!/o=015b9627-c218-4f39-baed-6b5f6f0c6423/.test(h)) erro('sem Cashflow do Painel Ripado');
    const sel = /a\[href\*="pay\.wiapy\.com"\]/.test(h); console.log('seletor do back redirect (pay.wiapy.com):', sel ? 'ok' : 'FALTA'); if (!sel) erro('sem seletor');
    const saida = /window\.LINK_SAIDA = '\/promo'/.test(h); console.log('back redirect para /promo:', saida ? 'ok' : 'FALTA'); if (!saida) erro('back redirect');
    const pr = /window\.PRECO = '17,90'/.test(h) && /window\.PRECO_COMPLETO = '27,90'/.test(h); console.log('preços 17,90 / 27,90:', pr ? 'ok' : 'CONFERIR'); if (!pr) erro('preço');
  } else {
    console.log('promo sem back redirect (evita loop):', /LINK_SAIDA|popstate/.test(sc) ? 'TEM (erro)' : 'ok'); if (/popstate/.test(sc)) erro('loop na promo');
  }
}
console.log('\n' + (erros ? erros + ' ERRO(S)' : 'TUDO CERTO'));
