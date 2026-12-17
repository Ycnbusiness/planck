// Planck sunucu Reel'i (pilot v2, 17.12.2026): 100 noktalı dönen olasılık küresi + işlenmiş ses.
// Küre konuşurken dalgalanır; sayı söylenince 'çöker' (10x10 ızgara), sonra iki geleceğe ayrılır, sonra yeniden küre olur.
// Kullanım: node scripts/sunucu.js spec.json çıktı.mp4
// spec: {audio, env (30 fps genlik dizisi json yolu), kayit:"16.12.2026", cevap:"15.02.2027", soru, p, soru_id, alan,
//        t:{kayit,cevap,soru,sayi,dunya,donus,son} (saniye), altyazi:[[bas,bit,"metin"],...]}
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { spawn } = require('child_process');
const R = path.join(__dirname, '..', 'brand'); const b64 = f => fs.readFileSync(path.join(R, f)).toString('base64');
const ff = (n, f, w) => `@font-face{font-family:${n};src:url(data:font/woff2;base64,${b64('fonts/' + f)}) format('woff2');font-weight:${w}}`;
const fonts = ff('AL','arimo-latin-400-normal.woff2',400)+ff('AL','arimo-latin-700-normal.woff2',700)+ff('AX','arimo-latin-ext-400-normal.woff2',400)+ff('AX','arimo-latin-ext-700-normal.woff2',700)+ff('ML','ibm-plex-mono-latin-500-normal.woff2',500)+ff('MX','ibm-plex-mono-latin-ext-500-normal.woff2',500);
const lock = 'data:image/svg+xml;base64,' + b64('logos/planck-lockup-reversed.svg');
const specPath = process.argv[2]; const dir = path.dirname(specPath);
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8')); const OUT = process.argv[3] || path.join(dir, 'sunucu.mp4');
spec.envArr = JSON.parse(fs.readFileSync(path.join(dir, spec.env), 'utf8'));
const FPS = 30, OUTRO = 3.2; const DUR = spec.envArr.length / FPS + OUTRO;
spec.DUR = DUR;
const page = `<style>${fonts}body{margin:0;background:#0a0d13}</style><canvas id="c" width="1080" height="1920"></canvas><img id="lk" src="${lock}" style="display:none">
<script>
const S=${JSON.stringify(spec)};const c=document.getElementById('c'),x=c.getContext('2d'),W=1080,H=1920;
const INK='#eef1f6',MUT='#9aa3b2',DIM='#262d3d',BLUE='#6b93ff',BG='#0a0d13',SUB='#c9d0db';
const cl=v=>Math.max(0,Math.min(1,v)),E=v=>{v=cl(v);return v<.5?4*v*v*v:1-Math.pow(-2*v+2,3)/2},seg=(t,a,d)=>cl((t-a)/d),L=(a,b,k)=>a+(b-a)*k;
const F=(sz,w,m)=>x.font=(w||700)+' '+sz+'px '+(m?'ML, MX, monospace':'AL, AX, sans-serif');
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const BGP=[];for(let i=0;i<110;i++)BGP.push({x:rnd()*W,y:rnd()*H,z:.3+rnd()*.7,s:rnd()});
function T(s,X,Y,sz,col,o,w,m,ls,al){if(o<=0)return;x.save();x.globalAlpha=o;F(sz,w,m);x.fillStyle=col;if(ls)x.letterSpacing=ls+'px';if(al)x.textAlign=al;x.fillText(s,X,Y);x.restore();}
function wrap(s,X,Y,sz,maxw,lh,col,o,w,al){F(sz,w);const ws=s.split(' ');const lines=[];let line='';for(const q of ws){const t=line?line+' '+q:q;if(x.measureText(t).width>maxw&&line){lines.push(line);line=q;}else line=t;}lines.push(line);
 x.save();x.globalAlpha=o;x.fillStyle=col;if(al)x.textAlign=al;lines.forEach((l,i)=>x.fillText(l,X,Y+i*lh));x.restore();return Y+(lines.length-1)*lh;}
// --- 100 nokta: siluet, ızgara, iki dünya hedefleri
const N=100,P=S.p;
const sil=[];{ // baş: 34 nokta (iç içe halkalar), omuz/göğüs: 66 nokta
 const cx=540,hy=820;const rings=[[0,1],[46,7],[92,12],[138,14]];rings.forEach(([r,n])=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2+r*.01;sil.push([cx+Math.cos(a)*r,hy+Math.sin(a)*r*1.12]);}});
 const rows=[[1065,4,90],[1115,10,330],[1170,12,430],[1228,13,460],[1286,13,470],[1344,14,470]];rows.forEach(([y,n,w])=>{for(let i=0;i<n;i++){const k=n==1?0:i/(n-1)*2-1;const yy=y+Math.abs(k)*k*0+ (Math.abs(k)>.8?18*(Math.abs(k)-.8)/.2:0);sil.push([cx+k*w/2,yy]);}});
 while(sil.length<N)sil.push([cx,hy]);sil.length=N;}
const FIB=[];for(let i=0;i<N;i++){const y=1-(i+.5)/N*2,r=Math.sqrt(1-y*y),th=i*2.399963;FIB.push([Math.cos(th)*r,y,Math.sin(th)*r]);}
function sph(i,t,amp){const [a,b,c]=FIB[i];const ry=t*.35,rx=.42+Math.sin(t*.2)*.08;
 let X=a*Math.cos(ry)+c*Math.sin(ry),Z=-a*Math.sin(ry)+c*Math.cos(ry),Y=b;const Y2=Y*Math.cos(rx)-Z*Math.sin(rx),Z2=Y*Math.sin(rx)+Z*Math.cos(rx);
 const w=1+.035*Math.sin(t*1.1)+amp*.16*Math.sin(3*Math.atan2(b,a)+t*7+c*4);const R=300*w,f=1/(1-.28*Z2);
 return [540+X*R*f,1040+Y2*R*f,Z2];}
const grid=[];for(let i=0;i<N;i++){const r=Math.floor(i/10),q=i%10;grid.push([540-4.5*64+q*64,760+r*64]);}
// iki dünya: soldaki "olursa" P nokta seyrek sütun, sağdaki "olmazsa" 100-P nokta yoğun küme
const two=[];{let a=0,b=0;for(let i=0;i<N;i++){if(i<P){const r=Math.floor(a/3),q=a%3;two.push([200+q*70,760+r*70]);a++;}else{const r=Math.floor(b/9),q=b%9;two.push([560+q*50,700+r*50]);b++;}}}
const jit=[];for(let i=0;i<N;i++)jit.push([rnd()*6.28,rnd()*6.28,.6+rnd()*.8]);
// ızgarada dolu noktalar: ilk P (sol üstten) — iki dünyada da ilk P soldaki
function lerp2(a,b,k){return [L(a[0],b[0],k),L(a[1],b[1],k)];}
function bg(t){x.fillStyle=BG;x.fillRect(0,0,W,H);for(const p of BGP){const y=((p.y-t*12*p.z)%H+H)%H;x.globalAlpha=.08+.25*p.z;x.fillStyle=p.s>.85?BLUE:MUT;x.fillRect(p.x,y,2*p.z+1,2*p.z+1);}x.globalAlpha=1;
 x.globalAlpha=.05;x.fillStyle='#000';for(let y=0;y<H;y+=6)x.fillRect(0,y,W,2);x.globalAlpha=1;}
function hud(t){x.strokeStyle=MUT;x.lineWidth=3;const m=56,Ln=56;[[m,m,1,1],[W-m,m,-1,1],[m,H-m,1,-1],[W-m,H-m,-1,-1]].forEach(([a,b,sx,sy])=>{x.beginPath();x.moveTo(a,b+sy*Ln);x.lineTo(a,b);x.lineTo(a+sx*Ln,b);x.stroke();});
 T('PLANCK · '+S.alan,72,128,22,MUT,1,500,true,2);T('KAYIT '+S.kayit,W-72,128,22,MUT,1,500,true,2,'right');
 T('@PLANCK.NEWS',72,H-96,22,MUT,1,500,true,2);T('SUNUCU: CLAUDE · YAPAY ZEKÂ',W-72,H-96,22,MUT,1,500,true,2,'right');}
function draw(t){bg(t);hud(t);const tt=S.t;const fi=Math.min(S.envArr.length-1,Math.floor(t*30));const amp=t<S.envArr.length/30?S.envArr[fi]:0;
 // faz ağırlıkları
 const toGrid=E(seg(t,tt.sayi-.2,1.0)), toTwo=E(seg(t,tt.dunya,1.2)), back=E(seg(t,tt.donus,1.4)), out=seg(t,tt.son+.2,.8);
 const unc=L(1,.25,toGrid)*(1-back)+back*1; // siluette belirsizlik titreşimi
 // merkezde soluk ħ
 {const ho=(1-toGrid*(1-back))*(1-out)*(.18+amp*.45);if(ho>0.01){x.save();x.globalAlpha=ho;x.fillStyle=BLUE;x.shadowColor=BLUE;x.shadowBlur=30;F(150,400);x.textAlign='center';x.fillText('ħ',540,1090);x.restore();}}
 const pts=[];for(let i=0;i<N;i++){const sp=sph(i,t,amp);pts.push([i,sp]);}
 pts.sort((a,b)=>a[1][2]-b[1][2]);
 for(const [i,sp] of pts){let p=[sp[0],sp[1]];const dep=(sp[2]+1)/2;
  if(toGrid>0)p=lerp2(p,grid[i],toGrid); if(toTwo>0)p=lerp2(p,two[i],toTwo); if(back>0)p=lerp2(p,[sp[0],sp[1]],back);
  const j=jit[i];const sphW=1-toGrid*(1-back);const dx=Math.sin(t*1.7*j[2]+j[0])*2.5*unc*sphW;
  const dy=Math.cos(t*1.3*j[2]+j[1])*2.5*unc*sphW;const lit=i<P;
  const on=(toGrid>0.05&&back<.95)?(lit?1:0):1; // ızgarada yalnız P nokta dolu
  const rad=L(L(4.5,11,dep)+amp*2.5,15,1-sphW)*(1-out*.4);
  x.save();x.globalAlpha=(1-out)*(on?1:.9)*L(L(.3,1,dep),1,1-sphW);
  if(on&&!(toGrid>0.05&&back<.95)){x.fillStyle=INK;x.shadowColor=BLUE;x.shadowBlur=(6+amp*26)*L(.4,1,dep);}
  else if(on){x.fillStyle=BLUE;x.shadowColor=BLUE;x.shadowBlur=16;}
  else{x.strokeStyle=DIM;x.lineWidth=3;x.beginPath();x.arc(p[0]+dx,p[1]+dy,rad-2,0,6.283);x.stroke();x.restore();continue;}
  x.beginPath();x.arc(p[0]+dx,p[1]+dy,rad,0,6.283);x.fill();x.restore();}
 // üst bilgi satırları
 const a0=seg(t,tt.kayit,.6)*(1-seg(t,tt.soru-.4,.4));T('KAYIT',96,380,28,MUT,a0,500,true,4);T(S.kayit_uzun,96,450,58,INK,a0,700);
 const a1=seg(t,tt.cevap,.6)*(1-seg(t,tt.soru-.4,.4));T('CEVAP GÜNÜ',96,540,28,BLUE,a1,500,true,4);T(S.cevap_uzun,96,610,58,INK,a1,700);
 const aq=seg(t,tt.soru,.5)*(1-seg(t,tt.dunya-.2,.4));if(aq>0){T('SORU',96,360,28,BLUE,aq,500,true,4);wrap(S.soru,96,440,54,880,64,INK,aq,700);}
 const an=seg(t,tt.sayi+.6,.5)*(1-seg(t,tt.dunya-.2,.4));if(an>0){T('%'+P,96,1525,170,BLUE,an,500,true,-6);T("100'DE "+P+' · SON TARİH '+S.cevap,420,1500,28,MUT,an,500,true,2);}
 const aw=seg(t,tt.dunya+.6,.5)*(1-seg(t,tt.donus-.2,.4));if(aw>0){T('OLURSA · '+P,165,640,28,BLUE,aw,500,true,3);T('OLMAZSA · '+(100-P),560,640,28,MUT,aw,500,true,3);
  wrap(S.dunya_not,96,1330,40,880,54,SUB,aw,400);}
 const ad=seg(t,tt.donus+.8,.6)*(1-out);if(ad>0){T('HANGİSİNE YÜRÜDÜĞÜMÜZÜ',540,420,30,MUT,ad,500,true,3,'center');T(S.cevap_uzun.toLocaleUpperCase('tr'),540,520,72,INK,ad,700,false,0,'center');}
 // altyazı
 for(const [a,b,s] of S.altyazi){const o=seg(t,a,.15)*(1-seg(t,b,.2));if(o>0){x.save();x.globalAlpha=o*.85;x.fillStyle='#000';x.fillRect(80,1600,920,150);x.restore();wrap(s,540,1665,40,860,52,INK,o,700,'center');}}
 // kapanış
 const ao=seg(t,tt.son+.4,.6);if(ao>0){const lk=document.getElementById('lk');x.save();x.globalAlpha=ao;const h=110,w=lk.naturalWidth/lk.naturalHeight*h;x.drawImage(lk,(W-w)/2,780,w,h);x.restore();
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
  const fc = `[0:a]loudnorm=I=-15:TP=-1.5,apad=pad_dur=${OUTRO}[v];[1:a]atrim=0:${DUR},volume=0.12,afade=t=in:d=0.8,afade=t=out:st=${(DUR-1.6).toFixed(2)}:d=1.6[m];[v][m]amix=inputs=2:duration=longest:normalize=0[a]`;
  await new Promise((res, rej) => spawn('ffmpeg', ['-y','-i',path.join(dir, spec.audio),'-i',music,'-i',tmp,'-filter_complex',fc,'-map','2:v','-map','[a]','-c:v','copy','-c:a','aac','-ar','48000','-b:a','160k','-t',DUR.toFixed(2),'-movflags','+faststart',OUT], { stdio: 'ignore' }).on('close', c => c ? rej(new Error('ffmpeg audio')) : res()));
  fs.unlinkSync(tmp); console.log(OUT, DUR.toFixed(1) + ' sn');
})();
