/* =========================================================
   NGHE – GÕ 听写 · Tiếng Trung Diệu Kỳ (17/12/2026, miễn phí)
   Nghe giọng thu sẵn (Sulafat, assets/am/ban-do.json) rồi gõ lại bằng CHỮ HÁN (bộ gõ tiếng Trung) — cô chốt: không gõ pinyin.
   4 dạng: Từ · Cụm từ · Câu (kho 9 cấp data/tu-vung, chỉ lấy mục đã có file giọng) · Đoạn (15 đoạn của trang Luyện nghe).
   Chấm theo từng chữ: bỏ dấu câu, khoảng trắng; số Ả Rập đổi sang chữ Hán; 他/她/它 coi như nhau (nghe không phân biệt được);
   chữ đồng âm cùng thanh mà sai chữ: báo "đúng âm, sai chữ" (vẫn tính sai). Từ: gõ một từ khác trong kho đọc y hệt cũng tính đúng.
   Nhúng sau header.js, tu-vung-chung.js.
   ========================================================= */
(function () {
  'use strict';
  var KHUNG = document.getElementById('nghe-go');
  if (!KHUNG || !window.QM_TV) return;
  var TV = QM_TV, ROOT = TV.ROOT, esc = TV.esc;
  var CAP = ['1', '2', '3', '4', '5', '6', '7-9'];
  var DANG = {
    tu:   { ten: 'Từ', ico: '🔤', mota: 'Nghe một từ, gõ lại chữ Hán' },
    cum:  { ten: 'Cụm từ', ico: '🧩', mota: 'Nghe một cụm từ ngắn, gõ lại' },
    cau:  { ten: 'Câu', ico: '💬', mota: 'Nghe một câu, gõ lại cả câu' },
    doan: { ten: 'Đoạn', ico: '📜', mota: 'Nghe cả đoạn văn, gõ lại toàn bộ' }
  };
  function luu(k, v) { try { localStorage.setItem('qm-ng-' + k, JSON.stringify(v)); } catch (e) {} }
  function doc(k, md) { try { var v = JSON.parse(localStorage.getItem('qm-ng-' + k)); return v == null ? md : v; } catch (e) { return md; } }
  var CHON = doc('chon', { dang: 'tu', cap: '1', so: 10, toc: 1 });

  /* ---------- dữ liệu ---------- */
  function chuanAm(t) { return String(t || '').replace(/\s+/g, '').replace(/(^|[。！？])[A-Z\u4e00-\u9fff]{1,4}[：:]/g, '$1').replace(/[—–\-“”"]/g, '').replace(/！/g, '。'); }
  var BAN_DO = null, AM = null, DOAN = null;
  var taiBanDo = fetch(ROOT + 'assets/am/ban-do.json').then(function (r) { return r.json(); }).then(function (m) { BAN_DO = m; return m; });
  fetch(ROOT + 'data/am-han.json?v=20261217a').then(function (r) { return r.json(); }).then(function (m) { AM = m; }).catch(function () {});
  function taiDoan() { return DOAN ? Promise.resolve(DOAN) : fetch(ROOT + 'data/luyen-nghe.json?v=20261217b').then(function (r) { return r.json(); }).then(function (d) { return (DOAN = d); }); }
  function fileAm(t) { return BAN_DO && BAN_DO[chuanAm(t)]; }
  var KHO = {};   // cấp → { tu: [...], cum: [...], cau: [...], dongAm: {py: [han]} }
  function khoCap(cap) {
    if (KHO[cap]) return Promise.resolve(KHO[cap]);
    return Promise.all([TV.taiCap(cap), taiBanDo]).then(function (r) {
      var ds = r[0], k = { tu: [], cum: [], cau: [], dongAm: {} }, da = {};
      ds.forEach(function (w) {
        var pk = pyKhoa(w.py); if (pk) (k.dongAm[pk] = k.dongAm[pk] || []).push(w.han);
        if (/^[\u3400-\u9fff]+$/.test(w.han) && fileAm(w.han) && !da['t' + w.han]) { da['t' + w.han] = 1; k.tu.push({ han: w.han, py: w.py, nghia: w.nghia, f: fileAm(w.han) }); }
        w.cum.forEach(function (c) { if (fileAm(c.han) && !da['c' + c.han]) { da['c' + c.han] = 1; k.cum.push({ han: c.han, py: c.py, nghia: 'trong từ ' + w.han + ' (' + (w.nghia || '').split(/[;,]/)[0] + ')', f: fileAm(c.han) }); } });
        w.cau.forEach(function (c) { if (fileAm(c.han) && !da['s' + c.han]) { da['s' + c.han] = 1; k.cau.push({ han: c.han, py: c.py, nghia: c.viet, f: fileAm(c.han) }); } });
      });
      return (KHO[cap] = k);
    });
  }
  function pyKhoa(py) { return String(py || '').toLowerCase().normalize('NFC').replace(/[\s·'’∥\u2225-]/g, ''); }

  /* ---------- phát âm (file Sulafat) ---------- */
  var amDang = null, luotPhat = 0;
  function dung() { luotPhat++; if (amDang) { amDang.pause(); amDang = null; } }
  function phat(f, tu, den) {          // f: đường dẫn; tu/den: giây (đoạn con), không có thì phát cả file
    dung(); var luot = luotPhat;
    return new Promise(function (ok) {
      var a = amDang = new Audio(/^(https?:)?\/|^\.\.?\//.test(f) ? f : ROOT + f);
      a.playbackRate = CHON.toc || 1;
      var xong = function () { a.removeEventListener('timeupdate', canh); ok(); };
      var canh = function () { if (den != null && a.currentTime >= den) { a.pause(); xong(); } };
      a.addEventListener('timeupdate', canh); a.onended = xong; a.onerror = function () { TV.baoLoi('Chưa phát được file âm thanh.'); xong(); };
      var bd = function () { if (luot !== luotPhat) return ok(); if (tu != null) a.currentTime = tu; a.play().catch(function () { xong(); }); };
      if (tu != null && a.readyState < 1) a.addEventListener('loadedmetadata', bd, { once: true }); else bd();
    });
  }

  /* ---------- chấm ---------- */
  var SO = '零一二三四五六七八九';
  function soSangChu(n) { n = +n; if (n < 10) return SO[n]; var dv = ['', '十', '百', '千'], s = '', str = String(n), z = false;
    for (var k = 0; k < str.length; k++) { var d = +str[k], p = str.length - 1 - k; if (d === 0) { z = true; continue; } if (z && s) s += '零'; z = false; s += (d === 1 && p === 1 && k === 0 ? '' : SO[d]) + dv[p]; } return s; }
  // Cô chốt 17/12: thiếu dấu câu cũng tính lỗi → chấm cả chữ Hán lẫn dấu câu. Dấu gõ kiểu nửa khổ (, . ? ! : ;) coi như dấu toàn khổ.
  var DAU = { ',': '，', '.': '。', '?': '？', '!': '！', ':': '：', ';': '；', '(': '（', ')': '）' };
  function laChu(c) { return /[\u3400-\u9fff\u3007]/.test(c); }
  function laDau(c) { return /[，。？！：；、（）《》“”‘’…—]/.test(c); }
  function chuan(t) {
    return String(t || '').replace(/\d+/g, function (m) { return m.length <= 4 ? soSangChu(m) : m; })
      .replace(/[,.?!:;()]/g, function (c) { return DAU[c]; })
      .split('').filter(function (c) { return laChu(c) || laDau(c); }).join('');
  }
  var TA = { '他': 1, '她': 1, '它': 1 };
  function giong(a, b) {            // 2 = đúng, 1 = đúng âm sai chữ, 0 = sai
    if (a === b || (TA[a] && TA[b])) return 2;
    if (laDau(a) || laDau(b)) return 0;
    var x = AM && AM[a] ? AM[a].split(' ') : [], y = AM && AM[b] ? AM[b].split(' ') : [];
    for (var i = 0; i < x.length; i++) if (y.indexOf(x[i]) >= 0) return 1;
    return 0;
  }
  // căn hàng chữ đáp án ↔ chữ gõ (LCS, ưu tiên khớp đúng chữ rồi mới tới đồng âm); trả về mảng trạng thái cho từng chữ đáp án + số chữ thừa
  function soKhop(dap, go) {
    var A = [].slice.call(dap), B = [].slice.call(go), n = A.length, m = B.length, D = [], i, j;
    for (i = 0; i <= n; i++) D.push(new Array(m + 1).fill(0));
    for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) { var g = giong(A[i - 1], B[j - 1]); D[i][j] = Math.max(D[i - 1][j], D[i][j - 1], D[i - 1][j - 1] + (g === 2 ? 2 : g === 1 ? 1 : 0)); }
    var kq = new Array(n).fill(0), go2 = new Array(n).fill(''), thua = 0; i = n; j = m;
    while (i > 0 && j > 0) {
      var g2 = giong(A[i - 1], B[j - 1]), v = g2 === 2 ? 2 : g2 === 1 ? 1 : 0;
      if (v && D[i][j] === D[i - 1][j - 1] + v) { kq[i - 1] = g2; go2[i - 1] = B[j - 1]; i--; j--; }
      else if (D[i - 1][j] >= D[i][j - 1]) i--; else { thua++; j--; }
    }
    thua += j;
    return { kq: kq, go: go2, thua: thua };
  }
  function loiDau(dap, k) { var n = 0; chuan(dap).split('').forEach(function (c, i) { if (laDau(c) && k.kq[i] !== 2) n++; }); return n; }
  function veDap(dap, k) {          // chữ đáp án tô màu theo kết quả; giữ dấu câu
    var i = 0;
    return [].map.call(String(dap), function (c) {
      if (!laChu(c) && !laDau(c)) return '<span class="ng-dc">' + esc(c) + '</span>';
      if (laDau(c)) { var sd = k.kq[i]; i++; return sd === 2 ? '<span class="ng-d">' + esc(c) + '</span>' : '<span class="ng-s ng-thieu-dau" title="Thiếu hoặc sai dấu câu">' + esc(c) + '</span>'; }
      var s = k.kq[i], g = k.go[i]; i++;
      return s === 2 ? '<span class="ng-d">' + esc(c) + '</span>' : s === 1 ? '<span class="ng-a" title="Em gõ ' + esc(g) + ': đúng âm, sai chữ">' + esc(c) + '<sub>' + esc(g) + '</sub></span>' : '<span class="ng-s">' + esc(c) + '</span>';
    }).join('');
  }

  /* ---------- màn chọn ---------- */
  function manChon() {
    dung();
    KHUNG.innerHTML =
      '<div class="card ng-chon">' +
        '<div class="ng-buoc">1. Chọn dạng</div><div class="ng-dang">' +
          Object.keys(DANG).map(function (k) { return '<button type="button" data-dang="' + k + '" class="' + (CHON.dang === k ? 'on' : '') + '"><b>' + DANG[k].ico + ' ' + DANG[k].ten + '</b><small>' + DANG[k].mota + '</small></button>'; }).join('') +
        '</div>' +
        '<div id="ngPhu"></div>' +
        '<details class="ng-ime"><summary>⌨️ Chưa gõ được chữ Hán? Xem cách bật bộ gõ tiếng Trung</summary>' +
          '<p><b>Điện thoại:</b> vào Cài đặt bàn phím (Gboard hoặc bàn phím iPhone) → Thêm ngôn ngữ → <b>Tiếng Trung giản thể – Pinyin</b>. Khi gõ, bấm biểu tượng 🌐 để chuyển sang bàn phím tiếng Trung.</p>' +
          '<p><b>Máy tính Windows:</b> Cài đặt → Thời gian và ngôn ngữ → Ngôn ngữ → Thêm <b>Tiếng Trung (Giản thể, Trung Quốc)</b>, rồi bấm <b>Windows + Space</b> để chuyển bộ gõ. <b>Mac:</b> Cài đặt hệ thống → Bàn phím → Nguồn nhập → thêm <b>Pinyin – Giản thể</b>.</p>' +
        '</details>' +
      '</div>';
    veChonPhu();
    KHUNG.querySelectorAll('[data-dang]').forEach(function (b) { b.onclick = function () { CHON.dang = b.dataset.dang; luu('chon', CHON); manChon(); }; });
  }
  function veChonPhu() {
    var el = document.getElementById('ngPhu');
    if (CHON.dang === 'doan') {
      el.innerHTML = '<div class="ng-buoc">2. Chọn đoạn</div><div class="ng-tai">Đang tải danh sách đoạn…</div>';
      taiDoan().then(function (ds) {
        var da = doc('da-doan', {});
        el.innerHTML = '<div class="ng-buoc">2. Chọn đoạn</div><div class="ng-ds-doan">' + ds.map(function (d, i) {
          var so = d.cau.reduce(function (s, c) { return s + chuan(c.han).length; }, 0);
          return '<button type="button" data-doan="' + i + '"><b class="hanzi">' + esc(d.zh) + '</b><small>' + esc(d.vi) + ' · ' + esc(d.cap) + ' · ' + so + ' ký tự' + (da[d.id] != null ? ' · ✓ ' + da[d.id] + '%' : '') + '</small></button>';
        }).join('') + '</div>' + chonToc();
        el.querySelectorAll('[data-doan]').forEach(function (b) { b.onclick = function () { lamDoan(ds[+b.dataset.doan]); }; });
        ganToc(el);
      });
      return;
    }
    el.innerHTML = '<div class="ng-buoc">2. Chọn cấp</div><div class="ng-cap">' +
      CAP.map(function (c) { return '<button type="button" data-cap="' + c + '" class="' + (CHON.cap === c ? 'on' : '') + '">HSK ' + c + '</button>'; }).join('') + '</div>' +
      '<div class="ng-buoc">3. Số câu mỗi lượt</div><div class="ng-cap" id="ngSo">' + [10, 20, 30].map(function (n) { return '<button type="button" data-so="' + n + '" class="' + (CHON.so === n ? 'on' : '') + '">' + n + '</button>'; }).join('') + '</div>' +
      chonToc() + '<div class="ng-dem" id="ngDem"></div><p class="ng-bd"><button type="button" class="btn solid" id="ngBd" disabled>Bắt đầu</button></p>';
    el.querySelectorAll('[data-cap]').forEach(function (b) { b.onclick = function () { CHON.cap = b.dataset.cap; luu('chon', CHON); veChonPhu(); }; });
    el.querySelectorAll('[data-so]').forEach(function (b) { b.onclick = function () { CHON.so = +b.dataset.so; luu('chon', CHON); veChonPhu(); }; });
    ganToc(el);
    var dem = document.getElementById('ngDem'), bd = document.getElementById('ngBd');
    dem.textContent = 'Đang tải kho HSK ' + CHON.cap + '…';
    khoCap(CHON.cap).then(function (k) {
      var n = k[CHON.dang].length;
      dem.textContent = n ? 'Kho HSK ' + CHON.cap + ' có ' + n.toLocaleString('vi-VN') + ' ' + DANG[CHON.dang].ten.toLowerCase() + ' đã có giọng đọc.' : 'Cấp này chưa có ' + DANG[CHON.dang].ten.toLowerCase() + ' nào có giọng đọc, cô đang bổ sung.';
      bd.disabled = !n; bd.onclick = function () { lamLuot(k, CHON.dang); };
    }).catch(function () { dem.textContent = 'Không tải được kho từ. Bạn thử tải lại trang nhé.'; });
  }
  var TOC = [0.5, 0.75, 1, 1.25, 1.5, 2];
  var LAN = 3;   // cô chốt 17/12: mỗi câu được nghe tối đa 3 lần trong một lượt làm (tính cả lần tự đọc); chấm xong thì nghe lại thoải mái
  function chonToc(gon) { return (gon ? '' : '<div class="ng-buoc">Tốc độ đọc</div>') + '<div class="ng-cap ng-toc" data-k="toc">' + (gon ? '<span class="ng-toc-n">🐢 Tốc độ</span>' : '') + TOC.map(function (t) { return '<button type="button" data-toc="' + t + '" class="' + ((CHON.toc || 1) === t ? 'on' : '') + '">' + t + '×</button>'; }).join('') + '</div>'; }
  function ganToc(el) { el.querySelectorAll('[data-toc]').forEach(function (b) { b.onclick = function () { CHON.toc = +b.dataset.toc; luu('chon', CHON); if (amDang) amDang.playbackRate = CHON.toc; el.querySelectorAll('[data-toc]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; }); }

  /* ---------- một lượt: từ / cụm / câu ---------- */
  function lamLuot(k, dang, dsLai) {
    var kho = k[dang], daLam = doc('da-' + dang + '-' + CHON.cap, {});
    var ds = dsLai || (function () {          // ưu tiên mục chưa làm
      var moi = kho.filter(function (x) { return !daLam[x.han]; }), cu = kho.filter(function (x) { return daLam[x.han]; });
      var tron = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
      return tron(moi).concat(tron(cu)).slice(0, CHON.so);
    })();
    // Gõ hết rồi mới chấm (cô chốt 28/12/2026): bài gõ giữ ở bai[i], đi lui đi tới sửa được; số lần nghe của mỗi câu cộng dồn, không tính lại khi quay về
    var i = 0, kq = [], batDauLuot = Date.now(), toiNop = false, bai = ds.map(function () { return { go: '', nghe: 0, giay: 0, nhac: 0 }; });
    function ve() {
      var x = ds[i], B = bai[i], t0 = Date.now();
      KHUNG.innerHTML =
        '<div class="card ng-lam">' +
          '<div class="ng-top"><button type="button" class="ng-ve" id="ngVe">‹ Chọn lại</button><span>' + DANG[dang].ico + ' ' + DANG[dang].ten + ' · HSK ' + esc(CHON.cap) + '</span><b>' + (i + 1) + '/' + ds.length + '</b></div>' +
          '<div class="ng-thanh"><i style="width:' + (100 * i / ds.length) + '%"></i></div>' +
          '<div class="ng-loa"><button type="button" class="ng-loa-b" id="ngLoa" aria-label="Nghe lại">🔊</button><small id="ngLan">Đang đọc…</small></div>' +
          chonToc(true) +
          '<div class="ng-o"><input type="text" id="ngO" lang="zh-CN" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Gõ chữ Hán, cả dấu câu…" aria-label="Gõ chữ Hán"></div>' +
          '<div class="ng-bao" id="ngBao"></div>' +
          TV.thanhChuyen({ dau: i === 0, cuoi: i === ds.length - 1, nop: toiNop && i < ds.length - 1 }) +
        '</div>';
      var o = document.getElementById('ngO'); o.value = B.go;
      var conLai = function () { var l = document.getElementById('ngLan'), b = document.getElementById('ngLoa'); if (!l) return;
        var c = LAN - B.nghe; l.textContent = c > 0 ? 'Bấm loa để nghe lại · còn ' + c + ' lần nghe' : 'Em đã nghe đủ ' + LAN + ' lần, hãy gõ câu trả lời nhé'; b.classList.toggle('het', c <= 0); };
      var nghe1 = function () {
        if (B.nghe >= LAN) { conLai(); TV.baoLoi('Mỗi câu chỉ được nghe ' + LAN + ' lần.'); return; }
        B.nghe++; document.getElementById('ngLan').textContent = 'Đang đọc…'; phat(x.f).then(conLai); };
      if (B.nghe) conLai(); else nghe1();
      setTimeout(function () { o.focus(); }, 50);
      o.addEventListener('input', function () { B.go = o.value; B.nhac = 0; document.getElementById('ngBao').innerHTML = ''; });
      document.getElementById('ngLoa').onclick = function () { nghe1(); o.focus(); };
      document.getElementById('ngVe').onclick = manChon; ganToc(KHUNG);
      function di(j) {
        B.go = o.value;
        if (j > i && !B.nhac && /[A-Za-z]/.test(B.go) && !/[\u3400-\u9fff]/.test(B.go)) {
          B.nhac = 1; document.getElementById('ngBao').innerHTML = '⌨️ Em đang gõ <b>chữ cái Latinh</b>. Hãy bật <b>bộ gõ tiếng Trung (Pinyin)</b> để gõ ra chữ Hán nhé.'; return;
        }
        B.giay += (Date.now() - t0) / 1000; dung();
        if (j >= ds.length) return veNop();
        i = j; ve();
      }
      KHUNG.querySelector('.qm-sau').onclick = function () { di(i + 1); };
      KHUNG.querySelector('.qm-truoc').onclick = function () { di(i - 1); };
      var tn = KHUNG.querySelector('.qm-toi-nop'); if (tn) tn.onclick = function () { di(ds.length); };
      o.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); di(i + 1); } });
    }
    function veNop() {
      toiNop = true;
      KHUNG.innerHTML = '<div class="card ng-lam"><div class="ng-top"><button type="button" class="ng-ve" id="ngVe">‹ Chọn lại</button><span>Kiểm tra lại trước khi nộp</span><b></b></div>' +
        TV.oNop(bai.map(function (b, k) { return { so: k + 1, xong: !!b.go.trim() }; })) + '</div>';
      document.getElementById('ngVe').onclick = manChon;
      KHUNG.querySelectorAll('.qm-o-cau').forEach(function (b) { b.onclick = function () { i = +b.dataset.j; ve(); }; });
      KHUNG.querySelector('.qm-nop').onclick = function () { ds.forEach(chamCau); ketThuc(); };
    }
    function chamCau(x, j) {
      var B = bai[j], go = B.go.trim(), dap = chuan(x.han), g = chuan(go), r = soKhop(dap, g);
      // Từ: gõ một từ khác trong kho mà đọc y hệt cũng tính đúng
      var dongAm = dang === 'tu' && g !== dap && (k.dongAm[pyKhoa(x.py)] || []).indexOf(go) >= 0;
      if (dongAm) r = { kq: r.kq.map(function () { return 2; }), go: [].slice.call(dap), thua: 0 };
      var dung2 = r.kq.filter(function (v) { return v === 2; }).length, tong = dap.length, hoanToan = !!go && dung2 === tong && !r.thua;
      kq.push({ x: x, go: go, diem: go ? Math.max(0, Math.round(100 * (dung2 - r.thua * 0.5) / tong)) : 0, dung: hoanToan, giay: B.giay, chu: go ? dung2 : 0, nghe: B.nghe });
      if (go) daLamLuu(x.han);
      var o = document.createElement('div'); o.className = 'qm-xl-cau ' + (hoanToan ? 'dung' : 'sai');
      o.innerHTML = '<div class="ng-xl-dau"><button type="button" class="ng-loa-nho" data-f="' + esc(x.f) + '" aria-label="Nghe lại">🔊</button><b>Câu ' + (j + 1) + '</b><span>' +
        (!go ? '✗ Bỏ trống' : hoanToan ? '✅ Chính xác!' + (dongAm ? ' <small>(em gõ ' + esc(go) + ', đọc giống hệt đáp án)</small>' : '') : '✍️ Đúng ' + dung2 + '/' + tong + ' ký tự' + (r.thua ? ', thừa ' + r.thua + ' ký tự' : '') + (loiDau(x.han, r) ? ' · thiếu/sai ' + loiDau(x.han, r) + ' dấu câu' : '')) + '</span></div>' +
        '<div class="ng-dap hanzi">' + (go ? veDap(x.han, r) : esc(x.han)) + '</div><div class="ng-py">' + esc(x.py) + '</div>' + (x.nghia ? '<div class="ng-nghia">' + esc(x.nghia) + '</div>' : '') +
        (go && !hoanToan ? '<div class="ng-go-cu">Em gõ: <span class="hanzi">' + esc(go) + '</span></div>' : '') +
        (go && r.kq.indexOf(1) >= 0 ? '<div class="ng-chu-thich"><span class="ng-a">chữ cam</span>: em gõ chữ cùng âm nhưng khác chữ (chữ nhỏ bên dưới là chữ em gõ).</div>' : '');
      ket.appendChild(o);
    }
    var ket = document.createElement('div'); ket.className = 'qm-xl-ds';
    function daLamLuu(h) { daLam[h] = 1; luu('da-' + dang + '-' + CHON.cap, daLam); }
    function ketThuc() {
      dung();
      var tongChu = kq.reduce(function (s, r) { return s + r.chu; }, 0), giay = kq.reduce(function (s, r) { return s + r.giay; }, 0);
      var diem = Math.round(kq.reduce(function (s, r) { return s + r.diem; }, 0) / kq.length), dungHet = kq.filter(function (r) { return r.dung; }).length;
      var sai = kq.filter(function (r) { return !r.dung; });
      KHUNG.innerHTML = '<div class="card ng-het">' +
        '<div class="ng-het-diem">' + (diem >= 85 ? '🌟' : diem >= 60 ? '👍' : '💪') + ' ' + diem + ' điểm</div>' +
        '<div class="ng-het-tk"><span>✅ Đúng hoàn toàn <b>' + dungHet + '/' + kq.length + '</b></span><span>⌨️ Tốc độ <b>' + (giay ? Math.round(tongChu * 60 / giay) : 0) + '</b> chữ/phút</span><span>⏱️ ' + Math.round((Date.now() - batDauLuot) / 1000) + ' giây</span></div>' +
        (sai.length ? '' : '<p class="ng-het-h">Tuyệt vời, em không sai câu nào! 🎉</p>') +
        '<div class="ng-nut">' + (sai.length ? '<button type="button" class="btn" id="ngLaiSai">Làm lại câu sai</button>' : '') +
        '<button type="button" class="btn" id="ngChon">Chọn dạng khác</button><button type="button" class="btn solid" id="ngMoi">Lượt mới</button></div></div>';
      KHUNG.appendChild(TV.khungXemLai(ket));
      KHUNG.querySelectorAll('.ng-loa-nho').forEach(function (b) { b.onclick = function () { phat(b.dataset.f); }; });
      if (sai.length) document.getElementById('ngLaiSai').onclick = function () { lamLuot(k, dang, sai.map(function (r) { return r.x; })); };
      document.getElementById('ngChon').onclick = manChon;
      document.getElementById('ngMoi').onclick = function () { lamLuot(k, dang); };
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    ve();
  }

  /* ---------- dạng đoạn ---------- */
  function lamDoan(d) {
    var f = 'assets/am/luyen-nghe/' + d.id + '.mp3', C = d.cau, t0 = null, cur = -1;
    KHUNG.innerHTML =
      '<div class="card ng-lam ng-lam-doan">' +
        '<div class="ng-top"><button type="button" class="ng-ve" id="ngVe">‹ Chọn lại</button><span>📜 Đoạn · ' + esc(d.cap) + '</span><b class="hanzi">' + esc(d.zh) + '</b></div>' +
        '<p class="ng-huong">Nghe cả đoạn rồi gõ lại toàn bộ. Mỗi câu được nghe tối đa ' + LAN + ' lần (nghe cả đoạn cũng tính). Nhớ gõ đủ <b>dấu câu</b> (，。？！): thiếu dấu cũng tính lỗi.</p>' +
        '<div class="ng-doan-nut"><button type="button" class="btn solid" id="ngCa">▶ Nghe cả đoạn</button>' +
          '<button type="button" class="btn" id="ngTruoc">⏮ Câu trước</button><button type="button" class="btn" id="ngLaiCau">🔁 Câu đang nghe</button><button type="button" class="btn" id="ngSau">Câu sau ⏭</button>' +
          '<span class="ng-dang-cau" id="ngDangCau">Câu – / ' + C.length + '</span></div>' +
        chonToc(true) +
        '<textarea id="ngVb" class="ng-vb" lang="zh-CN" rows="7" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Gõ chữ Hán em nghe được…"></textarea>' +
        '<div class="ng-bao" id="ngBao"></div><div class="ng-kq" id="ngKq"></div>' +
        '<div class="ng-nut"><button type="button" class="btn" id="ngBo">Xem đáp án</button><button type="button" class="btn solid" id="ngKt">Nộp bài</button></div>' +
      '</div>';
    var vb = document.getElementById('ngVb'); ganToc(KHUNG);
    var dangCau = function (k) { cur = k; var el = document.getElementById('ngDangCau'); if (el) el.textContent = 'Câu ' + (k + 1) + ' / ' + C.length + (daNop ? '' : ' · câu này còn ' + Math.max(0, LAN - lanCau[k]) + ' lần nghe'); };
    var lanCau = C.map(function () { return 0; }), daNop = false;
    var phatCau = function (k, imLang) {
      k = Math.max(0, Math.min(C.length - 1, k)); dangCau(k);
      if (!daNop && lanCau[k] >= LAN) { if (!imLang) TV.baoLoi('Câu ' + (k + 1) + ' đã nghe đủ ' + LAN + ' lần.'); return Promise.resolve(); }
      if (!daNop) lanCau[k]++; dangCau(k);
      return phat(f, Math.max(0, C[k].a - 0.05), C[k].b + 0.1);
    };
    document.getElementById('ngCa').onclick = function () {
      var k = 0; var tiep = function () { if (k >= C.length) return; var my = ++chuoi; var het = !daNop && lanCau[k] >= LAN; phatCau(k, true).then(function () { if (my !== chuoi) return; k++; if (het) return tiep(); setTimeout(function () { if (my === chuoi) tiep(); }, 600); }); };
      chuoi++; tiep(); vb.focus();
    };
    var chuoi = 0;
    document.getElementById('ngLaiCau').onclick = function () { chuoi++; phatCau(cur < 0 ? 0 : cur); vb.focus(); };
    document.getElementById('ngTruoc').onclick = function () { chuoi++; phatCau(cur - 1); vb.focus(); };
    document.getElementById('ngSau').onclick = function () { chuoi++; phatCau(cur + 1); vb.focus(); };
    document.getElementById('ngVe').onclick = function () { chuoi++; manChon(); };
    vb.addEventListener('input', function () { if (!t0) t0 = Date.now(); });
    function nop(boQua) {
      var go = vb.value.trim();
      if (!boQua && !go) { document.getElementById('ngBao').textContent = 'Em chưa gõ gì cả.'; return; }
      if (!boQua && /[A-Za-z]/.test(go) && !/[\u3400-\u9fff]/.test(go)) { document.getElementById('ngBao').innerHTML = '⌨️ Em đang gõ <b>chữ cái Latinh</b>. Hãy bật <b>bộ gõ tiếng Trung (Pinyin)</b> nhé.'; return; }
      chuoi++; dung(); daNop = true;
      var dapTat = C.map(function (c) { return c.han; }).join(''), r = soKhop(chuan(dapTat), chuan(go));
      var tong = r.kq.length, dg = r.kq.filter(function (v) { return v === 2; }).length;
      var diem = boQua ? 0 : Math.max(0, Math.round(100 * (dg - r.thua * 0.5) / tong));
      var giay = t0 ? (Date.now() - t0) / 1000 : 0;
      if (!boQua) { var da = doc('da-doan', {}); da[d.id] = Math.max(diem, da[d.id] || 0); luu('da-doan', da); }
      // tô màu theo từng câu
      var off = 0, html = C.map(function (c) {
        var n = chuan(c.han).length, sub = { kq: r.kq.slice(off, off + n), go: r.go.slice(off, off + n) }; off += n;
        return '<div class="ng-doan-cau"><button type="button" class="ng-loa-nho" data-a="' + c.a + '" data-b="' + c.b + '">🔊</button><div><div class="hanzi ng-dap">' + veDap(c.han, sub) + '</div><div class="ng-py">' + esc(c.py) + '</div><div class="ng-nghia">' + esc(c.vi) + '</div></div></div>';
      }).join('');
      vb.readOnly = true;
      document.getElementById('ngBao').innerHTML = boQua ? '' : '<b>' + (diem >= 85 ? '🌟' : diem >= 60 ? '👍' : '💪') + ' ' + diem + ' điểm</b> · đúng ' + dg + '/' + tong + ' ký tự' + (r.thua ? ', thừa ' + r.thua + ' ký tự' : '') + (loiDau(dapTat, r) ? ' · thiếu/sai ' + loiDau(dapTat, r) + ' dấu câu' : '') +
        (giay > 5 ? ' · ⌨️ ' + Math.round(dg * 60 / giay) + ' chữ/phút' : '');
      document.getElementById('ngKq').innerHTML = html + (r.kq.indexOf(1) >= 0 ? '<div class="ng-chu-thich"><span class="ng-a">chữ cam</span>: em gõ chữ cùng âm nhưng khác chữ (chữ nhỏ bên dưới là chữ em gõ).</div>' : '');
      KHUNG.querySelectorAll('.ng-doan-cau .ng-loa-nho').forEach(function (b) { b.onclick = function () { phat(f, +b.dataset.a - 0.05, +b.dataset.b + 0.1); }; });
      document.getElementById('ngKt').textContent = 'Làm lại đoạn này'; document.getElementById('ngKt').onclick = function () { lamDoan(d); };
      document.getElementById('ngBo').textContent = 'Chọn đoạn khác'; document.getElementById('ngBo').onclick = manChon;
    }
    document.getElementById('ngKt').onclick = function () { nop(false); };
    document.getElementById('ngBo').onclick = function () { nop(true); };
  }

  manChon();
})();
