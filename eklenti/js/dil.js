/* Çerçeve — Türkçe / English metinler.
   t('anahtar', a, b) → seçili dildeki metin; {0}, {1} yerlerine argümanlar girer. */
(function (root) {
  'use strict';
  var S = {
    // başlık, sekmeler
    yenileBaslik: ['Sekansı yeniden oku', 'Re-read the sequence'],
    dilBaslik: ['Dil / Language', 'Language / Dil'],
    sekmeSafe: ['Safe zone', 'Safe zone'],
    sekmeOzel: ['Özel', 'Custom'],
    sekmeArayuz: ['Arayüz', 'Interface'],
    // sol kart
    onizleme: ['Önizleme', 'Preview'],
    sekansYok: ['Sekans yok', 'No sequence'],
    acikSekansYok: ['Açık sekans yok', 'No open sequence'],
    kArayuz: ['Platform arayüzü', 'Platform interface'],
    kCizgi: ['Safe zone çizgileri', 'Safe zone lines'],
    kKarart: ['Kapanan alanı karart', 'Dim covered area'],
    kOlcu: ['Kenar px ölçüleri', 'Edge px measurements'],
    kKesim: ['Profil ızgarası kesimi', 'Profile grid crop'],
    uygula: ['Uygula', 'Apply'],
    guncelle: ['Güncelle', 'Update'],
    gercekKilavuz: ['Gerçek kılavuz', 'Real guides'],
    gercekKilavuzBaslik: ['Videoya basılmayan gerçek Premiere kılavuzu (.guides, İçe Aktar ile)', 'Real Premiere guides that are not rendered (.guides, via Import)'],
    bilgiUygula: ['<b>Uygula:</b> önizlemedeki her şey (arayüz, kapanan alan, px ölçüleri, çizgiler) timeline\'ın en üst izine saydam katman olarak girer; ayar değiştikçe kendiliğinden güncellenir. <b>Videoya basılır</b>, dışa aktarmadan önce kaldır.',
      '<b>Apply:</b> everything in the preview (interface, covered area, px measurements, lines) goes onto the top timeline track as a transparent layer and updates itself as you change settings. <b>It renders into the video</b>, remove it before export.'],
    katmanKart: ['Timeline\'daki Çerçeve katmanı', 'Çerçeve layer on the timeline'],
    opaklik: ['Opaklık', 'Opacity'],
    gizleGoster: ['Gizle / Göster', 'Hide / Show'],
    kaldir: ['Kaldır', 'Remove'],
    pngKaydet: ['PNG kaydet', 'Save PNG'],
    klasoruAc: ['Klasörü aç', 'Open folder'],
    gizli: ['gizli', 'hidden'],
    gorunur: ['görünür', 'visible'],
    // ölçüler
    ust: ['Üst', 'Top'], alt: ['Alt', 'Bottom'], sol: ['Sol', 'Left'], sag: ['Sağ', 'Right'],
    kullanilabilir: ['Kullanılabilir alan <b>{0}</b> px (<b>%{1}</b>)', 'Usable area <b>{0}</b> px (<b>{1}%</b>)'],
    sagSutun: ['Sağ alt sütun: alttan <b>{0}</b> px boyunca sağ boşluk <b>{1}</b> px', 'Lower-right column: right margin <b>{1}</b> px for the bottom <b>{0}</b> px'],
    kesimEtiket: ['ızgara 3:4 · {0} px kesilir', '3:4 grid · {0} px cropped'],
    // safe zone sekmesi
    platformlar: ['Platform safe zone\'ları', 'Platform safe zones'],
    cizgiRengi: ['Çizgi rengi', 'Line color'],
    platformIpucu: ['Platformun ekran arayüzü (butonlar, yazılar, menüler) nerede kalıyor, içeriğini onun dışında tut.', 'Shows where the platform\'s on-screen interface (buttons, text, menus) sits. Keep your content outside it.'],
    refBilgi: ['px, {0}×{1} referansına göre. Kılavuzlar yüzde olarak yazılır, her boyuta oturur.', 'px, relative to a {0}×{1} reference. Guides are written as percentages, so they fit any size.'],
    oranUyari: ['Bu platformun en-boy oranı sekansla aynı değil; çizgiler orantılı ölçeklenir.', 'This platform\'s aspect ratio differs from the sequence; lines are scaled proportionally.'],
    ozelDahil: ['Özel kılavuzları da ekle', 'Include custom guides'],
    ayniAnda: ['Aynı anda göster', 'Show at the same time'],
    yok: ['Yok', 'None'], safeYok: ['safe zone yok', 'no safe zone'],
    ozel: ['Özel', 'Custom'], elleGirilen: ['elle girilen', 'entered manually'],
    reklam: ['reklam', 'ad'], enSiki: ['en sıkı', 'strictest'],
    pReelsAd: ['Reels reklam', 'Reels ad'], pHepsi: ['Hepsi birden', 'All at once'], pYtAd: ['YouTube reklam', 'YouTube ad'],
    pReelsAdUzun: ['Instagram Reels (reklam, sıkı)', 'Instagram Reels (ad, strict)'], pHepsiUzun: ['Hepsi birden (en sıkı)', 'All at once (strictest)'],
    // özel sekmesi
    presetlerim: ['Preset\'lerim', 'My presets'],
    kaydet: ['Kaydet', 'Save'], sil: ['Sil', 'Delete'],
    presetAdi: ['Preset adı', 'Preset name'],
    adDegistir: ['Ad değiştir', 'Rename'], adDegistirBaslik: ['Seçili preset\'i yeniden adlandır', 'Rename the selected preset'],
    disaAktar: ['.guides dışa aktar', 'Export .guides'], iceAktar: ['.guides içe aktar', 'Import .guides'],
    rawBilgi: ['İçe aktarılmış kılavuz seti seçili.', 'An imported guide set is selected.'], rawTemizle: ['Bırak ve düzenle', 'Release and edit'],
    izgara: ['Izgara', 'Grid'], izgaraRengi: ['Izgara rengi', 'Grid color'], sifirla: ['Sıfırla', 'Reset'],
    ozelIzgara: ['Özel ızgara', 'Custom grid'], satir: ['Satır', 'Rows'], sutun: ['Sütun', 'Columns'],
    kenarBoslugu: ['Kenar boşluğu %', 'Margin %'], aralik: ['Aralık %', 'Gutter %'],
    guvenliAlana: ['Güvenli alana', 'Within safe area'], tumKareye: ['Tüm kareye', 'Whole frame'],
    yardimci: ['Yardımcı çizgiler', 'Helper lines'], yatayRengi: ['Action/Title safe rengi', 'Action/Title safe color'],
    ucler: ['Üçler kuralı', 'Rule of thirds'], merkez: ['Merkez artısı', 'Center cross'],
    actionSafe: ['Action safe (%90)', 'Action safe (90%)'], titleSafe: ['Title safe (%80)', 'Title safe (80%)'], kapak45: ['Kapak 4:5', '4:5 cover'],
    // arayüz sekmesi
    hesap: ['Hesap', 'Account'], profil: ['Profil', 'Profile'], fotoSec: ['Fotoğraf seç', 'Choose photo'],
    yuklendi: ['yüklendi', 'loaded'], fotoYok: ['yok', 'none'],
    kullaniciAdi: ['Kullanıcı adı', 'Username'], aciklama: ['Açıklama', 'Caption'], baslikUst: ['Başlık (üst bar)', 'Title (top bar)'],
    begenenlerSatiri: ['Beğenenler satırı', 'Liked-by line'], sesSatiri: ['Ses satırı', 'Audio line'],
    begeni: ['Beğeni', 'Likes'], yorum: ['Yorum', 'Comments'], paylasim: ['Paylaşım', 'Shares'], kayitSayisi: ['Kaydetme sayısı (TikTok)', 'Saves (TikTok)'],
    ogeler: ['Öğeler', 'Elements'],
    arayuzBilgi: ['Arayüz: <b>{0}</b>. Safe zone sekmesinde seçtiğin platformu izler.', 'Interface: <b>{0}</b>. It follows the platform chosen on the Safe zone tab.'],
    arayuzDikey: ['Arayüz yalnızca dikey sekanslarda çizilir.', 'The interface is drawn only on vertical sequences.'],
    arayuzYok: ['Bu safe zone seçiminin bir arayüzü yok. Safe zone sekmesinde Reels, Story, TikTok ya da Shorts seç.', 'This safe zone choice has no interface. Choose Reels, Story, TikTok or Shorts on the Safe zone tab.'],
    // öğe adları
    oProfil: ['Profil fotoğrafı', 'Profile photo'], oKullanici: ['Kullanıcı adı', 'Username'], oTakip: ['Takip butonu', 'Follow button'],
    oAciklama: ['Açıklama', 'Caption'], oMuzik: ['Ses satırı', 'Audio line'], oEylemler: ['Beğeni / yorum / paylaşım', 'Like / comment / share'],
    oSayilar: ['Sayılar', 'Counts'], oAltMenu: ['Alt menü', 'Bottom menu'], oGolge: ['Alt gölge', 'Bottom shade'],
    oSponsor: ['“Sponsorlu” etiketi', '“Sponsored” label'], oUstBar: ['Üst bar', 'Top bar'], oBegenenler: ['Beğenenler satırı', 'Liked-by line'],
    oStoryAltMenu: ['Mesaj kutusu', 'Message box'], oStoryUstBar: ['İlerleme çubuğu', 'Progress bar'],
    oShortsTakip: ['Abone ol butonu', 'Subscribe button'], oShortsAciklama: ['Başlık', 'Title'], oShortsEylemler: ['Beğeni / yorum / paylaşım / remix', 'Like / comment / share / remix'],
    oTiktokUstBar: ['Üst sekmeler', 'Top tabs'], oTiktokEylemler: ['Beğeni / yorum / kaydet / paylaşım', 'Like / comment / save / share'],
    // durum mesajları
    serit: ['● Timeline\'da {0} var: videoya basılır, dışa aktarmadan önce <b>kaldır</b>.', '● The timeline has {0}: it renders into the video, <b>remove</b> it before export.'],
    seritGizli: ['● Çerçeve katmanları gizli: dışa aktarmadan önce yine de <b>kaldırman</b> önerilir.', '● Çerçeve layers are hidden: <b>removing</b> them before export is still recommended.'],
    cerceveKatmani: ['Çerçeve katmanı', 'a Çerçeve layer'],
    sekansOkundu: ['Sekans okundu: {0}×{1}', 'Sequence read: {0}×{1}'],
    oncSekans: ['Önce bir sekans aç.', 'Open a sequence first.'],
    katmanGizlendi: ['Çerçeve katmanı gizlendi.', 'Çerçeve layer hidden.'],
    katmanGosteriliyor: ['Çerçeve katmanı gösteriliyor.', 'Çerçeve layer shown.'],
    katmanKaldirildi: ['Çerçeve katmanı kaldırıldı.', 'Çerçeve layer removed.'],
    katmanGuncellendi: ['Çerçeve katmanı güncellendi.', 'Çerçeve layer updated.'],
    ekleniyor: ['Ekleniyor…', 'Adding…'],
    katmanEklendi: ['Çerçeve katmanı V{0} izinde. Ayar değiştikçe kendiliğinden güncellenir.<br><b>Dışa aktarmadan önce kaldır.</b>', 'Çerçeve layer is on track V{0}. It updates itself as you change settings.<br><b>Remove it before export.</b>'],
    pngYazilamadi: ['PNG yazılamadı: {0}', 'Could not write PNG: {0}'],
    cizgiYok: ['Uygulanacak çizgi yok: en az bir seçenek aç.', 'No lines to apply: turn on at least one option.'],
    sablonHazir: ['<b>{0}</b> ({1} çizgi) hazır.<br><b>Şimdi:</b> Görünüm › Kılavuz Şablonları › Kılavuzları Yönet › İçe Aktar → yolu yapıştır (Ctrl+V, yol panoda).<br>Premiere şablonları açılışta okur; bir sonraki açılışta menüde doğrudan çıkar.',
      '<b>{0}</b> ({1} lines) is ready.<br><b>Now:</b> View › Guide Templates › Manage Guides › Import → paste the path (Ctrl+V, it is on the clipboard).<br>Premiere reads templates at launch; next time it starts, the template is in the menu.'],
    profilYok: ['<br><i>Premiere profil klasörü bulunamadı, sadece dosya üretildi.</i>', '<br><i>Premiere profile folder not found; only the file was created.</i>'],
    yazilamadi: ['Yazılamadı: {0}', 'Could not write: {0}'],
    guidesOkunamadi: ['Installed Guides okunamadı: {0}', 'Could not read Installed Guides: {0}'],
    esOkunamadi: ['ExtendScript yanıtı okunamadı: {0}', 'Could not read the ExtendScript reply: {0}'],
    oncePresetAdi: ['Önce preset adı yaz.', 'Type a preset name first.'],
    kaydedildi: ['“{0}” kaydedildi.', '“{0}” saved.'],
    kaydedilemedi: ['Kaydedilemedi: {0}', 'Could not save: {0}'],
    listedenSec: ['Listeden bir preset seç.', 'Choose a preset from the list.'],
    yeniAdYaz: ['Kutuya yeni adı yaz, sonra “Ad değiştir”.', 'Type the new name in the box, then “Rename”.'],
    adVar: ['Bu adda preset zaten var.', 'A preset with this name already exists.'],
    yeniAd: ['Yeni ad: “{0}”.', 'New name: “{0}”.'],
    silindi: ['“{0}” silindi.', '“{0}” deleted.'],
    disaBaslik: ['Kılavuzları dışa aktar', 'Export guides'],
    disaAktarildi: ['{0} şablon dışa aktarıldı. After Effects’te de açılır.', '{0} template(s) exported. They open in After Effects too.'],
    guidesSec: ['.guides dosyası seç', 'Choose a .guides file'],
    iceAktarilan: ['İçe aktarılan', 'Imported'],
    presetEklendi: ['{0} şablon preset olarak eklendi.', '{0} template(s) added as presets.'],
    dosyaOkunamadi: ['Dosya okunamadı: {0}', 'Could not read the file: {0}'],
    profilFoto: ['Profil fotoğrafı', 'Profile photo'],
    kaydedildiDosya: ['Kaydedildi: {0}', 'Saved: {0}'],
    // sekans oranı
    dikey916: ['dikey 9:16', 'vertical 9:16'], yatay169: ['yatay 16:9', 'horizontal 16:9'], kare: ['kare', 'square'],
    dikey: ['dikey', 'vertical'], yatay: ['yatay', 'horizontal'],
    // renk adları
    'Mercan': ['Mercan', 'Coral'], 'Turkuaz': ['Turkuaz', 'Turquoise'], 'Sarı': ['Sarı', 'Yellow'], 'Kırık beyaz': ['Kırık beyaz', 'Off-white'],
    'Gri-mavi': ['Gri-mavi', 'Grey-blue'], 'Lacivert': ['Lacivert', 'Navy'], 'Mor': ['Mor', 'Purple'], 'Yeşil': ['Yeşil', 'Green'],
    // ExtendScript hataları (JSX Türkçe döner; burada çevrilir)
    'Açık sekans yok': ['Açık sekans yok', 'No open sequence'],
    'Yeni iz eklenemedi': ['Yeni iz eklenemedi', 'Could not add a new track'],
    'Klip ize eklenemedi': ['Klip ize eklenemedi', 'Could not place the clip on the track'],
    'Katman timeline\'da yok': ['Katman timeline\'da yok', 'The layer is not on the timeline'],
    'Katman öğesi bulunamadı': ['Katman öğesi bulunamadı', 'Layer item not found'],
    'Bu sekansta bu katman yok': ['Bu sekansta bu katman yok', 'This sequence has no such layer'],
    'PNG içe aktarılamadı': ['PNG içe aktarılamadı', 'Could not import the PNG']
  };

  function secili() {
    try { var k = localStorage.getItem('cerceve.dil'); if (k === 'tr' || k === 'en') return k; } catch (e) {}
    var yer = navigator.language || '';
    try { yer = JSON.parse(window.__adobe_cep__.getHostEnvironment()).appUILocale || yer; } catch (e) {}
    return /^tr/i.test(yer) ? 'tr' : 'en'; // ilk açılış: Premiere arayüz dili
  }
  var dil = secili();

  function t(anahtar) {
    var s = S[anahtar], m = s ? s[dil === 'en' ? 1 : 0] : anahtar, a = arguments;
    return m.replace(/\{(\d)\}/g, function (_, i) { var v = a[+i + 1]; return v === undefined ? '' : v; });
  }
  // JSX hata metnini çevir ("PNG içe aktarılamadı: yol" gibi ekli olanlar dahil)
  function hata(m) {
    m = String(m || '');
    for (var k in S) if (S.hasOwnProperty(k) && /^[A-ZÇÖÜŞİa-z]/.test(k) && k.indexOf(' ') > 0 && m.indexOf(k) === 0) return t(k) + m.slice(k.length);
    return m;
  }
  // data-t (metin), data-th (HTML), data-t-title, data-t-ph (placeholder)
  function uygula(kok) {
    kok = kok || document;
    document.documentElement.lang = dil;
    kok.querySelectorAll('[data-t]').forEach(function (e) { e.textContent = t(e.dataset.t); });
    kok.querySelectorAll('[data-th]').forEach(function (e) { e.innerHTML = t(e.dataset.th); });
    kok.querySelectorAll('[data-t-title]').forEach(function (e) { e.title = t(e.dataset.tTitle); });
    kok.querySelectorAll('[data-t-ph]').forEach(function (e) { e.placeholder = t(e.dataset.tPh); });
  }
  function ayarla(yeni) { dil = yeni === 'en' ? 'en' : 'tr'; try { localStorage.setItem('cerceve.dil', dil); } catch (e) {} }

  root.CerceveDil = { t: t, hata: hata, uygula: uygula, ayarla: ayarla, dil: function () { return dil; } };
})(typeof window !== 'undefined' ? window : this);
