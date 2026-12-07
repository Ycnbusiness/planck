# Pilot raporu · Yöntem v2 (17 Kasım – 7 Aralık 2026) — taslak v0

Hazırlayan: Claude · 07.12.2026 akşam turu · Son hafta (8–14 Ara) verisiyle v1'e dönecek.

## 1. Ne üretildi (data/yayin-log.json, 17.11 sonrası)
- Olay ve Cevap carousel: 17 planlandı · Reel: 12 (Reel önce deneyi 05.12'den beri) · Günün Dosyası: 16 · Haftanın Soruları: 3 (W48–W50) · Story: 2 planlandı, 4 atlandı (kaynak yetmedi).
- Kaçan/geç kalan: 2–6 Aralık arasında sabah turu 4 kez doğrulamadan sonra planlamadan kesildi; 11:00 yayını 3 kez kaçtı, 06.12'de içerik 16:00'ya kaydı. Önlem: "önce planla" kuralı + 10:20 planlama güvencesi (07.12'den beri).

## 2. Kitle
- ~250 takipçi, 705 takip edilen: kitle büyük ölçüde karşılıklı takipten; ilgisiz.
- Carousel görüntüleme ortalaması 126 → 66 (23.11–04.12); erişim 12–31, takipçi dışına neredeyse çıkmıyor. Reels erişimi 77–490 (tek dış kitle kanalı).
- Story anketleri (05.12, 3 anket art arda): 0 oy. Kural değişti: günde tek, ≤8 kelime, hesapsız soru.
- Reklam yok (Yusuf 06.12). Yorum ve Threads denendi/değerlendirildi, iptal. Büyüme = paylaşılabilir Reels (BUYUME §1b).

## 3. Doğruluk (karne, ekip/karne/2026-12.md)
- 10 kapanış: Brier Planck 0,294 · her soruya %50 0,250 · Motor'a göre beceri +0,09.
- Kötü sonucun neredeyse tamamı iki Huang/Nvidia sorusu (%7 ve %15 verdik, oldu). Yön: olan olaylara ortalama %46 vermişiz → olayları **düşük tahmin** eğilimi.
- 10 soru küçük örneklem: hüküm değil uyarı.

## 4. Doğrulama hataları ve düzeltmeler
- Kaynaklar çelişince madde çıkarıldı ya da yeniden yazıldı (NSA, Riyad enkazı, Brent 92,94, KOSPI, Brent haftalık kapanış, Nvidia soruşturma tarifi).
- Tek kaynaklı iddia yayına girmedi (WaPo "İran F-16'yı düşürdü" → resmî sonuç dost ateşi). Doğru karar.
- Eski künye satırı tarama şablonundan sızmaya devam ediyor → scripts/kunye_kontrol.py her planlamadan önce.

## 5. Sistem
- Ücretsiz haber akışı (RSS+GDELT, GitHub Actions, cron-job.org ile 15 dk), Grokbot X taraması (günde 4 e-posta), hikâye klasörleri (20), Claude'u Yen anketi, Haftanın Soruları otomasyonu.
- Kapanan formatlar: Ses ve İz (§2.6 ölçütü, hiç sayı çıkmadı), Quant (durduruldu).

## 6. Anayasa v3 için öneriler (Yusuf onayına)
1. **Ana akış = Reel.** Carousel ana akışta kalsın ama dağıtım hedefi Reel; carousel takipçiye yönelik ikinci katman.
2. **Konu seçiminde paylaşılabilirlik** (kişiye dokunan, Türkiye'ye özgü, tek rakam) ana ölçütlerden biri olsun.
3. **Düşük tahmin düzeltmesi:** Motor'un altına inen her Claude ayarı gerekçesini tek cümleyle yazsın; ay sonunda bu ayarların karnesi ayrı tutulsun.
4. **Planlama önce**: tur içi sıra Anayasa'ya yazılsın (doğrula → planla → diğer işler).
5. **Günde 1 ana içerik tavanı** 19.12 deney ölçümüne kadar kalsın; ölçümden sonra 2'ye çıkma kararı.
6. Kapanan formatlar (Ses ve İz) Anayasa'dan çıkarılsın.

**Yusuf 07.12 20:52: "Öneriler hepsi uygun" → ANAYASA v3 §10 olarak işlendi.**

## 7. Açık kararlar (Yusuf)
- Günlük ana içerik 1 mi 2 mi (19.12 ölçümünden sonra).
- Anayasa v3 maddeleri (6. bölüm).
