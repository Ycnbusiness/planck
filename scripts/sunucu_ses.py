#!/usr/bin/env python3
"""Sunucu ses işleme (SUNUCU.md v3b): ham.mp3 -> ses.wav + env.json + cümle zamanları.
Kullanım: python3 scripts/sunucu_ses.py KLASÖR LEAD
Çıktı: KLASÖR/ses.wav, env.json, zaman.json (konuşma parçalarının [başla, bitir] listesi, lead hariç)."""
import sys, subprocess, json, re, numpy as np
d, LEAD = sys.argv[1], float(sys.argv[2])
ham = f"{d}/ham.mp3"
fc = ("[0:a]aresample=44100,asetrate=44100*0.94,aresample=44100,atempo=1.0638,asplit=3[m][r][z];"
      "[r]aecho=0.8:0.5:7:0.3,highpass=f=1200,volume=0.15[r2];"
      "[z]afftfilt=real='hypot(re,im)':imag='0':win_size=512:overlap=0.75,lowpass=f=3500,volume=0.22[z2];"
      "[m][r2][z2]amix=inputs=3:normalize=0,asplit=2[d][rv];"
      "[rv]areverse,aecho=0.8:0.4:45:0.3,areverse,highpass=f=700,volume=0.18[pre];"
      "[d][pre]amix=inputs=2:normalize=0[voice];")
if LEAD > 0:
    fc += (f"anoisesrc=color=pink:d={LEAD}:a=0.05,aformat=sample_rates=44100:channel_layouts=mono[n];"
           f"sine=f=55:d={LEAD}:sample_rate=44100,volume=0.25[s];[n][s]amix=inputs=2:normalize=0[intro];"
           "[voice]aformat=sample_rates=44100:channel_layouts=mono[v2];[intro][v2]concat=n=2:v=0:a=1,alimiter=limit=0.9[out]")
else:  # 22.12: ffmpeg'de d=0 "sonsuz" demek; lead 0'da giriş sinyali eklenmez
    fc += "[voice]aformat=sample_rates=44100:channel_layouts=mono,alimiter=limit=0.9[out]"
subprocess.run(["ffmpeg","-v","error","-y","-i",ham,"-filter_complex",fc,"-map","[out]",f"{d}/ses.wav"],check=True)
# zarf: 16k mono, 533 örnek/kare (30 fps)
raw = subprocess.run(["ffmpeg","-v","error","-i",f"{d}/ses.wav","-ac","1","-ar","16000","-f","s16le","-"],capture_output=True,check=True).stdout
a = np.frombuffer(raw,dtype=np.int16).astype(np.float32)/32768
n = len(a)//533; rms = np.sqrt((a[:n*533].reshape(n,533)**2).mean(1))
rms = rms/ (np.percentile(rms,98) or 1); rms = np.clip(rms,0,1)
rms = np.convolve(rms,np.ones(3)/3,mode='same'); rms[:int(LEAD*30)] = 0
json.dump([round(float(v),3) for v in rms], open(f"{d}/env.json","w"))
# konuşma parçaları (ham ses; işleme süreyi değiştirmez: 0.94×1.0638≈1)
err = subprocess.run(["ffmpeg","-i",ham,"-af","silencedetect=n=-35dB:d=0.2","-f","null","-"],capture_output=True,text=True).stderr
st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)",err)]; en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)",err)]
dur = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',ham],capture_output=True,text=True).stdout); segs=[]; cur=0.0
for s,e in zip(st,en+[dur]):
    if s>cur+0.15: segs.append([round(cur,2),round(s,2)])
    cur=max(cur,e)
if cur<dur-0.15: segs.append([round(cur,2),round(dur,2)])
json.dump(segs,open(f"{d}/zaman.json","w")); print(len(segs),"parça", round(dur,2),"sn"); print(segs)
