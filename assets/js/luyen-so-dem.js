/* =========================================================
   LUYỆN SỐ ĐẾM — trang riêng của Bài 4 HSK 3.0 (cô chốt 02/01/2027)
   <div id="luyen-so-dem" data-tep="…/data/bai/luyen-so-dem.json"></div>, nạp sau tu-vung-chung.js.
   Mỗi lượt 10 câu: 3 nghe → gõ số · 3 đọc chữ Hán → gõ số · 2 nhìn số → chọn cách đọc · 2 đúng hay sai. Nộp bài mới chấm.
   Số và cách đọc do máy sinh theo thẻ ngữ pháp "Cách đọc số". Dạng nghe CHỈ lấy câu đã có file giọng thu
   (danh sách: tools/luyen_so/nghe.py). Chỗ khác chỉ hiện loa khi số đó đã có file, không dùng giọng máy.
   ========================================================= */
(function () {
  var el = document.getElementById('luyen-so-dem'), TV = window.QM_TV; if (!el || !TV) return;
  var esc = TV.esc, K_TAM = 'qm-lsd-do', K_MUC = 'qm-lsd-muc', NGHE = [], L = null;
  var MUC = [{ k: '99', ten: '11 – 99', a: 11, b: 99 }, { k: '999', ten: '100 – 999', a: 100, b: 999 }, { k: 'lon', ten: '1.000 trở lên', a: 1000, b: 100000 }, { k: 'tron', ten: 'Tổng hợp', a: 11, b: 100000 }];
  var TEN = { nghe: '🎧 Nghe, gõ số', doc: '⌨️ Đọc chữ Hán, gõ số', chon: '🎯 Chọn cách đọc đúng', ds: '✅ Đúng hay sai' };

  // ---------- đọc số ----------
  var HAN = '零一二三四五六七八九', PY = ['líng', 'yī', 'èr', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ'];
  // trả [[chữ, pinyin], …]; dau: đang ở đầu số (十 chứ không 一十, 两百 chứ không 二百)
  function tach(n, dau) {
    var kq = [], trong = false;
    if (n >= 10000) { kq = tach(Math.floor(n / 10000), true); if (kq.length === 1 && kq[0][0] === '二') kq = [['两', 'liǎng']]; if (kq.length === 1 && kq[0][0] === '一') kq = [['一', 'yí']]; kq.push(['万', 'wàn']); n %= 10000; if (!n) return kq; dau = false; trong = n < 1000; }
    [[1000, '千', 'qiān'], [100, '百', 'bǎi'], [10, '十', 'shí']].forEach(function (h) {
      var c = Math.floor(n / h[0]); n %= h[0];
      if (!c) { if (!dau) trong = true; return; }
      if (trong) { kq.push(['零', 'líng']); trong = false; }
      if (h[0] === 10) { if (!(dau && c === 1)) kq.push([HAN[c], PY[c]]); }
      else if (c === 2 && (dau || h[0] === 1000)) kq.push(['两', 'liǎng']);
      else kq.push([HAN[c], c === 1 ? 'yì' : PY[c]]);
      kq.push([h[1], h[2]]); dau = false;
    });
    if (n) { if (trong) kq.push(['零', 'líng']); kq.push([HAN[n], PY[n]]); }
    return kq.length ? kq : [['零', 'líng']];
  }
  function han(n) { return tach(n, true).map(function (x) { return x[0]; }).join(''); }
  function pinyin(n) {                                       // yìqiān wǔbǎi èrshíbā · yìbǎi líng yī · èrshí'èr
    var ra = '', truoc = '';
    tach(n, true).forEach(function (x) {
      var dv = '十百千万'.indexOf(x[0]) >= 0, sauMuoi = truoc === '十';
      ra += !ra ? x[1] : x[0] === '零' ? ' ' + x[1] : dv && truoc !== '十' ? x[1] : sauMuoi || dv ? (/^[eèé]/.test(x[1]) ? "'" : '') + x[1] : ' ' + x[1];
      truoc = x[0];
    });
    return ra;
  }
  function so(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '.'); }   // 1528 → 1.528
  function docSo(v) { v = String(v || '').replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 65248); }).replace(/[\s.,，。．]/g, ''); return /^\d+$/.test(v) ? +v : null; }

  // ---------- cách đọc SAI hay gặp: [chữ sai, lời giải] (không bao giờ là một cách nói được của chính số đó) ----------
  function cachSai(n) {
    var ra = [], h = han(n), c = Math.floor(n / 10) % 10, d = n % 10, s = String(n);
    function them(t, gt) { if (t !== h && !ra.some(function (x) { return x[0] === t; })) ra.push([t, gt]); }
    if (n > 19 && n < 100 && c === 2) them(h.replace('二十', '两十'), 'Hàng chục dùng **二**: 二十, không nói 两十.');
    if (n > 10 && d === 2) them(h.slice(0, -1) + '两', 'Hàng đơn vị dùng **二**, không dùng 两.');
    if (n > 20 && n < 100 && d) them(HAN[c] + HAN[d], 'Số hàng chục phải có **十** ở giữa: ' + h + '.');
    if (/零/.test(h) && n > 100 && !/万零.百/.test(h)) {     // 一万五百 vẫn có người nói nên không lấy làm câu sai
      them(h.replace(/零/g, ''), 'Hàng ở giữa trống thì phải đọc **零**: ' + h + '.');
      if (/00[1-9]/.test(s)) them(h.replace('零', '零零'), 'Nhiều số 0 liền nhau **chỉ đọc một 零**: ' + h + '.');
    }
    if (n > 100 && c === 1 && /一十/.test(h)) them(h.replace('一十', '十'), 'Trong số từ 100 trở lên, 10 – 19 đọc **一十**: ' + h + '.');
    return ra;
  }
  function laCachDung(t, n) { return t.replace(/两/g, '二') === han(n).replace(/两/g, '二') && !/两十|两$/.test(t); }
  function soGan(n) {                                         // số dễ nhầm: đảo chữ số, dời số 0, lệch một hàng
    var s = String(n).split(''), ra = [], i;
    for (i = 0; i < s.length - 1; i++) { var t = s.slice(), x = t[i]; t[i] = t[i + 1]; t[i + 1] = x; if (t[0] !== '0') ra.push(+t.join('')); }
    [1, 10, 100, 1000].forEach(function (b) { if (b < n) { ra.push(n + b); ra.push(n - b); } });
    return ra.filter(function (x) { return x !== n && x > 0 && String(x).length === s.length; });
  }
  function ghiNho(n) {
    var h = han(n), s = String(n);
    if (/零/.test(h) && n > 100) return /00[1-9]/.test(s) ? 'Nhiều số 0 liền nhau **chỉ đọc một 零**.' : 'Hàng ở giữa trống thì đọc **零**.';
    if (n > 100 && /一十/.test(h)) return 'Trong số từ 100 trở lên, 10 – 19 đọc **一十**.';
    if (/^两百/.test(h)) return '200 nói **两百** hay **二百** đều được.';
    if (/两[千万]/.test(h)) return '2000, 20000 thường nói **两千**, **两万**.';
    if (n >= 10000) return '**万** = 10.000: bốn chữ số cuối đọc sau 万.';
    if (n < 100 && /二/.test(h) && n !== 2) return 'Hàng chục và hàng đơn vị dùng **二**.';
    return 'Đọc theo đúng thứ tự viết, từ hàng lớn tới hàng nhỏ.';
  }

  // ---------- tiện ích ----------
  function ngau(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function boc(a) { return a[Math.floor(Math.random() * a.length)]; }
  function tron(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = ngau(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function docLS(k, md) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : md; } catch (e) { return md; } }
  function ghiLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function xoaTam() { try { localStorage.removeItem(K_TAM); } catch (e) {} }
  function boc_han(t) { return esc(t).replace(/[㐀-鿿〇，。？！、]+/g, function (m) { return '<span class="hanzi">' + m + '</span>'; }); }
  function dam(t) { return boc_han(t).replace(/\*\*(.+?)\*\*/g, '<strong class="np-nb">$1</strong>'); }
  function muc(k) { return MUC.filter(function (m) { return m.k === k; })[0] || MUC[0]; }

  // ---------- dựng lượt ----------
  function soMoi(m, da) {
    for (var v = 0; v < 300; v++) {
      var k = m === 'tron' ? boc(['99', '999', 'lon']) : m, n;
      if (k === '99') n = Math.random() < .25 ? ngau(11, 19) : ngau(20, 99);
      else if (k === '999') n = boc([ngau(111, 999), ngau(1, 9) * 100 + ngau(1, 9), ngau(1, 9) * 100 + ngau(10, 19), ngau(11, 99) * 10]);
      else n = boc([ngau(1111, 9999), ngau(1, 9) * 1000 + ngau(1, 9), ngau(1, 9) * 1000 + ngau(10, 99), ngau(11, 99) * 100, ngau(11000, 99999), ngau(1, 9) * 10000 + ngau(1, 9) * 100]);
      if (!da[n]) { da[n] = 1; return n; }
    }
    return n;
  }
  function soCoLoi(m, da) { for (var v = 0; v < 60; v++) { var thu = {}, n = soMoi(m, thu); if (!da[n] && cachSai(n).length) { da[n] = 1; return n; } } return soMoi(m, da); }
  function dungLuot(mk) {
    var m = muc(mk), da = {}, ds = [];
    // nghe: mỗi số một câu; Tổng hợp thì mỗi mức một câu
    (mk === 'tron' ? MUC.slice(0, 3) : [m, m, m]).forEach(function (q) {
      var c = boc(NGHE.filter(function (x) { return x.so >= q.a && x.so <= q.b && !da[x.so]; })); if (!c) return;
      da[c.so] = 1; ds.push({ d: 'nghe', n: c.so, cau: c.cau, py: c.py, doc: c.doc });
    });
    while (ds.length < 6) ds.push({ d: 'doc', n: soMoi(mk, da) });
    for (var i = 0; i < 2; i++) {
      var n = soCoLoi(mk, da), nh = tron(cachSai(n)).slice(0, 2).map(function (x) { return x[0]; });
      tron(soGan(n)).forEach(function (g) { var t = han(g); if (nh.length < 3 && nh.indexOf(t) < 0 && !laCachDung(t, n)) nh.push(t); });
      ds.push({ d: 'chon', n: n, pa: tron([han(n)].concat(nh)) });
    }
    var sai = Math.random() < .5 ? [true, false] : boc([[true, true], [true, false], [false, true]]);
    sai.forEach(function (s) {
      var n = soCoLoi(mk, da), cs = s ? cachSai(n) : [], x = cs.length ? boc(cs) : null;
      ds.push({ d: 'ds', n: n, t: x ? x[0] : han(n), dung: !x, gt: x ? x[1] : '' });
    });
    L = { ma: 'so-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7), muc: mk, ds: tron(ds), i: 0, batDau: Date.now(), giay: 0, kq: [] };
  }

  // ---------- vẽ ----------
  function veDau() { var h = document.querySelector('.sh-header'), t = h ? Math.max(0, h.getBoundingClientRect().bottom) : 0, r = el.getBoundingClientRect(); if (r.top < t || r.top > innerHeight / 2) window.scrollTo(0, Math.max(0, r.top + scrollY - t - 8)); }
  function docTam() { var t = docLS(K_TAM, null); return t && t.ds && Date.now() - t.t < 7 * 864e5 ? t : null; }
  function luuTam() { if (L && !L.nop) ghiLS(K_TAM, Object.assign({}, L, { t: Date.now(), nk: 0, giay: giayLam() })); }
  function giayLam() { return Math.round((Date.now() - L.batDau) / 1000); }
  function daLam(x) { return x.d === 'nghe' || x.d === 'doc' ? !!String(x.go || '').trim() : x.chon != null; }
  function veBatDau() {
    TV.dungDoc(); L = null; var tam = docTam(), mk = muc(docLS(K_MUC, '99')).k;
    el.innerHTML = '<div class="lnp-dau card"><div class="sec-kicker">数字练习</div><h2 class="lnp-tieu-de">🔢 Chọn mức rồi bắt đầu</h2>' +
      '<div class="lsd-muc" role="group" aria-label="Chọn mức số">' + MUC.map(function (m) { return '<button type="button" class="lsd-muc-o' + (m.k === mk ? ' on' : '') + '" data-m="' + m.k + '" aria-pressed="' + (m.k === mk) + '">' + m.ten + '</button>'; }).join('') + '</div>' +
      '<p class="lnp-mo-ta">Mỗi lượt <b>10 câu</b>, lượt sau đổi số khác. Làm hết rồi nộp bài, web chấm và hiện đáp án.</p>' +
      '<p class="lnp-dang">' + ['nghe', 'doc', 'chon', 'ds'].map(function (d) { return '<span>' + TEN[d] + '</span>'; }).join('') + '</p>' +
      (tam ? '<div class="ot-lam-tiep"><div>📌 Bạn còn lượt làm dở (' + muc(tam.muc).ten + '): <b>đã làm ' + tam.ds.filter(daLam).length + ' / ' + tam.ds.length + ' câu</b></div><div class="ot-lam-tiep-nut"><button type="button" class="btn solid lsd-tiep">▶ Làm tiếp</button></div></div>' : '') +
      '<div class="lt-nut-kq"><button type="button" class="btn ' + (tam ? '' : 'solid ') + 'lsd-bat-dau">' + (tam ? 'Bắt đầu lượt mới ›' : 'Bắt đầu luyện ›') + '</button></div></div>';
  }
  function deBai(x, xong) {
    if (x.d === 'nghe') return '<p class="lnp-hoi">Nghe rồi gõ <b>con số</b> nghe được:</p><div class="lt-de-nghe"><button type="button" class="tv-loa lt-nghe" data-doc="' + esc(x.doc) + '" aria-label="Nghe">' + TV.LOA + '</button>' + (xong ? '' : '<small>Bấm loa để nghe lại</small>') + '</div>';
    if (x.d === 'doc') return '<p class="lnp-hoi">Số này là bao nhiêu? Gõ bằng <b>chữ số</b>:</p><div class="lsd-han hanzi">' + esc(han(x.n)) + '</div>';
    if (x.d === 'chon') return '<p class="lnp-hoi">Chọn cách đọc đúng của số:</p><div class="lsd-so">' + so(x.n) + '</div>';
    return '<p class="lnp-hoi">Cách đọc này đúng hay sai?</p><div class="lsd-so">' + so(x.n) + '</div><div class="lsd-han hanzi">' + esc(x.t) + '</div>';
  }
  function oLam(x, xong) {
    if (x.d === 'nghe' || x.d === 'doc') return xong ? '' : '<div class="lsd-go"><input type="text" inputmode="numeric" class="lt-go-o lsd-go-o" autocomplete="off" maxlength="12" placeholder="VD: 25" aria-label="Gõ con số" value="' + esc(x.go || '') + '"></div><p class="lsd-nhac" aria-live="polite"></p>';
    var pa = x.d === 'chon' ? x.pa : ['✅ Đúng', '❌ Sai'];
    return '<div class="lt-dap lnp-dap ' + (x.d === 'chon' ? 'cau' : 'lnp-ds') + (xong ? ' xong' : '') + '">' + pa.map(function (p, k) {
      var laDung = x.d === 'chon' ? p === han(x.n) : (k === 0) === x.dung, lop = xong ? (laDung ? ' dung' : x.chon === k ? ' sai' : '') : x.chon === k ? ' chon' : '';
      return '<button type="button" class="lt-dap-o' + lop + '" data-k="' + k + '"' + (xong ? ' disabled' : '') + '><span class="lt-so">' + (k + 1) + '</span>' + (x.d === 'chon' ? '<span class="lt-dap-cau hanzi">' + esc(p) + '</span>' : p) + '</button>'; }).join('') + '</div>';
  }
  function veCau() {
    var x = L.ds[L.i], n = L.ds.length; L.oNop = false;
    el.innerHTML = '<div class="lnp-khung"><div class="lt-vach lt-vach-bai"><i class="thuoc" style="width:' + (L.i / n * 100) + '%"></i></div>' +
      '<div class="lt-de lnp-de"><div class="lnp-hang"><span class="lnp-ten-dang">' + TEN[x.d] + '</span><span class="lt-dem">' + (L.i + 1) + ' / ' + n + '</span></div>' + deBai(x) + '</div>' + oLam(x) +
      TV.thanhChuyen({ dau: L.i === 0, cuoi: L.i === n - 1, nop: L.toiNop && L.i < n - 1 }) + '</div>';
    var o = el.querySelector('.lsd-go-o'); if (o) o.focus({ preventScroll: true });
    if (x.d === 'nghe') { var ma = L.ma, i = L.i; setTimeout(function () { var b = el.querySelector('.lt-nghe'); if (b && L && L.ma === ma && L.i === i && !L.oNop && !L.nop) TV.doc(x.doc, b); }, 300); }
  }
  function denCau(i) {
    TV.dungDoc();
    if (i >= L.ds.length) { L.toiNop = L.oNop = true; el.innerHTML = '<div class="lnp-khung"><p class="lnp-nhan">Kiểm tra lại trước khi nộp</p>' + TV.oNop(L.ds.map(function (x, k) { return { so: k + 1, xong: daLam(x) }; })) + '</div>'; }
    else { L.i = Math.max(0, i); veCau(); }
    luuTam(); veDau();
  }

  // ---------- chấm ----------
  function laDung(x) { return x.d === 'nghe' || x.d === 'doc' ? docSo(x.go) === x.n : x.chon == null ? false : x.d === 'chon' ? x.pa[x.chon] === han(x.n) : (x.chon === 0) === x.dung; }
  function traLoiChu(x) { return !daLam(x) ? '(bỏ trống)' : x.d === 'nghe' || x.d === 'doc' ? String(x.go).trim() : x.d === 'chon' ? x.pa[x.chon] : ['Đúng', 'Sai'][x.chon]; }
  function giai(x, dung) {
    var laCau = x.d === 'nghe' && x.py, chu = laCau ? x.cau : x.d === 'nghe' ? x.cau : han(x.n), py = laCau ? x.py : chu === han(x.n) ? pinyin(x.n) : pinyin(x.n).replace(/^liǎngbǎi/, 'èrbǎi'),
      file = x.doc || (TV.coFile(chu) ? chu : ''), oGo = x.d === 'nghe' || x.d === 'doc';
    return '<div class="lnp-giai-o ' + (dung ? 'dung' : 'sai') + '"><div class="lt-ket ' + (dung ? 'dung' : 'sai') + '">' + (dung ? '✓ Đúng rồi!' : daLam(x) ? '✗ Chưa đúng' + (oGo ? ' · Bạn gõ: ' + esc(x.go) : '') : '✗ Bỏ trống') + '</div>' +
      '<div class="lnp-cau-dung">' + (file ? TV.nutLoa(chu, false, x.doc || '') : '') + '<div><div><b class="lsd-so-nho">' + so(x.n) + '</b> <span class="hanzi">' + esc(chu) + '</span></div><div class="lnp-py">' + esc(py) + '</div></div></div>' +
      '<p class="lnp-gt">' + dam(x.gt || ghiNho(x.n)) + '</p></div>';
  }
  function nopBai() {
    TV.dungDoc(); L.nop = true; L.giay = giayLam(); xoaTam();
    var ket = document.createElement('div'), soDung = 0, sai = {}; ket.className = 'qm-xl-ds';
    L.ds.forEach(function (x, k) {
      var d = laDung(x), o = document.createElement('div'); if (d) soDung++; else sai[x.d] = (sai[x.d] || 0) + 1;
      o.className = 'qm-xl-cau ' + (d ? 'dung' : 'sai');
      o.innerHTML = '<div class="lnp-hang"><span class="lnp-ten-dang">' + (k + 1) + '. ' + TEN[x.d] + '</span></div><div class="lsd-de-xl">' + deBai(x, true) + '</div>' + oLam(x, true) + giai(x, d);
      ket.appendChild(o);
      if (window.QM_NK) QM_NK.theoL(L, { phan: 'luyen-so-dem', bai: 'Bài 4' }, { stt: k + 1, dang: TEN[x.d].replace(/^\S+\s/, ''), maCau: 'so-' + x.d + '-' + x.n + (x.d === 'nghe' ? '-' + x.cau : x.d === 'ds' ? '-' + x.t : ''),
        deBai: x.d === 'nghe' ? '🎧 ' + x.cau : x.d === 'doc' ? han(x.n) : x.d === 'chon' ? so(x.n) : so(x.n) + ' = ' + x.t, dapAn: x.d === 'chon' ? han(x.n) : x.d === 'ds' ? (x.dung ? 'Đúng' : 'Sai') : String(x.n), chon: traLoiChu(x), dung: d ? 1 : 0, giay: Math.round(L.giay / L.ds.length) });
    });
    if (window.QM_NK) QM_NK.xongLuot(L.ma, L.giay);
    if (window.QM_PHAN) QM_PHAN.danhDau('xong');              // dấu ✓ trên thẻ ở trang Bài 4 (không tính vào x/y phần của bài)
    var n = L.ds.length, tl = Math.round(soDung / n * 100), yeu = Object.keys(sai).sort(function (a, b) { return sai[b] - sai[a]; });
    el.innerHTML = '<div class="lt-ket-qua card lnp-kq"><div class="lt-diem">' + tl + '%</div><p class="lt-loi">' + (tl === 100 ? 'Xuất sắc! Đọc số quá chắc 🎉' : tl >= 80 ? 'Rất tốt! Xem lại vài câu sai là chắc 💪' : 'Xem lại thẻ Cách đọc số rồi làm thêm lượt nữa nhé 🌱') + '</p>' +
      '<p class="lt-goi-y">Mức ' + muc(L.muc).ten + ' · Đúng ' + soDung + ' / ' + n + ' câu · ⏱ ' + (L.giay >= 60 ? Math.floor(L.giay / 60) + ' phút ' : '') + L.giay % 60 + ' giây</p>' +
      (yeu.length ? '<p class="lt-goi-y">Cần luyện thêm: ' + yeu.map(function (d) { return TEN[d] + ' (sai ' + sai[d] + ')'; }).join(' · ') + '</p>' : '') +
      '<div class="lt-nut-kq"><button type="button" class="btn lsd-doi-muc">Đổi mức</button><button type="button" class="btn solid lsd-luot-moi">Làm lượt mới</button></div></div>';
    el.appendChild(TV.khungXemLai(ket)); veDau();
  }

  // ---------- sự kiện ----------
  function nhacGo() {                                        // gõ chữ thay vì số: nhắc một lần rồi mới cho qua
    var x = L.ds[L.i]; if (x.d !== 'nghe' && x.d !== 'doc' || !daLam(x) || docSo(x.go) != null || x.nhac) return false;
    x.nhac = 1; el.querySelector('.lsd-nhac').textContent = '⌨️ Câu này gõ bằng chữ số, ví dụ 25.'; return true;
  }
  el.addEventListener('click', function (e) {
    var t = e.target, b; if (t.closest('.tv-loa')) return;
    if ((b = t.closest('.lsd-muc-o'))) { ghiLS(K_MUC, b.dataset.m); el.querySelectorAll('.lsd-muc-o').forEach(function (o) { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', o === b); }); return; }
    if (t.closest('.lsd-bat-dau')) { dungLuot(muc(docLS(K_MUC, '') || el.querySelector('.lsd-muc-o.on').dataset.m).k); return denCau(0); }
    if (t.closest('.lsd-tiep')) { var tam = docTam(); if (!tam) return veBatDau(); L = tam; L.batDau = Date.now() - (L.giay || 0) * 1000; return denCau(L.i); }
    if (t.closest('.lsd-doi-muc')) { veBatDau(); return veDau(); }
    if (t.closest('.lsd-luot-moi')) { dungLuot(L.muc); return denCau(0); }
    if (!L || L.nop) return;
    if (t.closest('.qm-sau')) { if (!nhacGo()) denCau(L.i + 1); return; }
    if (t.closest('.qm-truoc')) return denCau(L.i - 1);
    if (t.closest('.qm-toi-nop')) return denCau(L.ds.length);
    if (t.closest('.qm-nop')) return nopBai();
    if ((b = t.closest('.qm-o-cau'))) return denCau(+b.dataset.j);
    if ((b = t.closest('.lt-dap-o'))) { L.ds[L.i].chon = +b.dataset.k; el.querySelectorAll('.lt-dap-o').forEach(function (o) { o.classList.toggle('chon', o === b); }); luuTam(); }
  });
  el.addEventListener('input', function (e) { if (!e.target.classList.contains('lsd-go-o')) return; var x = L.ds[L.i]; x.go = e.target.value; x.nhac = 0; el.querySelector('.lsd-nhac').textContent = ''; luuTam(); });
  document.addEventListener('keydown', function (e) {
    if (!L || L.nop || L.oNop || e.isComposing) return;
    var laO = e.target.classList && e.target.classList.contains('lsd-go-o');
    if (!laO && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === 'Enter') { if (!laO && e.target.closest && e.target.closest('a, button')) return; e.preventDefault(); el.querySelector('.qm-sau').click(); return; }
    if (laO) return; var os = el.querySelectorAll('.lt-dap-o'), k = +e.key; if (k >= 1 && k <= os.length) { e.preventDefault(); os[k - 1].click(); }
  });

  el.innerHTML = '<div class="tv-trong">Đang tải bài luyện…</div>';
  fetch(el.dataset.tep).then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (d) { NGHE = d.nghe || []; veBatDau(); })
    .catch(function () { el.innerHTML = '<div class="tv-trong">Chưa tải được bài luyện, bạn kiểm tra mạng rồi thử lại nhé.</div>'; });
  window.QM_SO_DEM = { han: han, pinyin: pinyin, cachSai: cachSai, soGan: soGan, laCachDung: laCachDung };   // để kiểm bằng máy
})();
