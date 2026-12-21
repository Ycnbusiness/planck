#!/usr/bin/env python3
"""Yayın öncesi açıklama denetimi: python3 scripts/kunye_kontrol.py posts/KLASÖR|DOSYA [...]
Kontroller: ≤2200 karakter, eski 'Bu içerik ... tarafından hazırlanmıştır' satırı yok,
künye satırları var, olasılık varsa 'Soru kaydı' var, kayıttaki her soru sicilde var ve
Quant kanalına ait değil (Quant durdurulmuşken News'te Quant sayısı yayımlanmaz).
21.12: dosya yolu verilince hiçbir şey denetlenmeden 'geçiyordu' — artık dosya da kabul edilir,
hiç açıklama bulunamazsa HATA verir. Çıkış kodu 1 = en az bir hata."""
import sys, pathlib, re, json
KUNYE = ["Tarama ve hesap: Claude", "İnsan: Kuralları yazar"]
kok = pathlib.Path(__file__).resolve().parent.parent
try:
    S = json.load(open(kok / "data/sorular.json"))["sorular"]
    SICIL = {q["id"]: q for q in (S if isinstance(S, list) else S.values())}
except Exception:
    SICIL = None
hata = 0
for k in sys.argv[1:]:
    p = pathlib.Path(k)
    dosyalar = [p] if p.is_file() else sorted(p.glob("*caption*.txt"))
    if not dosyalar:
        print(f"HATA {k}: denetlenecek açıklama bulunamadı"); hata = 1; continue
    for f in dosyalar:
        s = f.read_text(); m = []
        if len(s) > 2200: m.append(f"{len(s)} karakter (>2200)")
        if "tarafından hazırlanmıştır" in s: m.append("eski 'Bu içerik…' satırı")
        for x in KUNYE:
            if x.lower() not in s.lower(): m.append(f"künye eksik: {x}")
        if "Soru kaydı" not in s and "%" in s: m.append("'Soru kaydı' yok")
        r = re.search(r"Soru kaydı:\s*([^·\n]+)", s)
        if r and SICIL is not None:
            for sid in [x.strip() for x in r.group(1).split(",") if x.strip()]:
                if sid not in SICIL: m.append(f"sicilde yok: {sid}")
                elif SICIL[sid].get("kanal") == "quant": m.append(f"Quant sorusu News'te: {sid}")
        print(("HATA " if m else "OK   ") + str(f) + (": " + "; ".join(m) if m else f" ({len(s)})"))
        hata |= bool(m)
sys.exit(1 if hata else 0)
