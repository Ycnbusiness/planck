#!/usr/bin/env python3
"""Planck haber akışı: ücretsiz RSS + GDELT toplayıcı (LLM yok). GitHub Actions'ta 15 dk'da bir çalışır.
Çıktı: data/akis/havuz.json (son 36 saat, ham), data/akis/son.json (kümelenmiş, puanlı; turlar bunu okur)."""
import json, re, time, urllib.request, urllib.parse, email.utils, datetime as dt, os, sys, hashlib
import xml.etree.ElementTree as ET
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'data', 'akis')
K = json.load(open(os.path.join(D, 'kaynaklar.json')))
ANAHTAR = json.load(open(os.path.join(D, 'anahtar.json')))
NOW = dt.datetime.now(dt.timezone.utc)
UA = {'User-Agent': 'Mozilla/5.0 (planck-akis; +https://github.com/Ycnbusiness/planck)'}
STOP = set('the a an of to in on for and or with at by from as is are was be has have after over into new says said amid us u.s. its it this that than will vs ve ile bir bu da de için olarak'.split())

def get(url, t=20):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=t) as r: return r.read()

def tarih(s):
    if not s: return None
    try:
        d = email.utils.parsedate_to_datetime(s)
        return (d if d.tzinfo else d.replace(tzinfo=dt.timezone.utc)).astimezone(dt.timezone.utc)
    except Exception: pass
    for f in ('%Y-%m-%dT%H:%M:%S%z', '%Y-%m-%dT%H:%M:%SZ', '%Y%m%dT%H%M%SZ'):
        try:
            d = dt.datetime.strptime(s.strip(), f)
            return (d if d.tzinfo else d.replace(tzinfo=dt.timezone.utc)).astimezone(dt.timezone.utc)
        except Exception: pass
    return None

def alan(url):
    h = urllib.parse.urlparse(url).netloc.lower()
    return h[4:] if h.startswith('www.') else h

def rss(ad, url):
    out = []
    root = ET.fromstring(get(url))
    items = root.iter()
    for it in items:
        tag = it.tag.split('}')[-1]
        if tag not in ('item', 'entry'): continue
        g = lambda n: next((c for c in it if c.tag.split('}')[-1] == n), None)
        t = g('title'); l = g('link'); p = g('pubDate') or g('published') or g('updated') or g('date')
        src = g('source')
        baslik = (t.text or '').strip() if t is not None else ''
        link = ((l.text or '').strip() or l.get('href', '')) if l is not None else ''
        kaynak = ad
        if src is not None and (src.text or '').strip():  # Google News: gerçek yayıncı
            kaynak = src.text.strip(); baslik = re.sub(r'\s+-\s+' + re.escape(kaynak) + r'$', '', baslik)
        if baslik: out.append({'baslik': baslik, 'link': link, 'kaynak': kaynak, 'akis': ad, 'zaman': (tarih(p.text) if p is not None else None)})
    return out

def gdelt(url):
    js = json.loads(get(url, 30) or b'{}')
    return [{'baslik': a.get('title', '').strip(), 'link': a.get('url', ''), 'kaynak': a.get('domain', ''), 'akis': 'GDELT', 'zaman': tarih(a.get('seendate'))} for a in js.get('articles', []) if a.get('title')]

def jetonlar(s):
    s = re.sub(r"[^\wçğıöşüâîû'\- ]", ' ', s.lower())
    return {w for w in s.split() if len(w) > 2 and w not in STOP}

def main():
    havuz_p = os.path.join(D, 'havuz.json')
    havuz = json.load(open(havuz_p)) if os.path.exists(havuz_p) else []
    yeni, hata = [], {}
    for ad, url in K['rss'].items():
        try: yeni += rss(ad, url)
        except Exception as e: hata[ad] = str(e)[:120]
    try: yeni += gdelt(K['gdelt'])
    except Exception as e: hata['GDELT'] = str(e)[:120]
    var = {h['id'] for h in havuz}
    for h in yeni:
        z = h['zaman'] or NOW
        if NOW - z > dt.timedelta(hours=36): continue
        h['zaman'] = z.isoformat(timespec='minutes')
        h['id'] = hashlib.sha1((h['baslik'].lower() + h['kaynak'].lower()).encode()).hexdigest()[:12]
        if h['id'] not in var: havuz.append(h); var.add(h['id'])
    sinir = (NOW - dt.timedelta(hours=36)).isoformat()
    havuz = sorted([h for h in havuz if h['zaman'] >= sinir[:16]], key=lambda h: h['zaman'], reverse=True)[:3000]
    # kümeleme: başlık jeton benzerliği (Jaccard)
    kumeler = []
    for h in sorted(havuz, key=lambda h: h['zaman']):
        j = jetonlar(h['baslik'])
        if len(j) < 3: continue
        en, eb = None, 0.0
        for k in kumeler:
            b = len(j & k['j']) / max(1, len(j | k['j']))
            if b > eb: en, eb = k, b
        if en and eb >= 0.34:
            en['ogeler'].append(h); en['j'] |= j
        else:
            kumeler.append({'j': set(j), 'ogeler': [h]})
    cikti = []
    for k in kumeler:
        og = k['ogeler']; kaynaklar = sorted({o['kaynak'] for o in og})
        metin = ' '.join(o['baslik'].lower() for o in og) + ' '
        hik = [ad for ad, kel in ANAHTAR.items() if any(w in metin for w in kel)]
        puan = 2 * len(kaynaklar) + (1.5 if hik else 0) + (1 if og[-1]['zaman'] >= (NOW - dt.timedelta(hours=6)).isoformat()[:16] else 0)
        cikti.append({'baslik': og[-1]['baslik'], 'kaynak_sayisi': len(kaynaklar), 'kaynaklar': kaynaklar[:12],
                      'ilk': og[0]['zaman'], 'son': og[-1]['zaman'], 'hikaye': hik, 'puan': round(puan, 1),
                      'linkler': [{'kaynak': o['kaynak'], 'baslik': o['baslik'], 'link': o['link'], 'zaman': o['zaman']} for o in og[-8:]]})
    cikti.sort(key=lambda c: (c['puan'], c['son']), reverse=True)
    json.dump(havuz, open(havuz_p, 'w'), ensure_ascii=False)
    json.dump({'guncelleme': NOW.isoformat(timespec='minutes'), 'haber_sayisi': len(havuz), 'kume_sayisi': len(cikti),
               'hatali_akislar': hata, 'iki_kaynakli': sum(1 for c in cikti if c['kaynak_sayisi'] >= 2),
               'kumeler': cikti[:200]}, open(os.path.join(D, 'son.json'), 'w'), ensure_ascii=False, indent=1)
    print(f"{len(yeni)} yeni okundu, havuz {len(havuz)}, küme {len(cikti)}, 2+ kaynak {sum(1 for c in cikti if c['kaynak_sayisi']>=2)}, hata {len(hata)}")

if __name__ == '__main__': main()
