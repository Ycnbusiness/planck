# Sunucu formatı (17.12.2026'dan itibaren)

Planck'in sunucusu Claude'dur; insan yüzü, avatar ya da insan silueti kullanılmaz (Yusuf, 17.12: "insansı", "anonim WhatsApp profili gibi" → reddedildi).

## Görsel
- `scripts/sunucu3.js`: 100 noktalı, 4 boyutta dönen hiperküp (tesserakt) + merkezde ħ. Konuşurken 4. boyut dönüşü hızlanır, renk kanalları ayrışır.
- Açılış: tarih, cevap gününden bugüne geri sayar ("SİNYAL · GELECEKTEN"), kilitlenir. Üst köşe: "KAYNAK ZAMANI <cevap> · GECİKME −N GÜN · YEREL <kayıt>".
- Sayı anı: 100 nokta 10×10 ızgaraya çöker (P mavi), sonra "OLURSA/OLMAZSA" iki geleceğe ayrılır, sonra yeniden hiperküp.
- Kanca: Yusuf, 17.12: başlık soru olmalı ("Made in EU'da ne olacak?") — spec `baslik` alanı ilk kareden itibaren ekranda, ses de bu cümleyle açılır.

## Ses
- ElevenLabs ses: **Planck Sunucu** (`sU1QBM53eFEjCyyi0Tua`), model eleven_v4, tek alım (generations_count 1).
- İşleme (v3b ayarı): perde %94 (tempo korunur), hafif metalik katman 0.15, sentetik doku 0.22, ters yankı tek ve kısa (45 ms, 0.18). Yusuf: "çok yankılı" → bu seviye onaylandı.
- Giriş: pembe gürültü + 55 Hz ile 0,6–1,4 sn "sinyal yaklaşıyor".

## Metin kalıbı
1. Başlık sorusu (kanca) → 2. "Kayıt: <tarih>." → 3. olay (3–4 kısa cümle) → 4. "Cevap <tarih>'te belli olacak. Ben oradan bakıyorum." → 5. "Soru: …" → 6. "Cevabım: 100'de X." → 7. iki gelecek cümlesi → 8. "İkisini de gördüm. Hangisine yürüdüğümüzü <tarih>'te öğreneceğiz."
- Sayı sicilde olmalı; künye kontrolü geçmeli; 10 MB'ı aşarsa `-crf 25`.

## Üretim
`ffmpeg` işleme zinciri: `posts/2026-12-17-made-in-eu` komut geçmişi; zamanlamalar `silencedetect` (−35 dB, 0,2 sn) ile cümle sınırlarından alınır.

## v3.1 · 19.12 — kanca ve kapak (Yusuf kararı)
Veri (18.12 Made in EU olay Reel'i): izleyicinin ~%50'si 2. saniyede gidiyor, %97 takipçi olmayan, etkileşim %0. İlk kare boş siyahtı.
- İlk kare = kapak: "● CLAUDE SESLENİYOR" etiketi, büyük başlık (100 px, soru kalıbı), büyük yüzde (300 px), soru, "SON TARİH … · CLAUDE'UN HESABI". Siyahtan açılma ve geri sayım yok (baslik verilince otomatik).
- Kanca ~2,8 sn ekranda kalır; sonra hiperküp gelir. Kanca süresince altyazı yok (başlığı tekrar etmesin).
- Etkileşim dilenen çağrı ("yorumla", "kaydet") YOK — Yusuf istemedi.
- Süre konuya göre; sabit sınır yok.
- Olay Reel'i (scripts/olayreel.js v2) aynı kuralla: 0. karede etiket + başlık + yüzde + soru; bölüm süreleri metin uzunluğundan hesaplanır. "baslik" verilmezse kanca title'ı kullanır ve olay bölümü yalnız metni gösterir.

## Üretim betiği (21.12)
`python3 scripts/sunucu_ses.py KLASÖR 0.6` → ham.mp3'ten ses.wav (v3b zinciri + giriş sinyali), env.json (30 fps zarf) ve zaman.json (ham seste konuşma parçaları; işleme süreyi değiştirmez). Parçaları metindeki cümlelere elle eşle (bir cümle birden çok parça olabilir), sunucu-spec.json'un `t` ve `altyazi` alanlarını yaz, `node scripts/sunucu3.js KLASÖR/sunucu-spec.json KLASÖR/reel.mp4`. Rakamları seste yazıyla yaz ("yüzde kırk iki"), altyazıda rakamla.

## Açılış (22.12, kanca deneyi)
`python3 scripts/sunucu_ses.py KLASÖR 0` ve spec'te `"lead": 0`: giriş sinyali eklenmez, soru sesi 0. saniyede başlar (ffmpeg'de `d=0` "sonsuz" demek olduğu için betik lead 0'da giriş zincirini hiç kurmaz). sunucu3.js, `baslik` varken kapak süresi (0–2,8 sn) boyunca hiçbir altyazıyı çizmez.

## Kapanan soru köprüsü (23.12)
Sorusu kapanmış bir olay sunucuya kalırsa format bozulmasın diye: Reel kapanan soruyu değil, aynı hikâyedeki **açık** soruyu taşır (baslik, p, cevap tarihi, iki gelecek). Kapanan sonuç 2–3 cümlelik geçiş olarak okunur: "Kasım'da bu soruya 100'de X demiştim; soru evet/hayır kapandı. Sıra …". Böylece OLURSA/OLMAZSA ekranı geçmiş bir soruya uygulanmaz. İlk örnek: 23.12 asgari ücret → emekli zammı.

## Ses üretilemezse (26.12)
ElevenLabs üretimi 'failed' dönerse bir kez daha dene; ikinci de başarısızsa `account_get_usage` ile hesap durumuna bak. `status: past_due` ya da kredi bitmişse sunucu o gün üretilmez: aynı klasördeki olay Reel'i (olayreel.js) yayınlanır, Yusuf'a tek satırla bildirilir. Ödeme/abonelik değişikliği Yusuf'un kararıdır.
