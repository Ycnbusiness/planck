# Yayımlanmış hatalar ve düzeltmeler

Her satır: yayın tarihi · ne yanlıştı · nasıl fark edildi · düzeltme nerede · sayıya etkisi · sistem dersi.

## 19.12 · Karadeniz üç gemi (posts/2026-12-19-karadeniz-uc-gemi)
- Yanlış: "Kiev, ateşkesin Karadeniz'i kapsayıp kapsamadığına yanıt vermedi" çerçevesi. Zelenski 18.12'de tatil ateşkeslerinin Karadeniz'i de kapsayacağını söylemişti (Interfax-Ukraine, Newsquawk, Reuters başlığı).
- Fark eden: 20.12 sabah taraması.
- Düzeltme: 20.12 Reel (sunucu, "Dün… yanılmışım") ve carousel (2. sayfa + açıklama). 19.12 Reel (DhH2WEZSOqP) ve carousel (DhH9Q3fiIOb) açıklamalarının başına "DÜZELTME (20.12)" notu eklendi — Yusuf onayı 21.12 08:20.
- Sayı: açılış %40 kayıtta kalır ve karnede puanlanır; 20.12 %70 (Motor 65 + Claude +5).
- Ders: yeni soru açarken "taraf yanıt vermedi" iddiası, son 72 saatte o tarafın kendi kanalında arama yapılmadan yazılmaz.

## 20.12 · Günün Dosyası (yayın ÖNCESİ yakalandı)
- Yanlış olacaktı: Lübnan maddesinde "eylemler başladığından beri ilk can kaybı". Al Jazeera 01.12: Hizbullah yanlısı eylemde bir Lübnan askeri ölmüştü.
- Fark eden: akşam turu doğrulaması. Düzeltme: iddia çıkarıldı, başlık "ateş açıldı" oldu.
- Ders: "ilk" ve "en büyük" gibi üstünlük iddiaları, eylem dizisinin başından beri taranmadan yazılmaz.

## 21.12 · Günün Dosyası (yayın ÖNCESİ yakalandı) + denetim betiği açığı
- Yanlış olacaktı: çip maddesinde Quant kanalının sorusu (nv-3, %56) News'te yayımlanıyordu; Quant durdurulmuş. Çıkarıldı.
- Sistem açığı: `kunye_kontrol.py` dosya yolu verilince hiçbir şey denetlemeden sessizce geçiyordu (yalnız klasör kabul ediyordu). Düzeltildi: dosya da kabul edilir, bulunamazsa HATA; ayrıca soru kaydındaki her kimliğin sicilde olduğu ve Quant'a ait olmadığı denetlenir. 19–21.12 açıklamaları yeniden denetlendi: hepsi OK.

## 28.12.2026 · Küba saldırısı — saldırı öncesi gönderi saldırı sonrası yayında
- Ne oldu: "ABD 31 Ocak'a kadar Küba'yı vurur mu? %30" Reel'i (11:00) ve carousel'i (12:00), ABD'nin Havana saldırısından (~10:00 TSİ) sonra planlandığı gibi yayına girdi.
- Düzeltme: iki gönderinin açıklamasına "Düzeltme (28.12)" notu (Yusuf onayı 13:35). Soru "oldu" kapandı, %30 karnede puanlanır.
- Neden kaçtı: Kırmızı Alarm 3 saatte bir çalışıyor (UTC 06:19 ve 09:19; saldırı 07:00 UTC arasında kaldı); 09:19 çalışması flaş üretmedi; öğle taraması (12:09) olayı yakaladı ama kuralı gereği 18:00'e kuyrukladı, flaş oturumunu uyandırmadı. Akış toplayıcı (15 dk) alarm tetiklemiyor.
