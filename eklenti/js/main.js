/* Çerçeve — panel mantığı (CEP, Node açık) */
(function () {
  'use strict';
  var G = window.CerceveGuides, OV = window.CerceveOverlay, D = window.CerceveDil, t = D.t;
  var fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');

  var $ = function (id) { return document.getElementById(id); };
  var durum = G.varsayilanDurum();
  var ovAyar = OV.varsayilan();
  var ovFoto = null;           // Image
  var seq = null;              // {ad,id,w,h,overlay,overlayGizli}
  var ortam = { belgeler: path.join(os.homedir(), 'Documents'), surum: '' };
  var presetler = [];
  var seciliPreset = null;     // ad

  var PRESET_DOSYA = path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), 'Cerceve', 'presets.json');
  function cikisKlasoru() { return path.join(ortam.belgeler, 'Cerceve'); }
  function guidesYolu() { return path.join(cikisKlasoru(), 'Cerceve.guides'); }

  // ---------- yardımcılar ----------
  function es(fn, args, cb) {
    var s = fn + '(' + (args || []).map(function (a) { return JSON.stringify(a); }).join(',') + ')';
    window.__adobe_cep__.evalScript(s, function (r) {
      var o; try { o = JSON.parse(r); } catch (e) { o = { ok: false, hata: t('esOkunamadi', r) }; }
      if (o && o.hata) o.hata = D.hata(o.hata);
      cb && cb(o);
    });
  }
  var durumZaman;
  function bildir(m, hata, sure) {
    var d = $('durum'); d.innerHTML = m; d.className = 'durum acik' + (hata ? ' hata' : '');
    clearTimeout(durumZaman); durumZaman = setTimeout(function () { d.className = 'durum'; }, sure || (hata ? 7000 : 4500));
  }
  function klasorYap(k) { fs.mkdirSync(k, { recursive: true }); }
  function panoya(metin) {
    var t = document.createElement('textarea'); t.value = metin; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(t);
  }
  function gezgindeGoster(yol, sec) {
    cp.exec('explorer ' + (sec ? '/select,"' + yol + '"' : '"' + yol + '"'));
  }
  function zamanDamgasi() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
  }
  function boyut() { return seq ? { W: seq.w, H: seq.h } : { W: 1080, H: 1920 }; }
  function sablonAdi() { return 'Çerçeve - ' + (seciliPreset || G.platformAdi(durum)); }
  function durumuSakla() { try { localStorage.setItem('cerceve.durum', JSON.stringify(durum)); localStorage.setItem('cerceve.ov', JSON.stringify(ovAyar)); } catch (e) {} }

  // ---------- önizleme ----------
  function ciz() {
    var b = boyut(), c = $('tuval'), kutu = c.parentNode;
    var maxW = Math.max(120, kutu.clientWidth - 18), maxH = 300;
    var olcek = Math.min(maxW / b.W, maxH / b.H);
    var w = Math.round(b.W * olcek), h = Math.round(b.H * olcek), dpr = window.devicePixelRatio || 1;
    c.style.width = w + 'px'; c.style.height = h + 'px'; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    var ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // zemin: sakin bir degrade (videonun yerine)
    var gr = ctx.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#5d7089'); gr.addColorStop(1, '#222c3b');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    // katmanın aynısı, sekans çözünürlüğünde çizilip küçültülür
    ctx.save(); ctx.scale(w / b.W, h / b.H);
    katmanIcerik(ctx, b.W, b.H, { kalin: b.W / w, etiketPx: 9 * b.W / w });
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 1; ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
    olculeriYaz();
    arayuzBilgisi();
  }
  // Seçili safe zone platformunun arayüzü (Reels/TikTok/Shorts/Story) ya da null
  function arayuzPlatformu() {
    var p = OV.platformdan(durum.platform);
    if (!p && durum.platform === 'ozel') p = ovAyar.platform || null;
    return p;
  }
  function kenarPx() {
    var b = boyut(), k = G.safeKesir(durum.safe);
    return { k: k, top: Math.round(k.top * b.H), alt: Math.round((1 - k.bottom) * b.H), sol: Math.round(k.left * b.W), sag: Math.round((1 - k.right) * b.W) };
  }
  /* Katmanın tüm içeriği: arayüz, kapanan alan, kesim, çizgiler, px etiketleri. W×H sekans pikseli. */
  function katmanIcerik(ctx, W, H, opt) {
    var ka = durum.katman || {}, dikey = H > W, ap = arayuzPlatformu(), safe = durum.safeAcik && !durum.raw;
    if (ka.arayuz !== false && dikey && ap) { ovAyar.platform = ap; OV.ciz(ctx, W, H, ovAyar, ovFoto, ap); }
    if (ka.karart !== false && safe) {
      var k = G.safeKesir(durum.safe);
      ctx.fillStyle = 'rgba(8,10,14,0.42)';
      ctx.fillRect(0, 0, W, k.top * H); ctx.fillRect(0, k.bottom * H, W, H - k.bottom * H);
      ctx.fillRect(0, k.top * H, k.left * W, (k.bottom - k.top) * H); ctx.fillRect(k.right * W, k.top * H, W - k.right * W, (k.bottom - k.top) * H);
      if (k.sutun) ctx.fillRect(k.sutun.sag * W, k.sutun.y * H, (k.right - k.sutun.sag) * W, (k.bottom - k.sutun.y) * H);
    }
    var kesim = null;
    if (ka.kesim !== false && dikey && (ap === 'reels' || ap === 'tiktok')) {
      var kh = W * 4 / 3;
      if (kh < H) kesim = Math.round((H - kh) / 2);
    }
    if (kesim) {
      ctx.save(); ctx.strokeStyle = '#F3C94B'; ctx.lineWidth = opt.kalin; ctx.setLineDash([opt.kalin * 8, opt.kalin * 6]);
      ctx.beginPath(); ctx.moveTo(0, kesim); ctx.lineTo(W, kesim); ctx.moveTo(0, H - kesim); ctx.lineTo(W, H - kesim); ctx.stroke(); ctx.restore();
    }
    ctx.lineWidth = opt.kalin;
    G.cizgiler(durum, W, H).forEach(function (l) {
      if (ka.cizgi === false && (l.grup === 'safe' || /^ek:/.test(l.grup || ''))) return; // safe zone çizgileri kapalı
      ctx.strokeStyle = l.renk; ctx.beginPath();
      var yarim = opt.kalin / 2;
      if (l.o === 0) { var y = Math.min(H - yarim, Math.max(yarim, l.f * H)); ctx.moveTo(0, y); ctx.lineTo(W, y); }
      else { var x = Math.min(W - yarim, Math.max(yarim, l.f * W)); ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      ctx.stroke();
    });
    var ks = safe ? G.safeKesir(durum.safe).sutun : null;
    if (ks && ka.cizgi !== false) { // sağ alt sütunun L çizgisi
      ctx.strokeStyle = durum.safeRenk; ctx.lineWidth = opt.kalin; ctx.beginPath();
      ctx.moveTo(ks.sag * W, G.safeKesir(durum.safe).bottom * H); ctx.lineTo(ks.sag * W, ks.y * H); ctx.lineTo(G.safeKesir(durum.safe).right * W, ks.y * H); ctx.stroke();
    }
    if (ka.olcu !== false && safe) {
      var e = kenarPx(), kk = e.k, f = opt.etiketPx, renk = durum.safeRenk || '#FF6B5E';
      if (ks) etiket(ctx, durum.safe.sutun.sag + ' px', (ks.sag * W + W) / 2, ks.y * H + f * 3, Math.PI / 2, f, renk);
      // üst/alt yazılar çizginin güvenli alan tarafında: arayüz metinlerinin üstüne binmesin
      etiket(ctx, e.top + ' px', W / 2, kk.top * H + f * 0.95, 0, f, renk);
      etiket(ctx, e.alt + ' px', W / 2, kk.bottom * H - f * 0.95, 0, f, renk);
      if (e.sol) etiket(ctx, e.sol + ' px', kk.left * W / 2, H * 0.3, -Math.PI / 2, f, renk);
      if (e.sag) etiket(ctx, e.sag + ' px', (kk.right * W + W) / 2, H * 0.3, Math.PI / 2, f, renk);
    }
    if (kesim && ka.olcu !== false) etiket(ctx, t('kesimEtiket', kesim), W * 0.27, kesim - opt.etiketPx * 0.85, 0, opt.etiketPx * 0.8, '#F3C94B');
  }
  function etiket(ctx, metin, x, y, aci, f, renk) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
    ctx.font = '700 ' + f + 'px "Segoe UI", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var w = ctx.measureText(metin).width + f * 0.8, h = f * 1.45;
    ctx.shadowBlur = 0; ctx.fillStyle = renk; ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); else ctx.rect(-w / 2, -h / 2, w, h);
    ctx.fill(); ctx.fillStyle = '#0B1320'; ctx.fillText(metin, 0, f * 0.04);
    ctx.restore();
  }
  function arayuzBilgisi() {
    var ap = arayuzPlatformu(), b = boyut(), el = $('arayuzBilgi'); if (!el) return;
    el.innerHTML = ap ? (b.H > b.W ? t('arayuzBilgi', OV.ADLAR[ap]) : t('arayuzDikey')) : t('arayuzYok');
    goster();
  }
  // Safe zone'un her kenardan ne kadar yediği: sekans pikseli ve yüzde
  function olculeriYaz() {
    var el = $('olcu');
    if (durum.raw || !durum.safeAcik) { el.innerHTML = ''; return; }
    var b = boyut(), e = kenarPx();
    var aw = b.W - e.sol - e.sag, ah = b.H - e.top - e.alt, yuzde = Math.round(aw * ah / (b.W * b.H) * 100);
    function kutu(ad, px, boy) { var y = (px / boy * 100).toFixed(1); return '<div><b>' + px + '</b><span>' + ad + ' · ' + (D.dil() === 'en' ? y + '%' : '%' + y) + '</span></div>'; }
    el.innerHTML = kutu(t('ust'), e.top, b.H) + kutu(t('alt'), e.alt, b.H) + kutu(t('sol'), e.sol, b.W) + kutu(t('sag'), e.sag, b.W) +
      (durum.safe.sutun && e.k.sutun ? '<div class="alan">' + t('sagSutun', Math.round((1 - e.k.sutun.y) * b.H), Math.round((1 - e.k.sutun.sag) * b.W)) + '</div>' : '') +
      '<div class="alan">' + t('kullanilabilir', aw + '×' + ah, yuzde) + '</div>';
  }
  // ---------- form <-> durum ----------
  function formuDoldur() {
    karolariCiz();
    $('sTop').value = durum.safe.top; $('sBottom').value = durum.safe.bottom; $('sLeft').value = durum.safe.left; $('sRight').value = durum.safe.right;
    $('ozelDahil').checked = durum.ozelDahil !== false;
    var rf = durum.safe.ref || { w: 1080, h: 1920 };
    $('refBilgi').textContent = t('refBilgi', rf.w, rf.h);
    var pp = G.platformById(durum.platform), b0 = boyut();
    $('oranUyari').classList.toggle('gizli', !(seq && Math.abs(rf.w / rf.h - b0.W / b0.H) > 0.02));
    $('actionSafe').checked = durum.yatay.action; $('titleSafe').checked = durum.yatay.title;
    $('kapak45').checked = durum.kapak45.acik;
    var iz = durum.izgara;
    $('gUcler').checked = iz.ucler; $('gMerkez').checked = iz.merkez; $('gOzel').checked = iz.ozel;
    $('gSutun').value = iz.sutun; $('gSatir').value = iz.satir; $('gKenar').value = iz.kenar; $('gAralik').value = iz.aralik;
    document.querySelectorAll('input[name=gAlan]').forEach(function (r) { r.checked = r.value === iz.alan; });
    eklerCiz(); renkleriBoya();
    $('rawBilgi').classList.toggle('gizli', !durum.raw);
    OV_ALANLAR.forEach(function (s) {
      var p = s.split(':'); $(p[0]).value = ovAyar[p[1]] || '';
    });
    goster();
  }

  function karoOran(id) { return { reels: '9:16', reelsAd: '9:16 · ' + t('reklam'), story: '9:16', tiktok: '9:16', shorts: '9:16', hepsi: t('enSiki'), ytAd169: '16:9 · ' + t('reklam'), ytAd11: '1:1 · ' + t('reklam') }[id] || ''; }
  function karoAd(id) { return { reels: 'Instagram Reels', reelsAd: t('pReelsAd'), story: 'Instagram Story', tiktok: 'TikTok', shorts: 'YouTube Shorts', hepsi: t('pHepsi'), ytAd169: t('pYtAd'), ytAd11: t('pYtAd') }[id]; }
  function platformAdi(p) { return p.id === 'reelsAd' ? t('pReelsAdUzun') : p.id === 'hepsi' ? t('pHepsiUzun') : p.id === 'ytAd169' ? t('pYtAd') + ' 16:9' : p.id === 'ytAd11' ? t('pYtAd') + ' 1:1' : p.ad; }
  function karolariCiz() {
    var k = $('platformlar'); k.innerHTML = '';
    var liste = [{ id: 'yok', ad: t('yok'), alt: t('safeYok') }].concat(G.PLATFORMS.map(function (p) { return { id: p.id, ad: karoAd(p.id) || p.ad, alt: karoOran(p.id) }; }));
    if (durum.platform === 'ozel') liste.push({ id: 'ozel', ad: t('ozel'), alt: t('elleGirilen') });
    liste.forEach(function (p) {
      var b = document.createElement('button'); b.className = 'karo';
      var secili = p.id === 'yok' ? !durum.safeAcik : (durum.safeAcik && durum.platform === p.id);
      if (secili) b.classList.add('secili');
      b.innerHTML = '<b>' + p.ad + '</b><span>' + p.alt + '</span>';
      b.onclick = function () { platformSec(p.id); };
      k.appendChild(b);
    });
  }
  function platformSec(id) {
    durum.raw = null;
    if (id === 'yok') { durum.safeAcik = false; }
    else {
      durum.safeAcik = true;
      var p = G.platformById(id);
      if (p) { durum.platform = id; durum.safe = { top: p.top, bottom: p.bottom, left: p.left, right: p.right, ref: { w: p.ref.w, h: p.ref.h } }; if (p.sutun) durum.safe.sutun = { sag: p.sutun.sag, alttan: p.sutun.alttan }; durum.safeRenk = p.renk; delete durum.ekler[p.id]; }
    }
    formuDoldur(); degisti();
  }

  function eklerCiz() {
    var k = $('ekler'); k.innerHTML = '';
    G.PLATFORMS.forEach(function (p) {
      if (p.id === durum.platform || p.id === 'hepsi') return;
      var acik = durum.ekler.hasOwnProperty(p.id);
      var s = document.createElement('div'); s.className = 'satir';
      s.innerHTML = '<label class="kucuk"><input type="checkbox" ' + (acik ? 'checked' : '') + '> ' + platformAdi(p) + '</label>' +
        '<span class="renk" data-ek="' + p.id + '"></span>';
      s.querySelector('input').onchange = function (e) {
        if (e.target.checked) durum.ekler[p.id] = p.renk; else delete durum.ekler[p.id];
        eklerCiz(); degisti();
      };
      var r = s.querySelector('.renk'); r.style.background = acik ? durum.ekler[p.id] : p.renk; r.style.opacity = acik ? 1 : 0.35;
      r.onclick = function () { if (!durum.ekler.hasOwnProperty(p.id)) durum.ekler[p.id] = p.renk; renkSec(r, durum.ekler[p.id], function (h) { durum.ekler[p.id] = h; eklerCiz(); degisti(); }); };
      k.appendChild(s);
    });
  }

  var RENK_HEDEF = {
    safeRenk: { al: function () { return durum.safeRenk; }, ver: function (h) { durum.safeRenk = h; } },
    yatayRenk: { al: function () { return durum.yatay.renk; }, ver: function (h) { durum.yatay.renk = h; } },
    kapakRenk: { al: function () { return durum.kapak45.renk; }, ver: function (h) { durum.kapak45.renk = h; } },
    izgaraRenk: { al: function () { return durum.izgara.renk; }, ver: function (h) { durum.izgara.renk = h; } }
  };
  function renkleriBoya() {
    document.querySelectorAll('.renk[data-hedef]').forEach(function (el) { el.style.background = RENK_HEDEF[el.dataset.hedef].al(); });
  }
  function renkSec(el, mevcut, cb) {
    var k = $('renkKutu'); k.innerHTML = '';
    G.PALET.forEach(function (p) {
      var s = document.createElement('span'); s.className = 'renk'; s.style.background = p.hex; s.title = t(p.ad);
      s.onclick = function () { cb(p.hex); kapat(); }; k.appendChild(s);
    });
    var inp = document.createElement('input'); inp.type = 'color'; inp.value = mevcut;
    inp.onchange = function () { cb(inp.value); kapat(); }; k.appendChild(inp);
    var r = el.getBoundingClientRect();
    k.style.top = (window.scrollY + r.bottom + 4) + 'px';
    k.style.left = Math.max(4, Math.min(window.innerWidth - 130, r.left - 50)) + 'px';
    k.classList.remove('gizli');
    function kapat() { k.classList.add('gizli'); document.removeEventListener('mousedown', disari, true); }
    function disari(e) { if (!k.contains(e.target) && e.target !== el) kapat(); }
    setTimeout(function () { document.addEventListener('mousedown', disari, true); }, 0);
  }

  var katmanZaman;
  function degisti() {
    renkleriBoya(); ciz(); durumuSakla();
    if (katmanMesgul) { katmanBekleyen = true; return; }  // ekleme sürerken gelen değişiklik kaybolmasın
    if (seq && seq.kilavuz) { clearTimeout(katmanZaman); katmanZaman = setTimeout(function () { katmanUygula(true); }, 500); }
  }

  function baglan() {
    document.querySelectorAll('.sekmeler button').forEach(function (b) {
      b.onclick = function () {
        document.querySelectorAll('.sekmeler button').forEach(function (x) { x.classList.toggle('acik', x === b); });
        document.querySelectorAll('.bolme').forEach(function (s) { s.classList.toggle('acik', s.dataset.bolme === b.dataset.sekme); });
        try { localStorage.setItem('cerceve.sekme', b.dataset.sekme); } catch (e) {}
      };
    });
    var sonSekme = null; try { sonSekme = localStorage.getItem('cerceve.sekme'); } catch (e) {}
    if (sonSekme) { var sb = document.querySelector('.sekmeler button[data-sekme="' + sonSekme + '"]'); if (sb) sb.onclick(); }
    $('ozelDahil').onchange = function () { durum.ozelDahil = $('ozelDahil').checked; degisti(); };
    $('gSifirla').onclick = function () {
      var v = G.varsayilanDurum().izgara; v.renk = durum.izgara.renk; durum.izgara = v; formuDoldur(); degisti();
    };
    [['sTop', 'top'], ['sBottom', 'bottom'], ['sLeft', 'left'], ['sRight', 'right']].forEach(function (a) {
      $(a[0]).oninput = function () {
        var v = parseFloat($(a[0]).value); if (isNaN(v) || v < 0) return;
        durum.safe[a[1]] = v;
        var p = G.platformById(durum.platform);
        if (p && p[a[1]] !== v) { durum.platform = 'ozel'; karolariCiz(); eklerCiz(); }
        $('oranUyari').classList.add('gizli');
        degisti();
      };
    });
    function kutu(id, set) { $(id).onchange = function () { set($(id).checked); degisti(); }; }
    kutu('actionSafe', function (v) { durum.yatay.action = v; });
    kutu('titleSafe', function (v) { durum.yatay.title = v; });
    kutu('kapak45', function (v) { durum.kapak45.acik = v; });
    kutu('gUcler', function (v) { durum.izgara.ucler = v; });
    kutu('gMerkez', function (v) { durum.izgara.merkez = v; });
    kutu('gOzel', function (v) { durum.izgara.ozel = v; });
    [['gSutun', 'sutun'], ['gSatir', 'satir'], ['gKenar', 'kenar'], ['gAralik', 'aralik']].forEach(function (a) {
      $(a[0]).oninput = function () { var v = parseFloat($(a[0]).value); if (!isNaN(v) && v >= 0) { durum.izgara[a[1]] = v; degisti(); } };
    });
    document.querySelectorAll('input[name=gAlan]').forEach(function (r) { r.onchange = function () { durum.izgara.alan = r.value; degisti(); }; });
    document.querySelectorAll('.renk[data-hedef]').forEach(function (el) {
      el.onclick = function () { var h = RENK_HEDEF[el.dataset.hedef]; renkSec(el, h.al(), function (v) { h.ver(v); degisti(); }); };
    });
    [['kArayuz', 'arayuz'], ['kCizgi', 'cizgi'], ['kKarart', 'karart'], ['kOlcu', 'olcu'], ['kKesim', 'kesim']].forEach(function (p) {
      $(p[0]).onchange = function () { durum.katman = durum.katman || {}; durum.katman[p[1]] = $(p[0]).checked; degisti(); };
    });
    $('btnYenile').onclick = function () { sekansOku(true); };
    $('btnUygula').onclick = function () { katmanUygula(false); };
    $('btnDosya').onclick = gercekKilavuz;
    var kOpak = +(localStorage.getItem('cerceve.kOpak') || 100);
    $('kOpak').value = kOpak; $('kOpakDeger').textContent = kOpak + '%';
    $('kOpak').oninput = function () { $('kOpakDeger').textContent = $('kOpak').value + '%'; localStorage.setItem('cerceve.kOpak', $('kOpak').value); };
    $('kOpak').onchange = function () { if (seq && seq.kilavuz) es('cerceve_katmanOpaklik', [KILAVUZ_ONEK, +$('kOpak').value], function (r) { if (!r.ok) bildir(r.hata, true); }); };
    $('kGizle').onclick = function () { es('cerceve_katmanGizle', [KILAVUZ_ONEK, null], function (r) { r.ok ? bildir(r.gizli ? t('katmanGizlendi') : t('katmanGosteriliyor')) : bildir(r.hata, true); sekansOku(); }); };
    $('kKaldir').onclick = function () { es('cerceve_katmanKaldir', [KILAVUZ_ONEK], function (r) { if (r.ok && seq) seq.kilavuz = 0; r.ok ? bildir(t('katmanKaldirildi')) : bildir(r.hata, true); sekansOku(true); }); };
    $('rawTemizle').onclick = function (e) { e.preventDefault(); durum.raw = null; seciliPreset = null; formuDoldur(); degisti(); };

    // presetler
    $('presetListe').onchange = function () { presetYukle($('presetListe').value); };
    $('pKaydet').onclick = presetKaydet;
    $('pAdlandir').onclick = presetAdlandir;
    $('pSil').onclick = presetSil;
    $('pDisa').onclick = function (e) { e.preventDefault(); guidesDisa(); };
    $('pIce').onclick = function (e) { e.preventDefault(); guidesIce(); };

    // overlay
    OV_ALANLAR.forEach(function (s) {
      var p = s.split(':'); $(p[0]).oninput = function () { ovAyar[p[1]] = $(p[0]).value; degisti(); };
    });
    var adlar = OV_AD = { profil: 'oProfil', kullanici: 'oKullanici', takip: 'oTakip', aciklama: 'oAciklama', muzik: 'oMuzik', eylemler: 'oEylemler', sayilar: 'oSayilar', altMenu: 'oAltMenu', golge: 'oGolge', sponsor: 'oSponsor', ustBar: 'oUstBar', begenenler: 'oBegenenler' };
    var gk = $('oGoster');
    Object.keys(adlar).forEach(function (k) {
      var l = document.createElement('label'); l.className = 'kucuk';
      l.innerHTML = '<input type="checkbox" data-k="' + k + '"> ' + t(adlar[k]);
      l.dataset.k = k;
      l.querySelector('input').onchange = function (e) { ovAyar.goster[k] = e.target.checked; degisti(); };
      gk.appendChild(l);
    });
    $('oFoto').onclick = fotoSec;

    $('btnPng').onclick = pngKaydet;
    $('btnKlasor').onclick = function () { klasorYap(cikisKlasoru()); gezgindeGoster(cikisKlasoru()); };
    window.addEventListener('resize', ciz);
  }
  var OV_AD = {};
  var OV_ALANLAR = ['oKullanici:kullanici', 'oAciklama:aciklama', 'oMuzik:muzik', 'oBegeni:begeni', 'oYorum:yorum', 'oPaylasim:paylasim', 'oKayit:kayit', 'oBaslik:baslik', 'oBegenenler:begenenler'];
  var OZEL_AD = {
    story: { altMenu: 'oStoryAltMenu', ustBar: 'oStoryUstBar' },
    shorts: { takip: 'oShortsTakip', aciklama: 'oShortsAciklama', eylemler: 'oShortsEylemler' },
    tiktok: { ustBar: 'oTiktokUstBar', eylemler: 'oTiktokEylemler' }
  };
  function goster() {
    var ap = arayuzPlatformu() || 'reels', izinli = OV.SECENEKLER[ap];
    document.querySelectorAll('#oGoster label').forEach(function (l) {
      var k = l.dataset.k; l.style.display = izinli.indexOf(k) >= 0 ? '' : 'none';
      var ad = (OZEL_AD[ap] && OZEL_AD[ap][k]) || OV_AD[k]; l.lastChild.textContent = ' ' + t(ad);
    });
    $('kArayuz').checked = durum.katman.arayuz !== false; $('kCizgi').checked = durum.katman.cizgi !== false; $('kKarart').checked = durum.katman.karart !== false;
    $('kOlcu').checked = durum.katman.olcu !== false; $('kKesim').checked = durum.katman.kesim !== false;
    document.querySelectorAll('#oGoster input').forEach(function (i) { i.checked = !!ovAyar.goster[i.dataset.k]; });
    $('oFotoAd').textContent = ovFoto ? t('yuklendi') : t('fotoYok');
  }

  // ---------- sekans ----------
  var sonImza = '';
  function sekansOku(elle) {
    es('cerceve_seqInfo', [], function (r) {
      if (!r.ok) { if (elle) bildir(r.hata, true); return; }
      if (katmanMesgul && !elle) return;
      seq = r.seq;
      var imza = seq ? [seq.id, seq.w, seq.h, seq.kilavuz, seq.kilavuzGizli, D.dil()].join('|') : '';
      $('seritOverlay').classList.toggle('gizli', !(seq && seq.kilavuz));
      $('kKart').classList.toggle('gizli', !(seq && seq.kilavuz));
      if (seq && seq.kilavuz) {
        $('kAd').textContent = 'V' + seq.kilavuzIz + ' · ' + (seq.kilavuzGizli ? t('gizli') : t('gorunur'));
        $('seritOverlay').innerHTML = seq.kilavuzGizli ? t('seritGizli') : t('serit', t('cerceveKatmani'));
      }
      $('btnUygula').textContent = (seq && seq.kilavuz) ? t('guncelle') : t('uygula');
      if (imza === sonImza && !elle) return;
      sonImza = imza;
      $('seqAd').textContent = seq ? seq.ad : t('acikSekansYok');
      $('seqBoyut').textContent = seq ? seq.w + '×' + seq.h + (seq.fps ? ' · ' + seq.fps + ' fps' : '') + ' · ' + oranAdi(seq.w, seq.h) : '—';
      formuDoldur(); ciz();
      if (elle) bildir(seq ? t('sekansOkundu', seq.w, seq.h) : t('acikSekansYok'));
    });
  }
  function oranAdi(w, h) {
    var r = w / h;
    if (Math.abs(r - 9 / 16) < 0.01) return t('dikey916');
    if (Math.abs(r - 16 / 9) < 0.01) return t('yatay169');
    if (Math.abs(r - 1) < 0.01) return t('kare');
    if (Math.abs(r - 4 / 5) < 0.01) return '4:5';
    return r < 1 ? t('dikey') : t('yatay');
  }

  // ---------- kılavuz uygulama ----------
  function premiereProfilleri() {
    var major = (ortam.surum || '').split('.')[0];
    var kok = path.join(ortam.belgeler, 'Adobe', 'Premiere Pro');
    var sonuc = [];
    try {
      fs.readdirSync(kok).forEach(function (v) {
        if (major && v.split('.')[0] !== major) return;
        fs.readdirSync(path.join(kok, v)).forEach(function (p) {
          if (/^Profile-/i.test(p)) sonuc.push(path.join(kok, v, p));
        });
      });
    } catch (e) {}
    return sonuc;
  }
  function sablonuYaz(profil, sablon) {
    var dosya = path.join(profil, 'Installed Guides.guides');
    var veri = { guideTemplates: [], version: 1 };
    if (fs.existsSync(dosya)) {
      var yedek = dosya + '.cerceve-yedek';
      if (!fs.existsSync(yedek)) fs.copyFileSync(dosya, yedek);
      try { veri = JSON.parse(fs.readFileSync(dosya, 'utf8').replace(/^﻿/, '')); } catch (e) { throw new Error(t('guidesOkunamadi', e.message)); }
      veri.guideTemplates = (veri.guideTemplates || []).filter(function (t) { return t.name !== sablon.name; });
    }
    veri.guideTemplates.push(sablon);
    fs.writeFileSync(dosya, G.guidesDosyasi(veri.guideTemplates), 'utf8');
    return dosya;
  }
  function gercekKilavuz() {
    var b = boyut();
    var liste = G.cizgiler(durum, b.W, b.H);
    if (!liste.length) return bildir(t('cizgiYok'), true);
    var sablon = { guides: G.premiereKilavuzlari(liste), name: sablonAdi() };
    try {
      klasorYap(cikisKlasoru());
      fs.writeFileSync(guidesYolu(), G.guidesDosyasi([sablon]), 'utf8');
      var yazilan = premiereProfilleri().map(function (p) { return sablonuYaz(p, sablon); });
      panoya(guidesYolu());
      bildir(t('sablonHazir', sablon.name, liste.length) + (yazilan.length ? '' : t('profilYok')), false, 12000);
    } catch (e) { bildir(t('yazilamadi', e.message), true); }
  }

  // ---------- kılavuz katmanı (timeline) ----------
  var KILAVUZ_ONEK = 'Cerceve_Kilavuz';
  var katmanMesgul = false, katmanBekleyen = false, katmanSonYol = null;
  function katmanBitti() {
    katmanMesgul = false;
    if (katmanBekleyen) { katmanBekleyen = false; katmanUygula(true); }
  }
  function katmanUygula(sessiz) {
    if (!seq) return bildir(t('oncSekans'), true);
    if (katmanMesgul) { katmanBekleyen = true; return; }
    // Program Monitor'de küçültülünce de görünsün diye çizgi kalınlığı ve yazı boyu çözünürlüğe göre
    var kisa = Math.min(seq.w, seq.h), kalin = Math.max(2, Math.round(kisa / 360));
    var c = document.createElement('canvas'); c.width = seq.w; c.height = seq.h;
    katmanIcerik(c.getContext('2d'), seq.w, seq.h, { kalin: kalin, etiketPx: Math.round(kisa / 36) });
    var ad = KILAVUZ_ONEK + '_' + String(seq.id).replace(/[^a-zA-Z0-9]/g, '').slice(0, 8);
    var klasor = path.join(cikisKlasoru(), 'katman'), veri = Buffer.from(c.toDataURL('image/png').split(',')[1], 'base64');
    // Premiere yüklediği PNG'yi kilitler: her güncellemede yeni dosya yaz, JSX öğeyi ona bağlar, eskileri sil
    var yol = path.join(klasor, ad + '_' + Date.now() + '.png');
    try { klasorYap(klasor); fs.writeFileSync(yol, veri); }
    catch (e) { return bildir(t('pngYazilamadi', e.message), true); }
    katmanSonYol = yol;
    setTimeout(function () {
      try {
        fs.readdirSync(klasor).forEach(function (f) {
          var t = path.join(klasor, f);
          if (f.indexOf(ad) === 0 && t !== katmanSonYol) { try { fs.unlinkSync(t); } catch (e) {} }
        });
      } catch (e) {}
    }, 3000);
    katmanMesgul = true;
    if (seq.kilavuz) {
      es('cerceve_katmanYenile', [ad, yol], function (r) {
        if (!r.ok) { katmanMesgul = false; seq.kilavuz = 0; return katmanUygula(sessiz); }
        katmanBitti();
        if (!sessiz) bildir(t('katmanGuncellendi'));
      });
    } else {
      if (!sessiz) bildir(t('ekleniyor'));
      es('cerceve_katmanEkle', [yol, ad, KILAVUZ_ONEK, +$('kOpak').value, 'Çerçeve'], function (r) {
        if (r.ok && seq) { seq.kilavuz = 1; seq.kilavuzIz = r.iz; }
        katmanBitti();
        if (!r.ok) return bildir(r.hata, true);
        bildir(t('katmanEklendi', r.iz), false, 7000);
        sekansOku(true);
      });
    }
  }

  // ---------- presetler ----------
  function presetleriOku() {
    try { presetler = JSON.parse(fs.readFileSync(PRESET_DOSYA, 'utf8')).presetler || []; } catch (e) { presetler = []; }
  }
  function presetleriYaz() {
    klasorYap(path.dirname(PRESET_DOSYA));
    fs.writeFileSync(PRESET_DOSYA, JSON.stringify({ surum: 2, presetler: presetler }, null, 2), 'utf8');
  }
  function presetListesi() {
    var s = $('presetListe'); s.innerHTML = '';
    presetler.forEach(function (p) { var o = document.createElement('option'); o.value = p.ad; o.textContent = p.ad + (p.durum.raw ? '  (.guides)' : ''); s.appendChild(o); });
    if (seciliPreset) s.value = seciliPreset;
  }
  function presetBul(ad) { for (var i = 0; i < presetler.length; i++) if (presetler[i].ad === ad) return i; return -1; }
  function presetYukle(ad) {
    var i = presetBul(ad); if (i < 0) return;
    var vars = G.varsayilanDurum(), p = G.klon(presetler[i].durum);
    durum = Object.assign(vars, p);
    seciliPreset = ad; $('presetAd').value = ad;
    formuDoldur(); degisti();
  }
  function presetKaydet() {
    var ad = $('presetAd').value.trim();
    if (!ad) return bildir(t('oncePresetAdi'), true);
    var i = presetBul(ad), kayit = { ad: ad, durum: G.klon(durum) };
    if (i >= 0) presetler[i] = kayit; else presetler.push(kayit);
    seciliPreset = ad;
    try { presetleriYaz(); presetListesi(); bildir(t('kaydedildi', ad)); } catch (e) { bildir(t('kaydedilemedi', e.message), true); }
  }
  function presetAdlandir() {
    var eski = $('presetListe').value, yeni = $('presetAd').value.trim();
    if (!eski) return bildir(t('listedenSec'), true);
    if (!yeni || yeni === eski) return bildir(t('yeniAdYaz'), true);
    if (presetBul(yeni) >= 0) return bildir(t('adVar'), true);
    presetler[presetBul(eski)].ad = yeni; seciliPreset = yeni;
    presetleriYaz(); presetListesi(); bildir(t('yeniAd', yeni));
  }
  function presetSil() {
    var ad = $('presetListe').value; if (!ad) return bildir(t('listedenSec'), true);
    presetler.splice(presetBul(ad), 1); if (seciliPreset === ad) seciliPreset = null;
    presetleriYaz(); presetListesi(); bildir(t('silindi', ad));
  }
  function guidesDisa() {
    var b = boyut();
    var secilen = $('presetListe').value;
    var kaynak = presetler.length ? presetler : [{ ad: G.platformAdi(durum), durum: durum }];
    if (secilen) kaynak = presetler.filter(function (p) { return p.ad === secilen; });
    var sablonlar = kaynak.map(function (p) {
      var d = Object.assign(G.varsayilanDurum(), G.klon(p.durum));
      return { name: 'Çerçeve - ' + p.ad, guides: G.premiereKilavuzlari(G.cizgiler(d, b.W, b.H)) };
    });
    var r = window.cep.fs.showSaveDialogEx(t('disaBaslik'), cikisKlasoru(), ['guides'], (secilen || 'Cerceve_presetler') + '.guides');
    if (r.err || !r.data) return;
    var yol = /\.guides$/i.test(r.data) ? r.data : r.data + '.guides';
    try { fs.writeFileSync(yol, G.guidesDosyasi(sablonlar), 'utf8'); bildir(t('disaAktarildi', sablonlar.length)); }
    catch (e) { bildir(t('yazilamadi', e.message), true); }
  }
  function guidesIce() {
    var r = window.cep.fs.showOpenDialogEx(false, false, t('guidesSec'), cikisKlasoru(), ['guides']);
    if (r.err || !r.data || !r.data.length) return;
    try {
      var veri = JSON.parse(fs.readFileSync(r.data[0], 'utf8').replace(/^﻿/, ''));
      var n = 0;
      (veri.guideTemplates || []).forEach(function (t) {
        var ad = (t.name || D.t('iceAktarilan')).replace(/^Çerçeve - /, ''), d = G.varsayilanDurum();
        d.raw = t.guides || []; d.platform = 'ozel';
        while (presetBul(ad) >= 0) ad += ' (2)';
        presetler.push({ ad: ad, durum: d }); n++;
      });
      presetleriYaz(); presetListesi(); bildir(t('presetEklendi', n));
    } catch (e) { bildir(t('dosyaOkunamadi', e.message), true); }
  }

  // ---------- arayüz: profil fotoğrafı ----------
  function fotoSec() {
    var r = window.cep.fs.showOpenDialogEx(false, false, t('profilFoto'), '', ['png', 'jpg', 'jpeg']);
    if (r.err || !r.data || !r.data.length) return;
    var yol = r.data[0], uz = path.extname(yol).toLowerCase() === '.png' ? 'png' : 'jpeg';
    ovAyar.foto = 'data:image/' + uz + ';base64,' + fs.readFileSync(yol).toString('base64');
    fotoYukle(function () { degisti(); });
  }
  function fotoYukle(cb) {
    if (!ovAyar.foto) { ovFoto = null; goster(); return cb && cb(); }
    var im = new Image(); im.onload = function () { ovFoto = im; goster(); cb && cb(); }; im.src = ovAyar.foto;
  }
  // ---------- PNG dışa aktar ----------
  function pngKaydet() {
    var b = boyut();
    var c = document.createElement('canvas'); c.width = b.W; c.height = b.H;
    var kisa = Math.min(b.W, b.H);
    katmanIcerik(c.getContext('2d'), b.W, b.H, { kalin: Math.max(3, Math.round(kisa / 270)), etiketPx: Math.round(kisa / 36) });
    var ad = (seciliPreset || G.platformAdi(durum)).replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '_');
    var yol = path.join(cikisKlasoru(), 'Cerceve_' + ad + '_' + b.W + 'x' + b.H + '.png');
    try { klasorYap(cikisKlasoru()); fs.writeFileSync(yol, Buffer.from(c.toDataURL('image/png').split(',')[1], 'base64')); bildir(t('kaydedildiDosya', path.basename(yol))); gezgindeGoster(yol, true); }
    catch (e) { bildir(t('kaydedilemedi', e.message), true); }
  }

  // ---------- başlat ----------
  function diliKur() {
    D.uygula();
    $('btnDil').innerHTML = D.dil() === 'tr' ? '<b>TR</b><i>/</i><span>EN</span>' : '<span>TR</span><i>/</i><b>EN</b>';
    $('btnUygula').textContent = (seq && seq.kilavuz) ? t('guncelle') : t('uygula');
  }
  function dilDegistir() {
    var eski = D.dil(), yeni = eski === 'tr' ? 'en' : 'tr';
    D.ayarla(yeni); OV.ornekleriCevir(ovAyar, eski, yeni); durumuSakla();
    diliKur(); presetListesi(); formuDoldur(); ciz();
    sonImza = ''; sekansOku();
    if (seq && seq.kilavuz) katmanUygula(true); // katmandaki arayüz yazıları da yeni dile geçsin
  }

  function basla() {
    diliKur();
    $('btnDil').onclick = dilDegistir;
    try { var d = JSON.parse(localStorage.getItem('cerceve.durum')); if (d) { var vd = G.varsayilanDurum(); durum = Object.assign(vd, d); durum.katman = Object.assign(G.varsayilanDurum().katman, d.katman || {}); } } catch (e) {}
    try { var o = JSON.parse(localStorage.getItem('cerceve.ov')); if (o) { var v = OV.varsayilan(), vg = v.goster; ovAyar = Object.assign(v, o); ovAyar.goster = Object.assign(vg, o.goster || {}); } } catch (e) {}
    presetleriOku();
    baglan(); formuDoldur(); presetListesi();
    fotoYukle(ciz);
    es('cerceve_ortam', [], function (r) { if (r.ok) { ortam.belgeler = r.belgeler; ortam.surum = r.surum; } });
    sekansOku();
    setInterval(sekansOku, 1500);
  }
  basla();
})();
