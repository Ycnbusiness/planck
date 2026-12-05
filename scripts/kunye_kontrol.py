#!/usr/bin/env python3
"""Yayın öncesi açıklama denetimi: python3 scripts/kunye_kontrol.py posts/KLASÖR [...]
Kontroller: ≤2200 karakter, eski 'Bu içerik ... tarafından hazırlanmıştır' satırı yok,
künye satırları ('Tarama ve hesap: Claude', 'İnsan: Kuralları yazar') var, 'Soru kaydı' var.
Çıkış kodu 1 = en az bir hata."""
import sys, pathlib
KUNYE = ["Tarama ve hesap: Claude", "İnsan: Kuralları yazar"]
hata = 0
for k in sys.argv[1:]:
    for f in sorted(pathlib.Path(k).glob("*caption*.txt")):
        s = f.read_text(); m = []
        if len(s) > 2200: m.append(f"{len(s)} karakter (>2200)")
        if "tarafından hazırlanmıştır" in s: m.append("eski 'Bu içerik…' satırı")
        for x in KUNYE:
            if x.lower() not in s.lower(): m.append(f"künye eksik: {x}")
        if "Soru kaydı" not in s and "%" in s: m.append("'Soru kaydı' yok")
        print(("HATA " if m else "OK   ") + str(f) + (": " + "; ".join(m) if m else f" ({len(s)})"))
        hata |= bool(m)
sys.exit(1 if hata else 0)
