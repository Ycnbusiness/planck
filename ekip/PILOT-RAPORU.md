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

---

# v1 · Son hafta (8–14 Aralık) · 14.12 akşam turu

## A. Üretim (yayin-log, planck.news)
- Olay ve Cevap carousel 6 planlandı + 1 belirsiz (14.12 G20) · Reel 6 + 1 belirsiz · Günün Dosyası 5 planlandı (14.12 dahil, 21:10), 1 atlandı (10.12, tur 3s47dk takıldı) · Story anket 4 hazırlandı (Yusuf'a gönderildi).
- "Önce planla" kuralı işledi: 10–13.12 sabah planlamaları ~08:10'da bitti; 07.12 öncesi 3 kaçan 11:00 yayınına karşı bu hafta 0 kaçan (14.12 hariç, sebep Instagram).
- 14.12: Instagram web planlayıcısı 4 denemede takıldı ("paylaşılamadı" / "Planlanıyor"); akşam Dosyası aynı akışla sorunsuz planlandı → arıza geçici, Meta tarafında.

## B. Doğrulama
- Tarama maddelerinin belirgin kısmı doğrulamada düştü ya da düzeltildi: eski yıl verisi, yanlış can kaybı (Zaporijya "20 ölü"), doğrulanamayan Putin/Ukrayna cümlesi, Riyad haberinde kaynak Reuters→AFP. Hiçbiri yayına girmeden yakalandı.
- Ders: tarama haberleri "aday"dır; her madde için tarihli 2 ajans araması zorunlu kalmalı (yıl kontrolü dahil: arama sonuçları 2023 Gansu, Haziran Kuveyt gibi eski olayları getiriyor).
- Toplayıcı: 12.12 03:45 UTC çakışan push hatası → yeniden deneme döngüsü eklendi, o tarihten beri hata yok.

## C. Eksik veri (Yusuf'tan bekleniyor)
- Son hafta Reel/carousel/Dosya görüntüleme ekran görüntüleri → 19.12 deney ölçümü (taban: carousel 66, Reel ~190, Dosya ~60).
- Anlama anketi 2. tur yanıt sayısı (≥30 ise PILOT maddesi kapanır).
- 14.12 G20 gönderilerinin Planlanmış içerik durumu (çift kopya kontrolü).

## D. Öneri
- Instagram web takılırsa aynı turda en fazla 1 yeniden deneme; ikincisinde dosyaları Yusuf'a gönder (çift kopya riskini sıfırlar).
