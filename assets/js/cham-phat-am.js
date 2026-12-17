/* Chấm phát âm (dùng chung: Luyện nghe – Shadowing, Khẩu ngữ…). Soạn 17/12/2026.
   1) Máy nghe rồi so chữ: SpeechRecognition zh-CN → so với câu gốc theo chữ, chữ khác nhưng cùng âm + cùng thanh vẫn tính đúng
      (data/am-han.json). Chữ đúng xanh, chữ máy không nghe ra đỏ, điểm %. Lưu ý: máy hay "đoán hộ" nên đây là mức nghe hiểu, chưa phải chấm thanh.
   2) Ghi âm (MediaRecorder) → nghe lại giọng mình / giọng mẫu / xen kẽ, vẽ 2 đường cao độ (mẫu và em) để so thanh điệu.
   Không có micro hoặc trình duyệt không hỗ trợ: tự ẩn / chỉ còn phần làm được.
   Dùng: QM_CHAM.gan(khung, { han, py, mau: function () { return Promise<AudioBuffer|null> }, phatMau: function () { return Promise } }) */
(function () {
  'use strict';
  var src = (document.currentScript && document.currentScript.src) || '';
  var ROOT = src.indexOf('assets/js/cham-phat-am.js') >= 0 ? src.substring(0, src.indexOf('assets/js/cham-phat-am.js')) : '../../';
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var CO_MIC = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  var AM = null; fetch(ROOT + 'data/am-han.json?v=20261217a').then(function (r) { return r.json(); }).then(function (m) { AM = m; }).catch(function () {});
  var AC = null; function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- so chữ ---------- */
  var SO = '零一二三四五六七八九';
  function soSangChu(n) {                       // 0–9999 → chữ Hán (18 → 十八)
    n = +n; if (n < 10) return SO[n];
    var dv = ['', '十', '百', '千'], s = '', str = String(n), zero = false;
    for (var k = 0; k < str.length; k++) {
      var d = +str[k], p = str.length - 1 - k;
      if (d === 0) { zero = true; continue; }
      if (zero && s) s += '零'; zero = false;
      s += (d === 1 && p === 1 && k === 0 ? '' : SO[d]) + dv[p];
    }
    return s;
  }
  function chuan(t) { return String(t || '').replace(/\d+/g, function (m) { return m.length <= 4 ? soSangChu(m) : m; }).replace(/[^一-鿿]/g, ''); }
  function amCua(c) { return AM && AM[c] ? AM[c].split(' ') : []; }
  function giong(a, b) {                        // a: chữ gốc, b: chữ máy nghe → 2 khớp chữ, 1 khớp âm + thanh, 0 sai
    if (a === b) return 2;
    if ((a === '二' && b === '两') || (a === '两' && b === '二')) return 2;
    var x = amCua(a), y = amCua(b);
    for (var i = 0; i < x.length; i++) if (y.indexOf(x[i]) >= 0) return 1;
    return 0;
  }
  function soKhop(goc, nghe) {                  // căn hàng kiểu LCS → mảng 0/1 cho từng chữ gốc
    var A = [].slice.call(goc), B = [].slice.call(nghe), n = A.length, m = B.length, D = [], i, j;
    for (i = 0; i <= n; i++) { D.push(new Array(m + 1).fill(0)); }
    for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) D[i][j] = Math.max(D[i - 1][j], D[i][j - 1], D[i - 1][j - 1] + (giong(A[i - 1], B[j - 1]) ? 1 : 0));
    var kq = new Array(n).fill(0); i = n; j = m;
    while (i > 0 && j > 0) {
      if (giong(A[i - 1], B[j - 1]) && D[i][j] === D[i - 1][j - 1] + 1) { kq[i - 1] = 1; i--; j--; }
      else if (D[i - 1][j] >= D[i][j - 1]) i--; else j--;
    }
    return kq;
  }

  /* ---------- cao độ (F0) ---------- */
  function f0(buf) {                            // AudioBuffer → mảng Hz (0 = không kêu), bước 10 ms
    var x = buf.getChannelData(0), sr = buf.sampleRate, st = Math.max(1, Math.round(sr / 16000));
    var y = new Float32Array(Math.floor(x.length / st)); for (var i = 0; i < y.length; i++) { var sm = 0; for (var q = 0; q < st; q++) sm += x[i * st + q] || 0; y[i] = sm / st; }
    var fs = sr / st, W = Math.round(0.03 * fs), H = Math.round(0.01 * fs), lo = Math.floor(fs / 450), hi = Math.ceil(fs / 70);
    var peak = 0; for (i = 0; i < y.length; i++) peak = Math.max(peak, Math.abs(y[i]));
    var out = [];
    for (var s = 0; s + W + hi < y.length; s += H) {
      var e = 0; for (i = 0; i < W; i++) e += y[s + i] * y[s + i];
      var rms = Math.sqrt(e / W); if (rms < peak * 0.02) { out.push(0); continue; }
      var best = 0, bl = 0, cs = [];
      for (var l = lo; l <= hi; l++) {
        var c = 0, e2 = 0; for (i = 0; i < W; i++) { c += y[s + i] * y[s + i + l]; e2 += y[s + i + l] * y[s + i + l]; }
        c = c / Math.sqrt(e * e2 + 1e-9); cs[l] = c; if (c > best) { best = c; bl = l; }
      }
      if (best > 0.4) {                          // ưu tiên chu kỳ ngắn nhất gần bằng đỉnh (tránh nhảy quãng tám xuống) + nội suy parabol
        for (var l2 = lo; l2 < bl; l2++) if (cs[l2] > best * 0.9 && cs[l2] >= (cs[l2 - 1] || 0) && cs[l2] >= (cs[l2 + 1] || 0)) { bl = l2; break; }
        var a1 = cs[bl - 1] || cs[bl], a2 = cs[bl], a3 = cs[bl + 1] || cs[bl], dd = a1 - 2 * a2 + a3, dl = dd ? 0.5 * (a1 - a3) / dd : 0;
        out.push(fs / (bl + Math.max(-0.5, Math.min(0.5, dl))));
      } else out.push(0);
    }
    var v = out.filter(Boolean).sort(function (p, q) { return p - q; }), med = v[v.length >> 1] || 200;
    for (i = 0; i < out.length; i++) if (out[i]) {               // bỏ lỗi quãng tám / điểm vọt
      var st = 12 * Math.log2(out[i] / med);
      if (Math.abs(st - 12) < 2.5) out[i] /= 2; else if (Math.abs(st + 12) < 2.5) out[i] *= 2; else if (Math.abs(st) > 9) out[i] = 0;
    }
    var o2 = out.slice();
    for (i = 2; i < out.length - 2; i++) {                      // trung vị 5 điểm
      var w = [out[i - 2], out[i - 1], out[i], out[i + 1], out[i + 2]].filter(Boolean).sort(function (p, q) { return p - q; });
      o2[i] = out[i] && w.length >= 3 ? w[w.length >> 1] : 0;
    }
    for (i = 1; i < o2.length - 1; i++) if (o2[i] && !o2[i - 1] && !o2[i + 1]) o2[i] = 0;   // bỏ điểm lẻ
    return o2;
  }
  function veDuong(cv, mau, em) {               // 2 đường, mỗi đường theo bán cung quanh trung vị của chính giọng đó, kéo cùng độ dài
    var g = cv.getContext('2d'), w = cv.width, h = cv.height; g.clearRect(0, 0, w, h);
    g.strokeStyle = '#eee5d2'; g.lineWidth = 1; for (var k = 1; k < 4; k++) { g.beginPath(); g.moveTo(0, h * k / 4); g.lineTo(w, h * k / 4); g.stroke(); }
    function cat(a) { var s = 0, e = a.length - 1; while (s < e && !a[s]) s++; while (e > s && !a[e]) e--; return a.slice(s, e + 1); }
    function ve(a, mau_, day) {
      a = cat(a || []); var v = a.filter(Boolean); if (v.length < 3) return;
      var med = v.slice().sort(function (p, q) { return p - q; })[v.length >> 1];
      g.strokeStyle = mau_; g.lineWidth = day; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); var len = false;
      a.forEach(function (f, i) {
        if (!f) { len = false; return; }
        if (len && a[i - 1] && Math.abs(12 * Math.log2(f / a[i - 1])) > 4) len = false;
        var x = 8 + (w - 16) * i / Math.max(1, a.length - 1), st = 12 * Math.log2(f / med), yy = h / 2 - st * (h / 26);
        yy = Math.max(4, Math.min(h - 4, yy)); if (len) g.lineTo(x, yy); else { g.moveTo(x, yy); len = true; }
      });
      g.stroke();
    }
    ve(mau, 'rgba(11,90,42,.85)', 4); ve(em, 'rgba(226,173,40,.95)', 3);
  }

  /* ---------- giao diện ---------- */
  var CSS = '.cp{margin-top:10px;text-align:center}.cp-nut{display:inline-flex;gap:8px;flex-wrap:wrap;justify-content:center}' +
    '.cp-b{border:2px solid var(--red,#b31916);background:#fff;color:var(--red,#b31916);border-radius:999px;padding:7px 16px;font:inherit;font-weight:700;cursor:pointer}' +
    '.cp-b.dang{background:var(--red,#b31916);color:#fff;animation:cpNhap 1s infinite}.cp-b.phu{border-color:var(--brand,#0b5a2a);color:var(--brand,#0b5a2a);padding:6px 12px;font-size:14px}' +
    '@keyframes cpNhap{50%{opacity:.7}}.cp-kq{margin-top:10px;display:none}.cp-kq.co{display:block}' +
    '.cp-diem{font-weight:800;font-size:18px}.cp-diem.t{color:var(--brand,#0b5a2a)}.cp-diem.k{color:#b07c00}.cp-diem.y{color:var(--red,#b31916)}' +
    '.cp-chu{font-family:var(--font-kai,serif);font-size:26px;letter-spacing:1px;margin:4px 0}.cp-chu .d{color:var(--brand,#0b5a2a)}.cp-chu .s{color:var(--red,#b31916);text-decoration:underline wavy;text-underline-offset:5px}' +
    '.cp-nghe{font-size:13px;color:var(--muted,#7c7264)}.cp-cv{width:100%;max-width:520px;height:110px;background:#fffdf7;border:1px solid rgba(11,90,42,.18);border-radius:10px;margin-top:8px}' +
    '.cp-chu-thich{font-size:12.5px;color:var(--muted,#7c7264);margin-top:2px}.cp-chu-thich i{display:inline-block;width:18px;height:4px;border-radius:2px;vertical-align:middle;margin:0 4px 0 10px}' +
    '.cp-loi{font-size:13px;color:var(--red,#b31916);margin-top:6px}' +
    '.cp-td{margin-top:8px}.cp-td-t{font-size:15px}.cp-td-ds{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin:6px 0}' +
    '.cp-td-o{display:inline-flex;flex-direction:column;align-items:center;min-width:34px;padding:3px 5px;border-radius:8px;font-family:var(--font-kai,serif);font-size:20px;line-height:1.1;border:1px solid transparent}' +
    '.cp-td-o i{font-style:normal;font-family:inherit;font-size:11px;font-family:Quicksand,system-ui,sans-serif;color:#7c7264}' +
    '.cp-td-o.d{background:#eaf8ef;color:#0b5a2a}.cp-td-o.s{background:#fff1dc;color:#b35c00;border-color:#f0b35a}.cp-td-o.b{color:#a59a8a}' +
    '.cp-td-loi{text-align:left;display:inline-block;margin:2px 0 4px;padding-left:18px;font-size:13.5px;color:#7a4a00}.cp-td-n{font-size:12px;color:#7c7264}';
  function napCss() { if (document.getElementById('cpCss')) return; var s = document.createElement('style'); s.id = 'cpCss'; s.textContent = CSS; document.head.appendChild(s); }

  var dangGhi = null;                           // chỉ ghi một chỗ một lúc
  function gan(khung, o) {
    if (!CO_MIC) { khung.innerHTML = ''; return { huy: function () {} }; }
    napCss();
    khung.innerHTML = '<div class="cp"><div class="cp-nut"><button class="cp-b" type="button" data-c="noi">🎤 Nói thử</button></div>' +
      '<div class="cp-kq"><div class="cp-diem"></div><div class="cp-chu"></div><div class="cp-nghe"></div>' +
      '<div class="cp-nut" style="margin-top:8px"><button class="cp-b phu" type="button" data-c="mau">🔊 Giọng mẫu</button><button class="cp-b phu" type="button" data-c="em">🎙️ Giọng em</button><button class="cp-b phu" type="button" data-c="xen">🔁 Mẫu → Em → Mẫu</button></div>' +
      '<div class="cp-td"></div><canvas class="cp-cv" width="1040" height="220"></canvas><div class="cp-chu-thich"><i style="background:#0b5a2a"></i>Giọng mẫu<i style="background:#e2ad28"></i>Giọng em · Đường lên xuống là thanh điệu, so xem hai đường có cùng dáng không.</div></div>' +
      '<div class="cp-loi"></div></div>';
    var $ = function (s) { return khung.querySelector(s); }, nut = $('[data-c=noi]'), blobEm = null, bufEm = null, f0Mau = null, huy = false;
    var goc = chuan(o.han);
    function loi(t) { $('.cp-loi').textContent = t || ''; }
    function phatBlob() { return new Promise(function (ok) { if (!blobEm) return ok(); var a = new Audio(URL.createObjectURL(blobEm)); a.onended = ok; a.onerror = ok; a.play().catch(ok); }); }
    function veKq(nghe) {
      var kq = $('.cp-kq'); kq.classList.add('co');
      if (nghe == null) { $('.cp-diem').textContent = ''; $('.cp-chu').innerHTML = ''; $('.cp-nghe').textContent = SR ? '' : 'Trình duyệt này chưa chấm chữ được (nên dùng Chrome). Em vẫn nghe lại và so thanh điệu được.'; return; }
      if (!chuan(nghe)) { $('.cp-diem').className = 'cp-diem k'; $('.cp-diem').textContent = '🤔 Máy chưa nghe rõ'; $('.cp-chu').innerHTML = '';
        $('.cp-nghe').textContent = 'Em nói to, rõ hơn và để micro gần miệng rồi bấm Nói lại nhé. Vẫn nghe lại giọng mình và so thanh điệu ở dưới được.'; return; }
      var b = chuan(nghe), k = soKhop(goc, b), dung = k.reduce(function (s, v) { return s + v; }, 0), d = goc.length ? Math.round(100 * dung / goc.length) : 0;
      var el = $('.cp-diem'); el.className = 'cp-diem ' + (d >= 85 ? 't' : d >= 60 ? 'k' : 'y');
      el.textContent = (d >= 85 ? '🌟 ' : d >= 60 ? '👍 ' : '💪 ') + d + '% · ' + (d >= 85 ? 'Rất tốt!' : d >= 60 ? 'Khá rồi, luyện thêm chữ màu đỏ nhé' : 'Nghe mẫu rồi thử lại nhé');
      var i = 0, html = [].map.call(String(o.han), function (c) { return /[\u4e00-\u9fff]/.test(c) ? '<span class="' + (k[i++] ? 'd' : 's') + '">' + esc(c) + '</span>' : esc(c); }).join('');
      $('.cp-chu').innerHTML = html; $('.cp-nghe').textContent = 'Máy nghe được: ' + (nghe || '(không nghe rõ)');
    }
    function tinhDiem(nghe) { if (!nghe || !chuan(nghe)) return null; var k = soKhop(goc, chuan(nghe)); return goc.length ? Math.round(100 * k.reduce(function (x, v) { return x + v; }, 0) / goc.length) : 0; }
    var bufMau = null;
    function layBufMau() { return bufMau ? Promise.resolve(bufMau) : (o.mau ? o.mau().then(function (b) { return (bufMau = b || null); }) : Promise.resolve(null)); }
    function veThanh() {
      var cv = $('.cp-cv');
      layBufMau().then(function (b) { if (b && !f0Mau) f0Mau = f0(b); veDuong(cv, f0Mau, bufEm ? f0(bufEm) : null); veThanhDieu(b); }).catch(function () {});
    }
    /* Tự chấm thanh điệu từng âm tiết (thanh-dieu.js): so với giọng mẫu, chạy trên máy, không tốn phí */
    var LOI = { xuong: 'giọng mẫu đi xuống, em chưa hạ giọng', len: 'giọng mẫu đi lên, em chưa lên giọng', cao: 'em đọc thấp hơn mẫu', thap: 'em đọc cao hơn mẫu', deu: 'mẫu giữ đều, em lên xuống nhiều' };
    function veThanhDieu(b) {
      var el = $('.cp-td'); if (!el) return; el.innerHTML = '';
      if (!b || !bufEm || !o.am || !window.QM_THANH || !window.QM_SOSANH || !o.py) return;
      var ds = QM_THANH.tachAmTiet(o.py, o.han); if (!ds || ds.length + 1 !== o.am.length) return;
      var kq; try { kq = QM_SOSANH.soSanh({ x: b.getChannelData(0), sr: b.sampleRate }, { x: bufEm.getChannelData(0), sr: bufEm.sampleRate }, o.am, o.lech || 0, ds); } catch (e) { kq = null; }
      if (!kq) { el.innerHTML = '<div class="cp-td-t">🎵 Thanh điệu: chưa đo được, em nói to và rõ hơn rồi thử lại nhé.</div>'; return; }
      var xd = kq.ds.filter(function (x) { return x.ket === 'dung' || x.ket === 'sai'; }), dg = xd.filter(function (x) { return x.ket === 'dung'; }).length;
      var sai = kq.ds.filter(function (x) { return x.ket === 'sai'; });
      el.innerHTML = '<div class="cp-td-t">🎵 Thanh điệu: <b>' + dg + '/' + xd.length + '</b> âm tiết giống mẫu</div><div class="cp-td-ds">' +
        kq.ds.map(function (x) { var c = x.ket === 'dung' ? 'd' : x.ket === 'sai' ? 's' : 'b';
          return '<span class="cp-td-o ' + c + '" title="' + (x.ket === 'sai' ? esc(LOI[x.loi] || '') : x.ket === 'bo' ? 'thanh nhẹ, không chấm' : x.ket === '?' ? 'chưa đo được' : 'giống mẫu') + '"><i>' + esc(x.py) + '</i>' + esc(x.c) + '</span>'; }).join('') + '</div>' +
        (sai.length ? '<ul class="cp-td-loi">' + sai.slice(0, 4).map(function (x) { return '<li><b>' + esc(x.c) + ' ' + esc(x.py) + '</b>: ' + esc(LOI[x.loi] || 'chưa giống mẫu') + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="cp-td-n">Máy tự so với giọng mẫu, có thể nhầm ở vài chữ. Em nghe lại mẫu ở những chữ màu cam nhé.</div>';
    }
    function batDau() {
      if (dangGhi) dangGhi();
      loi(''); ac();
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (st) {
        var rec = new MediaRecorder(st), mau = [], ketQua = null, xong = false, rg = null, hen = null;
        rec.ondataavailable = function (e) { if (e.data && e.data.size) mau.push(e.data); };
        rec.onstop = function () {
          st.getTracks().forEach(function (t) { t.stop(); });
          blobEm = new Blob(mau, { type: rec.mimeType || 'audio/webm' });
          var nghe = SR ? (ketQua || '') : null;
          if (!o.im) veKq(nghe);
          blobEm.arrayBuffer().then(function (ab) { return ac().decodeAudioData(ab); }).then(function (b) { bufEm = b; }).catch(function () { bufEm = null; })
            .then(function () { if (!o.im) veThanh(); if (o.khiCoKq) o.khiCoKq({ nghe: nghe, diem: tinhDiem(nghe), blob: blobEm, buf: bufEm }); });
        };
        function dung() {
          if (xong) return; xong = true; clearTimeout(hen); dangGhi = null;
          nut.classList.remove('dang'); nut.textContent = o.im ? '✅ Đã ghi giọng em' : '🎤 Nói lại'; if (o.im) nut.disabled = true;
          try { if (rg) rg.stop(); } catch (e) {}
          setTimeout(function () { try { rec.stop(); } catch (e) {} }, 250);
        }
        dangGhi = dung;
        rec.start();
        nut.classList.add('dang'); nut.textContent = '⏹ Đang nghe… bấm để dừng';
        if (SR) {
          rg = new SR(); rg.lang = 'zh-CN'; rg.interimResults = true; rg.maxAlternatives = 5; rg.continuous = false;
          rg.onresult = function (e) {
            var tat = []; for (var i = 0; i < e.results.length; i++) tat.push(e.results[i]);
            var best = '', bd = -1;
            for (var a = 0; a < 5; a++) {               // chọn bản nghe khớp câu gốc nhất trong các phương án máy đưa ra
              var t = tat.map(function (r) { return (r[a] || r[0]).transcript; }).join('');
              var d = soKhop(goc, chuan(t)).reduce(function (s, v) { return s + v; }, 0);
              if (d > bd) { bd = d; best = t; }
            }
            ketQua = best;
          };
          rg.onerror = function (e) { if (e.error === 'not-allowed') loi('Em cần cho phép dùng micro để nói thử.'); else if (e.error === 'network') loi('Chấm chữ cần mạng Internet. Em vẫn nghe lại và so thanh điệu được.'); };
          rg.onend = function () { dung(); };
          try { rg.start(); } catch (e) { rg = null; }
        }
        hen = setTimeout(dung, Math.max(5, (o.dai || 3) * 2.5 + 2) * 1000);
      }).catch(function () { loi('Không mở được micro. Em kiểm tra quyền micro của trình duyệt nhé.'); });
    }
    if (o.kqSan) {                                  // hiện lại kết quả đã ghi (trang đáp án cuối gói Khẩu ngữ)
      blobEm = o.kqSan.blob || null; bufEm = o.kqSan.buf || null; veKq(o.kqSan.nghe); veThanh(); nut.textContent = '🎤 Nói lại';
    }
    if (khung._cpClick) khung.removeEventListener('click', khung._cpClick);   // gắn lại vào cùng khung: bỏ trình nghe cũ
    khung.addEventListener('click', khung._cpClick = function (e) {
      var b = e.target.closest('[data-c]'); if (!b) return;
      var c = b.dataset.c;
      if (c === 'noi') { if (dangGhi && nut.classList.contains('dang')) dangGhi(); else { if (o.truocKhiNoi) o.truocKhiNoi(); batDau(); } }
      if (c === 'mau' && o.phatMau) o.phatMau();
      if (c === 'em') phatBlob();
      if (c === 'xen' && o.phatMau) o.phatMau().then(function () { return new Promise(function (r) { setTimeout(r, 400); }); }).then(phatBlob)
        .then(function () { return new Promise(function (r) { setTimeout(r, 400); }); }).then(function () { return o.phatMau(); });
    });
    return { huy: function () { huy = true; if (dangGhi) dangGhi(); } };
  }
  window.QM_CHAM = { gan: gan, coMic: CO_MIC, coChamChu: !!SR, _soKhop: soKhop, _chuan: chuan };
})();
