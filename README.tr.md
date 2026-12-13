# Çerçeve

**Premiere Pro için ücretsiz panel: sosyal medya platformlarının arayüzü dikey videonun üstüne nasıl biniyor, her kenardan kaç piksel kapatıyor, gösterir.**

[English](README.md) · [Kullanım kılavuzu](KULLANIM.md) · [Usage guide](USAGE.md)

![1080×1920'de Instagram Reels, TikTok, YouTube Shorts ve Instagram Story katmanları; her kenarda kapanan piksel](docs/platforms_tr.png)

<sub>Soldan sağa: Instagram Reels, TikTok, YouTube Shorts, Instagram Story (1080×1920).</sub>

Instagram Reels, Story, TikTok ya da YouTube Shorts'u seçip **Uygula**'ya basınca timeline'ın en üst izine saydam bir katman girer. Katmanda şunlar var:

- **Platform arayüzü:** düğmeler, kullanıcı adı, açıklama ve menülerin çizimle yaklaşık hâli. Logo ya da gerçek uygulama ikonu kullanılmaz.
- **Kapanan alan** koyulaşır ve **her kenarın piksel ölçüsü** yazar. Örneğin TikTok 1080×1920'de üstten 240, alttan 660, yanlardan 120 px kapatır; ayrıca alttaki 1080 px boyunca sağda 300 px'lik bir düğme sütunu vardır.
- **Safe zone çizgileri** (isteğe bağlı), **ızgaralar**, üçler kuralı, action/title safe ve 4:5 kapak kırpması.
- **Profil ızgarası kesimi:** 3:4 profil küçük resminin kestiği kısım.

Platformu ya da bir ayarı değiştirince katman kendiliğinden güncellenir. Panel **Türkçe ve İngilizce** kullanılabilir (üstteki TR/EN düğmesi).

> Katman videoya basılır. Dışa aktarmadan önce kaldır (panel hatırlatır).

## Panel

<img src="docs/panel_tr.png" alt="Premiere Pro'da TikTok seçili Çerçeve paneli" width="620">

## Özellikler

- Reels (normal ve reklam), Story, TikTok, Shorts, YouTube reklam (16:9, 1:1) ve en sıkı "hepsi birden" alanı.
- Birden fazla platform aynı anda, her biri kendi renginde.
- **Gerçek kılavuz:** Premiere kılavuz şablonu (`.guides`) yazar. Bu kılavuzlar videoya basılmaz. Premiere'de kılavuzlar için betik API'si olmadığından şablon bir kez içe aktarılır ya da Premiere yeniden açılınca menüde çıkar; ayrıntılar [KULLANIM.md](KULLANIM.md) dosyasında.
- Preset'ler `%APPDATA%\Cerceve\presets.json` dosyasına kaydedilir. `.guides` içe ve dışa aktarılabilir (dosyalar After Effects'te de açılır).
- Katmanı başka kurgu programlarında kullanmak için PNG olarak dışa aktarma.
- Dar panelde de çalışır (300 px ve üstü).

## Gereksinimler

- Windows, Adobe Premiere Pro 2022 ve üstü (Premiere Pro 2027'de denendi).
- Panel imzasız bir CEP eklentisi olduğundan kurulum `PlayerDebugMode=1` ayarını yapar. Adobe imzasız her panel için bunu ister.

## Kurulum

1. Premiere Pro'yu kapat.
2. Bu depoyu indir (Code › Download ZIP) ve zip'ten çıkar.
3. `Kur.bat` dosyasına çift tıkla.
4. Premiere'i aç: **Pencere › Uzantılar › Çerçeve**.

Kaldırmak için `Kaldir.bat` dosyasını çalıştır. Yalnızca `%APPDATA%\Adobe\CEP\extensions\Cerceve` klasörünü siler.

## Sayıların kaynağı

| Platform | Kaynak |
|---|---|
| TikTok | TikTok'un resmi reklam safe zone şablonu (720×1280 değerleri 1080×1920'ye ölçeklendi) |
| YouTube Shorts, YouTube reklam | Google'ın resmi safe zone şablonları |
| Instagram Reels reklam | Meta'nın yayımladığı üst %14 / alt %35 / yanlar %6 |
| Instagram Reels (normal), Story | Yaygın kullanılan değerler; resmi kaynak yok |

Platformlar uygulamalarını sık değiştiriyor. Her değer panelden değiştirilebilir. Yanlış görünen bir sayı varsa issue aç.

## Sorumluluk reddi

Çerçeve bağımsız bir projedir. Adobe, Meta/Instagram, TikTok ya da Google/YouTube ile bağlantısı yoktur; bu şirketler tarafından onaylanmamış ya da desteklenmemiştir. Ürün adları yalnızca uyumluluğu anlatmak için geçer. Arayüz çizimleri platformların kendi görselleri değil, sadeleştirilmiş yaklaşık çizimlerdir.

## Lisans

[MIT](LICENSE) © 2026 Bekir Eke
