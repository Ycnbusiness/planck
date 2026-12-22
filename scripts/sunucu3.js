// Planck sunucu Reel'i v3 (17.12.2026): "gelecekten gelen sinyal".
// Sunucu: 100 noktalı, 4 boyutta dönen bir hiperküp (tesserakt). Açılışta tarih cevap gününden bugüne geri sayar,
// sinyal kilitlenir; konuşurken hiperküp 4. boyutta döner ve renk kanalları ayrışır (kromatik kayma).
// Sayı söylenince 100 nokta 10x10 ızgaraya çöker, iki geleceğe ayrılır, sonra yeniden hiperküp olur.
// Kullanım: node scripts/sunucu3.js spec.json çıktı.mp4   (spec, sunucu.js ile aynı; ek alan: lead (sn), audio işlenmiş ses)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { spawn } = require('child_process');
const R = path.join(__dirname, '..', 'brand'); const b64 = f => fs.readFileSync(path.join(R, f)).toString('base64');
const ff = (n, f, w) => `@font-face{font-family:${n};src:url(data:font/woff2;base64,${b64('fonts/' + f)}) format('woff2');font-weight:${w}}`;
const fonts = ff('AL','arimo-latin-400-normal.woff2',400)+ff('AL','arimo-latin-700-normal.woff2',700)+ff('AX','arimo-latin-ext-400-normal.woff2',400)+ff('AX','arimo-latin-ext-700-normal.woff2',700)+ff('ML','ibm-plex-mono-latin-500-normal.woff2',500)+ff('MX','ibm-plex-mono-latin-ext-500-normal.woff2',500);
const lock = 'data:image/svg+xml;base64,' + b64('logos/planck-lockup-reversed.svg');
const specPath = process.argv[2]; const dir = path.dirname(specPath);
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8')); const OUT = process.argv[3] || path.join(dir, 'sunucu3.mp4');
spec.envArr = JSON.parse(fs.readFileSync(path.join(dir, spec.env), 'utf8'));
const LEAD = spec.lead || 0; // ses dosyası bu kadar sessiz/sinyal başlangıcı içerir; zamanlar kaydırılır
for (const k in spec.t) spec.t[k] += LEAD; spec.altyazi = spec.altyazi.map(([a, b, s]) => [a + LEAD, b + LEAD, s]);
const pd = s => { const [d, m, y] = s.split('.').map(Number); return Date.UTC(y, m - 1, d); };
spec.gun = Math.round((pd(spec.cevap) - pd(spec.kayit)) / 864e5); spec.k0 = pd(spec.kayit); spec.LEAD = LEAD;
const FPS = 30, OUTRO = 3.2; const DUR = spec.envArr.length / FPS + OUTRO; spec.DUR = DUR;
const page = `<style>${fonts}body{margin:0;background:#07090e}</style><canvas id="c" width="1080" height="1920"></canvas><img id="lk" src="${lock}" style="display:none">
<script>
const S=${JSON.stringify(spec)};const c=document.getElementById('c'),x=c.getContext('2d'),W=1080,H=1920;
const INK='#eef1f6',MUT='#8f98a8',DIM='#232a3a',BLUE='#6b93ff',BG='#07090e',SUB='#c9d0db',RED='rgba(255,70,90,',CYN='rgba(70,220,255,';
const cl=v=>Math.max(0,Math.min(1,v)),E=v=>{v=cl(v);return v<.5?4*v*v*v:1-Math.pow(-2*v+2,3)/2},seg=(t,a,d)=>cl((t-a)/d),L=(a,b,k)=>a+(b-a)*k;
const F=(sz,w,m)=>x.font=(w||700)+' '+sz+'px '+(m?'ML, MX, monospace':'AL, AX, sans-serif');
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const BGP=[];for(let i=0;i<140;i++)BGP.push({x:rnd()*W,y:rnd()*H,z:.2+rnd()*.8,s:rnd()});
function T(s,X,Y,sz,col,o,w,m,ls,al){if(o<=0)return;x.save();x.globalAlpha=o;F(sz,w,m);x.fillStyle=col;if(ls)x.letterSpacing=ls+'px';if(al)x.textAlign=al;x.fillText(s,X,Y);x.restore();}
function wrap(s,X,Y,sz,maxw,lh,col,o,w,al){F(sz,w);const ws=s.split(' ');const lines=[];let line='';for(const q of ws){const t=line?line+' '+q:q;if(x.measureText(t).width>maxw&&line){lines.push(line);line=q;}else line=t;}lines.push(line);
 x.save();x.globalAlpha=o;x.fillStyle=col;if(al)x.textAlign=al;lines.forEach((l,i)=>x.fillText(l,X,Y+i*lh));x.restore();}
const N=100,P=S.p;
// tesserakt: 16 köşe, 32 kenar; her kenarda 3 nokta = 96 + 4 köşe = 100
const V=[];for(let i=0;i<16;i++)V.push([i&1?1:-1,i&2?1:-1,i&4?1:-1,i&8?1:-1]);
const ED=[];for(let i=0;i<16;i++)for(let b=0;b<4;b++){const j=i^(1<<b);if(j>i)ED.push([i,j]);}
const PT=[];ED.forEach(([a,b])=>[.2,.5,.8].forEach(k=>PT.push([a,b,k])));[0,5,10,15].forEach(v=>PT.push([v,v,0]));
function proj(v,t,amp,spin){let [X,Y,Z,Wd]=v;const a=spin,b=t*.23;
 let x1=X*Math.cos(a)-Wd*Math.sin(a),w1=X*Math.sin(a)+Wd*Math.cos(a);let z1=Z*Math.cos(b)-w1*Math.sin(b),w2=Z*Math.sin(b)+w1*Math.cos(b);
 const k=2.2/(3-w2);let px=x1*k,py=Y*k,pz=z1*k;const ry=t*.3,rx=.5;
 let qx=px*Math.cos(ry)+pz*Math.sin(ry),qz=-px*Math.sin(ry)+pz*Math.cos(ry);let qy=py*Math.cos(rx)-qz*Math.sin(rx),qz2=py*Math.sin(rx)+qz*Math.cos(rx);
 const f=1/(1-.18*qz2),s=(210+amp*28)*f;return [540+qx*s,1040+qy*s,qz2];}
const grid=[];for(let i=0;i<N;i++){const r=Math.floor(i/10),q=i%10;grid.push([540-4.5*64+q*64,760+r*64]);}
const cL=Math.max(3,Math.ceil(P/10)),cR=Math.max(3,Math.ceil((100-P)/10)),XL=140,XR=XL+cL*56+90; // 20.12: yüksek P'de sütun taşmasın
const two=[];{let a=0,b=0;for(let i=0;i<N;i++){if(i<P){const r=Math.floor(a/cL),q=a%cL;two.push([XL+q*56,760+r*56]);a++;}else{const r=Math.floor(b/cR),q=b%cR;two.push([XR+q*56,760+r*56]);b++;}}}
// 4. boyut dönüşü: konuşmanın birikimli enerjisiyle hızlanır
const SPIN=[0];for(let i=1;i<S.envArr.length+200;i++)SPIN.push(SPIN[i-1]+(.012+(S.envArr[i]||0)*.05));
const lerp2=(a,b,k)=>[L(a[0],b[0],k),L(a[1],b[1],k)];
const fmt=ms=>{const d=new Date(ms);return String(d.getUTCDate()).padStart(2,'0')+'.'+String(d.getUTCMonth()+1).padStart(2,'0')+'.'+d.getUTCFullYear();};
function bg(t){x.fillStyle=BG;x.fillRect(0,0,W,H);
 for(const p of BGP){const y=((p.y-t*16*p.z)%H+H)%H;x.globalAlpha=.06+.3*p.z;x.fillStyle=p.s>.88?BLUE:MUT;x.fillRect(p.x,y,1.5*p.z+1,(1.5+t*0+ (p.z>.8?6:0))*p.z+1);}x.globalAlpha=1;
 // ışık konisi çizgileri (geçmiş/gelecek)
 x.save();x.globalAlpha=.07;x.strokeStyle=BLUE;x.lineWidth=2;x.beginPath();x.moveTo(540-760,1040-760);x.lineTo(540+760,1040+760);x.moveTo(540+760,1040-760);x.lineTo(540-760,1040+760);x.stroke();x.restore();
 x.globalAlpha=.06;x.fillStyle='#000';for(let y=0;y<H;y+=5)x.fillRect(0,y,W,2);x.globalAlpha=1;}
function hud(t,lk){x.strokeStyle=MUT;x.lineWidth=3;const m=56,Ln=56;[[m,m,1,1],[W-m,m,-1,1],[m,H-m,1,-1],[W-m,H-m,-1,-1]].forEach(([a,b,sx,sy])=>{x.beginPath();x.moveTo(a,b+sy*Ln);x.lineTo(a,b);x.lineTo(a+sx*Ln,b);x.stroke();});
 T('PLANCK · '+S.alan,72,128,22,MUT,1,500,true,2);T('KAYNAK ZAMANI '+S.cevap,W-72,128,22,BLUE,lk,500,true,2,'right');T('GECİKME −'+S.gun+' GÜN · YEREL '+S.kayit,W-72,162,18,MUT,lk,500,true,2,'right');
 T('@PLANCK.NEWS',72,H-96,22,MUT,1,500,true,2);T('SUNUCU: CLAUDE · YAPAY ZEKÂ',W-72,H-96,22,MUT,1,500,true,2,'right');}
function dot(X,Y,r,col,a,blur,split){if(split>0.4){x.globalAlpha=a*.55;x.fillStyle=RED+'1)';x.beginPath();x.arc(X-split,Y,r,0,6.283);x.fill();x.fillStyle=CYN+'1)';x.beginPath();x.arc(X+split,Y,r,0,6.283);x.fill();}
 x.globalAlpha=a;x.fillStyle=col;x.shadowColor=BLUE;x.shadowBlur=blur;x.beginPath();x.arc(X,Y,r,0,6.283);x.fill();x.shadowBlur=0;}
function draw(t){const tt=S.t;const fi=Math.min(S.envArr.length-1,Math.floor(t*30));const amp=t<S.envArr.length/30?S.envArr[fi]:0;
 const LD=S.LEAD,HKE=S.baslik?Math.max(LD+.6,2.8):0,LA=Math.max(LD,HKE),lk=S.baslik?E(seg(t,HKE-.25,.25)):E(seg(t,LD-.25,.25));bg(t);hud(t,lk);
 // v3.1 (19.12): kanca/kapak — ilk karede 'CLAUDE SESLENİYOR', başlık, sayı, soru
 if(S.baslik&&t<HKE){const o=1-seg(t,HKE-.4,.4);const pu=.55+.45*Math.sin(t*6);x.save();x.globalAlpha=o*pu;x.fillStyle=BLUE;x.shadowColor=BLUE;x.shadowBlur=18;x.beginPath();x.arc(108,541,9,0,6.283);x.fill();x.restore();
  T('CLAUDE SESLENİYOR',134,550,30,BLUE,o,500,true,5);const hy=S.baslik.length>0?(()=>{x.save();x.globalAlpha=o*.45;F(100,700);x.fillStyle=RED+'1)';wrap(S.baslik,93,720,100,890,110,RED+'1)',o*.45,700);wrap(S.baslik,99,720,100,890,110,CYN+'1)',o*.45,700);x.restore();F(100,700);const ws=S.baslik.split(' ');let n=1,ln='';for(const q of ws){const tt2=ln?ln+' '+q:q;if(x.measureText(tt2).width>890&&ln){n++;ln=q;}else ln=tt2;}wrap(S.baslik,96,720,100,890,110,INK,o,700);return 720+(n-1)*110;})():720;
  T('%'+P,84,hy+330,300,BLUE,o,500,true,-8);F(42,400);wrap(S.soru,96,hy+430,42,880,56,SUB,o,400);T('SON TARİH '+S.cevap+" · CLAUDE'UN HESABI",96,hy+640,26,MUT,o,500,true,3);}
 // açılış: tarih geri sayar (cevap günü → bugün), sinyal kilitlenir
 if(!S.baslik&&t<LD+.6){const k=E(seg(t,.1,LD-.35));const ms=S.k0+Math.round(S.gun*(1-k))*864e5;const o=1-seg(t,LD+.1,.4);
  const jx=(1-lk)*(rnd()-.5)*14;T('SİNYAL · GELECEKTEN',540,560+(S.baslik?120:0),26,BLUE,o,500,true,6,'center');
  x.save();x.globalAlpha=o*.6;F(118,500,true);x.textAlign='center';x.fillStyle=RED+'1)';x.fillText(fmt(ms),540-6+jx,700+(S.baslik?120:0));x.fillStyle=CYN+'1)';x.fillText(fmt(ms),540+6+jx,700+(S.baslik?120:0));x.restore();
  T(fmt(ms),540+jx,700+(S.baslik?120:0),118,INK,o,500,true,0,'center');T(k<1?'GERİ SAYIM: −'+Math.round(S.gun*(1-k))+' GÜN':'KİLİTLENDİ',540,770+(S.baslik?120:0),24,MUT,o,500,true,4,'center');
  const fl=seg(t,LD-.3,.08)*(1-seg(t,LD-.2,.3));if(fl>0){x.globalAlpha=fl*.35;x.fillStyle=INK;x.fillRect(0,0,W,H);x.globalAlpha=1;}}
 const toGrid=E(seg(t,tt.sayi-.2,1.0)), toTwo=E(seg(t,tt.dunya,1.2)), back=E(seg(t,tt.donus,1.4)), out=seg(t,tt.son+.2,.8);
 const tw=1-toGrid*(1-back);const spin=SPIN[Math.min(SPIN.length-1,fi)];
 const VP=V.map(v=>proj(v,t,amp,spin));
 // kenarlar
 const ap=seg(t,LA-.5,.9)*(1-out);
 if(tw>0.02&&ap>0){x.save();x.lineWidth=1.6;ED.forEach(([a,b],e)=>{const z=(VP[a][2]+VP[b][2])/2;x.globalAlpha=tw*ap*L(.06,.28,(z+1.2)/2.4)*(.7+amp*.8);x.strokeStyle=BLUE;x.beginPath();x.moveTo(VP[a][0],VP[a][1]);x.lineTo(VP[b][0],VP[b][1]);x.stroke();});x.restore();}
 // ħ çekirdek
 {const ho=tw*ap*(.15+amp*.5);if(ho>.01){x.save();x.globalAlpha=ho;x.fillStyle=BLUE;x.shadowColor=BLUE;x.shadowBlur=40;F(120,400);x.textAlign='center';x.fillText('ħ',540,1082);x.restore();}}
 const pts=PT.map(([a,b,k],i)=>{const A=VP[a],B=VP[b];return [i,[L(A[0],B[0],k),L(A[1],B[1],k),L(A[2],B[2],k)]];});pts.sort((p,q)=>p[1][2]-q[1][2]);
 const split=(1.5+amp*9)*tw+(1-lk)*12;
 x.save();for(const [i,sp] of pts){const dep=cl((sp[2]+1.2)/2.4);let p=[sp[0],sp[1]];
  if(toGrid>0)p=lerp2(p,grid[i],toGrid); if(toTwo>0)p=lerp2(p,two[i],toTwo); if(back>0)p=lerp2(p,[sp[0],sp[1]],back);
  const appear=seg(t,LA-.6+i/N*.5,.25);const a=ap*appear;if(a<=0)continue;
  const inGrid=toGrid>0.05&&back<.95;const lit=i<P;
  if(inGrid&&!lit){x.globalAlpha=a*.9;x.strokeStyle=DIM;x.lineWidth=3;x.beginPath();x.arc(p[0],p[1],13,0,6.283);x.stroke();continue;}
  const r=L(L(3.5,9,dep)+amp*2,15,1-tw);
  dot(p[0],p[1],r,inGrid?BLUE:INK,a*L(L(.35,1,dep),1,1-tw),inGrid?16:(8+amp*24)*dep,inGrid?0:split*dep);}
 x.restore();
 // metinler
 const BY=S.baslik?190:0;
 if(S.baslik){const ab=seg(t,HKE-.1,.5)*(1-seg(t,tt.soru-.4,.4));F(72,700);const bs=Math.min(72,Math.floor(72*888/x.measureText(S.baslik).width));x.save();x.globalAlpha=ab*.5;F(bs,700);x.fillStyle=RED+'1)';x.fillText(S.baslik,96-3*(1-lk),330);x.fillStyle=CYN+'1)';x.fillText(S.baslik,96+3*(1-lk),330);x.restore();T(S.baslik,96,330,bs,INK,ab,700);T(S.ust||'',96,250,26,BLUE,ab,500,true,4);}
 const a0=seg(t,tt.kayit,.6)*(1-seg(t,(tt.tanis||tt.soru)-.4,.4));T('KAYIT',96,380+BY,28,MUT,a0,500,true,4);T(S.kayit_uzun,96,450+BY,58,INK,a0,700);
 if(tt.tanis){const ai=seg(t,tt.tanis,.6)*(1-seg(t,tt.cevap-.4,.4));if(ai>0){T('SUNUCU',96,380,28,BLUE,ai,500,true,4);T('Claude',96,470,96,INK,ai,700);T("Planck'in sunucusu · yapay zekâ · Anthropic",96,535,30,SUB,ai,400);
  const ak=seg(t,tt.ilke||1e9,.5)*(1-seg(t,tt.cevap-.4,.4));if(ak>0){T('HER SAYI · BİR SON TARİH · BİR HESAP',96,610,24,MUT,ak,500,true,3);}}}
 const a1=seg(t,tt.cevap,.6)*(1-seg(t,tt.soru-.4,.4));T('CEVAP GÜNÜ · BEN ORADAYIM',96+(BY?470:0),380+BY*(BY?1:0)+(BY?0:160),28,BLUE,a1,500,true,4);T(S.cevap_uzun,96+(BY?470:0),450+BY*(BY?1:0)+(BY?0:160),58,INK,a1,700);
 const aq=seg(t,tt.soru,.5)*(1-seg(t,tt.dunya-.2,.4));if(aq>0){T('SORU',96,360,28,BLUE,aq,500,true,4);wrap(S.soru,96,440,54,880,64,INK,aq,700);}
 const an=seg(t,tt.sayi+.6,.5)*(1-seg(t,tt.dunya-.2,.4));if(an>0){T('%'+P,96,1525,170,BLUE,an,500,true,-6);T("100'DE "+P+' · SON TARİH '+S.cevap,420,1500,28,MUT,an,500,true,2);}
 const aw=seg(t,tt.dunya+.6,.5)*(1-seg(t,tt.donus-.2,.4));if(aw>0){T('OLURSA · '+P,XL-35,680,28,BLUE,aw,500,true,3);T('OLMAZSA · '+(100-P),XR-35,680,28,MUT,aw,500,true,3);wrap(S.dunya_not,96,1330,40,880,54,SUB,aw,400);}
 const ad=seg(t,tt.donus+.8,.6)*(1-out);if(ad>0){T('HANGİSİNE YÜRÜDÜĞÜMÜZÜ',540,420,30,MUT,ad,500,true,3,'center');T(S.cevap_uzun.toLocaleUpperCase('tr'),540,520,72,INK,ad,700,false,0,'center');}
 for(const [a,b,s] of S.altyazi){if(S.baslik&&(b<=HKE+.1||t<HKE))continue;const o=seg(t,a,.15)*(1-seg(t,b,.2));if(o>0){x.save();x.globalAlpha=o*.85;x.fillStyle='#000';x.fillRect(80,1600,920,150);x.restore();wrap(s,540,1665,40,860,52,INK,o,700,'center');}}
 const ao=seg(t,tt.son+.4,.6);if(ao>0){const lk2=document.getElementById('lk');x.save();x.globalAlpha=ao;const h=110,w=lk2.naturalWidth/lk2.naturalHeight*h;x.drawImage(lk2,(W-w)/2,780,w,h);x.restore();
  T('Bilginin bittiği yerde tahmin başlar.',W/2,1000,40,INK,ao,400,false,0,'center');
  T('Sunucu ve hesap: Claude (Anthropic\\'in yapay zekâ modeli).',W/2,1120,28,MUT,ao*seg(t,tt.son+.8,.5),400,false,0,'center');
  T('Kuralları insan yazar. Soru kaydı: '+S.soru_id,W/2,1166,19,MUT,ao*seg(t,tt.son+.8,.5),500,true,0,'center');}}
window.draw=draw;</script>`;
(async () => {
  const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.setContent(page); await pg.waitForTimeout(500); await pg.evaluate(() => document.fonts.ready);
  if (process.env.KARE) { for (const s of process.env.KARE.split(',')) { await pg.evaluate(t => window.draw(t), +s); await pg.screenshot({ path: path.join(dir, 'kare-' + s + '.png') }); } await br.close(); return; }
  const tmp = OUT + '.silent.mp4';
  const f = spawn('ffmpeg', ['-y','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',tmp], { stdio: ['pipe','ignore','ignore'] });
  for (let i = 0; i < Math.round(FPS * DUR); i++) { const d = await pg.evaluate(t => { window.draw(t); return document.getElementById('c').toDataURL('image/jpeg', .9).split(',')[1]; }, i / FPS); if (!f.stdin.write(Buffer.from(d, 'base64'))) await new Promise(r => f.stdin.once('drain', r)); }
  f.stdin.end(); await new Promise(r => f.on('close', r)); await br.close();
  const music = path.join(R, 'audio', 'planck-arka-plan-radar-quiet.m4a');
  const fc = `[0:a]loudnorm=I=-15:TP=-1.5,apad=pad_dur=${OUTRO}[v];[1:a]atrim=0:${DUR},volume=0.10,afade=t=in:st=${LEAD}:d=0.8,afade=t=out:st=${(DUR-1.6).toFixed(2)}:d=1.6[m];[v][m]amix=inputs=2:duration=longest:normalize=0[a]`;
  await new Promise((res, rej) => spawn('ffmpeg', ['-y','-i',path.join(dir, spec.audio),'-i',music,'-i',tmp,'-filter_complex',fc,'-map','2:v','-map','[a]','-c:v','copy','-c:a','aac','-ar','48000','-b:a','160k','-t',DUR.toFixed(2),'-movflags','+faststart',OUT], { stdio: 'ignore' }).on('close', c => c ? rej(new Error('ffmpeg audio')) : res()));
  fs.unlinkSync(tmp); console.log(OUT, DUR.toFixed(1) + ' sn');
})();
