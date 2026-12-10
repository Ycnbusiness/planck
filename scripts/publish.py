"""Planck — Instagram yayın betiği (resmi API, GitHub Actions'ta çalışır).

Mac ve Chrome gerekmez. Turlar içeriği eskisi gibi data/kuyruk/<GÜN>.json'a yazar;
bir öğeyi API'ye bırakmak için öğeye  "yayin": "api"  eklenir. Bu betik birkaç dakikada bir
(cron-job.org → workflow_dispatch) çalışır ve saati gelmiş "api" öğelerini yayınlar.
"yayin": "api" taşımayan öğelere hiç dokunmaz; Chrome akışı onlar için aynen sürer.

Öğe alanları (mevcutlara ek, hepsi isteğe bağlı):
  "yayin": "api"          → bu öğeyi API yayınlar
  "api_tur": "reel" | "carousel" | "story" | "gorsel"
                          → yoksa "tur"dan çıkarılır (…reel… → reel, story… → story, diğerleri → carousel)
  "son": "14:00"          → bu saatten sonra yayınlanmaz, "kacti" olur (yoksa saat + 120 dk)
  "ai_etiketi": false     → varsayılan true (Anayasa §8)
  "akisa_paylas": false   → Reel'i yalnız Reels sekmesinde tutar; varsayılan true
  "anket": {"a": "EVET", "b": "HAYIR"}  (c, d isteğe bağlı; şık en fazla 25 karakter)
                          → Reel/carousel/görsele gönderi anketi; soru, açıklama metninin kendisi olur.
                            Story'ye anket eklenemez (Meta izin vermiyor).
Facebook'ta paylaşım yapılmaz: betik yalnız Instagram hesabına yayınlar.

Dosyalar (öğenin "klasor"ü içinde):
  reel     → "dosya" ya da reel.mp4 ; açıklama reel-caption.txt, yoksa caption.txt
  carousel → 01.png/01.jpg, 02… (2–20 adet) ; açıklama caption.txt
  gorsel   → "dosya" ya da 01.png/01.jpg ; açıklama caption.txt
  story    → "dosya" ya da story.mp4 / story.jpg / story.png (açıklama yok)
PNG'ler otomatik JPEG'e çevrilir (<klasor>/_ig/), çünkü Instagram API yalnız JPEG kabul ediyor.
Videolar doğrudan Meta'ya yüklenir (herkese açık adres gerekmez).

Durumlar: hazir → yayinlaniyor → yayinlandi | hata | kacti | kontrol
"kontrol": önceki çalışma yayın ortasında kesilmiş olabilir; çift paylaşım olmasın diye
betik bu öğeyi bir daha denemez, hesaba elle bakılması gerekir.

Kullanım:
  python3 scripts/publish.py            → saati gelenleri yayınla
  python3 scripts/publish.py --kuru     → API'ye ve depoya dokunmadan ne yapılacağını yaz
  python3 scripts/publish.py --anahtar  → yalnız anahtarı doğrula (hesap adını okur, yayın yok)
"""
import datetime as dt
import json
import os
import pathlib
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from zoneinfo import ZoneInfo

TZ = ZoneInfo("Europe/Istanbul")
VER = os.environ.get("IG_API_VERSION") or "v26.0"
GRAPH = f"https://graph.facebook.com/{VER}"
RUPLOAD = f"https://rupload.facebook.com/ig-api-upload/{VER}"
TOKEN = os.environ.get("IG_TOKEN", "")
USER = os.environ.get("IG_USER_ID", "")
REPO = os.environ.get("GITHUB_REPOSITORY", "Ycnbusiness/planck")
KUYRUK = pathlib.Path("data/kuyruk")
LOG = pathlib.Path("data/yayin-log.json")
VARSAYILAN_PENCERE = dt.timedelta(minutes=120)
TAKILMA = dt.timedelta(minutes=30)
KURU = "--kuru" in sys.argv


class YayinHatasi(Exception):
    pass


# ---------- Meta API ----------

def api(method, path, params=None, base=GRAPH):
    params = dict(params or {})
    url = f"{base}/{path}"
    data = None
    if method == "GET":
        url += "?" + urllib.parse.urlencode(params)
    else:
        data = urllib.parse.urlencode(params).encode()
    req = urllib.request.Request(url, data=data, method=method,
                                 headers={"Authorization": f"Bearer {TOKEN}"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise YayinHatasi(f"{path.split('/')[-1]}: {e.read().decode(errors='replace')[:500]}")


def bekle(cid, deneme=60):
    for _ in range(deneme):
        st = api("GET", cid, {"fields": "status_code,status"})
        kod = st.get("status_code")
        if kod in ("FINISHED", "PUBLISHED"):
            return
        if kod in ("ERROR", "EXPIRED"):
            raise YayinHatasi(f"Medya işlenemedi ({kod}): {st.get('status', '')}")
        time.sleep(8)
    raise YayinHatasi("Medya 8 dakikada hazır olmadı")


def video_yukle(params, dosya):
    """Videoyu Meta'ya doğrudan yükler (resumable upload). Kapsayıcı kimliğini döner."""
    c = api("POST", f"{USER}/media", dict(params, upload_type="resumable"))
    req = urllib.request.Request(f"{RUPLOAD}/{c['id']}", data=dosya.read_bytes(), method="POST", headers={
        "Authorization": f"OAuth {TOKEN}", "offset": "0", "file_size": str(dosya.stat().st_size)})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            sonuc = json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise YayinHatasi(f"video yükleme: {e.read().decode(errors='replace')[:500]}")
    if not sonuc.get("success"):
        raise YayinHatasi(f"video yükleme: {sonuc}")
    return c["id"]


def anket_ekle(item, p):
    a = item.get("anket")
    if not a:
        return
    secenek = {f"option_{k}": str(a[k])[:25] for k in ("a", "b", "c", "d") if a.get(k)}
    if "option_a" not in secenek or "option_b" not in secenek:
        raise YayinHatasi("Anket için en az a ve b şıkları gerekli")
    p["poll_attachment"] = json.dumps(secenek, ensure_ascii=False)


# ---------- Dosyalar ----------

def git(*args):
    return subprocess.run(["git", *args], check=True, capture_output=True, text=True).stdout.strip()


def numarali(klasor):
    goruntu = {}
    for p in sorted(klasor.iterdir()):
        if p.suffix.lower() in (".png", ".jpg", ".jpeg") and p.stem.isdigit():
            goruntu.setdefault(int(p.stem), p)
    return [goruntu[k] for k in sorted(goruntu)]


def jpeg_yap(p):
    """PNG'yi Instagram'ın kabul ettiği JPEG'e çevirir; JPEG ise olduğu gibi döner."""
    if p.suffix.lower() in (".jpg", ".jpeg"):
        return p
    from PIL import Image
    hedef = p.parent / "_ig" / (p.stem + ".jpg")
    if not hedef.exists() and not KURU:
        hedef.parent.mkdir(exist_ok=True)
        im = Image.open(p).convert("RGB")
        if im.width > 1440:
            im = im.resize((1440, round(im.height * 1440 / im.width)), Image.LANCZOS)
        im.save(hedef, "JPEG", quality=92, optimize=True)
    return hedef


def tur_bul(item):
    if item.get("api_tur"):
        return item["api_tur"]
    tur = item.get("tur", "")
    if "reel" in tur:
        return "reel"
    if tur.startswith("story"):
        return "story"
    return "carousel"


def aciklama(klasor, *adlar):
    for ad in adlar:
        f = klasor / ad
        if f.exists():
            return f.read_text().strip()
    raise YayinHatasi(f"Açıklama dosyası yok ({', '.join(adlar)})")


def hazirla(item):
    """Yayın planını çıkarır: hangi dosyalar, hangi açıklama. Gerekirse JPEG üretir."""
    klasor = pathlib.Path(item["klasor"])
    if not klasor.is_dir():
        raise YayinHatasi(f"Klasör yok: {klasor}")
    tur = tur_bul(item)
    if tur == "story" and item.get("tur") == "story-anket":
        raise YayinHatasi("Anketli story API ile atılamaz; telefondan atılmalı")
    plan = {"tur": tur}
    if tur == "reel":
        plan["video"] = klasor / item.get("dosya", "reel.mp4")
        plan["caption"] = aciklama(klasor, "reel-caption.txt", "caption.txt")
    elif tur == "carousel":
        gorseller = numarali(klasor)
        if not 2 <= len(gorseller) <= 20:
            raise YayinHatasi(f"Carousel 2–20 görsel ister, {len(gorseller)} bulundu")
        plan["gorseller"] = [jpeg_yap(p) for p in gorseller]
        plan["caption"] = aciklama(klasor, "caption.txt")
    elif tur == "gorsel":
        p = klasor / item["dosya"] if item.get("dosya") else (numarali(klasor) or [None])[0]
        if not p or not p.exists():
            raise YayinHatasi("Görsel yok")
        plan["gorseller"] = [jpeg_yap(p)]
        plan["caption"] = aciklama(klasor, "caption.txt")
    elif tur == "story":
        adaylar = [item["dosya"]] if item.get("dosya") else ["story.mp4", "story.jpg", "story.png"]
        p = next((klasor / a for a in adaylar if (klasor / a).exists()), None)
        if not p:
            raise YayinHatasi("Story dosyası yok")
        if p.suffix.lower() == ".mp4":
            plan["video"] = p
        else:
            plan["gorseller"] = [jpeg_yap(p)]
    else:
        raise YayinHatasi(f"Bilinmeyen tür: {tur}")
    if "video" in plan and not plan["video"].exists():
        raise YayinHatasi(f"Video yok: {plan['video']}")
    return plan


def yayinla(item, plan, sha):
    def raw(p):
        return f"https://raw.githubusercontent.com/{REPO}/{sha}/{p.as_posix()}"

    ai = item.get("ai_etiketi", True)
    tur = plan["tur"]
    if tur == "reel":
        p = {"media_type": "REELS", "caption": plan["caption"],
             "share_to_feed": "true" if item.get("akisa_paylas", True) else "false"}
        if ai:
            p["is_ai_generated"] = "true"
        anket_ekle(item, p)
        cid = video_yukle(p, plan["video"])
    elif tur == "story":
        p = {"media_type": "STORIES"}
        if ai:
            p["is_ai_generated"] = "true"
        if "video" in plan:
            cid = video_yukle(p, plan["video"])
        else:
            p["image_url"] = raw(plan["gorseller"][0])
            cid = api("POST", f"{USER}/media", p)["id"]
    elif tur == "gorsel":
        p = {"image_url": raw(plan["gorseller"][0]), "caption": plan["caption"]}
        if ai:
            p["is_ai_generated"] = "true"
        anket_ekle(item, p)
        cid = api("POST", f"{USER}/media", p)["id"]
    else:  # carousel
        cocuklar = []
        for g in plan["gorseller"]:
            c = api("POST", f"{USER}/media", {"image_url": raw(g), "is_carousel_item": "true"})
            bekle(c["id"])
            cocuklar.append(c["id"])
        p = {"media_type": "CAROUSEL", "children": ",".join(cocuklar), "caption": plan["caption"]}
        if ai:
            p["is_ai_generated"] = "true"  # Meta: yalnız ana kapsayıcıda, sayfalarda değil
        anket_ekle(item, p)
        cid = api("POST", f"{USER}/media", p)["id"]
    bekle(cid)
    sonuc = api("POST", f"{USER}/media_publish", {"creation_id": cid})
    link = api("GET", sonuc["id"], {"fields": "permalink"}).get("permalink", "")
    return sonuc["id"], link


# ---------- Kuyruk ----------

def simdi():
    return dt.datetime.now(TZ)


def saat_yap(gun, hhmm):
    h, m = (int(x) for x in hhmm.strip().split(":")[:2])
    return dt.datetime.combine(gun, dt.time(h, m), TZ)


class Kuyruk:
    """Bugünün ve dünün kuyruk dosyaları; değişiklikler bellekte tutulur, kaydette yazılır."""

    def __init__(self):
        self.dosyalar = {}
        bugun = simdi().date()
        for gun in (bugun - dt.timedelta(days=1), bugun):
            f = KUYRUK / f"{gun.isoformat()}.json"
            if f.exists():
                self.dosyalar[f] = (gun, json.loads(f.read_text()))
        self.ilk = {f: json.dumps(v[1], sort_keys=True) for f, v in self.dosyalar.items()}

    def ogeler(self):
        for f, (gun, veri) in self.dosyalar.items():
            for item in veri:
                if isinstance(item, dict) and item.get("yayin") == "api":
                    yield gun, item

    def yaz(self):
        for f, (_, veri) in self.dosyalar.items():
            if json.dumps(veri, sort_keys=True) == self.ilk[f]:
                continue  # değişmeyen dosyaya dokunma
            f.write_text(json.dumps(veri, ensure_ascii=False, indent=1) + "\n")


def log_ekle(gun, item, durum, notu):
    veri = json.loads(LOG.read_text()) if LOG.exists() else []
    veri.append({"tarih": gun.isoformat(), "hesap": "planck.news", "durum": durum,
                 "klasor": item.get("klasor"), "saat": item.get("saat"), "tur": item.get("tur"),
                 "not": notu})
    LOG.write_text(json.dumps(veri, ensure_ascii=False, indent=1) + "\n")


def kaydet(kuyruk, mesaj):
    """Kuyruğu dosyaya yazar, main'e iter (çakışmada yeniden dener). İtilen commit'in SHA'sını döner."""
    kuyruk.yaz()
    git("add", "-A", "data/kuyruk", "data/yayin-log.json", "posts")
    if subprocess.run(["git", "diff", "--cached", "--quiet"]).returncode != 0:
        git("commit", "-q", "-m", mesaj)
    for _ in range(4):
        try:
            git("pull", "-q", "--rebase", "--autostash", "origin", "main")
            git("push", "-q", "origin", "HEAD:main")
            return git("rev-parse", "HEAD")
        except subprocess.CalledProcessError:
            subprocess.run(["git", "rebase", "--abort"], capture_output=True)
            time.sleep(5)
    raise YayinHatasi("Depoya yazılamadı (git push)")


def anahtari_dogrula():
    me = api("GET", USER, {"fields": "username,media_count"})
    lim = api("GET", f"{USER}/content_publishing_limit", {"fields": "quota_usage,config"})
    print(f"Anahtar çalışıyor: @{me.get('username')} · {me.get('media_count')} gönderi · "
          f"24 saatlik kota: {(lim.get('data') or [{}])[0]}")


def main():
    if "--anahtar" in sys.argv:
        if not (TOKEN and USER):
            sys.exit("IG_TOKEN ya da IG_USER_ID tanımlı değil.")
        anahtari_dogrula()
        return

    an = simdi()
    kuyruk = Kuyruk()
    hazirlar, sorunlar = [], []
    for gun, item in kuyruk.ogeler():
        durum = item.get("durum", "hazir")
        if durum == "yayinlaniyor":
            bas = dt.datetime.fromisoformat(item.get("deneme_zamani") or an.isoformat())
            if an - bas > TAKILMA:
                item["durum"] = "kontrol"
                item["hata"] = ("Önceki çalışma yayın ortasında kesildi; çift paylaşım olmasın diye "
                                "tekrar denenmedi. Hesaba bakılmalı.")
                sorunlar.append((gun, item))
            continue
        if durum not in ("hazir", "onayli"):
            continue
        zaman = saat_yap(gun, item["saat"].split("-")[0])
        son = saat_yap(gun, item["son"]) if item.get("son") else zaman + VARSAYILAN_PENCERE
        if an < zaman:
            continue
        if an > son:
            item["durum"], item["hata"] = "kacti", f"Son yayın saati ({son:%d.%m %H:%M}) geçti"
            sorunlar.append((gun, item))
            continue
        hazirlar.append((gun, item))

    if KURU:
        for gun, item in hazirlar:
            try:
                plan = hazirla(item)
                print(f"[kuru] {gun} {item['saat']} {plan['tur']}: {item['klasor']} · AI etiketi "
                      f"{'açık' if item.get('ai_etiketi', True) else 'kapalı'}"
                      f"{' · anket' if item.get('anket') else ''}")
            except YayinHatasi as e:
                print(f"[kuru] HATA {item['klasor']}: {e}")
        for gun, item in sorunlar:
            print(f"[kuru] {item['durum'].upper()} {item['klasor']}: {item['hata']}")
        if not hazirlar and not sorunlar:
            print("[kuru] Saati gelen API öğesi yok.")
        return

    if hazirlar and not (TOKEN and USER):
        print("IG_TOKEN / IG_USER_ID henüz tanımlı değil; yayın atlandı.")
        return

    # 1) Hazırla: JPEG'leri üret, öğeleri "yayinlaniyor" işaretle, depoya it (görseller herkese açık adreste olsun)
    planlar = []
    for gun, item in hazirlar:
        try:
            planlar.append((gun, item, hazirla(item)))
            item["durum"] = "yayinlaniyor"
            item["deneme_zamani"] = simdi().isoformat(timespec="seconds")
        except (YayinHatasi, OSError) as e:
            item["durum"], item["hata"] = "hata", str(e)
            sorunlar.append((gun, item))
    for gun, item in sorunlar:
        log_ekle(gun, item, item["durum"], item["hata"])
    if not planlar:
        if sorunlar:
            kaydet(kuyruk, "yayın: sorunlu öğe işaretlendi")
            sys.exit("Dikkat: " + "; ".join(f"{i['klasor']}: {i['hata']}" for _, i in sorunlar))
        print("Saati gelen API öğesi yok.")
        return
    sha = kaydet(kuyruk, "yayın: hazırlık")

    # 2) Yayınla, her öğeden sonra kaydet
    yeni_hata = []
    for gun, item, plan in planlar:
        try:
            mid, link = yayinla(item, plan, sha)
            item.update(durum="yayinlandi", media_id=mid, permalink=link,
                        yayin_zamani=simdi().isoformat(timespec="seconds"))
            item.pop("hata", None)
            log_ekle(gun, item, "yayinlandi", f"API ile yayınlandı: {link}")
            print("YAYINLANDI:", item["klasor"], link)
        except (YayinHatasi, OSError) as e:
            item["durum"], item["hata"] = "hata", str(e)
            log_ekle(gun, item, "hata", str(e))
            yeni_hata.append(item)
            print("HATA:", item["klasor"], e)
        kaydet(kuyruk, f"yayın: {item['klasor']} → {item['durum']}")

    hepsi = [i for _, i in sorunlar] + yeni_hata
    if hepsi:
        sys.exit("Yayın sorunu: " + "; ".join(f"{i['klasor']}: {i['hata']}" for i in hepsi))


if __name__ == "__main__":
    main()
