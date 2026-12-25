/* =========================================================
   TRANG CHỦ CỦA HỌC SINH + HÀNH TRÌNH HỌC — Tiếng Trung Diệu Kỳ (25/12/2026)
   Trang chủ: học sinh đã đăng nhập và chọn hồ sơ thì thấy <div id="ht-chu">: chào tên, Học tiếp, bài cô giao, việc nên làm.
   hanh-trinh/: số liệu, mục tiêu, lộ trình từng cấp, 12 tuần gần đây, huy hiệu (<div id="ht-trang">).
   Dữ liệu: qm-phan-v1 (phần bài), qm-tien-do-v1 (từ, sổ lỗi) đồng bộ theo tài khoản; mục tiêu và ngày học cũng đồng bộ (tai-khoan.js: htGui / htNhan).
   Điểm thưởng: +1 mỗi câu trả lời đúng, +20 mỗi phần bài làm xong, +10 mỗi ngày có học. Tính từ dữ liệu đã đồng bộ nên máy nào cũng ra cùng số.
   ========================================================= */
(function () {
  var src = document.currentScript.src, ROOT = src.substring(0, src.indexOf('assets/js/hanh-trinh.js'));
  var CHU = document.getElementById('ht-chu'), TRANG = document.getElementById('ht-trang');
  if (!CHU && !TRANG) return;
  var CAP = [['1', 'HSK 1', 500], ['2', 'HSK 2', 772], ['3', 'HSK 3', 972], ['4', 'HSK 4', 1000], ['5', 'HSK 5', 1071], ['6', 'HSK 6', 1140], ['7-9', 'HSK 7–9', 5636]];
  function doc(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function ghi(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function so(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '.'); }
  function khNgay(t) { var d = new Date(t); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function lui(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return khNgay(d); }

  function tinh() {
    var id = QM_TK.hoSoId(), td = doc('qm-tien-do-v1') || {}, tu = td.tu || {}, phan = (doc('qm-phan-v1') || {}).phan || {}, loi = td.loi || {}, bay = Date.now();
    var S = { id: id, cap: {}, thuoc: 0, dang: 0, dung: 0, canOn: 0, phanXong: 0, loi: 0, ngay: {}, phan: phan };
    var them = function (t, n) { if (t) { var k = khNgay(t); S.ngay[k] = (S.ngay[k] || 0) + n; } };
    Object.keys(tu).forEach(function (m) {
      var x = tu[m], c = String(x.c || '').replace('79', '7-9'), t = x.h >= 3;
      if (t) { S.thuoc++; S.cap[c] = (S.cap[c] || 0) + 1; } else S.dang++;
      if (!t && bay - (x.t || 0) > 2 * 864e5) S.canOn++;
      S.dung += +x.d || 0; them(x.t, 1);
    });
    Object.keys(phan).forEach(function (k) { if (phan[k].tt === 'xong') S.phanXong++; them(phan[k].t, 3); });
    Object.keys(loi).forEach(function (k) { if (!loi[k].x && !/^DS/.test(loi[k].cap || '')) S.loi++; });
    var may = doc('qm-ngay@' + id) || {}, khac = doc('qm-ngay-khac@' + id) || {}, tong = {}, moiCo = false;
    Object.keys(S.ngay).forEach(function (k) { if (!may[k]) { may[k] = S.ngay[k]; moiCo = true; } }); if (moiCo) ghi('qm-ngay@' + id, may);   // ngày suy ra từ bài cũ: giữ lại, học lại từ đó cũng không mất
    [may].concat(Object.keys(khac).map(function (m) { return khac[m]; })).forEach(function (o) { Object.keys(o).forEach(function (k) { tong[k] = Math.max(tong[k] || 0, o[k]); }); });
    S.ngay = tong;
    S.homNay = !!S.ngay[lui(0)]; S.chuoi = 0; for (var i = S.homNay ? 0 : 1; S.ngay[lui(i)]; i++) S.chuoi++;
    var ds = Object.keys(S.ngay).sort(), dai = 0, r = 0, truoc = 0;
    ds.forEach(function (k) { var t = Math.round(new Date(k + 'T12:00:00').getTime() / 864e5); r = t - truoc === 1 ? r + 1 : 1; truoc = t; dai = Math.max(dai, r); });
    S.dai = dai; S.soNgay = ds.length; S.moi = !ds.length; S.diem = S.dung + S.phanXong * 20 + S.soNgay * 10;
    return S;
  }
  function chaoGio() { var g = new Date().getHours(); return g < 11 ? 'Chào buổi sáng' : g < 14 ? 'Chào buổi trưa' : g < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'; }
  function tenGoi(h) { var p = String(h.hoTen || '').trim().split(/\s+/); return p[p.length - 1] || 'bạn'; }

  // ---------- Khối dùng chung ----------
  function oHocTiep(k) {
    if (!k) return '';
    var b = k.bai, xong = b ? b.ds.filter(function (p) { return p.tt === 'xong'; }).length : 0;
    return '<div class="card ht-tiep"><div class="ht-tiep-chu"><span class="tag gold">📌 ' + esc(k.ghiChu) + '</span><h2>' + esc(b ? b.ten : k.ten) + '</h2><p>' + esc(k.ten) + '</p>' +
      (b ? '<div class="ht-buoc">' + b.ds.map(function (p) { return '<a href="' + ROOT + p.url + '" class="' + (p.tt === 'xong' ? 'xong' : ROOT + p.url === ROOT + k.url ? 'nay' : '') + '">' + (p.tt === 'xong' ? '✓ ' : '') + esc(p.ten) + '</a>'; }).join('') + '</div>' +
        '<div class="ht-thanh"><i style="width:' + Math.round(xong / b.ds.length * 100) + '%"></i></div><small>' + xong + '/' + b.ds.length + ' phần đã xong</small>' : '') +
      '</div><a class="btn solid ht-nut" href="' + ROOT + k.url + '">Học tiếp →</a></div>';
  }
  function viecLam(S, k, gon) {   // gon: trang chủ đã có sẵn ô Học tiếp và ô Bài cô giao, không nhắc lại
    var v = [], L = QM_TK.lop && QM_TK.lop(), bay = Date.now();
    var g = ((L && L.giaoBai) || []).filter(function (x) { var p = S.phan[x.phan]; return (!x.batDau || x.batDau <= bay) && !(p && p.tt === 'xong'); }).sort(function (a, b) { return a.hanNop - b.hanNop; })[0];
    if (g && !gon) v.push(['交', 'Làm bài cô giao: ' + (g.tenPhan || ''), g.hanNop < bay ? 'Đã quá hạn, làm sớm nhé.' : 'Hạn nộp ' + new Date(g.hanNop).toLocaleDateString('vi-VN'), 'chuong-trinh-hsk' + (g.phan.indexOf('h2/') === 0 ? '-2/' + g.phan.slice(3) : '/' + g.phan) + '.html', 'Làm bài']);
    if (S.loi >= 5) v.push(['改', 'Ôn lại ' + S.loi + ' câu hay sai', 'Mở Sổ lỗi trong phần Luyện từ vựng. Đúng 3 lần liền là ra khỏi sổ.', 'thu-vien/tu-vung/luyen-tap/', 'Ôn ngay']);
    if (S.canOn >= 10) v.push(['温', 'Ôn ' + Math.min(S.canOn, 20) + ' từ đang học dở', 'Có ' + S.canOn + ' từ bạn đã gặp nhưng chưa thuộc, hơn 2 ngày chưa ôn.', 'thu-vien/tu-vung/luyen-tap/', 'Ôn từ']);
    if (k && k.dang && !gon) v.push(['学', 'Học nốt phần đang dở', k.ten, k.url, 'Học tiếp']);
    v.push(['听', 'Nghe một bài shadowing', 'Khoảng 1 phút, nghe rồi nói đuổi theo từng câu.', 'thu-vien/luyen-nghe/', 'Nghe']);
    v.push(['词', 'Học thêm từ mới', 'Lật thẻ trong Kho từ vựng 9 cấp, có loa đọc.', 'thu-vien/tu-vung/', 'Xem từ']);
    v.push(['玩', 'Chơi một ván ôn từ', 'Pikachu chữ Hán, Rắn săn chữ, Gõ chữ rơi…', 'thu-vien/tro-choi/', 'Chơi']);
    return '<ol class="ht-viec">' + v.slice(0, 3).map(function (x) { return '<li><span class="ico-big ico-han">' + x[0] + '</span><div><b>' + esc(x[1]) + '</b><small>' + esc(x[2]) + '</small></div><a class="btn" href="' + ROOT + x[3] + '">' + x[4] + '</a></li>'; }).join('') + '</ol>';
  }
  function tuan(S) {
    var t = (new Date().getDay() + 6) % 7, ten = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    return '<div class="ht-tuan">' + ten.map(function (n, i) { var co = i <= t && S.ngay[lui(t - i)]; return '<span class="' + (co ? 'co' : '') + (i === t ? ' nay' : '') + '"><i>' + (co ? '✓' : '') + '</i>' + n + '</span>'; }).join('') + '</div>';
  }

  // ---------- Trang chủ ----------
  function veChu() {
    var h = QM_TK.hoSoDang(); if (!h) { document.body.classList.remove('ht-co'); window.QM_HT_TRANG = false; CHU.innerHTML = ''; return; }
    document.body.classList.add('ht-co'); window.QM_HT_TRANG = true;
    var S = tinh(), giao = document.querySelector('.tk-giao');
    var cau = S.chuoi ? 'Bạn đã học <b>' + S.chuoi + ' ngày liền</b>' + (S.homNay ? ', hôm nay cũng xong rồi. Giỏi lắm!' : '. Học một chút hôm nay để giữ chuỗi nhé.') : S.moi ? 'Rất vui được học cùng bạn. Mình bắt đầu nhé!' : 'Lâu rồi mới gặp lại. Học một chút hôm nay nhé!';
    CHU.innerHTML = '<div class="wrap"><div class="ht-chao"><div><div class="sec-kicker">你好！</div><h1>' + chaoGio() + ', <span class="hl-hsk">' + esc(tenGoi(h)) + '</span>!</h1><p>' + cau + '</p></div>' + (S.moi ? '' : '<div class="ht-phai"><a class="ht-diem" href="' + ROOT + 'hanh-trinh/">⭐ ' + so(S.diem) + ' điểm</a>' + tuan(S) + '</div>') + '</div>' +
      '<div id="ht-tiep"></div><div id="ht-giao"></div><div id="ht-goi"></div></div>';
    if (giao) document.getElementById('ht-giao').appendChild(giao);
    var cu = document.querySelector('.tk-hoc-tiep'); if (cu) cu.remove();
    if (S.moi) {
      document.getElementById('ht-goi').innerHTML = '<div class="card ht-moi"><h2>Bạn đang ở trình độ nào?</h2><p>Chọn một ô, web đưa bạn tới đúng chỗ nên bắt đầu.</p><div class="ht-chon">' +
        [['零', 'Mới học từ số 0', 'Pinyin, thanh điệu, nét chữ', 'chuong-trinh-hsk/nhap-mon/'], ['一', 'Đã biết pinyin', 'Vào Bài 1 của HSK 1', 'chuong-trinh-hsk/hsk1/bai-1/'], ['考', 'Đang ôn thi HSK', 'Chọn cấp và luyện từ vựng', 'thu-vien/tu-vung/luyen-tap/'], ['说', 'Muốn nghe nói tốt hơn', 'Nghe và nói đuổi theo đoạn văn', 'thu-vien/luyen-nghe/']]
          .map(function (x) { return '<a href="' + ROOT + x[3] + '"><span class="ico-big ico-han">' + x[0] + '</span><b>' + x[1] + '</b><small>' + x[2] + '</small></a>'; }).join('') + '</div></div>';
      return;
    }
    QM_TK.hocTiep().catch(function () { return null; }).then(function (k) {
      if (k && !QM_TK.duocVao(k.url)) k = null;                // bài lớp cô chưa mở: không mời vào
      var a = document.getElementById('ht-tiep'), b = document.getElementById('ht-goi'); if (!a) return;
      a.innerHTML = oHocTiep(k);
      b.innerHTML = '<div class="card"><div class="ht-dau"><h2>Việc nên làm tiếp</h2><a href="' + ROOT + 'hanh-trinh/">Hành trình học của tôi →</a></div>' + viecLam(S, k, true) + '</div>';
    });
  }

  // ---------- Trang Hành trình ----------
  function veTrang() {
    var h = QM_TK.hoSoDang();
    if (!h) {
      TRANG.innerHTML = '<div class="card ht-trong"><div class="ico-big ico-han">路</div><h2>Đăng nhập để xem hành trình học</h2><p>Tiến độ, từ đã thuộc và mục tiêu được lưu theo hồ sơ của bạn.</p><button type="button" class="btn solid" id="ht-dn">Đăng nhập</button></div>';
      document.getElementById('ht-dn').onclick = function () { QM_TK.moTaiKhoan(); }; return;
    }
    var S = tinh(), KM = 'qm-muctieu@' + S.id, M = doc(KM);
    var so4 = [['奖', so(S.diem), 'điểm thưởng', 'câu đúng +1, phần bài +20, ngày học +10'], ['火', S.chuoi, 'ngày liền', 'dài nhất ' + S.dai], ['词', so(S.thuoc), 'từ đã thuộc', S.dang + ' từ đang học'], ['课', S.phanXong, 'phần bài đã xong', 'từ vựng, ngữ pháp, bài tập…'], ['日', S.soNgay, 'ngày có học', S.homNay ? 'hôm nay đã học ✓' : 'hôm nay chưa học']];
    TRANG.innerHTML = '<div class="ht-chao"><div><div class="sec-kicker">我的学习之路</div><h1>Hành trình học của <span class="hl-hsk">' + esc(tenGoi(h)) + '</span></h1></div>' + tuan(S) + '</div>' +
      '<div class="ht-so">' + so4.map(function (x) { return '<div class="card"><span class="ico-big ico-han">' + x[0] + '</span><div><b>' + x[1] + '</b><span>' + x[2] + '</span><small>' + x[3] + '</small></div></div>'; }).join('') + '</div>' +
      '<div class="ht-hai"><div class="card" id="ht-mt"></div><div class="card"><div class="ht-dau"><h2>Việc nên làm tiếp</h2></div><div id="ht-viec"></div></div></div>' +
      '<div class="card"><div class="ht-dau"><h2>Lộ trình 9 cấp</h2><small>Số từ đã thuộc trong Kho từ vựng</small></div><div class="ht-lo">' + CAP.map(function (c) {
        var n = S.cap[c[0]] || 0, p = Math.min(100, n / c[2] * 100), dich = M && M.cap === c[0];
        return '<a href="' + ROOT + 'thu-vien/tu-vung/" class="' + (p >= 90 ? 'xong' : n ? 'dang' : '') + '"><span class="ht-cap">' + c[1].replace('HSK ', '') + '</span><div><b>' + c[1] + (dich ? ' <span class="tag red">🎯 Mục tiêu</span>' : '') + '</b><div class="ht-thanh"><i style="width:' + (n ? Math.max(p, 1.5) : 0) + '%"></i></div></div><small>' + so(n) + '/' + so(c[2]) + ' từ</small></a>'; }).join('') + '</div></div>' +
      '<div class="ht-hai deu"><div class="card"><div class="ht-dau"><h2>12 tuần gần đây</h2></div>' + luoi(S) + '</div><div class="card"><div class="ht-dau"><h2>Huy hiệu</h2></div>' + huyHieu(S) + '</div></div>';
    veMucTieu(S, KM, M);
    QM_TK.hocTiep().catch(function () { return null; }).then(function (k) { if (k && !QM_TK.duocVao(k.url)) k = null; var o = document.getElementById('ht-viec'); if (o) o.innerHTML = viecLam(S, k); });
  }
  function veMucTieu(S, KM, M) {
    var o = document.getElementById('ht-mt'), con = 0, i;
    if (M) for (i = 0; i < CAP.length; i++) { con += Math.max(0, CAP[i][2] - (S.cap[CAP[i][0]] || 0)); if (CAP[i][0] === M.cap) break; }
    var ten = M && CAP.filter(function (c) { return c[0] === M.cap; })[0];
    if (M && ten) {
      var ng = M.ngay ? Math.ceil((new Date(M.ngay + 'T23:59:00') - Date.now()) / 864e5) : 0, moi = ng > 0 ? Math.ceil(con / ng) : 0;
      o.innerHTML = '<div class="ht-dau"><h2>Mục tiêu</h2><button type="button" class="ht-sua">Đổi</button></div><div class="ht-dich"><b>' + ten[1] + '</b>' + (M.ngay ? '<span>thi ngày ' + new Date(M.ngay + 'T12:00:00').toLocaleDateString('vi-VN') + '</span>' : '') + '</div>' +
        (con <= 0 ? '<p>Bạn đã thuộc hết từ tới cấp này. 🎉</p>' : ng > 0 ? '<p>Còn <b>' + ng + ' ngày</b> và <b>' + so(con) + ' từ</b> chưa thuộc, tức khoảng <b>' + so(moi) + ' từ mỗi ngày</b>.</p>' + (moi > 40 ? '<p class="ht-nhac">Hơi nhiều đó. Bạn thử lùi ngày thi hoặc chọn cấp thấp hơn trước nhé.</p>' : '') : M.ngay ? '<p>Ngày thi đã qua, bạn đặt mục tiêu mới nhé.</p>' : '<p>Còn <b>' + so(con) + ' từ</b> chưa thuộc tính từ HSK 1 tới cấp này.</p>') +
        '<p class="ht-nho">Tính theo Kho từ vựng trên web, số từ trong đề thi có thể khác.</p>';
      o.querySelector('.ht-sua').onclick = function () { form(); };
    } else form();
    function form() {
      o.innerHTML = '<div class="ht-dau"><h2>Đặt mục tiêu</h2></div><form><label>Muốn đạt cấp<select name="c">' + CAP.map(function (c) { return '<option value="' + c[0] + '"' + (M && M.cap === c[0] ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select></label><label>Ngày thi dự kiến <small>(không bắt buộc)</small><input type="date" name="n" min="' + lui(-1) + '" value="' + (M && M.ngay || '') + '"></label><button class="btn solid">Lưu mục tiêu</button></form>';
      o.querySelector('form').onsubmit = function (e) { e.preventDefault(); ghi(KM, { cap: this.c.value, ngay: this.n.value, t: Date.now() }); veTrang(); QM_TK.dongBo(); };
      o.querySelector('form').oninput = function () { this.dataset.dang = 1; };
    }
  }
  function luoi(S) {
    var t = (new Date().getDay() + 6) % 7, h = '', tuanN = 12;
    for (var d = 0; d < 7; d++) for (var w = tuanN - 1; w >= 0; w--) { var n = w * 7 + t - d; if (n < 0) { h += '<i class="kh"></i>'; continue; } var k = lui(n), v = S.ngay[k] || 0; h += '<i class="m' + (v ? v < 10 ? 1 : v < 40 ? 2 : 3 : 0) + '" title="' + k.split('-').reverse().join('/') + (v ? ': có học' : ': chưa học') + '"></i>'; }
    return '<div class="ht-luoi"><div class="ht-thu"><span>T2</span><span></span><span>T4</span><span></span><span>T6</span><span></span><span>CN</span></div><div class="ht-o">' + h + '</div></div><p class="ht-nho">Ô càng đậm là hôm đó học càng nhiều. Mỗi ngày một chút hơn học dồn.</p>';
  }
  function huyHieu(S) {
    return '<div class="ht-huy">' + [['启', 'Khởi hành', 'Học 3 ngày liền', S.dai, 3], ['恒', 'Bền bỉ', 'Học 7 ngày liền', S.dai, 7], ['习', 'Thành thói quen', 'Học 30 ngày liền', S.dai, 30], ['初', '50 từ đầu tiên', 'Thuộc 50 từ', S.thuoc, 50], ['进', 'Vững bước', 'Thuộc 300 từ', S.thuoc, 300], ['博', 'Nghìn từ', 'Thuộc 1.000 từ', S.thuoc, 1000], ['勤', 'Chăm chỉ', 'Xong 10 phần bài', S.phanXong, 10], ['成', 'Trọn vẹn', 'Xong 50 phần bài', S.phanXong, 50]]
      .map(function (x) { var c = x[3] >= x[4]; return '<div class="' + (c ? 'co' : '') + '" title="' + x[2] + '"><span class="ico-han">' + x[0] + '</span><b>' + x[1] + '</b><small>' + (c ? 'Đã đạt ✓' : x[2] + '<br>' + Math.min(x[3], x[4]) + '/' + x[4]) + '</small></div>'; }).join('') + '</div>';
  }

  var hen; function ve() { clearTimeout(hen); hen = setTimeout(function () { if (!window.QM_TK || document.querySelector('#ht-mt form[data-dang]')) return; CHU ? veChu() : veTrang(); }, 30); }
  if (TRANG) window.QM_HT_TRANG = true;
  document.addEventListener('qm-tk-ve', ve);
  var lan = 0, doi = setInterval(function () { if (window.QM_TK && QM_TK.hocTiep) { clearInterval(doi); ve(); } else if (++lan > 80) { clearInterval(doi); document.body.classList.remove('ht-co'); } }, 100);
})();
