/* Çerçeve — ExtendScript (ES3). JSON nesnesine güvenmez; çıktıyı elle üretir. */

var CERCEVE_ONEK = "Cerceve_Reels";
var CERCEVE_KUTU = "Cerceve";
var TICKS = 254016000000;

function cv_q(s) {
    s = String(s);
    var o = "";
    for (var i = 0; i < s.length; i++) {
        var c = s.charAt(i), k = s.charCodeAt(i);
        if (c === "\\") o += "\\\\";
        else if (c === "\"") o += "\\\"";
        else if (k < 32 || k > 126) { var h = k.toString(16); while (h.length < 4) h = "0" + h; o += "\\u" + h; }
        else o += c;
    }
    return "\"" + o + "\"";
}
function cv_json(v) {
    if (v === null || v === undefined) return "null";
    var t = typeof v;
    if (t === "number") return isFinite(v) ? String(v) : "null";
    if (t === "boolean") return v ? "true" : "false";
    if (t === "string") return cv_q(v);
    if (v instanceof Array) { var a = []; for (var i = 0; i < v.length; i++) a.push(cv_json(v[i])); return "[" + a.join(",") + "]"; }
    var p = [];
    for (var k in v) if (v.hasOwnProperty(k)) p.push(cv_q(k) + ":" + cv_json(v[k]));
    return "{" + p.join(",") + "}";
}
function cv_hata(e) { return cv_json({ ok: false, hata: String(e) }); }

var CERCEVE_KILAVUZ = "Cerceve_Kilavuz";

/* önek: "Cerceve_Reels" (arayüz önizlemesi) ya da "Cerceve_Kilavuz" (kılavuz katmanı) */
function cv_katmanBul(seq, onek) {
    var sonuc = [];
    for (var t = 0; t < seq.videoTracks.numTracks; t++) {
        var tr = seq.videoTracks[t];
        for (var c = 0; c < tr.clips.numItems; c++) {
            var cl = tr.clips[c];
            if (cl && cl.name && String(cl.name).indexOf(onek) === 0) sonuc.push({ iz: t, klip: cl });
        }
    }
    return sonuc;
}
function cv_overlayBul(seq) { return cv_katmanBul(seq, CERCEVE_ONEK); }

function cv_katmanOzet(seq, onek) {
    var ov = cv_katmanBul(seq, onek), gizli = true;
    for (var i = 0; i < ov.length; i++) if (!ov[i].klip.disabled) gizli = false;
    return { n: ov.length, gizli: ov.length ? gizli : false, ad: ov.length ? String(ov[0].klip.name) : "", iz: ov.length ? ov[0].iz + 1 : 0 };
}

function cerceve_seqInfo() {
    try {
        var seq = app.project ? app.project.activeSequence : null;
        if (!seq) return cv_json({ ok: true, seq: null });
        var o = cv_katmanOzet(seq, CERCEVE_ONEK), k = cv_katmanOzet(seq, CERCEVE_KILAVUZ);
        return cv_json({ ok: true, seq: {
            ad: seq.name, id: seq.sequenceID, fps: cv_fps(seq), w: seq.frameSizeHorizontal, h: seq.frameSizeVertical,
            overlay: o.n, overlayGizli: o.gizli, overlayAd: o.ad, overlayIz: o.iz,
            kilavuz: k.n, kilavuzGizli: k.gizli, kilavuzAd: k.ad, kilavuzIz: k.iz
        }});
    } catch (e) { return cv_hata(e); }
}

function cerceve_ortam() {
    try {
        return cv_json({ ok: true, belgeler: Folder.myDocuments.fsName, surum: app.version });
    } catch (e) { return cv_hata(e); }
}

function cv_kutu() {
    var root = app.project.rootItem;
    for (var i = 0; i < root.children.numItems; i++) {
        var it = root.children[i];
        if (it && it.name === CERCEVE_KUTU && it.type === ProjectItemType.BIN) return it;
    }
    return root.createBin(CERCEVE_KUTU);
}

function cv_ogeBul(kutu, ad) {
    for (var i = kutu.children.numItems - 1; i >= 0; i--) if (kutu.children[i].name === ad) return kutu.children[i];
    return null;
}
/* aynı katmanın öğesi: ad ile başlayan (ad.png, ad_<zaman>.png) */
function cv_ogeOnekBul(kutu, ad) {
    var o = cv_ogeBul(kutu, ad + ".png") || cv_ogeBul(kutu, ad);
    if (o) return o;
    for (var i = kutu.children.numItems - 1; i >= 0; i--) if (kutu.children[i].name.indexOf(ad + "_") === 0) return kutu.children[i];
    return null;
}

/* PNG'yi içe al (aynı adlı öğe varsa yeniden oku), en üstteki boş video izine (yoksa yeni ize) koy, sekans sonuna uzat */
function cerceve_katmanEkle(yol, ad, onek, opak, izAdi) {
    try {
        var seq = app.project.activeSequence;
        if (!seq) return cv_hata("Açık sekans yok");
        var eski = cv_katmanBul(seq, onek);
        for (var e = 0; e < eski.length; e++) eski[e].klip.remove(false, false);

        var kutu = cv_kutu();
        var pi = cv_ogeOnekBul(kutu, ad);
        if (pi) cv_medyaGuncelle(pi, yol);
        else {
            app.project.importFiles([yol], true, kutu, false);
            pi = cv_ogeBul(kutu, String(yol).replace(/^.*[\\\/]/, "")) || cv_ogeOnekBul(kutu, ad);
        }
        if (!pi) return cv_hata("PNG içe aktarılamadı: " + yol);

        var sonSn = Number(seq.end) / TICKS;
        try { pi.setOutPoint(sonSn, 4); } catch (e1) {}

        var vt = seq.videoTracks, hedef = -1, yeniIz = false;
        // önce bizim adımızı taşıyan boş iz, sonra en üstteki boş iz, yoksa yeni iz
        if (izAdi) for (var b = vt.numTracks - 1; b >= 0; b--) if (vt[b].clips.numItems === 0 && vt[b].name === izAdi) { hedef = b; break; }
        var ust = vt.numTracks - 1;
        if (hedef < 0 && vt[ust].clips.numItems === 0) hedef = ust;
        if (hedef < 0) {
            app.enableQE();
            var qs = qe.project.getActiveSequence();
            qs.addTracks(1, vt.numTracks, 0, 1, seq.audioTracks.numTracks, 0, 0);
            seq = app.project.activeSequence;
            vt = seq.videoTracks;
            hedef = vt.numTracks - 1; yeniIz = true;
            if (vt[hedef].clips.numItems !== 0) return cv_hata("Yeni iz eklenemedi");
        }
        var iz = vt[hedef];
        iz.overwriteClip(pi, 0);
        var klip = null;
        for (var c = 0; c < iz.clips.numItems; c++) if (String(iz.clips[c].name).indexOf(onek) === 0) klip = iz.clips[c];
        if (!klip) return cv_hata("Klip ize eklenemedi");
        try { var t = new Time(); t.ticks = String(seq.end); klip.end = t; } catch (e2) {}
        if (yeniIz && izAdi) { try { iz.name = izAdi; } catch (e3) {} }
        if (opak !== undefined && opak < 100) cv_opaklik(klip, opak);
        return cv_json({ ok: true, iz: hedef + 1, son: Number(klip.end.ticks) / TICKS, seqSon: sonSn });
    } catch (e) { return cv_hata(e); }
}

/* Diskteki PNG değişti: projedeki öğeyi yeniden okut (klip yerinde kalır) */
/* Öğeyi yeni PNG'ye bağla (dosya Premiere'de kilitliyse panel ikinci dosyaya yazar) ya da yeniden oku */
function cv_medyaGuncelle(pi, yol) {
    var eski = "";
    try { eski = pi.getMediaPath(); } catch (e) {}
    if (yol && eski.replace(/\\/g, "/").toLowerCase() !== String(yol).replace(/\\/g, "/").toLowerCase()) {
        try { if (pi.changeMediaPath(yol, true)) return; } catch (e2) {}
    }
    try { pi.refreshMedia(); } catch (e3) {}
}
function cerceve_katmanYenile(ad, yol) {
    try {
        var seq = app.project.activeSequence;
        if (!seq || !cv_katmanBul(seq, "Cerceve_Kilavuz").length) return cv_hata("Katman timeline'da yok");
        var kutu = cv_kutu();
        var pi = cv_ogeOnekBul(kutu, ad);
        if (!pi) return cv_hata("Katman öğesi bulunamadı");
        cv_medyaGuncelle(pi, yol);
        return cv_json({ ok: true });
    } catch (e) { return cv_hata(e); }
}

function cerceve_katmanGizle(onek, gizle) {
    try {
        var seq = app.project.activeSequence;
        if (!seq) return cv_hata("Açık sekans yok");
        var ov = cv_katmanBul(seq, onek);
        if (!ov.length) return cv_hata("Bu sekansta bu katman yok");
        var hedef = (gizle === undefined || gizle === null) ? !ov[0].klip.disabled : !!gizle;
        for (var i = 0; i < ov.length; i++) ov[i].klip.disabled = hedef;
        return cv_json({ ok: true, gizli: hedef });
    } catch (e) { return cv_hata(e); }
}

var CV_IZ_ADLARI = ["Çerçeve", "Kılavuz", "Reels önizleme"];
/* Çerçeve'nin açtığı ve boş kalan izleri sil (kullanıcının izlerine dokunmaz) */
function cv_bosIzleriSil(seq, indeksler) {
    var silinen = 0;
    indeksler.sort(function (a, b) { return b - a; });
    for (var i = 0; i < indeksler.length; i++) {
        var k = indeksler[i], tr = seq.videoTracks[k];
        if (!tr || tr.clips.numItems !== 0) continue;
        var bizim = false;
        for (var j = 0; j < CV_IZ_ADLARI.length; j++) if (tr.name === CV_IZ_ADLARI[j]) bizim = true;
        if (!bizim) continue;
        try { app.enableQE(); qe.project.getActiveSequence().removeVideoTrack(k); silinen++; seq = app.project.activeSequence; } catch (e) {}
    }
    return silinen;
}
function cerceve_katmanKaldir(onek) {
    try {
        var seq = app.project.activeSequence;
        if (!seq) return cv_hata("Açık sekans yok");
        var ov = cv_katmanBul(seq, onek), n = ov.length, izler = [];
        for (var i = n - 1; i >= 0; i--) { izler.push(ov[i].iz); ov[i].klip.remove(false, false); }
        var silinen = cv_bosIzleriSil(app.project.activeSequence, izler);
        return cv_json({ ok: true, kaldirilan: n, silinenIz: silinen });
    } catch (e) { return cv_hata(e); }
}

function cerceve_katmanOpaklik(onek, deger) {
    try {
        var seq = app.project.activeSequence;
        if (!seq) return cv_hata("Açık sekans yok");
        var ov = cv_katmanBul(seq, onek), n = 0;
        for (var i = 0; i < ov.length; i++) if (cv_opaklik(ov[i].klip, deger)) n++;
        return cv_json({ ok: true, ayarlanan: n });
    } catch (e) { return cv_hata(e); }
}

/* eski adlar (Reels önizlemesi) */
function cerceve_overlayEkle(yol, ad, opak) { return cerceve_katmanEkle(yol, ad, CERCEVE_ONEK, opak, "Reels önizleme"); }
function cerceve_overlayGizle(gizle) { return cerceve_katmanGizle(CERCEVE_ONEK, gizle); }
function cerceve_overlayKaldir() { return cerceve_katmanKaldir(CERCEVE_ONEK); }
function cerceve_overlayOpaklik(deger) { return cerceve_katmanOpaklik(CERCEVE_ONEK, deger); }

/* Keşif: QE ve DOM'da "guide" geçen metotları listele */
function cerceve_kesif() {
    var bul = [];
    function tara(ad, o) {
        if (!o) return;
        try {
            var r = o.reflect;
            var ms = r.methods, ps = r.properties;
            for (var i = 0; i < ms.length; i++) if (/guide|overlay|safe|command|menu/i.test(ms[i].name)) bul.push(ad + "." + ms[i].name + "()");
            for (var j = 0; j < ps.length; j++) if (/guide|overlay|safe/i.test(ps[j].name)) bul.push(ad + "." + ps[j].name);
        } catch (e) { bul.push(ad + " ! " + e); }
    }
    try {
        app.enableQE();
        tara("app", app); tara("app.project", app.project); tara("activeSequence", app.project.activeSequence);
        tara("qe", qe); tara("qe.project", qe.project); tara("qe.source", qe.source);
        try { tara("qe.program", qe.program); } catch (e) {}
        try { tara("qeSeq", qe.project.getActiveSequence()); } catch (e) {}
        try { tara("app.sourceMonitor", app.sourceMonitor); } catch (e) {}
    } catch (e) { bul.push("hata " + e); }
    return cv_json({ ok: true, bulunan: bul });
}

function cv_fps(seq) {
    try { var t = Number(seq.timebase); if (t > 0) return Math.round(TICKS / t * 100) / 100; } catch (e) {}
    return null;
}
function cv_opaklik(klip, deger) {
    var cs = klip.components;
    for (var i = 0; i < cs.numItems; i++) {
        var c = cs[i];
        if (c.matchName === "AE.ADBE Opacity" || c.displayName === "Opacity" || c.displayName === "Opakl\u0131k") {
            c.properties[0].setValue(deger, true); return true;
        }
    }
    return false;
}
