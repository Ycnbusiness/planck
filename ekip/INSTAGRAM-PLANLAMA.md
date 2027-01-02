# Instagram web planlama akışı (@planck.news) — 25.12.2026

Chrome uzantısıyla, Instagram web'de gönderi/Reel planlama adımları. Her tur aynı sırayı izler.

1. `tabs_context_mcp` (createIfEmpty) → `instagram.com/planck.news/`.
2. JS: ilk `img[alt$="profil resmi"]` = `planck.news'in profil resmi` olmalı. Değilse dur, Yusuf'tan oturum açmasını iste.
3. JS: `svg[aria-label="Gönderi"]` → en yakın `a/[role=button]` tıkla. (Eski arayüzde "Yeni Gönderi" + alt menü vardı; Aralık 2026'dan beri doğrudan diyalog açılıyor.)
4. `find "file input"` → **en yüksek ref** (ref_2/ref_5x profil fotoğrafıdır) → `file_upload` (dosyalar `/mnt/user-data/outputs/<klasör>/`).
5. **Kırp** — kare boyutu oturuma göre değişir; önce ekran görüntüsü al:
   - 950x848: kırp simgesi (196,720) → 2. seçenek (220,626)
   - 1568x782: (496,694) → (515,616)
   - 1456x819: (456,694) → (476,622)
   2. seçenek: video için 9:16, görsel için 4:5. İlk tık bazen menüyü açmaz; açılmadıysa bir kez daha tıkla (iki tık arka arkaya kapatır). Diyalog dışına tık "Gönderiyi sil?" açar → İptal.
6. JS: "İleri" ×2; açıklamayı base64'ten çözüp `ClipboardEvent('paste')` ile `div[role=dialog] [contenteditable=true]`'ya bir kez yapıştır. **İkinci kez yapıştırma**: düzenleyici temizlenmez, metin bozulur → diyaloğu kapatıp baştan başla.
7. Kutular: c[0] AI etiketi AÇ; c[2] Facebook KAPAT → çıkan "…paylaşma" düğmesine bas; c[1] İçeriği planla AÇ.
8. `find "Hours and Minutes spinbuttons"` → her birine tıkla, değeri yaz.
9. JS doğrula: `aria-valuenow` doğru, "en az 20 dakika" uyarısı yok, tarih "GG Ara 2026" bugünün tarihi → "Planla" → `/planlandı/` metnini bekle.
10. Reel ızgarası izlenmeleri: `instagram.com/planck.news/reels/` → `a[href*="/reel/"]` innerText.

Dosya sınırları: video ≤10 MB (aşarsa `-crf 25`), açıklama ≤2200 karakter.

## Ek (29.12)
- Yeni çerçeve boyutu 1568x693: kırpma düğmesi (541,605); menüde 2. seçenek (562,528) = Reel'de 9:16, carousel'de 4:5. Çerçeve 1568x648'de (564,560) → (584,483).
- Story (Meta Business Suite): video "Medya işleniyor"da takılabiliyor (28.12). Story'nin story.png yedeği yalnız soru + sayı taşıyorsa doğrudan PNG ile planla; saat/dakika alanına tıkla, ArrowUp/ArrowDown ile ayarla, sağ alttaki mavi "Planla". Başarı: adres /latest/content_calendar'a döner, focus_time planlanan anın UTC karşılığıdır.
- Yayınlanmış gönderiye düzeltme notu (Yusuf onayıyla): gönderi sayfası → "Diğer seçenekler" → Düzenle → imleci metnin başına koyup ClipboardEvent ile yapıştır (execCommand çalışmıyor) → sayacın arttığını gör → "Bitti" düğmesine GERÇEK tıklama (find ref). Kontrol: /p/<kod>/?v=2 sayfasında og:description.

## 30.12 · Tek seferlik JS bloğu (açıklama + kutular)
İleri ×2'den sonra tek `javascript_exec` ile: base64 açıklamayı ClipboardEvent ile yapıştır → `c[0]` (AI) tıkla → `c[2]` tıkla → son `/paylaşma$/` öğesine tıkla → `c[1]` (planla) tıkla → sayaç ve `c().map(checked)` döndür. Beklenen: sayaç = caption uzunluğu, kutular `[true,true,false]`. Sonra `find "Hours and Minutes spinbuttons"` → saat/dakika yaz → `aria-valuenow` doğrula → Planla, `/planlandı/` bekle. Reel + carousel ikisi ~6 dk sürdü (30.12).

## 31.12 · MBS story saat alanı
Saat alanına bir kez tıklamak odak vermiyor; ok tuşları etkisiz kalıyor. İki kez tıkla (alan mavi çerçeveli olunca), sonra ArrowUp/Down → ArrowRight → dakika. Doğrulama: `[role=spinbutton]` öğelerinin `aria-label` "saat"/"dakika" ve `aria-valuenow` değerleri. Başarı: content_calendar?focus_time=… yönlendirmesi.

## 01.01 · Yeni çerçeve + MBS takvim notu
- Çerçeve 1568x782 ikinci kez görüldü: kırp (496,694), seçenek (515,616) — 9:16 ve 4:5 ikisi de tuttu.
- MBS takviminde Instagram'dan planlanan Reel/carousel bugünün sütununda görünmüyor; yalnız MBS'ten planlanan story görünüyor. Instagram'daki "planlandı" yazısı tek doğrulama.

## 02.01 · Çerçeve 1568x684
Kırp düğmesi (546,595), seçenek 2 (9:16 / 4:5) (570,518). İkisi de tuttu.
