# Instagram yayını: resmi API (Mac ve Chrome'dan bağımsız)

Durum (11.12.2026): betik ve iş akışı hazır, `yayin-api` dalında. Meta anahtarı girilip ilk test gönderisi Yusuf'un onayıyla yapılmadan main'e alınmaz ve turlar değişmez.

## Nasıl çalışır
1. Turlar içeriği eskisi gibi `data/kuyruk/<GÜN>.json`'a yazar ve dosyaları `posts/<klasör>/`'e koyar.
2. API'ye bırakılan öğeye `"yayin": "api"` eklenir. Bu alanı taşımayan öğelere betik hiç dokunmaz.
3. cron-job.org birkaç dakikada bir GitHub'da "Instagram'a yayınla (API)" iş akışını çalıştırır (`.github/workflows/publish.yml`; GitHub'ın kendi 15 dakikalık zamanlayıcısı yedek).
4. `scripts/publish.py` saati gelen öğeyi yayınlar: Reel (video doğrudan Meta'ya yüklenir), carousel ve görsel (PNG'ler `_ig/` altında JPEG'e çevrilir, herkese açık depo adresinden okunur), Story (görsel ya da video).
5. AI etiketi varsayılan açık (`is_ai_generated`). Facebook'ta paylaşım yok.
6. Sonuç öğeye ve `data/yayin-log.json`'a yazılır: `yayinlandi` + bağlantı, ya da `hata` / `kacti` / `kontrol` + neden. Sorun olursa iş akışı kırmızı biter ve GitHub e-posta gönderir.

## Öğe örneği
```json
{"saat": "11:00", "son": "14:00", "tur": "olay-cevap-reel", "klasor": "posts/2026-12-12-ornek",
 "dosya": "reel.mp4", "durum": "hazir", "yayin": "api"}
```
İsteğe bağlı: `"api_tur"` (reel | carousel | story | gorsel), `"ai_etiketi": false`, `"akisa_paylas": false`, `"anket": {"a": "EVET", "b": "HAYIR"}` (Reel/carousel/görsele gönderi anketi; soru açıklama metninin kendisi olur).

## Sınırlar
- Story'ye anket, bağlantı ya da başka çıkartma API ile eklenemez (Meta izin vermiyor). Anketli story telefondan atılmaya devam eder; betik `story-anket` öğesini yayınlamaz.
- 24 saatte en fazla 100 API gönderisi (carousel tek sayılır).
- Instagram görselde yalnız JPEG kabul eder; dönüşüm otomatik.
- `kontrol` durumu: yayın ortasında kesilmiş bir çalışma. Çift paylaşım olmasın diye otomatik tekrar denenmez; hesaba bakılıp durum elle düzeltilir.

## Kurulum (Yusuf)
- GitHub → Settings → Secrets and variables → Actions: `IG_TOKEN` (Planck Publisher uygulamasının süresiz anahtarı), `IG_USER_ID` = `17841405514232179`.
- Doğrulama: Actions → "Instagram'a yayınla (API)" → Run workflow → mod `anahtar`. Yayın yapmaz, yalnız hesap adını okur.
- Deneme: mod `kuru` saati gelenleri yayın yapmadan listeler.
