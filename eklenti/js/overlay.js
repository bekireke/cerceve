/* Çerçeve — platform arayüz önizlemeleri (Reels, TikTok, Shorts, Story).
   Simgeler jeneriktir, burada çizilir; platform logosu/ikonu kullanılmaz. */
(function (root) {
  'use strict';

  // Arayüzde görünen sabit yazılar (dil: tr / en)
  var M = {
    tr: { takip: 'Takip et', sponsor: 'Sponsorlu', takipEdilen: 'Takip edilen', sanaOzel: 'Sana özel', dahaFazla: '… daha fazla',
      ttMenu: ['Ana sayfa', 'Arkadaşlar', '', 'Gelen kutusu', 'Profil'], begenme: 'Beğenme', paylas: 'Paylaş', remix: 'Remix', abone: 'Abone ol',
      ytMenu: ['Ana Sayfa', 'Shorts', '', 'Abonelikler', 'Siz'], saat: '3 sa', mesaj: 'Mesaj gönder…' },
    en: { takip: 'Follow', sponsor: 'Sponsored', takipEdilen: 'Following', sanaOzel: 'For You', dahaFazla: '… more',
      ttMenu: ['Home', 'Friends', '', 'Inbox', 'Profile'], begenme: 'Dislike', paylas: 'Share', remix: 'Remix', abone: 'Subscribe',
      ytMenu: ['Home', 'Shorts', '', 'Subscriptions', 'You'], saat: '3h', mesaj: 'Send message…' }
  };
  function dil() { return (root.CerceveDil && root.CerceveDil.dil() === 'en') ? 'en' : 'tr'; }
  function yazi(k) { return M[dil()][k]; }
  // Örnek metinler (kullanıcı değiştirebilir)
  var ORNEK = {
    tr: { kullanici: 'kullaniciadi', aciklama: 'Kurgu sırasında bu yazının nereye düştüğünü görmek için örnek açıklama metni…',
      muzik: 'kullaniciadi · Orijinal ses', begenenler: 'arkadaşın ve 2.517 kişi daha beğendi', begeni: '12,4 B', paylasim: '1.024', kayit: '2.310' },
    en: { kullanici: 'username', aciklama: 'Sample caption text to see where this line lands while you edit…',
      muzik: 'username · Original audio', begenenler: 'Liked by your friend and 2,517 others', begeni: '12.4K', paylasim: '1,024', kayit: '2,310' }
  };
  function varsayilan() {
    var x = ORNEK[dil()];
    return {
      kullanici: x.kullanici,
      aciklama: x.aciklama,
      muzik: x.muzik,
      baslik: 'Reels',
      begenenler: x.begenenler,
      begeni: x.begeni, yorum: '318', paylasim: x.paylasim, kayit: x.kayit,
      platform: 'reels',
      foto: null, // dataURL
      opaklik: 100,
      goster: { profil: true, kullanici: true, takip: true, aciklama: true, muzik: true, eylemler: true, sayilar: true, altMenu: true, golge: true, sponsor: false, ustBar: true, begenenler: false }
    };
  }

  function yuvarlakDikdortgen(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  // --- jenerik simgeler (merkez cx,cy; boyut s) ---
  function kalp(ctx, cx, cy, s) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.42);
    ctx.bezierCurveTo(cx - s * 0.62, cy + s * 0.02, cx - s * 0.5, cy - s * 0.5, cx, cy - s * 0.18);
    ctx.bezierCurveTo(cx + s * 0.5, cy - s * 0.5, cx + s * 0.62, cy + s * 0.02, cx, cy + s * 0.42);
    ctx.closePath(); ctx.stroke();
  }
  function balon(ctx, cx, cy, s) {
    ctx.beginPath();
    ctx.ellipse(cx, cy - s * 0.04, s * 0.44, s * 0.38, 0, 0.35 * Math.PI, 2.25 * Math.PI);
    ctx.lineTo(cx - s * 0.36, cy + s * 0.4);
    ctx.closePath(); ctx.stroke();
  }
  function paylas(ctx, cx, cy, s) { // kutudan çıkan ok
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.12, cy - s * 0.18); ctx.lineTo(cx - s * 0.38, cy - s * 0.18); ctx.lineTo(cx - s * 0.38, cy + s * 0.4);
    ctx.lineTo(cx + s * 0.3, cy + s * 0.4); ctx.lineTo(cx + s * 0.3, cy + s * 0.12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - s * 0.08, cy + s * 0.12); ctx.lineTo(cx + s * 0.38, cy - s * 0.36); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + s * 0.08, cy - s * 0.38); ctx.lineTo(cx + s * 0.4, cy - s * 0.38); ctx.lineTo(cx + s * 0.4, cy - s * 0.06); ctx.stroke();
  }
  function kaydet(ctx, cx, cy, s) { // yer imi
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.3, cy - s * 0.42); ctx.lineTo(cx + s * 0.3, cy - s * 0.42); ctx.lineTo(cx + s * 0.3, cy + s * 0.42);
    ctx.lineTo(cx, cy + s * 0.16); ctx.lineTo(cx - s * 0.3, cy + s * 0.42); ctx.closePath(); ctx.stroke();
  }
  function noktalar(ctx, cx, cy, s, yatay) {
    for (var i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(cx + (yatay ? i * s * 0.3 : 0), cy + (yatay ? 0 : i * s * 0.3), s * 0.07, 0, Math.PI * 2); ctx.fill(); }
  }
  function nota(ctx, cx, cy, s) {
    ctx.beginPath(); ctx.ellipse(cx - s * 0.18, cy + s * 0.28, s * 0.16, s * 0.12, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - s * 0.04, cy + s * 0.26); ctx.lineTo(cx - s * 0.04, cy - s * 0.38); ctx.lineTo(cx + s * 0.3, cy - s * 0.26); ctx.stroke();
  }
  function ev(ctx, cx, cy, s) {
    ctx.beginPath(); ctx.moveTo(cx - s * 0.4, cy - s * 0.02); ctx.lineTo(cx, cy - s * 0.4); ctx.lineTo(cx + s * 0.4, cy - s * 0.02);
    ctx.lineTo(cx + s * 0.4, cy + s * 0.4); ctx.lineTo(cx - s * 0.4, cy + s * 0.4); ctx.closePath(); ctx.stroke();
  }
  function ara(ctx, cx, cy, s) {
    ctx.beginPath(); ctx.arc(cx - s * 0.06, cy - s * 0.06, s * 0.3, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + s * 0.16, cy + s * 0.16); ctx.lineTo(cx + s * 0.4, cy + s * 0.4); ctx.stroke();
  }
  function arti(ctx, cx, cy, s) {
    yuvarlakDikdortgen(ctx, cx - s * 0.4, cy - s * 0.4, s * 0.8, s * 0.8, s * 0.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - s * 0.2); ctx.lineTo(cx, cy + s * 0.2); ctx.moveTo(cx - s * 0.2, cy); ctx.lineTo(cx + s * 0.2, cy); ctx.stroke();
  }
  function oynat(ctx, cx, cy, s) {
    yuvarlakDikdortgen(ctx, cx - s * 0.4, cy - s * 0.4, s * 0.8, s * 0.8, s * 0.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - s * 0.1, cy - s * 0.16); ctx.lineTo(cx + s * 0.18, cy); ctx.lineTo(cx - s * 0.1, cy + s * 0.16); ctx.closePath(); ctx.fill();
  }

  function satirlaraBol(ctx, metin, maxW, maxSatir) {
    var kel = String(metin).split(/\s+/), satirlar = [], s = '';
    for (var i = 0; i < kel.length; i++) {
      var dene = s ? s + ' ' + kel[i] : kel[i];
      if (ctx.measureText(dene).width > maxW && s) { satirlar.push(s); s = kel[i]; } else s = dene;
      if (satirlar.length === maxSatir) break;
    }
    if (satirlar.length < maxSatir && s) satirlar.push(s);
    if (satirlar.length === maxSatir && i < kel.length) satirlar[maxSatir - 1] = satirlar[maxSatir - 1].replace(/\s*\S*$/, '') + yazi('dahaFazla');
    return satirlar.slice(0, maxSatir);
  }

  /* Reels arayüzünü W×H tuvale çiz. foto: HTMLImageElement (yüklenmişse) */
  function cizReels(ctx, W, H, o, foto) {
    var k = W / 1080;                      // ölçek (1080 genişlik referans)
    var alt = H;                           // her şey alt kenara göre yerleşir
    var g = o.goster;
    var font = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    if (g.golge) {
      var gr = ctx.createLinearGradient(0, alt - 760 * k, 0, alt);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)');
      ctx.fillStyle = gr; ctx.fillRect(0, alt - 760 * k, W, 760 * k);
    }

    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 6 * k;
    var menuH = g.altMenu ? 150 * k : 0;

    // sağ sütun
    if (g.eylemler) {
      var x = W - 72 * k, y = alt - menuH - 720 * k, adim = 140 * k, s = 66 * k;
      ctx.lineWidth = 6 * k;
      var simgeler = [[kalp, o.begeni], [balon, o.yorum], [paylas, o.paylasim], [kaydet, null]];
      for (var i = 0; i < simgeler.length; i++) {
        simgeler[i][0](ctx, x, y, s);
        if (g.sayilar && simgeler[i][1]) {
          ctx.font = '600 ' + Math.round(30 * k) + 'px ' + font; ctx.textAlign = 'center';
          ctx.fillText(simgeler[i][1], x, y + s * 0.5 + 40 * k);
        }
        y += adim;
      }
      noktalar(ctx, x, y - 20 * k, s, true);
      // müzik kapağı karesi
      ctx.lineWidth = 4 * k;
      yuvarlakDikdortgen(ctx, x - 30 * k, y + 50 * k, 60 * k, 60 * k, 12 * k); ctx.stroke();
    }

    // sol alt blok
    var sol = 40 * k, sagSinir = W - 170 * k;
    var tabanY = alt - menuH - 50 * k;
    var satirY = tabanY;
    ctx.textAlign = 'left';
    if (g.muzik) {
      ctx.lineWidth = 4 * k; nota(ctx, sol + 18 * k, satirY - 10 * k, 36 * k);
      ctx.font = '400 ' + Math.round(30 * k) + 'px ' + font;
      ctx.fillText(o.muzik, sol + 50 * k, satirY);
      satirY -= 62 * k;
    }
    if (g.begenenler) {
      ctx.lineWidth = 3 * k; kalp(ctx, sol + 16 * k, satirY - 10 * k, 30 * k);
      ctx.font = '400 ' + Math.round(28 * k) + 'px ' + font;
      ctx.fillText(o.begenenler, sol + 46 * k, satirY);
      satirY -= 58 * k;
    }
    var acikY = satirY - (g.muzik || g.begenenler ? 8 * k : 0);
    var acikSatir = [];
    if (g.aciklama) {
      ctx.font = '400 ' + Math.round(32 * k) + 'px ' + font;
      acikSatir = satirlaraBol(ctx, o.aciklama, sagSinir - sol, 2);
      for (var j = acikSatir.length - 1, yy = acikY; j >= 0; j--, yy -= 44 * k) ctx.fillText(acikSatir[j], sol, yy);
    }
    var profilY = acikY - (acikSatir.length ? acikSatir.length * 44 * k + 40 * k : 10 * k) - 30 * k;
    var px = sol;
    if (g.profil) {
      var r = 38 * k, cx = sol + r, cy = profilY;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.closePath();
      if (foto) { ctx.clip(); ctx.shadowBlur = 0; var m = Math.min(foto.width, foto.height);
        ctx.drawImage(foto, (foto.width - m) / 2, (foto.height - m) / 2, m, m, cx - r, cy - r, 2 * r, 2 * r); }
      else { ctx.fillStyle = '#8FA3B8'; ctx.fill(); ctx.fillStyle = '#0B1320'; ctx.font = '700 ' + Math.round(36 * k) + 'px ' + font;
        ctx.textAlign = 'center'; ctx.fillText((o.kullanici || '?').charAt(0).toUpperCase(), cx, cy + 13 * k); }
      ctx.restore();
      ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      px = sol + 2 * r + 22 * k;
    }
    ctx.textAlign = 'left';
    if (g.kullanici) {
      ctx.font = '700 ' + Math.round(32 * k) + 'px ' + font;
      ctx.fillText(o.kullanici, px, profilY + (g.sponsor ? -6 : 11) * k);
      if (g.sponsor) { ctx.font = '400 ' + Math.round(24 * k) + 'px ' + font; ctx.fillText(yazi('sponsor'), px, profilY + 28 * k); ctx.font = '700 ' + Math.round(32 * k) + 'px ' + font; }
      px += ctx.measureText(o.kullanici).width + 24 * k;
    }
    if (g.takip) {
      ctx.font = '600 ' + Math.round(28 * k) + 'px ' + font;
      var tw = ctx.measureText(yazi('takip')).width + 36 * k;
      ctx.lineWidth = 3 * k; yuvarlakDikdortgen(ctx, px, profilY - 26 * k, tw, 52 * k, 12 * k); ctx.stroke();
      ctx.fillText(yazi('takip'), px + 18 * k, profilY + 10 * k);
    }

    if (g.ustBar) {
      var uy = 150 * k;
      ctx.lineWidth = 5 * k;
      ctx.beginPath(); ctx.moveTo(60 * k, uy - 26 * k); ctx.lineTo(60 * k, uy + 26 * k); ctx.moveTo(34 * k, uy); ctx.lineTo(86 * k, uy); ctx.stroke();
      ctx.font = '700 ' + Math.round(40 * k) + 'px ' + font; ctx.textAlign = 'center';
      ctx.fillText(o.baslik || '', W / 2, uy + 14 * k); ctx.textAlign = 'left';
      var kx = W - 64 * k; ctx.lineWidth = 4 * k;
      yuvarlakDikdortgen(ctx, kx - 32 * k, uy - 22 * k, 64 * k, 46 * k, 10 * k); ctx.stroke();
      ctx.beginPath(); ctx.arc(kx, uy + 1 * k, 12 * k, 0, Math.PI * 2); ctx.stroke();
    }

    if (g.altMenu) {
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(0,0,0,0.92)'; ctx.fillRect(0, alt - menuH, W, menuH);
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5 * k;
      var my = alt - menuH / 2 - 10 * k, ss = 60 * k, araliklar = W / 5;
      ev(ctx, araliklar * 0.5, my, ss); ara(ctx, araliklar * 1.5, my, ss); arti(ctx, araliklar * 2.5, my, ss); oynat(ctx, araliklar * 3.5, my, ss);
      ctx.beginPath(); ctx.arc(araliklar * 4.5, my, ss * 0.36, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }


  // --- ek jenerik simgeler ---
  function basparmak(ctx, cx, cy, s, asagi) {
    ctx.save(); ctx.translate(cx, cy); if (asagi) ctx.scale(1, -1);
    ctx.beginPath(); ctx.rect(-0.42 * s, -0.04 * s, 0.18 * s, 0.46 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.16 * s, -0.04 * s); ctx.lineTo(0.0, -0.4 * s);
    ctx.quadraticCurveTo(0.14 * s, -0.48 * s, 0.13 * s, -0.28 * s); ctx.lineTo(0.09 * s, -0.1 * s);
    ctx.lineTo(0.34 * s, -0.1 * s); ctx.quadraticCurveTo(0.46 * s, -0.08 * s, 0.42 * s, 0.04 * s);
    ctx.lineTo(0.34 * s, 0.36 * s); ctx.quadraticCurveTo(0.31 * s, 0.42 * s, 0.24 * s, 0.42 * s);
    ctx.lineTo(-0.16 * s, 0.42 * s); ctx.closePath(); ctx.stroke(); ctx.restore();
  }
  function yenidenKarisim(ctx, cx, cy, s) { // iki yarım ok
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.32, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.32, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + s * 0.22, cy - s * 0.36); ctx.lineTo(cx + s * 0.32, cy - s * 0.18); ctx.lineTo(cx + s * 0.12, cy - s * 0.14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - s * 0.22, cy + s * 0.36); ctx.lineTo(cx - s * 0.32, cy + s * 0.18); ctx.lineTo(cx - s * 0.12, cy + s * 0.14); ctx.stroke();
  }
  function ucak(ctx, cx, cy, s) {
    ctx.beginPath(); ctx.moveTo(cx - s * 0.42, cy - s * 0.05); ctx.lineTo(cx + s * 0.42, cy - s * 0.38); ctx.lineTo(cx + s * 0.08, cy + s * 0.42);
    ctx.lineTo(cx - s * 0.04, cy + s * 0.06); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - s * 0.04, cy + s * 0.06); ctx.lineTo(cx + s * 0.42, cy - s * 0.38); ctx.stroke();
  }
  function carpi(ctx, cx, cy, s) {
    ctx.beginPath(); ctx.moveTo(cx - s * 0.3, cy - s * 0.3); ctx.lineTo(cx + s * 0.3, cy + s * 0.3);
    ctx.moveTo(cx + s * 0.3, cy - s * 0.3); ctx.lineTo(cx - s * 0.3, cy + s * 0.3); ctx.stroke();
  }
  function kisi(ctx, cx, cy, s) {
    ctx.beginPath(); ctx.arc(cx, cy - s * 0.16, s * 0.2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy + s * 0.46, s * 0.4, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  function ikiKisi(ctx, cx, cy, s) { kisi(ctx, cx - s * 0.16, cy, s * 0.85); kisi(ctx, cx + s * 0.2, cy + s * 0.02, s * 0.7); }
  function kutuSimge(ctx, cx, cy, s) { // gelen kutusu
    yuvarlakDikdortgen(ctx, cx - s * 0.4, cy - s * 0.32, s * 0.8, s * 0.64, s * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - s * 0.4, cy + s * 0.04); ctx.lineTo(cx - s * 0.14, cy + s * 0.04); ctx.lineTo(cx - s * 0.08, cy + s * 0.14);
    ctx.lineTo(cx + s * 0.08, cy + s * 0.14); ctx.lineTo(cx + s * 0.14, cy + s * 0.04); ctx.lineTo(cx + s * 0.4, cy + s * 0.04); ctx.stroke();
  }
  function avatar(ctx, cx, cy, r, o, foto, k, font) {
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.closePath();
    if (foto) { ctx.clip(); ctx.shadowBlur = 0; var m = Math.min(foto.width, foto.height);
      ctx.drawImage(foto, (foto.width - m) / 2, (foto.height - m) / 2, m, m, cx - r, cy - r, 2 * r, 2 * r); }
    else { ctx.fillStyle = '#8FA3B8'; ctx.fill(); ctx.fillStyle = '#0B1320'; ctx.font = '700 ' + Math.round(r * 0.95) + 'px ' + font;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((o.kullanici || '?').charAt(0).toUpperCase(), cx, cy + r * 0.05); }
    ctx.restore();
    ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  }
  function hazirla(ctx, W, H, o, golgeUst) {
    var k = W / 1080;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (o.goster.golge) {
      var gr = ctx.createLinearGradient(0, H - 760 * k, 0, H);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)');
      ctx.fillStyle = gr; ctx.fillRect(0, H - 760 * k, W, 760 * k);
      if (golgeUst) { var g2 = ctx.createLinearGradient(0, 0, 0, 300 * k); g2.addColorStop(0, 'rgba(0,0,0,0.45)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, 300 * k); }
    }
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 6 * k;
    ctx.textBaseline = 'alphabetic';
    return k;
  }
  function sayi(ctx, metin, x, y, k, font) {
    ctx.font = '600 ' + Math.round(28 * k) + 'px ' + font; ctx.textAlign = 'center'; ctx.fillText(metin, x, y);
  }
  function altBar(ctx, W, H, k, menuH, simgeler, etiketler, font) {
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(0,0,0,0.94)'; ctx.fillRect(0, H - menuH, W, menuH);
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5 * k;
    var n = simgeler.length, ara = W / n, my = H - menuH / 2 - (etiketler ? 22 : 10) * k;
    for (var i = 0; i < n; i++) {
      simgeler[i](ctx, ara * (i + 0.5), my, 56 * k);
      if (etiketler && etiketler[i]) { ctx.font = '400 ' + Math.round(20 * k) + 'px ' + font; ctx.textAlign = 'center'; ctx.fillText(etiketler[i], ara * (i + 0.5), my + 58 * k); }
    }
  }
  function solBlok(ctx, o, g, k, font, sol, sagSinir, tabanY, opt) {
    // alttan yukarı: müzik, açıklama, kullanıcı satırı. Kullanıcı satırının taban y'sini döndürür
    var y = tabanY; ctx.textAlign = 'left';
    if (g.muzik) {
      ctx.lineWidth = 4 * k; nota(ctx, sol + 16 * k, y - 10 * k, 34 * k);
      ctx.font = '400 ' + Math.round(29 * k) + 'px ' + font; ctx.fillText(o.muzik, sol + 46 * k, y); y -= 58 * k;
    }
    if (g.aciklama) {
      ctx.font = (opt.baslikKalin ? '600 ' : '400 ') + Math.round(opt.aciklamaPx * k) + 'px ' + font;
      var sat = satirlaraBol(ctx, o.aciklama, sagSinir - sol, 2);
      for (var j = sat.length - 1; j >= 0; j--) { ctx.fillText(sat[j], sol, y); y -= (opt.aciklamaPx + 12) * k; }
      y -= 6 * k;
    }
    return y;
  }

  function cizTiktok(ctx, W, H, o, foto) {
    var g = o.goster, font = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
    var k = hazirla(ctx, W, H, o, false);
    var menuH = g.altMenu ? 140 * k : 0;
    if (g.ustBar) {
      var uy = 130 * k; ctx.textAlign = 'center';
      ctx.font = '600 ' + Math.round(34 * k) + 'px ' + font;
      ctx.globalAlpha = 0.7; ctx.fillText(yazi('takipEdilen'), W / 2 - 150 * k, uy); ctx.globalAlpha = 1;
      ctx.font = '700 ' + Math.round(36 * k) + 'px ' + font; ctx.fillText(yazi('sanaOzel'), W / 2 + 140 * k, uy);
      ctx.fillRect(W / 2 + 110 * k, uy + 20 * k, 60 * k, 5 * k);
      ctx.lineWidth = 5 * k; ara(ctx, W - 70 * k, uy - 12 * k, 56 * k);
    }
    var x = W - 80 * k;
    if (g.eylemler) {
      var y = H - menuH - 860 * k;
      if (g.profil) {
        avatar(ctx, x, y, 48 * k, o, foto, k, font);
        ctx.fillStyle = '#FF6B5E'; ctx.beginPath(); ctx.arc(x, y + 48 * k, 18 * k, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 4 * k; ctx.beginPath(); ctx.moveTo(x - 8 * k, y + 48 * k); ctx.lineTo(x + 8 * k, y + 48 * k); ctx.moveTo(x, y + 40 * k); ctx.lineTo(x, y + 56 * k); ctx.stroke();
      }
      var adim = 150 * k, s = 70 * k; y += 180 * k;
      var liste = [[kalp, o.begeni], [balon, o.yorum], [kaydet, o.kayit], [paylas, o.paylasim]];
      ctx.lineWidth = 6 * k;
      for (var i = 0; i < liste.length; i++) {
        liste[i][0](ctx, x, y, s);
        if (g.sayilar && liste[i][1]) sayi(ctx, liste[i][1], x, y + s * 0.5 + 38 * k, k, font);
        y += adim;
      }
      ctx.lineWidth = 4 * k; ctx.beginPath(); ctx.arc(x, y - 10 * k, 38 * k, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y - 10 * k, 12 * k, 0, Math.PI * 2); ctx.stroke();
    }
    var yy = solBlok(ctx, o, g, k, font, 36 * k, W - 190 * k, H - menuH - 50 * k, { aciklamaPx: 31 });
    if (g.kullanici) { ctx.font = '700 ' + Math.round(34 * k) + 'px ' + font; ctx.textAlign = 'left'; ctx.fillText(o.kullanici, 36 * k, yy - 6 * k); }
    if (g.altMenu) altBar(ctx, W, H, k, menuH, [ev, ikiKisi, function (c, cx, cy, s) { yuvarlakDikdortgen(c, cx - s * 0.6, cy - s * 0.38, s * 1.2, s * 0.76, s * 0.18); c.stroke(); c.beginPath(); c.moveTo(cx, cy - s * 0.2); c.lineTo(cx, cy + s * 0.2); c.moveTo(cx - s * 0.2, cy); c.lineTo(cx + s * 0.2, cy); c.stroke(); }, kutuSimge, kisi],
      yazi('ttMenu'), font);
    ctx.restore();
  }

  function cizShorts(ctx, W, H, o, foto) {
    var g = o.goster, font = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
    var k = hazirla(ctx, W, H, o, false);
    var menuH = g.altMenu ? 150 * k : 0;
    if (g.ustBar) { ctx.lineWidth = 5 * k; ara(ctx, W - 180 * k, 120 * k, 56 * k); noktalar(ctx, W - 70 * k, 120 * k, 60 * k, false); }
    var x = W - 90 * k;
    if (g.eylemler) {
      var y = H - menuH - 1010 * k, adim = 165 * k, s = 70 * k;
      var liste = [[function (c, a, b, z) { basparmak(c, a, b, z, false); }, o.begeni], [function (c, a, b, z) { basparmak(c, a, b, z, true); }, yazi('begenme')], [balon, o.yorum], [paylas, yazi('paylas')], [yenidenKarisim, yazi('remix')]];
      ctx.lineWidth = 5.5 * k;
      for (var i = 0; i < liste.length; i++) {
        liste[i][0](ctx, x, y, s);
        if (g.sayilar && liste[i][1]) sayi(ctx, liste[i][1], x, y + s * 0.5 + 38 * k, k, font);
        y += adim;
      }
      ctx.lineWidth = 4 * k; yuvarlakDikdortgen(ctx, x - 34 * k, y - 34 * k, 68 * k, 68 * k, 12 * k); ctx.stroke();
    }
    var sol = 40 * k, yy = H - menuH - 50 * k;
    ctx.textAlign = 'left';
    if (g.muzik) { ctx.lineWidth = 4 * k; nota(ctx, sol + 16 * k, yy - 10 * k, 32 * k); ctx.font = '400 ' + Math.round(28 * k) + 'px ' + font; ctx.fillText(o.muzik, sol + 46 * k, yy); yy -= 70 * k; }
    var kanalY = yy - 10 * k;
    var px = sol;
    if (g.profil) { avatar(ctx, sol + 32 * k, kanalY - 10 * k, 32 * k, o, foto, k, font); px = sol + 80 * k; }
    if (g.kullanici) { ctx.font = '600 ' + Math.round(30 * k) + 'px ' + font; ctx.textAlign = 'left'; ctx.fillText('@' + o.kullanici, px, kanalY); px += ctx.measureText('@' + o.kullanici).width + 22 * k; }
    if (g.takip) {
      ctx.font = '600 ' + Math.round(26 * k) + 'px ' + font; var tw = ctx.measureText(yazi('abone')).width + 40 * k;
      ctx.shadowBlur = 0; yuvarlakDikdortgen(ctx, px, kanalY - 36 * k, tw, 50 * k, 25 * k); ctx.fill();
      ctx.fillStyle = '#0B1320'; ctx.fillText(yazi('abone'), px + 20 * k, kanalY - 2 * k); ctx.fillStyle = '#FFFFFF'; ctx.shadowBlur = 6 * k;
    }
    yy = kanalY - 72 * k;
    if (g.aciklama) {
      ctx.font = '600 ' + Math.round(34 * k) + 'px ' + font; ctx.textAlign = 'left';
      var sat = satirlaraBol(ctx, o.aciklama, W - 230 * k - sol, 2);
      for (var j = sat.length - 1; j >= 0; j--) { ctx.fillText(sat[j], sol, yy); yy -= 46 * k; }
    }
    if (g.altMenu) altBar(ctx, W, H, k, menuH, [ev, oynat, function (c, cx, cy, s) { c.beginPath(); c.arc(cx, cy, s * 0.42, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(cx, cy - s * 0.2); c.lineTo(cx, cy + s * 0.2); c.moveTo(cx - s * 0.2, cy); c.lineTo(cx + s * 0.2, cy); c.stroke(); }, kutuSimge, kisi],
      yazi('ytMenu'), font);
    ctx.restore();
  }

  function cizStory(ctx, W, H, o, foto) {
    var g = o.goster, font = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
    var k = hazirla(ctx, W, H, o, true);
    if (g.ustBar) {
      var n = 3, bos = 8 * k, bas = 20 * k, gen = (W - 2 * bas - (n - 1) * bos) / n;
      ctx.shadowBlur = 0;
      for (var i = 0; i < n; i++) { ctx.globalAlpha = i === 0 ? 1 : 0.4; yuvarlakDikdortgen(ctx, bas + i * (gen + bos), 30 * k, gen, 6 * k, 3 * k); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.shadowBlur = 6 * k;
      ctx.lineWidth = 5 * k; noktalar(ctx, W - 140 * k, 112 * k, 60 * k, true); carpi(ctx, W - 56 * k, 112 * k, 56 * k);
    }
    var px = 30 * k;
    if (g.profil) { avatar(ctx, 30 * k + 36 * k, 112 * k, 36 * k, o, foto, k, font); px = 30 * k + 90 * k; }
    if (g.kullanici) {
      ctx.textAlign = 'left'; ctx.font = '600 ' + Math.round(30 * k) + 'px ' + font; ctx.fillText(o.kullanici, px, 122 * k);
      var w0 = ctx.measureText(o.kullanici).width; ctx.globalAlpha = 0.75; ctx.font = '400 ' + Math.round(28 * k) + 'px ' + font; ctx.fillText(yazi('saat'), px + w0 + 16 * k, 122 * k); ctx.globalAlpha = 1;
    }
    if (g.altMenu) {
      var my = H - 110 * k; ctx.lineWidth = 3 * k;
      yuvarlakDikdortgen(ctx, 36 * k, my - 46 * k, W - 300 * k, 92 * k, 46 * k); ctx.stroke();
      ctx.font = '400 ' + Math.round(30 * k) + 'px ' + font; ctx.textAlign = 'left'; ctx.fillText(yazi('mesaj'), 76 * k, my + 10 * k);
      ctx.lineWidth = 5 * k; kalp(ctx, W - 190 * k, my, 64 * k); ucak(ctx, W - 80 * k, my, 60 * k);
    }
    ctx.restore();
  }

  // Hangi öğe anahtarları hangi platformda anlamlı
  var SECENEKLER = {
    reels: ['profil', 'kullanici', 'takip', 'aciklama', 'muzik', 'eylemler', 'sayilar', 'altMenu', 'golge', 'sponsor', 'ustBar', 'begenenler'],
    tiktok: ['profil', 'kullanici', 'aciklama', 'muzik', 'eylemler', 'sayilar', 'altMenu', 'golge', 'ustBar'],
    shorts: ['profil', 'kullanici', 'takip', 'aciklama', 'muzik', 'eylemler', 'sayilar', 'altMenu', 'golge', 'ustBar'],
    story: ['profil', 'kullanici', 'altMenu', 'golge', 'ustBar']
  };
  var ADLAR = { reels: 'Instagram Reels', tiktok: 'TikTok', shorts: 'YouTube Shorts', story: 'Instagram Story' };
  // Safe zone platformundan arayüz platformu
  function platformdan(id) {
    return { reels: 'reels', reelsAd: 'reels', story: 'story', tiktok: 'tiktok', shorts: 'shorts' }[id] || null;
  }
  function ciz(ctx, W, H, o, foto, platform) {
    var p = platform || o.platform || 'reels';
    if (p === 'tiktok') return cizTiktok(ctx, W, H, o, foto);
    if (p === 'shorts') return cizShorts(ctx, W, H, o, foto);
    if (p === 'story') return cizStory(ctx, W, H, o, foto);
    return cizReels(ctx, W, H, o, foto);
  }

  // Dil değişince hâlâ örnek metin olan alanları yeni dile çevir
  function ornekleriCevir(o, eski, yeni) {
    var a = ORNEK[eski], b = ORNEK[yeni];
    Object.keys(a).forEach(function (k) { if (o[k] === a[k]) o[k] = b[k]; });
    var ek = { tr: ' · Orijinal ses', en: ' · Original audio' }, m0 = String(o.muzik || '');
    if (m0.slice(-ek[eski].length) === ek[eski]) o.muzik = m0.slice(0, -ek[eski].length) + ek[yeni];
  }
  var api = { varsayilan: varsayilan, ciz: ciz, ornekleriCevir: ornekleriCevir, SECENEKLER: SECENEKLER, ADLAR: ADLAR, platformdan: platformdan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CerceveOverlay = api;
})(typeof window !== 'undefined' ? window : this);
