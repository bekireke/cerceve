/* Çerçeve — kılavuz modeli. Saf fonksiyonlar; Node'da test edilebilir. */
(function (root) {
  'use strict';

  var REF_W = 1080, REF_H = 1920;

  // 1080×1920 referans, piksel. Kaynak: platform ve reklam rehberlerinin 2026 değerleri.
  var PLATFORMS = [
    { id: 'reels',    ad: 'Instagram Reels',              top: 220, bottom: 420, left: 35,  right: 35,  renk: '#FF6B5E' },
    { id: 'reelsAd',  ad: 'Instagram Reels (reklam, sıkı)', top: 269, bottom: 672, left: 65,  right: 65,  renk: '#F3C94B' },
    { id: 'story',    ad: 'Instagram Story',              top: 250, bottom: 340, left: 65,  right: 65,  renk: '#F3F0E8' },
    // TikTok: resmi TopView/In-Feed safe zone şablonu (720×1280: 160/440/80/80, sağ sütun 200 px alttan 720 px) ×1.5
    { id: 'tiktok',   ad: 'TikTok',                       top: 240, bottom: 660, left: 120, right: 120, renk: '#2EC4C7', sutun: { sag: 300, alttan: 1080 } },
    { id: 'shorts',   ad: 'YouTube Shorts',               top: 288, bottom: 672, left: 48,  right: 192, renk: '#B48CFF' },
    { id: 'hepsi',    ad: 'Hepsi birden (en sıkı)',       top: 288, bottom: 672, left: 120, right: 192, renk: '#FF6B5E', sutun: { sag: 300, alttan: 1080 } },
    // Google'ın resmi YouTube reklam safe zone PNG'lerinden ölçüldü (kademeli kenarda temkinli değer)
    { id: 'ytAd169',  ad: 'YouTube reklam 16:9',          top: 183, bottom: 387, left: 38,  right: 162, renk: '#F3C94B', ref: { w: 1920, h: 1080 } },
    { id: 'ytAd11',   ad: 'YouTube reklam 1:1',           top: 105, bottom: 390, left: 48,  right: 101, renk: '#F3C94B', ref: { w: 1080, h: 1080 } }
  ];
  PLATFORMS.forEach(function (p) { if (!p.ref) p.ref = { w: REF_W, h: REF_H }; });

  // varsayılan renk paleti
  var PALET = [
    { ad: 'Mercan', hex: '#FF6B5E' }, { ad: 'Turkuaz', hex: '#2EC4C7' }, { ad: 'Sarı', hex: '#F3C94B' },
    { ad: 'Kırık beyaz', hex: '#F3F0E8' }, { ad: 'Gri-mavi', hex: '#8FA3B8' }, { ad: 'Lacivert', hex: '#122033' },
    { ad: 'Mor', hex: '#B48CFF' }, { ad: 'Yeşil', hex: '#5BD17A' }
  ];

  function platformById(id) {
    for (var i = 0; i < PLATFORMS.length; i++) if (PLATFORMS[i].id === id) return PLATFORMS[i];
    return null;
  }

  function varsayilanDurum() {
    var p = PLATFORMS[0];
    return {
      platform: p.id,                     // 'ozel' olabilir
      safe: { top: p.top, bottom: p.bottom, left: p.left, right: p.right, ref: { w: p.ref.w, h: p.ref.h } },
      safeAcik: true,
      safeRenk: p.renk,
      ekler: {},                          // { tiktok: '#2EC4C7', ... } ek platformlar (renkli)
      yatay: { action: false, title: false, renk: '#8FA3B8' },
      izgara: { ucler: false, merkez: false, ozel: false, sutun: 3, satir: 3, kenar: 0, aralik: 0, alan: 'safe', renk: '#2EC4C7' },
      kapak45: { acik: false, renk: '#F3C94B' },
      ozelDahil: true,                    // Özel sekmesindeki çizgileri de ekle
      katman: { arayuz: true, cizgi: true, karart: true, olcu: true, kesim: true }, // timeline katmanında neler olsun
      raw: null                           // içe aktarılmış ham kılavuz listesi (.guides)
    };
  }

  function klon(o) { return JSON.parse(JSON.stringify(o)); }

  // Safe zone kesirleri (0..1): üst/sol kenardan
  function safeKesir(s) {
    var rw = (s.ref && s.ref.w) || REF_W, rh = (s.ref && s.ref.h) || REF_H;
    var k = { top: s.top / rh, bottom: 1 - s.bottom / rh, left: s.left / rw, right: 1 - s.right / rw };
    // sağ alt köşedeki ek sütun (TikTok beğeni/yorum sütunu): alttan 'alttan' px boyunca sağ boşluk 'sag' px
    if (s.sutun && s.sutun.sag > s.right) k.sutun = { sag: 1 - s.sutun.sag / rw, y: Math.max(k.top, 1 - s.sutun.alttan / rh) };
    return k;
  }

  /* Bir çizgi: { o: 0 yatay | 1 dikey, f: 0..1 (üst/sol'dan kesir), renk, pin: true → alt/sağ kenardan yaz, grup } */
  function cizgiler(d, W, H) {
    var out = [];
    if (d.raw) {
      for (var r = 0; r < d.raw.length; r++) {
        var g = d.raw[r];
        var boyut = g.orientationType === 0 ? H : W;
        var f = g.positionType === 1 ? g.position / 100 : g.position / boyut;
        if (g.pinToOpposite) f = 1 - f;
        out.push({ o: g.orientationType, f: f, renk: rgbHex(g['color:red'], g['color:green'], g['color:blue']), pin: !!g.pinToOpposite, grup: 'raw' });
      }
      return out;
    }
    function ekle(o, f, renk, pin, grup) { out.push({ o: o, f: f, renk: renk, pin: !!pin, grup: grup }); }
    function safeEkle(s, renk, grup) {
      var k = safeKesir(s);
      ekle(0, k.top, renk, false, grup); ekle(0, k.bottom, renk, true, grup);
      ekle(1, k.left, renk, false, grup); ekle(1, k.right, renk, true, grup);
    }
    if (d.safeAcik) safeEkle(d.safe, d.safeRenk, 'safe');
    for (var id in d.ekler) {
      if (!d.ekler.hasOwnProperty(id) || id === d.platform) continue;
      var p = platformById(id); if (p) safeEkle(p, d.ekler[id], 'ek:' + id);
    }
    var oz = d.ozelDahil !== false;
    if (oz && d.yatay.action) { ekle(0, 0.05, d.yatay.renk, false, 'action'); ekle(0, 0.95, d.yatay.renk, true, 'action'); ekle(1, 0.05, d.yatay.renk, false, 'action'); ekle(1, 0.95, d.yatay.renk, true, 'action'); }
    if (oz && d.yatay.title) { ekle(0, 0.10, d.yatay.renk, false, 'title'); ekle(0, 0.90, d.yatay.renk, true, 'title'); ekle(1, 0.10, d.yatay.renk, false, 'title'); ekle(1, 0.90, d.yatay.renk, true, 'title'); }

    var iz = d.izgara;
    var alan = (iz.alan === 'safe') ? safeKesir(d.safe) : { top: 0, bottom: 1, left: 0, right: 1 };
    function bol(a, b, n, o, renk, grup) { for (var i = 1; i < n; i++) ekle(o, a + (b - a) * i / n, renk, false, grup); }
    if (oz && iz.ucler) { bol(alan.left, alan.right, 3, 1, iz.renk, 'ucler'); bol(alan.top, alan.bottom, 3, 0, iz.renk, 'ucler'); }
    if (oz && iz.merkez) { ekle(1, (alan.left + alan.right) / 2, iz.renk, false, 'merkez'); ekle(0, (alan.top + alan.bottom) / 2, iz.renk, false, 'merkez'); }
    if (oz && iz.ozel) {
      // kenar ve aralık: kare genişliğinin yüzdesi (dikeyde yükseklik yerine yine genişlik → kare piksel eşit)
      var kx = iz.kenar / 100, ky = iz.kenar / 100 * W / H;
      var gx = iz.aralik / 100, gy = iz.aralik / 100 * W / H;
      izgaraEkle(alan.left + kx, alan.right - kx, Math.max(1, iz.sutun | 0), gx, 1);
      izgaraEkle(alan.top + ky, alan.bottom - ky, Math.max(1, iz.satir | 0), gy, 0);
    }
    function izgaraEkle(a, b, n, gap, o) {
      if (b <= a) return;
      ekle(o, a, iz.renk, false, 'izgara'); ekle(o, b, iz.renk, false, 'izgara');
      var hucre = (b - a - gap * (n - 1)) / n;
      if (hucre <= 0) return;
      for (var i = 1; i < n; i++) {
        var x = a + i * hucre + (i - 1) * gap;
        if (gap > 0) { ekle(o, x, iz.renk, false, 'izgara'); ekle(o, x + gap, iz.renk, false, 'izgara'); }
        else ekle(o, x, iz.renk, false, 'izgara');
      }
    }
    if (oz && d.kapak45.acik) {
      var k = kapakAlani(W, H);
      if (k.o === 0) { ekle(0, k.a, d.kapak45.renk, false, 'kapak'); ekle(0, k.b, d.kapak45.renk, true, 'kapak'); }
      else { ekle(1, k.a, d.kapak45.renk, false, 'kapak'); ekle(1, k.b, d.kapak45.renk, true, 'kapak'); }
    }
    // aynı yerdeki tekrarları at (ilk ekleneni koru)
    var gor = {}, temiz = [];
    for (var j = 0; j < out.length; j++) {
      var key = out[j].o + ':' + out[j].f.toFixed(5);
      if (gor[key] || out[j].f < 0 || out[j].f > 1) continue;
      gor[key] = 1; temiz.push(out[j]);
    }
    return temiz;
  }

  // Kapak (4:5) alanı: kareye ortalanmış en büyük 4:5 dikdörtgen
  function kapakAlani(W, H) {
    var hedef = 4 / 5;
    if (W / H < hedef) { var h = W / hedef; var a = (H - h) / 2 / H; return { o: 0, a: a, b: 1 - a }; }
    var w = H * hedef; var a2 = (W - w) / 2 / W; return { o: 1, a: a2, b: 1 - a2 };
  }

  function hexRgb(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return { r: parseInt(h.substr(0, 2), 16) / 255, g: parseInt(h.substr(2, 2), 16) / 255, b: parseInt(h.substr(4, 2), 16) / 255 };
  }
  function rgbHex(r, g, b) {
    function c(v) { var s = Math.round(Math.max(0, Math.min(1, +v || 0)) * 255).toString(16); return s.length < 2 ? '0' + s : s; }
    return '#' + c(r) + c(g) + c(b);
  }
  function yuvarla(v) { return Math.round(v * 10000) / 10000; }

  // Çizgi listesini Premiere .guides kılavuz nesnelerine çevir (yüzde birim)
  function premiereKilavuzlari(liste) {
    return liste.map(function (c) {
      var rgb = hexRgb(c.renk);
      var yuzde = c.pin ? (1 - c.f) * 100 : c.f * 100;
      return {
        'color:blue': yuvarla(rgb.b), 'color:green': yuvarla(rgb.g), 'color:red': yuvarla(rgb.r),
        orientationType: c.o, pinToOpposite: !!c.pin, position: yuvarla(yuzde), positionType: 1
      };
    });
  }

  function guidesDosyasi(sablonlar) { // [{name, guides}]
    return JSON.stringify({ guideTemplates: sablonlar.map(function (s) { return { guides: s.guides, name: s.name }; }), version: 1 });
  }

  function platformAdi(d) {
    var T = root.CerceveDil;
    if (d.raw) return T ? T.t('iceAktarilan') : 'İçe aktarılan';
    var p = platformById(d.platform);
    if (!p) return T ? T.t('ozel') : 'Özel';
    if (T && p.id === 'reelsAd') return T.t('pReelsAdUzun');
    if (T && p.id === 'hepsi') return T.t('pHepsiUzun');
    if (T && p.id === 'ytAd169') return T.t('pYtAd') + ' 16:9';
    if (T && p.id === 'ytAd11') return T.t('pYtAd') + ' 1:1';
    return p.ad;
  }

  var api = {
    REF_W: REF_W, REF_H: REF_H, PLATFORMS: PLATFORMS, PALET: PALET,
    platformById: platformById, varsayilanDurum: varsayilanDurum, klon: klon, safeKesir: safeKesir,
    cizgiler: cizgiler, kapakAlani: kapakAlani, premiereKilavuzlari: premiereKilavuzlari,
    guidesDosyasi: guidesDosyasi, hexRgb: hexRgb, rgbHex: rgbHex, platformAdi: platformAdi
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CerceveGuides = api;
})(typeof window !== 'undefined' ? window : this);
