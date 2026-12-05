// Planck · Claude'u Yen anket story'si: node scripts/anket.js spec.json çıktı/
// spec: {date, soru, sonTarih?, baglam, secenekler:[a,b], ust?, kicker?, alt?}  → story.png (1080x1920). Anket çıkartması alt-orta boşluğa telefonda eklenir.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..');
const b64 = f => fs.readFileSync(path.join(ROOT, 'brand', f)).toString('base64');
const ff = (n, f, w) => `@font-face{font-family:${n};src:url(data:font/woff2;base64,${b64('fonts/' + f)}) format('woff2');font-weight:${w}}`;
const fonts = ff('AL','arimo-latin-400-normal.woff2',400)+ff('AL','arimo-latin-700-normal.woff2',700)+ff('AX','arimo-latin-ext-400-normal.woff2',400)+ff('AX','arimo-latin-ext-700-normal.woff2',700)+ff('ML','ibm-plex-mono-latin-500-normal.woff2',500)+ff('MX','ibm-plex-mono-latin-ext-500-normal.woff2',500);
const lock = 'data:image/svg+xml;base64,' + b64('logos/planck-lockup-reversed.svg');
const BLUE='#6b93ff', MUT='#9aa3b2', DIM='#262d3d', VOID='#0a0d13';
const SP = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const OUT = process.argv[3];
const css = `${fonts}*{box-sizing:border-box}body{margin:0;background:${VOID}}
.s{width:1080px;height:1920px;background:${VOID};color:#eef1f6;font-family:AL,AX,sans-serif;position:relative;overflow:hidden}
.scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.07) 0 2px,transparent 2px 6px)}
.hud{position:absolute;inset:44px}.hud i{position:absolute;width:44px;height:44px;border:0 solid ${MUT}}
.hud i:nth-child(1){left:0;top:0;border-left-width:3px;border-top-width:3px}.hud i:nth-child(2){right:0;top:0;border-right-width:3px;border-top-width:3px}.hud i:nth-child(3){left:0;bottom:0;border-left-width:3px;border-bottom-width:3px}.hud i:nth-child(4){right:0;bottom:0;border-right-width:3px;border-bottom-width:3px}
.mono{font-family:ML,MX,monospace;font-weight:500;letter-spacing:.08em;text-transform:uppercase}
.in{position:absolute;left:96px;right:96px;top:250px}`;
const html = `<div class="s"><div class="scan"></div><div class="hud"><i></i><i></i><i></i><i></i></div>
<div class="mono" style="position:absolute;left:64px;right:64px;top:64px;display:flex;justify-content:space-between;font-size:22px;color:${MUT}"><span>${SP.ust||"PLANCK · CLAUDE'U YEN"}</span><span>${SP.date}</span></div>
<div class="in"><div class="mono" style="font-size:28px;color:${MUT};display:flex;gap:14px;align-items:center">${SP.kicker||'Sen mi, Claude mu?'}<b style="width:16px;height:30px;background:${BLUE}"></b></div>
<h1 style="font-size:78px;line-height:86px;font-weight:700;letter-spacing:-.03em;margin:40px 0 0">${SP.soru}</h1>
<p style="font-size:34px;line-height:48px;color:#c9d0db;margin:36px 0 0">${SP.baglam}</p>
<p class="mono" style="font-size:24px;color:${BLUE};margin:30px 0 0">${SP.sonTarih?'SON TARİH '+SP.sonTarih:''}</p></div>
<div style="position:absolute;left:96px;right:96px;bottom:200px;border-top:2px solid ${DIM};padding-top:26px">
<p class="mono" style="font-size:22px;line-height:34px;color:${MUT};margin:0">${SP.alt||"CLAUDE'UN SAYISI GİZLİ. SONUÇ GELİNCE İKİSİNİ DE PUANLAYIP AÇIKLAYACAĞIZ.<br>BAHİS YOK, PARA YOK; YALNIZ PUAN."}</p>
<img src="${lock}" style="height:54px;margin-top:30px"></div></div>`;
(async () => { const br = await chromium.launch(); fs.mkdirSync(OUT, { recursive: true });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }); await p.setContent(`<html lang="tr"><head><style>${css}</style></head><body>${html}</body></html>`); await p.waitForTimeout(300);
  const h = await p.evaluate(() => document.querySelector('.in').getBoundingClientRect().bottom); if (h > 1050) console.log('UYARI: metin anket alanına taşıyor', h);
  await p.screenshot({ path: path.join(OUT, 'story.png') }); await br.close(); console.log('ok', Math.round(h)); })();
