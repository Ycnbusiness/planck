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
