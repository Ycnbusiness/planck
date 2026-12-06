# Claude'u Yen (onay: Yusuf, 28.11.2026 "Tamam bunu yapalım")

**Amaç:** Okuru seyirciden oyuncuya çevirmek. Planck'in kayıtlı tahmin karnesi oyunun kendisi olur. Bahis yok: para, oran ve ödül yok; yalnız puan (Brier).

## Akış (ilk ay: 1. ve 3. adım; lig ikinci ay)
1. **Soru (gün 0):** Sicilde açık, 7–45 gün içinde kapanan, sonucu herkesin göreceği tek bir soru. Okur oy verir; Claude'un sayısı **gizli**.
2. **Açılış (gün 1):** "Siz %X, Claude %Y" ve tek cümlelik neden. (İlk ay isteğe bağlı.)
3. **Kapanış (son tarih):** Sonuç; okur çoğunluğunun ve Claude'un puanı; "Bu tur kim kazandı?"
4. **Ay sonu ligi:** Okur ortalaması ve Claude; isimler maskeli (@m***r). İkinci ay.

## Soru seçimi
- Herkesin anlayacağı, takvimli, kâhin testinden geçen soru (faiz kararı, akaryakıt, resmî veri, lansman, karar tarihi).
- Anayasa §9 ve bahis testi aynen geçerli: şiddet, seçim kazananı, kişi, maç sonucu yok.
- Haftada 2–3 soru; aynı anda en fazla 5 açık oyun sorusu.

## Puanlama
- Okur oyu (Evet oranı) bir olasılık gibi puanlanır: Evet %68 → 0,68.
- Claude: sicildeki sayı (oy kapandığı anki).
- Brier: (p − sonuç)². Düşük olan kazanır. Karne dili: "Dedik %X · Oldu/Olmadı".

## Karar (Yusuf, 03.12.2026: "Mecbur öyle yapacağız her gün hazırlayacaksın ben atıcam")
- Oy kanalı = (a) Story anketi. Claude her sabah `posts/BUGÜN-anket/` altında `story.png` (1080x1920, `node scripts/anket.js spec.json klasör/`) ve `anket.txt` (soru + 2 şık + yer) üretir, SendUserFile ile Yusuf'a gönderir; Yusuf telefondan atıp anket çıkartmasını alt-orta boşluğa ekler.
- Soru: sicilde açık, 7–45 gün içinde kapanan, sayısı hiçbir açıklamada yayımlanmamış (gizli kalmalı). Aynı soru tekrar kullanılmaz.
- Anketsiz haber story'leri Business Suite > planck.news > Hikaye oluştur ile Claude tarafından planlanır (03.12 doğrulandı: planck.news MBS'de bağlı, story planlanabiliyor; anket çıkartması yok).

## Eski açık karar (kapandı)
- Oy kanalı: Story anketi yalnız telefondan atılabilir (web ve Business Suite anket çıkartması koyamıyor). Seçenekler: (a) Yusuf telefondan Story atar, kart hazır gelir; (b) gönderide "yoruma EVET/HAYIR yaz", Claude sayar; (c) ileride basit tahmin sayfası.

## Sonuç: ilk anket turu (05.12, 3 story art arda, 18:08 → 06.12 18:08)
- [stated by Yusuf] Üç ankete de oy gelmedi (0 etkileşim). Story görüntülenme sayısı henüz kayıtlı değil.
- Okuma: Kitle küçük (~250 takipçi) ve 3 story art arda gelince ilkinden sonra kaydırılıp geçiliyor. Sorular uzun, hesap gerektiriyor (%10,50 / %0,92). Oy vermek için bir sebep de sunulmuyor.
- Bundan sonra: günde **tek** anket. Soru 8 kelimeyi geçmez ve hesap gerektirmez. Çıkartma ekranın üst yarısına konur. Atış saati 12:00–13:00. Ertesi gün sonucu ve Claude'un sayısını gösteren bir "sonuç story'si" atılır. Taban ölçümleri bekletilir.
