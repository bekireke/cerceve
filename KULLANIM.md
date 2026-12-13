# Çerçeve: Kullanım

[English](USAGE.md)

Premiere Pro paneli: platform arayüzü ve kapanan pikseller, safe zone'lar, ızgara, preset'ler ve gerçek Premiere kılavuzları.

## Kurulum

1. Premiere'i kapat.
2. Depo klasöründeki `Kur.bat` dosyasına çift tıkla.
3. Premiere'i aç: **Pencere › Uzantılar › Çerçeve**.

Kaldırmak için `Kaldir.bat` yeterli. Yalnızca `%APPDATA%\Adobe\CEP\extensions\Cerceve` klasörünü siler. Preset'ler (`%APPDATA%\Cerceve\presets.json`) ve Premiere'e yazılmış şablonlar yerinde kalır.

## Kılavuzlar nasıl uygulanıyor

### Uygula: timeline katmanı (önerilen, anında görünür)

1. **Safe zone** sekmesinde platformu seç: Instagram Reels, Story, TikTok ya da YouTube Shorts.
2. **Uygula**'ya bas. Önizlemede gördüğün her şey timeline'ın en üstteki boş izine (yoksa yeni bir **"Çerçeve"** izine) saydam bir katman olarak, sekans boyunca girer.

Katmanda şunlar var; her birini önizlemenin altındaki kutularla açıp kapatabilirsin:
- **Platform arayüzü:** seçilen platformun düzeni (sağdaki düğmeler, kullanıcı adı, açıklama, alt menü). Logo ya da gerçek ikon kullanılmaz. Metinleri ve görünen öğeleri **Arayüz** sekmesinden değiştirirsin. Arayüz yalnızca dikey sekanslarda çizilir.
- **Kapanan alanı karart:** safe zone dışında kalan alan koyulaşır.
- **Kenar px ölçüleri:** her kenarda kaç piksel kapandığı karenin üstüne yazılır (ör. TikTok'ta üst 240, alt 660, yanlar 120 px; sağ alttaki beğeni sütunu alttan 1080 px boyunca 300 px). Aynı sayılar önizlemenin altında yüzdeleriyle birlikte de yazar.
- **Profil ızgarası kesimi:** Reels ve TikTok'ta profil ızgarası 3:4 gösterir. Kesik çizgiler üstten ve alttan kesilen kısmı gösterir (1080×1920'de 240 px).
- **Safe zone çizgileri:** kırmızı/renkli sınır çizgileri; kapatılabilir.
- **Diğer kılavuz çizgileri:** ızgara ve yardımcı çizgiler (Özel sekmesi).

Platformu ya da bir ayarı değiştirdiğinde katman yarım saniye içinde **kendiliğinden güncellenir**; bu sırada düğmenin adı **Güncelle** olur. Sol karttaki "Timeline'daki Çerçeve katmanı" bölümünde opaklık, **Gizle / Göster** ve **Kaldır** var. Kaldır, panelin açtığı boş izi de siler.

**Katman videoya basılır.** Üstteki kırmızı şerit bunu hatırlatır; dışa aktarmadan önce **Kaldır**'a bas.
**PNG kaydet** aynı katmanı `Belgeler\Cerceve` klasörüne PNG olarak kaydeder.

### Gerçek kılavuz (videoya basılmaz)

Premiere 2027'de kılavuz eklemek için betik API'si yok: ne ExtendScript/QE'de ne de UXP'de var. **Gerçek kılavuz** düğmesi şunları yapar:

1. Premiere'in şablon dosyasına (`Belgeler\Adobe\Premiere Pro\27.0\Profile-…\Installed Guides.guides`) **"Çerçeve - <ad>"** adıyla bir şablon yazar. İlk yazışta dosyanın `.cerceve-yedek` adlı yedeği alınır.
   Premiere bu dosyayı **yalnızca açılışta** okur. Şablon, Premiere bir sonraki açılışında **Görünüm › Kılavuz Şablonları** menüsünde çıkar.
2. Aynı seti `Belgeler\Cerceve\Cerceve.guides` olarak kaydeder ve dosyanın yolunu panoya kopyalar. O oturumda kullanmak için: **Görünüm › Kılavuz Şablonları › Kılavuzları Yönet › İçe Aktar**, sonra panodaki yolu yapıştır.

Kılavuzlar yüzde birimiyle yazılır. Alt ve sağ çizgiler karşı kenara sabitlenir (`pinToOpposite`); böylece aynı en-boy oranındaki her çözünürlükte doğru yere oturur.
Temizlemek için **Görünüm › Kılavuzları Temizle**'yi kullan. Görünürlüğü **Görünüm › Kılavuzları Göster** ile açıp kapat.

## Bölümler

Panel genişse iki sütun (solda önizleme, sağda sekmeler), darsa alt alta görünür. Sekmeler: **Safe zone · Özel · Arayüz**.
Üstteki **TR/EN** düğmesi panelin dilini değiştirir; katmandaki arayüz yazıları da (ör. "Takip et" / "Follow") seçilen dile geçer.
Önizlemenin altında safe zone'un her kenardan kaç piksel yediği (sekansın kendi çözünürlüğünde) ve kalan kullanılabilir alan yazar.

- **Platform:** Reels, Reels reklam, Story, TikTok, Shorts, Hepsi birden, YouTube reklam 16:9 ve 1:1 (Google'ın resmi safe zone şablonlarından ölçüldü). Değerler platformun kendi referans boyutunda (dikeyler 1080×1920) px'tir; birini değiştirince seçim "Özel"e geçer. "Aynı anda göster" ile başka platformlar kendi renkleriyle eklenir. Yatay videolar için Action safe %5 / Title safe %10, ayrıca 4:5 kapak kırpma alanı da var.
- **Izgara:** üçler kuralı, merkez, özel ızgara (sütun, satır, kenar %, aralık %). İstersen güvenli alana, istersen tüm kareye uygulanır.
- **Preset'ler:** adı yaz ve **Kaydet**. Listeden seçince yüklenir. Yeniden adlandırmak için listeden seç, kutuya yeni adı yaz. `.guides` dışa aktarılan dosya After Effects'te de açılır. İçe aktarılan `.guides` olduğu gibi korunur.
- **Arayüz:** Safe zone'da seçilen platformun (Reels, Story, TikTok, Shorts) arayüz metinleri ve öğeleri. Her platformda yalnızca o platformda anlamı olan öğeler listelenir. Değişiklik timeline'daki Çerçeve katmanına kendiliğinden yansır.
- **Dışa aktar:** safe zone ve ızgarayı saydam PNG olarak `Belgeler\Cerceve` klasörüne kaydeder (CapCut vb. için).

Renk seçicide hazır bir palet var (mercan, turkuaz, sarı, kırık beyaz, gri-mavi, lacivert, mor, yeşil); özel renk seçmek de mümkün.

## Hata ayıklama

Depoda `.debug` dosyası yok. Gerekirse `eklenti` klasörüne aşağıdaki içerikle `.debug` adlı bir dosya ekleyip `Kur.bat`'ı yeniden çalıştır; 8099 portu açılır:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<ExtensionList>
  <Extension Id="com.bekireke.cerceve.panel">
    <HostList><Host Name="PPRO" Port="8099"/></HostList>
  </Extension>
</ExtensionList>
```

Panel açıkken Chrome'da `http://localhost:8099` adresine git ve "Cerceve" bağlantısına tıkla; DevTools konsolu açılır.

## Test listesi

1. 1080×1920 sekans → Instagram Reels → Uygula. Katmanda çizgiler 220 px (üst), 1500 px (alt), 35 / 1045 px (yan) olmalı. TikTok'ta 240 / 1260 / 120 / 960 ve sağ altta 780 px'te dikey çizgi.
2. 1920×1080 sekans → Title safe → %10 kenarlar.
3. Preset kaydet → Premiere'i kapat/aç → preset listede duruyor mu?
4. Platform seç → Uygula → başka platforma geç (katman güncellenir) → Gizle → Kaldır.
5. TR/EN düğmesine bas → panel yazıları ve katmandaki arayüz yazıları dil değiştirir.
