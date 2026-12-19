/* Khẩu ngữ 口语 — Ôn tập tổng hợp Bài 1–5 (HSK 3.0). Nhiên chốt 30/11–01/12/2026 (Project claude/khau-ngu-on-tap-1-5.md).
   - 10 gói nhỏ (5 dạng: nghe nhắc lại 6 · đặt câu 3+3 · nhìn hình 4 · thực tế 4 · nói đoạn 1) + gói tổng hợp rút ngẫu nhiên từ 10 gói.
   - Chia gói cho lớp: quay lần lượt từng bạn (tên chạy rồi dừng → gói), chia đều, nhớ gói đã làm để lần sau không trùng.
   - Gọi tên từng câu chỉ ở gói tổng hợp (dùng QM_GOI_TEN của goi-ten.js).
   - Mỗi câu có đồng hồ; hết giờ (hoặc bấm Xong) tự sang câu sau và chạy luôn, chỉ câu đầu bấm Bắt đầu (cô chốt 15/12). Làm hết gói mới hiện lời đề + đáp án tham khảo (cô chốt 02/12). Giọng: file Sulafat qua assets/am/ban-do.json, chưa có thì giọng máy.
   - (17/12) Dạng 1 có 🎤 chấm phát âm (assets/js/cham-phat-am.js, nạp trước file này).
   Dữ liệu: data/bai/khau-ngu-1-5.json (tools/khau_ngu/xuat.py). */
(function () {
  'use strict';
  var GOC_EL = document.getElementById('khau-ngu'); if (!GOC_EL) return;
  var src = (document.currentScript && document.currentScript.src) || '';
  var ROOT = src.indexOf('assets/js/khau-ngu.js') >= 0 ? src.substring(0, src.indexOf('assets/js/khau-ngu.js')) : '../../../';
  var SO_GOI = 10;
  var TG = { tu: 45, hinhTu: 45, hinh: 30, thuc: 35, doanCb: 120, doanNoi: 180 };
  var DANG = {
    nghe: ['1. Nghe và nhắc lại', 'Nghe câu 2 lần, sau đó nhắc lại thật to, rõ thanh điệu.'],
    tu: ['2a. Đặt câu với từ cho sẵn', 'Dùng từ dưới đây nói một câu hoàn chỉnh.'],
    hinhTu: ['2b. Đặt câu với từ và hình', 'Nhìn hình, dùng từ cho sẵn nói một câu.'],
    hinh: ['3. Nhìn hình trả lời câu hỏi', 'Nhìn hình, nghe câu hỏi rồi trả lời thành câu đầy đủ.'],
    thuc: ['4. Trả lời theo tình hình thực tế', 'Trả lời bằng thông tin thật của em.'],
    doan: ['5. Nói thành đoạn', 'Chuẩn bị 2 phút, sau đó nói liền một đoạn trong 3 phút.']
  };
  var DL = null, BAN_DO = null;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  var tron = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var ls = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- âm thanh ---------- */
  function chuanAm(t) {
    return String(t || '').replace(/\s+/g, '').replace(/(^|[。！？])[A-Z一-鿿]{1,4}[：:]/g, '$1').replace(/[—–\-“”"]/g, '').replace(/！/g, '。');
  }
  var amDang = null, luot = 0, giong = null;
  function chonGiong() { var vs = speechSynthesis.getVoices().filter(function (v) { return /zh[-_]CN|cmn/i.test(v.lang); }); giong = vs[0] || null; }
  if (window.speechSynthesis) { chonGiong(); speechSynthesis.onvoiceschanged = chonGiong; }
  function dungAm() { luot++; if (amDang) { amDang.pause(); amDang = null; } if (window.speechSynthesis) speechSynthesis.cancel(); }
  function phat1(txt) {
    var my = luot, f = BAN_DO && BAN_DO[chuanAm(txt)];
    return new Promise(function (ok) {
      if (f) { var a = amDang = new Audio(/^(https?:)?\//.test(f) ? f : ROOT + f); a.onended = ok; a.onerror = ok; a.play().catch(ok); return; }
      if (!window.speechSynthesis) return ok();
      var u = new SpeechSynthesisUtterance(txt); u.lang = 'zh-CN'; if (giong) u.voice = giong; u.rate = 0.8; u.onend = ok; u.onerror = ok; speechSynthesis.speak(u);
    }).then(function () { if (my !== luot) throw 'huy'; });
  }
  var nghi = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function loa(txt) { return '<button class="kn-loa" type="button" data-doc="' + esc(txt) + '" title="Nghe">🔊</button>'; }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-doc]'); if (b && GOC_EL.contains(b)) { dungAm(); phat1(b.getAttribute('data-doc')).catch(function () {}); } });

  /* ---------- âm báo ---------- */
  var AC = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, d, t0, v) { var a = ac(); if (!a) return; var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (t0 || 0); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(v || .09, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02); }
  var tich = function () { tone(1000, .05, 0, .05); };
  var het = function () { [784, 659, 523].forEach(function (f, k) { tone(f, .25, k * .14); }); };
  var batDau = function () { tone(660, .12); tone(880, .15, .12); };

  (function () { var st = document.createElement('style'); st.textContent = '.kn-da-cham{margin-top:6px;padding:4px 12px 10px;border-radius:10px;background:#fffdf5;border:1px dashed #e2ad28}#knCham{margin-top:6px}.kn-da-mng{font-size:13px;color:#7c7264;margin-top:2px}'; document.head.appendChild(st); })();
  /* ---------- khung trang ---------- */
  GOC_EL.innerHTML = '<div id="knChia"></div><div id="knGoi" class="an">' +
    '<div class="kn-bar"><button class="kn-b nho" type="button" id="knVe">‹ Về Khẩu ngữ</button><div class="kn-ten" id="knTen"></div></div>' +
    '<div class="kn-bar" id="knTuGoiHang"><div class="kn-buoc" id="knBuoc"></div><label class="kn-tu an" id="knTuGoiNhan"><input type="checkbox" id="knTuGoi"> 🎲 Tự gọi tên khi sang câu mới</label></div>' +
    '<div class="kn-the" id="knThe"></div></div>';

  /* ---------- chạy một gói ---------- */
  var C = [], i = 0, phien = 0, hen = null, GD = null, tenCau = '';
  function dongHo(giay, nhan, xong) {
    clearInterval(hen);
    var el = $('#knDong'); el.classList.remove('an', 'gap');
    var R = 64, CV = 2 * Math.PI * R, tong = giay, con = giay;
    el.innerHTML = '<svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="' + R + '" fill="none" stroke="#eee5d2" stroke-width="12"/><circle id="knVong" cx="75" cy="75" r="' + R + '" fill="none" stroke="var(--brand)" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + CV + '" stroke-dashoffset="0"/></svg><div class="so" id="knSo"></div><div class="nh">' + esc(nhan) + '</div>';
    var ve = function () {
      var m = Math.floor(con / 60), s = con % 60;
      $('#knSo').textContent = giay >= 60 ? m + ':' + String(s).padStart(2, '0') : con;
      $('#knVong').style.strokeDashoffset = CV * (1 - con / tong);
      $('#knVong').style.stroke = con <= 5 ? 'var(--red)' : 'var(--brand)'; el.classList.toggle('gap', con <= 5);
    };
    ve();
    hen = setInterval(function () { con--; if (con <= 5 && con > 0) tich(); ve(); if (con <= 0) { clearInterval(hen); het(); xong(); } }, 1000);
  }
  function anhHtml(k, so) {
    var a = DL.anh[k] || { src: '', nguon: '' }, s = /^https?:/.test(a.src) ? a.src : ROOT + a.src;
    return '<div class="kn-hinh"><img src="' + esc(s) + '" alt="" loading="lazy">' + (so ? '<span class="kn-so">' + so + '</span>' : '') + '</div>' + (a.nguon ? '<div class="kn-nguon">' + esc(a.nguon) + '</div>' : '');
  }
  function veBuoc() { $('#knBuoc').innerHTML = C.map(function (c, k) { return '<i class="' + (k < i ? 'xong' : k === i ? 'dang' : '') + '"></i>'; }).join(''); }
  function soTrongDang() { var d = C[i].d, ds = []; C.forEach(function (c, k) { if (c.d === d) ds.push(k); }); return [ds.indexOf(i) + 1, ds.length]; }
  function laTongHop() { return GD && GD.goi === 'th'; }
  var nutNghe = function (t) { return '<button class="kn-b nho" type="button" data-doc="' + esc(t) + '">🔊 Nghe lại câu hỏi</button>'; };
  /* Cô chốt 02/12/2026: làm hết một lượt; lời đề (câu nghe, câu hỏi) và đáp án tham khảo chỉ hiện ở trang cuối, như phần nghe sách bài tập. */
  function veCau() {
    phien++; clearInterval(hen); dungAm(); veBuoc();
    if (i >= C.length) { veDapAn(); return; }
    var c = C[i], nt = soTrongDang(), noi = '';
    if (c.d === 'nghe') noi = '<div class="kn-noi"><div style="font-size:54px">🎧</div><div class="kn-vi">Bấm Bắt đầu, nghe 2 lần rồi nhắc lại.</div></div>';
    if (c.d === 'tu') noi = '<div class="kn-noi"><span class="kn-tu-goi">' + esc(c.tu) + '</span><div class="kn-py">' + esc(c.tp) + '</div></div>';
    if (c.d === 'hinhTu') noi = '<div class="kn-noi">' + anhHtml(c.a) + '<div><span class="kn-tu-goi vua">' + esc(c.tu) + '</span></div><div class="kn-py">' + esc(c.tp) + '</div></div>';
    if (c.d === 'hinh' || c.d === 'thuc') noi = '<div class="kn-noi">' + (c.a ? anhHtml(c.a) : '<div style="font-size:54px">🎧</div>') + '<div class="kn-vi">Bấm Bắt đầu để nghe câu hỏi.</div><div id="knNgheLai" class="an">' + nutNghe(c.q) + '</div></div>';
    if (c.d === 'doan') noi = '<div class="kn-noi"><div class="kn-han nho">' + esc(c.de) + '</div></div><div class="kn-goi"><b>Câu hỏi định hướng</b><ul class="kn-ds">' +
      c.hoi.map(function (h) { return '<li><span class="h">' + esc(h[0]) + '</span>' + loa(h[0]) + '<div class="kn-py nho">' + esc(h[1]) + '</div></li>'; }).join('') +
      '</ul><b class="kn-goi-t">Từ gợi ý</b><div class="tg">' + c.tuGoi.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div><b>Khung câu gợi ý</b><div class="ch">' + esc(c.khung) + '</div></div>';
    $('#knThe').innerHTML =
      '<div class="kn-dang"><b>' + DANG[c.d][0] + '</b><span>Câu ' + nt[0] + '/' + nt[1] + ' · Tổng ' + (i + 1) + '/' + C.length + '</span></div>' +
      '<div class="kn-hd">' + DANG[c.d][1] + '</div>' +
      (laTongHop() ? '<div class="kn-hs"><button class="kn-b r" type="button" id="knGoiBan">🎲 Gọi bạn trả lời</button><span class="kn-ten an" id="knTenCau"></span></div>' : '') +
      noi + '<div id="knPha" class="kn-noi an"></div><div class="kn-dong an" id="knDong"></div><div id="knCham" class="an"></div>' +
      '<div class="kn-nut"><button class="kn-b c" type="button" id="knBd">▶ Bắt đầu</button><button class="kn-b v an" type="button" id="knXong">⏭ Xong, sang câu sau</button></div>';
    if (laTongHop()) { $('#knGoiBan').onclick = function () { goiTen(); }; veTenCau(); }
    $('#knBd').onclick = function () { batDauCau(c); };
  }
  function goiTen(tuChay) {                                  // tuChay === true: gọi được bạn rồi thì câu chạy luôn
    if (!window.QM_GOI_TEN) { if (tuChay === true) chayLuon(); return; }
    var my = phien;
    QM_GOI_TEN.mo({ khiChon: function (hs) { tenCau = hs.hoTen || ''; veTenCau(); if (tuChay === true && my === phien) chayLuon(); }, khiHuy: function () {} });
  }
  function chayLuon() { var b = $('#knBd'); if (i < C.length && b && !b.classList.contains('an')) batDauCau(C[i]); }   // bỏ qua nếu câu đã chạy
  function veTenCau() { var e = $('#knTenCau'); if (e) { e.textContent = tenCau ? '🙋 ' + tenCau : ''; e.classList.toggle('an', !tenCau); } }
  function sangCau() {
    phien++; clearInterval(hen); dungAm();
    i++; tenCau = ''; veCau();
    if (i < C.length) { if (laTongHop() && $('#knTuGoi').checked) goiTen(true); else chayLuon(); }
    window.scrollTo(0, GOC_EL.getBoundingClientRect().top + window.scrollY - 90);
  }
  function hetCau() {   // hết giờ: báo xong rồi tự sang câu sau
    phien++; clearInterval(hen); dungAm();
    $('#knXong').classList.add('an'); $('#knDong').classList.add('an');
    var pha = $('#knPha'); pha.classList.remove('an'); pha.innerHTML = '<span class="kn-pha">✅ Hết giờ</span>';
    setTimeout(sangCau, 1200);
  }
  /* Chấm phát âm (cô chốt 17/12/2026): chỉ dạng 1 Nghe và nhắc lại; dạng tự phát triển nội dung thì không.
     Cô chốt: trong lúc làm chỉ có nút 🎤 (bấm thì dừng đồng hồ, ghi xong tự sang câu sau), không hiện điểm để học sinh không bị phân tán.
     Điểm, chữ xanh/đỏ, nghe lại giọng mẫu / giọng em, đường thanh điệu hiện hết một lượt ở trang đáp án cuối gói. */
  var KQ = {};
  function layMau(txt) {
    var f = BAN_DO && BAN_DO[chuanAm(txt)]; if (!f) return Promise.resolve(null);
    return fetch(/^(https?:)?\//.test(f) ? f : ROOT + f).then(function (r) { return r.arrayBuffer(); })
      .then(function (ab) { var A = ac(); return A ? A.decodeAudioData(ab) : null; }).catch(function () { return null; });
  }
  function ganCham(c, dai) {
    var el = $('#knCham'); if (!el || !window.QM_CHAM || !QM_CHAM.coMic) return;
    el.classList.remove('an'); var my = phien;
    QM_CHAM.gan(el, { han: c.h, py: c.p, dai: dai || 3, im: true,
      truocKhiNoi: function () { if (my !== phien) return; clearInterval(hen); $('#knDong').classList.add('an'); var pha = $('#knPha'); if (pha) pha.innerHTML = '<span class="kn-pha">🎤 Em nói đi!</span>'; },
      khiCoKq: function (kq) { kq.dai = dai; KQ[c.h] = kq; if (my !== phien) return;
        var pha = $('#knPha'); if (pha) pha.innerHTML = '<span class="kn-pha">✅ Đã ghi giọng em</span>';
        $('#knXong').classList.add('an'); setTimeout(function () { if (my === phien) sangCau(); }, 1200); } });
  }
  function batDauCau(c) {
    var my = phien, con = function () { if (my !== phien) throw 'huy'; };
    ac(); $('#knBd').classList.add('an');
    var xong = $('#knXong'); xong.classList.remove('an'); xong.onclick = sangCau;
    var pha = $('#knPha'), nhac = $('#knThe .kn-noi > .kn-vi');
    if (nhac) nhac.textContent = c.d === 'nghe' ? 'Nghe 2 lần rồi nhắc lại.' : 'Nghe câu hỏi rồi trả lời.';
    if (c.d === 'nghe') {
      pha.classList.remove('an'); pha.innerHTML = '<span class="kn-pha">🔊 Nghe lần 1</span>';
      dungAm(); var t0 = performance.now(), dai = 0;
      phat1(c.h).then(function () { con(); dai = (performance.now() - t0) / 1000; pha.innerHTML = '<span class="kn-pha">🔊 Nghe lần 2</span>'; return nghi(700); })
        .then(function () { con(); return phat1(c.h); })
        .then(function () { con(); pha.innerHTML = '<span class="kn-pha">🗣️ Đến lượt em nhắc lại!</span>'; batDau(); dongHo(Math.max(4, Math.round(dai * 2 + 3)), 'nhắc lại', hetCau); ganCham(c, dai); })
        .catch(function () {});
      return;
    }
    if (c.d === 'hinh' || c.d === 'thuc') { var nl = $('#knNgheLai'); if (nl) nl.classList.remove('an'); dungAm(); phat1(c.q).catch(function () {}); }
    if (c.d === 'doan') {
      pha.classList.remove('an'); pha.innerHTML = '<span class="kn-pha">📝 Chuẩn bị</span> <button class="kn-b nho" type="button" id="knNoiNgay">Nói ngay ›</button>';
      var noi = function () { if (my !== phien) return; pha.innerHTML = '<span class="kn-pha">🗣️ Bắt đầu nói!</span>'; batDau(); dongHo(TG.doanNoi, 'đang nói', hetCau); };
      $('#knNoiNgay').onclick = noi; dongHo(TG.doanCb, 'chuẩn bị', noi); return;
    }
    batDau(); dongHo(TG[c.d], c.d === 'tu' || c.d === 'hinhTu' ? 'đặt câu' : 'trả lời', hetCau);
  }
  function dongMau(c) {
    return '<div class="kn-da-mau"><span class="hanzi">' + esc(c.h) + '</span>' + loa(c.h) + '<div class="kn-py nho">' + esc(c.p) + '</div><div class="kn-vi">' + esc(c.v) + '</div></div>';
  }
  // ---- Máy nhận xét câu trả lời tự do (20/12/2026): chỉ ở trang đáp án cuối gói, không làm phân tán lúc làm bài ----
  // Nghe bằng SpeechRecognition zh-CN → gửi máy chủ tài khoản (lệnh chamKN, Gemini gói miễn phí) → hiện nhận xét + câu sửa. Mỗi em tối đa 40 lượt/ngày.
  var SR_KN = window.SpeechRecognition || window.webkitSpeechRecognition;
  function deCuaCau(c) {
    if (c.d === 'tu' || c.d === 'hinhTu') return 'Đặt câu với từ ' + c.tu + ' (' + c.tp + ')' + (c.d === 'hinhTu' ? ' theo nội dung tranh' : '');
    if (c.d === 'hinh' || c.d === 'thuc') return 'Câu hỏi: ' + c.q;
    if (c.d === 'doan') return c.de + (c.hoi ? ' — Câu hỏi định hướng: ' + c.hoi.map(function (h) { return h[0]; }).join(' ') : '');
    return c.h;
  }
  function ganNhanXet(el, c) {
    var dangNghe = null, chu = '';
    var ve = function (noi) { el.innerHTML = '<div class="kn-nx-dau"><button type="button" class="kn-b nho" data-nx-b>🎤 Nói để máy nhận xét</button>' +
      '<small>Máy nghe em trả lời rồi nhận xét (gợi ý của máy, cô sẽ xem lại).</small></div>' + (noi || ''); };
    ve();
    el.addEventListener('click', function (e) {
      if (!e.target.closest('[data-nx-b]')) return;
      if (dangNghe) { dangNghe.stop(); return; }
      if (!(window.QM_TK && QM_TK.nguoiDung && QM_TK.nguoiDung())) { ve('<div class="kn-nx-kq">🔑 Em đăng nhập Google để dùng máy nhận xét nhé.</div>'); return; }
      dungAm(); chu = '';
      var r = new SR_KN(); r.lang = 'zh-CN'; r.continuous = true; r.interimResults = true; dangNghe = r;
      var dai = c.d === 'doan' ? 90000 : 20000, hen = setTimeout(function () { try { r.stop(); } catch (x) {} }, dai);
      var nut = function () { return el.querySelector('[data-nx-b]'); };
      ve('<div class="kn-nx-kq">🎙️ Đang nghe… nói xong bấm <b>Dừng</b>.<div class="kn-nx-nghe"></div></div>'); nut().textContent = '⏹ Dừng';
      r.onresult = function (ev) { var t = ''; for (var k = 0; k < ev.results.length; k++) t += ev.results[k][0].transcript; chu = t; var o = el.querySelector('.kn-nx-nghe'); if (o) o.textContent = t; };
      r.onerror = function () {};
      r.onend = function () {
        clearTimeout(hen); dangNghe = null;
        if (!chu.trim()) { ve('<div class="kn-nx-kq">Máy chưa nghe rõ, em bấm 🎤 nói lại to và rõ hơn nhé.</div>'); return; }
        ve('<div class="kn-nx-kq"><div>Máy nghe được: <b class="hanzi">' + esc(chu) + '</b></div><div class="kn-nx-cho">⏳ Máy đang nhận xét…</div></div>');
        var trang = location.pathname.replace(/^.*?chuong-trinh-hsk/, 'chuong-trinh-hsk');
        QM_TK.goi('chamKN', { nghe: chu, dang: c.d, de: deCuaCau(c), mau: c.h, trinhDo: 'HSK 1', hoSoId: QM_TK.hoSoId(), trang: trang }).then(function (o) {
          var n = o.nx || {}, mau = n.diem >= 8 ? '#1b7f3b' : n.diem >= 5 ? '#b7791f' : '#c0392b';
          ve('<div class="kn-nx-kq"><div>Máy nghe được: <b class="hanzi">' + esc(chu) + '</b></div>' +
            '<div class="kn-nx-diem" style="color:' + mau + '">' + (n.dat ? '✅' : '✍️') + ' ' + n.diem + '/10</div>' +
            '<div>' + esc(n.nhanXet || '') + '</div>' +
            (n.cauSua ? '<div class="kn-nx-sua">Gợi ý: <b class="hanzi">' + esc(n.cauSua) + '</b>' + loa(n.cauSua) + '<div class="kn-py nho">' + esc(n.pinyinSua || '') + '</div></div>' : '') +
            '<small class="kn-nx-luot">Còn ' + (o.conLuot != null ? o.conLuot : '') + ' lượt máy nhận xét hôm nay.</small></div>');
        }).catch(function (x) { ve('<div class="kn-nx-kq"><div>Máy nghe được: <b class="hanzi">' + esc(chu) + '</b></div><div>⚠️ ' + esc(x.message || 'Máy nhận xét chưa trả lời được') + '</div></div>'); });
      };
      try { r.start(); } catch (x) { dangNghe = null; ve('<div class="kn-nx-kq">Máy không bật được micro, em kiểm tra quyền micro nhé.</div>'); }
    });
  }
  (function () { var st = document.createElement('style'); st.textContent = '.kn-nx{margin-top:8px;padding:8px 12px;border-radius:10px;background:#f3f8ff;border:1px dashed #6b9bd1}.kn-nx-dau{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.kn-nx-dau small,.kn-nx-luot{color:#7c7264;font-size:13px}.kn-nx-kq{margin-top:6px;line-height:1.6}.kn-nx-nghe{font-size:18px;color:#333}.kn-nx-diem{font-weight:700;font-size:18px}.kn-nx-sua{margin-top:4px;padding:6px 10px;background:#fff;border-radius:8px}.kn-nx-cho{color:#7c7264}'; document.head.appendChild(st); })();

  function veDapAn() {
    if (window.QM_PHAN) QM_PHAN.danhDau('xong');              // làm trọn một gói: phần Khẩu ngữ đã xong (để cô giao bài theo dõi)
    var ten = GD.ten ? esc(GD.ten) + ' đã làm xong ' : 'Đã làm xong ';
    var nhom = {}, thu = []; C.forEach(function (c) { if (!nhom[c.d]) { nhom[c.d] = []; thu.push(c.d); } nhom[c.d].push(c); });
    var noi = thu.map(function (d) {
      return '<div class="kn-da-phan"><h3>' + DANG[d][0] + '</h3><ol>' + nhom[d].map(function (c) {
        var de = '';
        if (d === 'nghe') { return '<li><div class="kn-da-nhan">Câu nghe</div>' + dongMau(c) +
          (window.QM_CHAM && QM_CHAM.coMic ? '<div class="kn-da-cham" data-cham="' + C.indexOf(c) + '"></div>' : '') + '</li>'; }
        if (d === 'tu') de = '<div class="kn-da-de">Từ: <b class="hanzi">' + esc(c.tu) + '</b> <i>' + esc(c.tp) + '</i></div>';
        if (d === 'hinhTu') de = '<div class="kn-da-de kn-da-hinh">' + anhHtml(c.a) + '<span>Từ: <b class="hanzi">' + esc(c.tu) + '</b> <i>' + esc(c.tp) + '</i></span></div>';
        if (d === 'hinh' || d === 'thuc') de = '<div class="kn-da-de">' + (d === 'hinh' && c.a && (C.filter(function (x) { return x.a === c.a; })[0] === c) ? anhHtml(c.a) : '') +
          'Câu hỏi: <b class="hanzi">' + esc(c.q) + '</b>' + loa(c.q) + '<div class="kn-py nho">' + esc(c.qp) + '</div></div>';
        if (d === 'doan') de = '<div class="kn-da-de">Đề: <b>' + esc(c.de) + '</b></div>';
        return '<li>' + de + '<div class="kn-da-nhan">' + (d === 'thuc' || d === 'doan' ? 'Gợi ý trả lời (mỗi em nói theo thông tin của mình)' : 'Đáp án tham khảo') + '</div>' + dongMau(c) +
          (SR_KN ? '<div class="kn-nx" data-nx="' + C.indexOf(c) + '"></div>' : '') + '</li>';
      }).join('') + '</ol></div>';
    }).join('');
    $('#knThe').innerHTML = '<div class="kn-ket"><h2>🎉 ' + ten + (laTongHop() ? 'Gói tổng hợp' : 'Gói ' + GD.goi) + '!</h2><p>Dưới đây là lời đề và đáp án tham khảo của cả gói. Bấm 🔊 để nghe lại.</p></div>' + noi +
      '<div class="kn-nut"><button class="kn-b" type="button" id="knLai">↺ Làm lại gói này</button>' +
      (GD.ten ? '<button class="kn-b c" type="button" id="knXongGoi">✓ Đánh dấu xong · về bảng chia gói</button>' : '<button class="kn-b c" type="button" id="knXongGoi">‹ Về Khẩu ngữ</button>') + '</div>';
    $('#knThe').querySelectorAll('[data-cham]').forEach(function (el) {
      var c = C[+el.getAttribute('data-cham')], kq = KQ[c.h];
      if (!kq) el.insertAdjacentHTML('beforebegin', '<div class="kn-da-mng">Em chưa ghi giọng câu này, bấm 🎤 để luyện thêm.</div>');
      var mp = BAN_DO && BAN_DO[chuanAm(c.h)];
      QM_CHAM.gan(el, { han: c.h, py: c.p, dai: (kq && kq.dai) || 3, kqSan: kq, am: mp && AM_RANH && AM_RANH[mp], lech: 0,
        mau: function () { return layMau(c.h); }, phatMau: function () { dungAm(); return phat1(c.h).catch(function () {}); } });
    });
    $('#knThe').querySelectorAll('[data-nx]').forEach(function (el) { ganNhanXet(el, C[+el.getAttribute('data-nx')]); });
    $('#knLai').onclick = function () { if (laTongHop()) C = taoTongHop(); i = 0; KQ = {}; veCau(); };
    $('#knXongGoi').onclick = function () { if (GD.ten) danhXong(GD.ten, true); veChia(); };
  }
  function taoTongHop() {
    var tat = function (d) { var o = []; DL.goi.forEach(function (g) { g.cau.forEach(function (c) { if (c.d === d) o.push(c); }); }); return o; };
    var khac = function (ds, n) { var seen = {}, o = []; tron(ds).forEach(function (c) { var k = c.q || c.h; if (!seen[k] && o.length < n) { seen[k] = 1; o.push(c); } }); return o; };
    var hinh = []; tron(DL.goi).slice(0, 2).forEach(function (g) { g.cau.forEach(function (c) { if (c.d === 'hinh') hinh.push(c); }); });
    var doan = tat('doan');
    var nghe = khac(tat('nghe'), 12).sort(function (a, b) { return a.h.length - b.h.length; });
    return [].concat(nghe, khac(tat('tu'), 6), khac(tat('hinhTu'), 6), hinh, khac(tat('thuc'), 8), [doan[rnd(doan.length)]]);
  }
  function moGoi(ten, goi) {
    phien++; dungAm();
    GD = { ten: ten || '', goi: goi }; i = 0; tenCau = ''; KQ = {};
    if (goi === 'th') C = taoTongHop(); else C = DL.goi[goi - 1].cau;
    $('#knChia').classList.add('an'); $('#knGoi').classList.remove('an');
    $('#knTen').textContent = (ten ? '🙋 ' + ten + ' · ' : '') + (goi === 'th' ? '🔀 Gói tổng hợp' : 'Gói ' + goi);
    $('#knTuGoiNhan').classList.toggle('an', goi !== 'th');
    $('#knVe').onclick = veChia;
    veCau(); window.scrollTo(0, GOC_EL.getBoundingClientRect().top + window.scrollY - 90);
  }

  /* ---------- chia gói cho lớp ---------- */
  var LOP = [], maLop = ls.get('kn15_lop', 'tay'), DS = [], S = null, dangQuay = false;
  function khoa() { return (/khau-ngu-(\d+-\d+)/.exec(window.QM_KN_TEP || '') || [0, '1-5'])[1].replace(/^1-5$/, 'kn15').replace(/^(\d+)-(\d+)$/, 'kn$1$2') + '_chia_' + maLop; }   // kn15_chia_… (Bài 1–5), kn610_chia_… (Bài 6–10)
  function nap() { S = ls.get(khoa(), null) || {}; S.phan = S.phan || []; S.vang = S.vang || []; S.lichSu = S.lichSu || {}; }
  function luu() { ls.set(khoa(), S); }
  function taiLop() {
    return new Promise(function (ok) {
      var lan = 0;
      (function cho() {
        if (window.QM_TK && QM_TK.giaoVien && QM_TK.giaoVien() && QM_TK.goi) {
          QM_TK.goi('gvDuLieu', {}).then(function (D) {
            LOP = (D.lop || []).filter(function (l) { return !l.dong; }).map(function (l) {
              return { ma: l.maLop, ten: l.tenLop, hs: (D.hocSinh || []).filter(function (h) { return h.maLop === l.maLop; }).map(function (h) { return String(h.hoTen || '').replace(/\s+/g, ' ').trim(); }).filter(Boolean) };
            });
          }).catch(function () {}).then(ok);
          return;
        }
        if (++lan < 40) setTimeout(cho, 500); else ok();
      })();
    });
  }
  function chonDs() {
    if (maLop !== 'tay' && !LOP.some(function (l) { return l.ma === maLop; })) maLop = LOP[0] ? LOP[0].ma : 'tay';
    DS = maLop === 'tay' ? (ls.get('gt_tay', []) || []) : LOP.filter(function (l) { return l.ma === maLop; })[0].hs.slice();
    ls.set('kn15_lop', maLop); nap();
  }
  function conLai() { var da = S.phan.map(function (p) { return p.ten; }); return DS.filter(function (n) { return S.vang.indexOf(n) < 0 && da.indexOf(n) < 0; }); }
  function chonGoi(ten) {
    var dem = {}, g; for (g = 1; g <= SO_GOI; g++) dem[g] = 0;
    S.phan.forEach(function (p) { dem[p.goi]++; });
    var daLam = S.lichSu[ten] || [], tat = Object.keys(dem).map(Number);
    var ung = tat.filter(function (x) { return daLam.indexOf(x) < 0; }); if (!ung.length) ung = tat;
    var it = Math.min.apply(null, ung.map(function (x) { return dem[x]; }));
    ung = ung.filter(function (x) { return dem[x] === it; });
    return ung[rnd(ung.length)];
  }
  function danhXong(ten, co) {
    var p = S.phan.filter(function (x) { return x.ten === ten; })[0]; if (!p) return; p.xong = co;
    var l = S.lichSu[ten] = S.lichSu[ten] || [];
    if (co && l.indexOf(p.goi) < 0) l.push(p.goi);
    if (!co) { var k = l.indexOf(p.goi); if (k >= 0) l.splice(k, 1); }
    luu();
  }
  function veChia() {
    phien++; clearInterval(hen); dungAm(); GD = null;
    $('#knGoi').classList.add('an'); var el = $('#knChia'); el.classList.remove('an');
    var con = conLai(), tong = DS.filter(function (n) { return S.vang.indexOf(n) < 0; }).length;
    var nutGoi = ''; for (var g = 1; g <= SO_GOI; g++) nutGoi += '<button class="kn-b" type="button" data-tu="' + g + '">Gói ' + g + '</button>';
    el.innerHTML = '<div class="ch-the"><h2>🎲 Chia gói cho lớp</h2><div class="kn-hd">Quay lần lượt: tên chạy rồi dừng, sau đó ra gói của bạn đó. Máy chia đều 10 gói và tránh gói bạn đã làm ở buổi trước.</div>' +
      '<div class="ch-ds">' + (LOP.length ? 'Lớp: <select id="chLop">' + LOP.map(function (l) { return '<option value="' + esc(l.ma) + '"' + (l.ma === maLop ? ' selected' : '') + '>' + esc(l.ten) + ' (' + l.hs.length + ' em)</option>'; }).join('') + '<option value="tay"' + (maLop === 'tay' ? ' selected' : '') + '>✍️ Nhập tay</option></select>' : '') +
      (maLop === 'tay' ? '<details' + (DS.length ? '' : ' open') + '><summary>✏️ Danh sách lớp (' + DS.length + ' bạn)</summary><textarea id="chTay" placeholder="Mỗi dòng một bạn">' + esc(DS.join('\n')) + '</textarea><div class="kn-nut trai"><button class="kn-b" id="chLuuTay" type="button">Lưu danh sách</button></div></details>' : '') + '</div>' +
      '<div class="ch-quay"><div class="z" id="chZ"></div><div class="t" id="chT">' + (con.length ? '🎲' : (DS.length ? 'Đã chia xong cả lớp' : 'Chưa có danh sách lớp')) + '</div><div class="g" id="chG"></div></div>' +
      '<div class="ch-dem">Đã chia ' + (tong - con.length) + '/' + tong + ' bạn' + (S.vang.length ? ' · vắng ' + S.vang.length : '') + '</div>' +
      '<div class="kn-nut"><button class="kn-b c" id="chQuay" type="button"' + (con.length ? '' : ' disabled') + '>🎲 Quay bạn tiếp theo</button><button class="kn-b" id="chLai" type="button"' + (S.phan.length || S.vang.length ? '' : ' disabled') + '>↺ Chia lại từ đầu</button></div>' +
      (S.phan.length ? '<table class="ch-bang"><thead><tr><th>Học sinh</th><th>Gói</th><th></th></tr></thead><tbody>' + S.phan.map(function (p, k) {
        var ds = (S.lichSu[p.ten] || []).filter(function (x) { return x !== p.goi || !p.xong; });
        return '<tr class="' + (p.xong ? 'xong' : '') + '"><td>' + esc(p.ten) + (ds.length ? '<div class="ls">Đã làm: gói ' + ds.join(', ') + '</div>' : '') + '</td><td class="gs">Gói ' + p.goi + '</td><td class="nut"><button class="kn-b c" data-mo="' + k + '" type="button">Mở gói ›</button> <button class="kn-b" data-xong="' + k + '" type="button">' + (p.xong ? '✓ Đã xong' : '☐ Xong') + '</button> <button class="kn-b r" data-vang="' + k + '" type="button" title="Bạn vắng">🚫</button></td></tr>';
      }).join('') + '</tbody></table>' : '') + '</div>' +
      '<div class="ch-the tu-luyen"><h2>📚 Tự luyện / mở gói bất kỳ</h2><div class="kn-nut trai">' + nutGoi + '</div><div class="kn-nut trai"><button class="kn-b v" type="button" data-tu="th">🔀 Gói tổng hợp (rút ngẫu nhiên, có gọi tên từng câu)</button></div></div>';
    var sl = $('#chLop'); if (sl) sl.onchange = function () { maLop = sl.value; chonDs(); veChia(); };
    var lt = $('#chLuuTay'); if (lt) lt.onclick = function () { var v = $('#chTay').value.split('\n').map(function (s) { return s.replace(/^\s*\d+[.)]\s*/, '').trim(); }).filter(Boolean); ls.set('gt_tay', v); DS = v; veChia(); };
    $('#chQuay').onclick = quay;
    $('#chLai').onclick = function () { if (dangQuay) return; S.phan = []; S.vang = []; luu(); veChia(); };
    el.querySelectorAll('[data-mo]').forEach(function (b) { b.onclick = function () { var p = S.phan[+b.getAttribute('data-mo')]; moGoi(p.ten, p.goi); }; });
    el.querySelectorAll('[data-xong]').forEach(function (b) { b.onclick = function () { var p = S.phan[+b.getAttribute('data-xong')]; danhXong(p.ten, !p.xong); veChia(); }; });
    el.querySelectorAll('[data-vang]').forEach(function (b) { b.onclick = function () { var k = +b.getAttribute('data-vang'), p = S.phan[k]; if (p.xong) danhXong(p.ten, false); S.phan.splice(k, 1); S.vang.push(p.ten); luu(); veChia(); }; });
    el.querySelectorAll('[data-tu]').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-tu'); moGoi('', v === 'th' ? 'th' : +v); }; });
  }
  function quay() {
    if (dangQuay) return; var con = conLai(); if (!con.length) return;
    dangQuay = true; ac(); $('#chQuay').disabled = true; $('#chLai').disabled = true;
    var ten = con[rnd(con.length)], goi = chonGoi(ten), t = $('#chT'), g = $('#chG'), z = $('#chZ'), pool = DS.filter(function (n) { return S.vang.indexOf(n) < 0; });
    g.textContent = ''; z.textContent = ''; var b = 0, N = 16;
    (function nhay() {
      if (b >= N) {
        t.textContent = ten; t.className = 't ra'; tone(110, .1, 0, .12); z.textContent = '请你来！';
        var c = 0, M = 12;
        (function nhayGoi() {
          if (c >= M) {
            g.textContent = '→ Gói ' + goi; g.className = 'g ra'; [523, 659, 784, 1047].forEach(function (f, k) { tone(f, .22, k * .11, .08); });
            S.phan.push({ ten: ten, goi: goi, xong: false }); luu(); dangQuay = false; setTimeout(function () { if (!GD) veChia(); }, 1600); return;
          }
          g.textContent = 'Gói ' + (c === M - 1 ? goi : 1 + rnd(SO_GOI)); g.className = 'g'; tich(); c++; setTimeout(nhayGoi, 60 + Math.pow(c / M, 2.2) * 200);
        })();
        return;
      }
      t.textContent = b === N - 1 ? ten : pool[rnd(pool.length)]; t.className = 't'; tich(); b++; setTimeout(nhay, 55 + Math.pow(b / N, 2.2) * 210);
    })();
  }

  /* ---------- nạp ---------- */
  GOC_EL.querySelector('#knChia').innerHTML = '<p class="kn-hd" style="text-align:center">Đang nạp…</p>';
  var AM_RANH = null; try { fetch(ROOT + 'data/am-ranh.json?v=20261220a').then(function (r) { return r.ok ? r.json() : null; }).then(function (m) { AM_RANH = m; }).catch(function () {}); } catch (e) {}
  try { fetch(ROOT + 'assets/am/ban-do.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (m) { BAN_DO = m; }).catch(function () {}); } catch (e) {}
  fetch(window.QM_KN_TEP || (ROOT + 'data/bai/khau-ngu-1-5.json')).then(function (r) { return r.json(); }).then(function (d) {
    DL = d; chonDs(); veChia();
    taiLop().then(function () { if (LOP.length) { chonDs(); if (!GD && !dangQuay) veChia(); } });
  }).catch(function () { GOC_EL.querySelector('#knChia').innerHTML = '<p class="kn-hd">Chưa nạp được dữ liệu, bạn tải lại trang nhé.</p>'; });
})();
