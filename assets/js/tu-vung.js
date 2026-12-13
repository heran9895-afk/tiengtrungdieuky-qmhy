/* =========================================================
   KHO TỪ VỰNG 9 CẤP (trang tra cứu) — Tiếng Trung Diệu Kỳ
   Tải dữ liệu, phát âm: assets/js/tu-vung-chung.js (nguồn dữ liệu Google Sheet / file JSON khai báo ở đó).
   Từ khó ⭐: assets/js/tien-do.js. Nhúng hai file đó TRƯỚC file này.
   ========================================================= */
(function () {
  var TV = window.QM_TV, TD = window.QM_TIENDO;
  if (!TV) return;
  var ROOT = TV.ROOT, CAP = TV.CAP, tenCap = TV.tenCap, taiCap = TV.taiCap, taiTatCa = TV.taiTatCa, KHO = TV.KHO;
  var esc = TV.esc, boDau = TV.boDau, nutLoa = TV.nutLoa, coNhiHoa = TV.coNhiHoa, GHI_NHI = TV.GHI_NHI;
  var MOT_KHO = CAP.length === 1;                            // trang bài học: một kho riêng, không có 9 cấp
  var MOI_TRANG = 60;   // số thẻ hiện mỗi lần, bấm "Xem thêm" để hiện tiếp

  var el = document.getElementById('kho-tu-vung');
  if (!el) return;

  var capDang = '1', ds = [], loc = '', hien = [], soHien = MOI_TRANG, luotTim = 0, cauTim = [], soCau = 10;
  // Trang bài học: 2 tab Từ vựng (词语表, _nhom "tuVung") / Từ vựng mở rộng (_nhom "moRong"); ô tìm vẫn tìm trong cả bài
  var NHOM = [['tuVung', 'Từ vựng'], ['moRong', 'Từ vựng mở rộng']];
  var nhomDang = MOT_KHO && /(^#|[#&])mo-rong\b/.test(location.hash) ? 'moRong' : 'tuVung', coMoRong = false;
  function nhomCua(w) { return w.nhom === 'moRong' ? 'moRong' : 'tuVung'; }
  function locNhom(d) { return MOT_KHO && coMoRong ? d.filter(function (w) { return nhomCua(w) === nhomDang; }) : d; }

  // ---------- Giao diện ----------
  el.innerHTML =
    '<div class="tv-cap" role="tablist">' + (MOT_KHO ? NHOM.map(function (n) {
      return '<button type="button" role="tab" data-nhom="' + n[0] + '"' + (n[0] === 'moRong' ? ' hidden' : '') + '>' + n[1] + '</button>'; }).join('') : CAP.map(function (c) {
      return '<button type="button" role="tab" data-cap="' + c + '"' + (c === 'MR' ? ' class="tv-cap-mr"' : '') + '>' + tenCap(c) + '</button>'; }).join('')) + '</div>' +
    '<p class="tv-mr-note" hidden>Mục <b>Mở rộng</b>: từ và cụm từ hay gặp nằm ngoài danh sách chuẩn HSK 3.0, không chia cấp. Phiên âm theo tài liệu của cô.</p>' +
    '<div class="tv-thanh"><input type="search" class="tv-tim" placeholder="' + (MOT_KHO ? 'Tìm trong bài' : 'Tìm trong cả 9 cấp') + ': chữ Hán, pinyin, nghĩa, Hán Việt…"><span class="tv-dem"></span>' +
      (MOT_KHO ? '' : '<a class="btn solid tv-luyen" href="' + ROOT + 'thu-vien/tu-vung/luyen-tap/">✍️ Luyện tập</a>' +
        '<a class="btn tv-luyen tv-noi-chu" href="' + ROOT + 'thu-vien/tu-vung/noi-chu/">🀄 Pikachu chữ Hán</a>') + '</div>' +
    '<div class="tv-che-do" role="group" aria-label="Cách xem từ vựng" hidden><button type="button" data-cd="luoi">▦ Danh sách</button>' +
      (MOT_KHO ? '<button type="button" data-cd="bo" hidden>🀄 Thẻ bộ thủ</button>' : '') + '</div>' +
    '<nav class="tv-muc-luc" aria-label="Mục lục theo khoảng từ" hidden></nav>' +
    '<div class="tv-luoi"></div>';
  var mucLuc = el.querySelector('.tv-muc-luc'), khoang = null;   // khoang = [từ, đến) theo vị trí trong cấp; null = xem tất cả
  var luoi = el.querySelector('.tv-luoi'), dem = el.querySelector('.tv-dem'), tim = el.querySelector('.tv-tim'), nutLuyen = el.querySelector('.tv-luyen');
  // Cấu tạo chữ: chữ nào trong từ đã có dữ liệu tách bộ thủ (HSK 1–3, cô đã duyệt) thì hiện cách ghép + giải thích từng thành phần
  var CT = { chu: {}, tp: {} };
  TV.taiCauTao().then(function (d) { CT = d; });
  function cauTaoHTML(w) {
    // Trang bài học: ưu tiên cách tách cô dạy trong bài (ghepChu), giải thích theo bộ thủ của bài; còn lại dùng dữ liệu chung
    var raw = MOT_KHO ? (TV.DL || {})[capDang] || {} : {}, GB = {}, BT = {};
    (raw.ghepChu || []).forEach(function (g) { GB[g.chu] = { k: '', p: g.phan }; });
    (raw.boThu || []).forEach(function (b) { BT[b.boThu] = { ten: b.ten, py: b.pinyin, nghia: b.nghia }; });
    Object.keys(raw.thanhPhan || {}).forEach(function (k) { var t = raw.thanhPhan[k]; BT[k] = { ten: t.ten, py: t.pinyin, nghia: t.nghia }; });   // thành phần không phải bộ thủ (相, 亡…) theo bài giảng
    var CTg = { chu: Object.assign({}, CT.chu, GB), tp: Object.assign({}, CT.tp, BT), tuDau: CT.tuDau };
    var CT0 = CT; CT = CTg;
    try { return cauTaoHTML0(w); } finally { CT = CT0; }
  }
  // Từ phía trước đã hiện cấu tạo của chữ c: trang bài tìm trong bài (theo thứ tự) rồi tới ctTruoc của bài; Thư viện dùng tuDau trong cau-tao.json
  function tuTruocCua(c, w) {
    if (MOT_KHO) {
      var kho = KHO[capDang] || [];
      for (var j = 0; j < kho.length; j++) {
        var u = kho[j]; if (u === w) break;
        if ((u.but || '').indexOf(c) >= 0 && CT.chu[c]) return { ma: u.ma, han: u.han };
      }
      var t = ((TV.DL || {})[capDang] || {}).ctTruoc || {};
      return t[c] ? { ma: t[c].ma, han: t[c].han, bai: t[c].bai, url: ROOT + t[c].url + '#tu=' + encodeURIComponent(t[c].ma) } : null;
    }
    var d = (CT.tuDau || {})[c];
    return d && d[0] !== w.ma ? { ma: d[0], han: d[1] } : null;
  }
  // Mở một từ theo mã (bấm dòng nhắc cấu tạo, hoặc đường dẫn #tu=<mã>)
  function denTu(ma, han) {
    if (MOT_KHO) {
      var i = hien.map(function (x) { return x.ma; }).indexOf(ma);
      if (i < 0 && coMoRong) { chonNhom(nhomDang === 'tuVung' ? 'moRong' : 'tuVung'); i = hien.map(function (x) { return x.ma; }).indexOf(ma); }
      if (i >= 0) moTu(i);
      return;
    }
    taiTatCa().then(function () {
      loc = han; tim.value = han; veLuoi();
      var i = hien.map(function (x) { return x.ma; }).indexOf(ma);
      if (i >= 0) moTu(i);
    });
  }
  function cauTaoHTML0(w) {
    // Chỉ hiện cấu tạo của chữ MỚI (đúng những chữ có ô thuận bút): chữ đã có cấu tạo ở chữ / từ phía trước thì không lặp lại.
    // Trang bài: tính theo bài và các bài trước; Thư viện: tính theo thứ tự kho HSK 1 → 7–9 (cột "Thuận bút" đã là chữ mới). Chốt 28/10/2026.
    var tatCaChu = Array.from(new Set(Array.from(w.han)));
    var chu = tatCaChu.filter(function (c) { return CT.chu[c] && (w.but || '').indexOf(c) >= 0; });
    // Chữ đã có cấu tạo ở từ phía trước: ghi một dòng nhắc, bấm để mở lại từ đó (Nhiên chốt 28/10/2026)
    var hv = String(w.hv || '').trim().split(/\s+/), hanArr = Array.from(w.han).filter(function (c) { return /[\u3400-\u9fff]/.test(c); });
    var nhac = tatCaChu.filter(function (c) { return chu.indexOf(c) < 0 && /[\u3400-\u9fff]/.test(c); }).map(function (c) {
      var ref = tuTruocCua(c, w); if (!ref) return '';
      var i = hanArr.indexOf(c), am = hv.length === hanArr.length && hv[i] && hv[i] !== '_' ? ' (' + hv[i] + ')' : '';
      var tu = '<b class="hanzi">' + esc(ref.han) + '</b> (' + esc(ref.ma) + (ref.bai ? ' · ' + esc(ref.bai) : '') + ')';
      var nut = ref.url ? '<a class="ctz-xem" href="' + esc(ref.url) + '">' + tu + ' ›</a>' : '<button type="button" class="ctz-xem" data-ma="' + esc(ref.ma) + '" data-han="' + esc(ref.han) + '">' + tu + ' ›</button>';
      return '<p class="ctz-nhac">Cấu tạo chữ <b class="hanzi">' + esc(c) + '</b>' + esc(am) + ': xem lại nội dung từ ' + nut + '</p>';
    }).join('');
    if (!chu.length) return nhac ? '<div class="tv-muc tv-muc-ctz"><span class="tv-nhan">Cấu tạo chữ</span>' + nhac + '</div>' : '';
    var ghi = {};
    var dong = chu.map(function (c) {
      var e = CT.chu[c];
      return '<div class="ctz"><span class="hanzi ctz-chu">' + esc(c) + '</span><span class="ctz-bang">=</span>' + e.p.map(function (p) {
        var t = CT.tp[p] || {}; if (t.ghiChu) ghi[t.ghiChu] = 1;
        return '<span class="ctz-p"><b class="hanzi">' + esc(p) + '</b><small>' + esc(t.ten || '') + (t.py ? ' · ' + esc(t.py) : '') + (t.nghia ? '<br>' + esc(t.nghia) : '') + '</small></span>';
      }).join('<i>+</i>') + (e.k ? '<small class="ctz-kieu">' + esc(e.k) + '</small>' : '') + '</div>';
    }).join('');
    return '<div class="tv-muc tv-muc-ctz"><span class="tv-nhan">Cấu tạo chữ</span>' + dong +
      Object.keys(ghi).map(function (g) { return '<p class="ctz-ghi">💡 ' + esc(g) + '</p>'; }).join('') + nhac + '</div>';
  }
  // Cách xem: danh sách thẻ nhỏ hoặc thẻ lật (flashcard) từng từ; nhớ lựa chọn trên máy
  var cheDo = 'luoi';
  function datCheDo(c) {
    cheDo = c; try { if (c !== 'bo') localStorage.setItem('qm-tv-che-do', c); } catch (e) {}
    el.querySelectorAll('.tv-che-do button').forEach(function (b) { b.classList.toggle('on', b.dataset.cd === c); b.setAttribute('aria-pressed', b.dataset.cd === c); });
    if (MOT_KHO) el.querySelector('.tv-cap').classList.toggle('tv-cap-mo', c === 'bo');   // thẻ bộ thủ là của cả bài, không theo tab
    fc.thuTu = null; veLuoi();
  }
  // Nút ⭐ từ khó (dùng chung bộ lưu tiến độ với trang luyện tập)
  // Trang bài: xem đủ mọi từ của bài (bảng chi tiết hoặc thẻ lật) thì phần Từ vựng tính là xong (tiến độ học, quy chuẩn 12)
  function daXem(w) {
    if (!MOT_KHO || !window.QM_PHAN || !KHO[capDang]) return;
    var kho = KHO[capDang], chung = [], mr = [];
    kho.forEach(function (u) { (nhomCua(u) === 'moRong' ? mr : chung).push(u.ma); });
    QM_PHAN.xemTu(w.ma, nhomCua(w), chung, mr);          // xong = xem đủ từ chung; từ mở rộng ghi riêng, không bắt buộc
  }
  // Danh sách thẻ: từ nào hiện trên màn hình đủ ~1 giây thì tính là đã xem (không bắt buộc phải mở từng từ)
  var quanSat = null, hen = {};
  function theoDoiXem() {
    if (!MOT_KHO || !('IntersectionObserver' in window)) return;
    if (quanSat) quanSat.disconnect();
    hen = {};
    quanSat = new IntersectionObserver(function (ds) {
      ds.forEach(function (e) {
        var i = e.target.dataset.i;
        if (e.isIntersecting && e.intersectionRatio >= 0.5) { if (!hen[i]) hen[i] = setTimeout(function () { var w = hien[+i]; if (w) daXem(w); }, 1000); }
        else if (hen[i]) { clearTimeout(hen[i]); delete hen[i]; }
      });
    }, { threshold: [0.5] });
    luoi.querySelectorAll('.tv-the').forEach(function (t) { quanSat.observe(t); });
  }
  function nhanTu(w) { return MOT_KHO ? (coMoRong && nhomCua(w) === 'moRong' ? 'Mở rộng' : 'Từ vựng') : tenCap(w.cap); }
  function nutSao(w) {
    if (!TD) return '';
    var on = TD.laKho(w.ma);
    return '<button type="button" class="tv-sao' + (on ? ' on' : '') + '" data-ma="' + esc(w.ma) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Bỏ khỏi' : 'Thêm vào') + ' danh sách từ khó">' + (on ? '★' : '☆') + '<span>' + (on ? 'Từ khó' : 'Đánh dấu từ khó') + '</span></button>';
  }

  // Mục lục theo khoảng (1–100, 101–200…) để nhảy nhanh tới từ cuối cấp; chỉ ở trang Kho 9 cấp, ẩn khi đang tìm kiếm
  function veMucLuc(k) {
    var n = ds.length;
    if (MOT_KHO || k || n <= 100) { mucLuc.hidden = true; mucLuc.innerHTML = ''; return; }
    var b = n > 1500 ? 200 : 100;
    var h = '<span class="tv-muc-luc-nhan">Mục lục</span><button type="button" class="' + (khoang ? '' : 'on') + '" data-a="">Tất cả · ' + n + '</button>';
    for (var a = 0; a < n; a += b) {
      var e = Math.min(a + b, n), on = khoang && khoang[0] === a;
      h += '<button type="button" class="' + (on ? 'on' : '') + '" data-a="' + a + '" data-b="' + e + '" aria-pressed="' + !!on + '">' + (a + 1) + '–' + e + '</button>';
    }
    mucLuc.innerHTML = h; mucLuc.hidden = false;
  }
  mucLuc.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    khoang = b.dataset.a === '' ? null : [+b.dataset.a, +b.dataset.b];
    fc.thuTu = null; veLuoi();
  });

  // Mục "Câu ví dụ chứa …" hiện dưới lưới từ khi đang tìm kiếm (ở chế độ lưới / danh sách)
  function veCauTim() {
    if (!cauTim.length) return '';
    var q = loc.trim();
    var h = '<div class="tv-cau-tim"><div class="tv-cau-tim-dau">Câu ví dụ có chứa “' + esc(q) + '” <span>(' + cauTim.length + ' câu)</span></div><ol class="tv-cau-tim-ds">';
    h += cauTim.slice(0, soCau).map(function (x) {
      var c = x.c, w = x.w, han = esc(c.han), qe = esc(q);
      if (qe && han.indexOf(qe) >= 0) han = han.split(qe).join('<mark>' + qe + '</mark>');
      return '<li>' + nutLoa(c.han, false, c.doc) + '<div class="tv-cau-tim-nd"><div class="hanzi">' + han + '</div>' +
        (c.py ? '<div class="tv-cau-py">' + esc(c.py) + '</div>' : '') + (c.viet ? '<div class="tv-cau-viet">' + esc(c.viet) + '</div>' : '') +
        '<div class="tv-cau-tu">Từ: <b class="hanzi">' + esc(w.han) + '</b> · ' + esc(nhanTu(w)) + '</div></div></li>';
    }).join('') + '</ol>';
    if (cauTim.length > soCau) h += '<button type="button" class="tv-them tv-them-cau">Xem thêm ' + Math.min(20, cauTim.length - soCau) + ' câu (còn ' + (cauTim.length - soCau) + ')</button>';
    return h + '</div>';
  }

  function veLuoi(them) {
    var k = boDau(loc);
    if (!them) {
      soHien = MOI_TRANG;
      veMucLuc(k);
      if (!k) { hien = khoang && khoang[0] < ds.length ? ds.slice(khoang[0], khoang[1]) : (khoang = null, ds); if (khoang) soHien = hien.length; }
      else {
        var luot = ++luotTim;
        if (CAP.some(function (c) { return !KHO[c]; })) {
          luoi.innerHTML = '<div class="tv-trong">Đang tìm trong tất cả các cấp…</div>'; dem.textContent = '';
          taiTatCa().then(function () { if (luot === luotTim) veLuoi(); });
          return;
        }
        var q = loc.trim(), tatCa = [];
        CAP.forEach(function (c) { tatCa = tatCa.concat(KHO[c] || []); });
        hien = tatCa.filter(function (w) { return w._tim.indexOf(k) >= 0; });
        // đúng chữ Hán đưa lên đầu, rồi đến từ bắt đầu bằng chữ cần tìm; giữ thứ tự cấp
        hien = hien.map(function (w, j) { return [w.han === q ? 0 : w.han.indexOf(q) === 0 ? 1 : 2, j, w]; })
          .sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
        // câu ví dụ có chứa chữ Hán cần tìm (gõ pinyin / tiếng Việt thì không tìm câu); bỏ câu trùng
        var thay = {}; soCau = 10; cauTim = [];
        if (/[\u3400-\u9fff]/.test(q)) tatCa.forEach(function (w) { (w.cau || []).forEach(function (c) {   // chỉ tìm câu theo chữ Hán
          if (c.han.indexOf(q) < 0 || thay[c.han]) return;
          thay[c.han] = 1; cauTim.push({ c: c, w: w, h: 0 });
        }); });
        cauTim = cauTim.map(function (x, j) { return [x.h, j, x]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
      }
    }
    if (!k) cauTim = [];
    dem.textContent = k && !MOT_KHO ? hien.length + ' từ' + (cauTim.length ? ' · ' + cauTim.length + ' câu' : '') + ' · cả 9 cấp' : khoang && !k ? hien.length + ' từ · mục ' + (khoang[0] + 1) + '–' + khoang[1] + ' / ' + ds.length : hien.length + ' từ';
    if (!k && !ds.length) { luoi.innerHTML = '<div class="tv-trong">Cấp này đang được cô cập nhật, bạn quay lại sau nhé! 🌱</div>'; return; }
    if (!hien.length && !cauTim.length) { luoi.innerHTML = '<div class="tv-trong">Không tìm thấy từ nào phù hợp.</div>'; return; }
    if (!hien.length) { luoi.classList.remove('tv-luoi-the'); luoi.innerHTML = '<div class="tv-trong tv-trong-nho">Không có từ nào khớp, nhưng có câu ví dụ chứa “' + esc(loc.trim()) + '”:</div>' + veCauTim(); return; }
    luoi.classList.toggle('tv-luoi-the', cheDo === 'the' || cheDo === 'bo');   // chế độ thẻ: một thẻ chiếm cả bề ngang, không chia cột
    if (cheDo === 'bo' && boThu().length) { if (!them) fc.thuTu = null; return veThe(); }
    if (cheDo === 'the') { if (!them) fc.thuTu = null; return veThe(); }
    luoi.innerHTML = hien.slice(0, soHien).map(function (w, j) {
      return '<div class="tv-the" role="button" tabindex="0" data-i="' + j + '">' +
        nutLoa(w.han, false, w.doc) + (k ? '<span class="tv-the-cap">' + esc(nhanTu(w)) + '</span>' : '') +
        (TD && TD.laKho(w.ma) ? '<span class="tv-sao-nho" title="Từ khó">★</span>' : '') +
        '<div class="tv-han hanzi">' + esc(w.han) + '</div><div class="tv-py">' + TV.pyHtml(w.py) + '</div>' +
        '<div class="tv-nghia">' + esc(w.nghia) + '</div></div>';
    }).join('') + (hien.length > soHien ? '<button type="button" class="tv-them">Xem thêm ' + Math.min(MOI_TRANG, hien.length - soHien) + ' từ (còn ' + (hien.length - soHien) + ')</button>' : '') + veCauTim();
    theoDoiXem();
  }
  luoi.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('.tv-them-cau')) { soCau += 20; veLuoi(true); return; }
    if (t.closest('.tv-them')) { soHien += MOI_TRANG; veLuoi(true); return; }
    if (t.closest('.tv-loa')) return;
    var sao = t.closest('.tv-sao');
    if (sao && TD && cheDo !== 'bo') { var w = hien[fcViTri()]; TD.datKho(w, !TD.laKho(w.ma)); sao.outerHTML = nutSao(w); return; }
    if (t.closest('.tv-fc-the') || t.closest('.tv-fc-lat')) return latThe();
    if (t.closest('.tv-fc-truoc')) return chuyenThe(-1);
    if (t.closest('.tv-fc-sau')) return chuyenThe(1);
    if (t.closest('.tv-fc-tron')) { fc.tron = !fc.tron; fc.thuTu = null; return veThe(); }
    if (t.closest('.tv-fc-ct')) return moTu(fcViTri());
  });

  // ---------- Thẻ lật (flashcard): mặt trước chữ Hán, mặt sau phiên âm + nghĩa; bấm thẻ lật qua lại ----------
  var fc = { i: 0, thuTu: null, tron: false };
  function fcViTri() { return fc.thuTu[fc.i]; }
  // Cỗ thẻ bộ thủ (trang bài học): mặt trước bộ thủ, mặt sau tên gọi, nghĩa, các chữ đã học có bộ này
  function boThu() { var d = (TV.DL || {})[capDang]; return (d && d.boThu) || []; }
  function veTheBo() {
    var ds = boThu(), b = ds[fc.thuTu[fc.i]], n = fc.thuTu.length;
    luoi.innerHTML = '<div class="tv-fc">' +
      '<div class="tv-fc-dau"><span class="tv-fc-dem">Bộ thủ ' + (fc.i + 1) + ' / ' + n + '</span>' +
        '<button type="button" class="tv-fc-tron' + (fc.tron ? ' on' : '') + '" aria-pressed="' + fc.tron + '">🔀 Trộn thẻ</button></div>' +
      '<div class="tv-fc-the" tabindex="0" role="button" aria-label="Lật thẻ"><div class="tv-fc-trong">' +
        '<div class="tv-fc-mat truoc"><span class="hanzi tv-fc-han">' + esc(b.boThu) + '</span><small>Bấm vào thẻ để lật</small></div>' +
        '<div class="tv-fc-mat sau tv-fc-bo">' +
          '<div class="tvb-dau"><span class="hanzi tvb-bo">' + esc(b.boThu) + '</span><div class="tvb-tt">' +
            '<div class="tvb-py">' + esc(b.pinyin) + nutLoa(b.docAm || b.boThu, false) + '</div>' +
            '<div class="tvb-ten">' + esc(b.ten) + '</div><div class="tvb-nghia">' + esc(b.nghia) + '</div></div></div>' +
          (b.tenGoi ? '<div class="tvb-goi">Tên gọi khi dạy chữ: <span class="hanzi">' + esc(b.tenGoi) + '</span> <i>' + esc(b.tenGoiPinyin || '') + '</i></div>' : '') +
          ((b.chuChua || []).length ? '<div class="tvb-nhan">Chữ đã học có bộ này</div><div class="tvb-chua">' + b.chuChua.map(function (c) {
            return '<div class="tvb-o"><span class="hanzi tvb-chu">' + esc(c.hanzi) + '</span><span class="tvb-o-py">' + esc(c.pinyin) + '</span><span class="tvb-o-ng">' + esc(c.nghia) + '</span>' + nutLoa(c.hanzi, false) + '</div>';
          }).join('') + '</div>' : '') +
          '<small>Bấm vào thẻ để lật lại</small></div>' +
      '</div></div>' +
      '<div class="tv-fc-nut"><button type="button" class="btn tv-fc-truoc"' + (fc.i ? '' : ' disabled') + '>‹ Trước</button>' +
        '<button type="button" class="btn solid tv-fc-lat">Lật thẻ</button>' +
        '<button type="button" class="btn tv-fc-sau"' + (fc.i < n - 1 ? '' : ' disabled') + '>Sau ›</button></div></div>';
  }
  function veThe() {
    var laBo = cheDo === 'bo';
    if (!fc.thuTu) {
      fc.thuTu = (laBo ? boThu() : hien).map(function (_, j) { return j; }); fc.i = 0;
      if (fc.tron) for (var a = fc.thuTu.length - 1; a > 0; a--) { var b = Math.floor(Math.random() * (a + 1)), x = fc.thuTu[a]; fc.thuTu[a] = fc.thuTu[b]; fc.thuTu[b] = x; }
    }
    if (laBo) return veTheBo();
    var w = hien[fcViTri()], n = fc.thuTu.length;
    daXem(w);
    luoi.innerHTML = '<div class="tv-fc">' +
      '<div class="tv-fc-dau"><span class="tv-fc-dem">Thẻ ' + (fc.i + 1) + ' / ' + n + (loc ? ' · ' + esc(nhanTu(w)) : '') + '</span>' +
        '<button type="button" class="tv-fc-tron' + (fc.tron ? ' on' : '') + '" aria-pressed="' + fc.tron + '">🔀 Trộn thẻ</button>' + nutSao(w) + '</div>' +
      '<div class="tv-fc-the" tabindex="0" role="button" aria-label="Lật thẻ"><div class="tv-fc-trong">' +
        '<div class="tv-fc-mat truoc"><span class="hanzi tv-fc-han">' + esc(w.han) + '</span><small>Bấm vào thẻ để lật</small></div>' +
        '<div class="tv-fc-mat sau"><div class="tv-fc-chu"><span class="hanzi">' + esc(w.han) + '</span>' + nutLoa(w.han, true, w.doc) + '</div>' +
          '<div class="tv-fc-py">' + TV.pyHtml(w.py) + '</div><div class="tv-fc-nghia">' + esc(w.nghia) + '</div>' +
          '<div class="tv-the-tag">' + (w.hv ? '<span class="tag gold">Hán Việt: ' + esc(w.hv) + '</span>' : '') + (w.loai ? '<span class="tag">' + esc(w.loai) + '</span>' : '') + '</div>' +
          '<small>Bấm vào thẻ để lật lại</small></div>' +
      '</div></div>' +
      '<div class="tv-fc-nut"><button type="button" class="btn tv-fc-truoc"' + (fc.i ? '' : ' disabled') + '>‹ Trước</button>' +
        '<button type="button" class="btn solid tv-fc-lat">Lật thẻ</button>' +
        '<button type="button" class="btn tv-fc-sau"' + (fc.i < n - 1 ? '' : ' disabled') + '>Sau ›</button></div>' +
      '<p class="tv-fc-phu"><button type="button" class="tv-fc-ct">Xem cụm từ, câu ví dụ, thuận bút ›</button></p>' +
      '</div>';
  }
  function latThe() { var t = luoi.querySelector('.tv-fc-the'); if (t) t.classList.toggle('lat'); }
  function chuyenThe(d) {
    var j = fc.i + d; if (!fc.thuTu || j < 0 || j >= fc.thuTu.length) return;
    fc.i = j; TV.dungDoc(); veThe();
  }
  // Bàn phím ở chế độ thẻ: Space lật · ← → chuyển thẻ (khi không mở bảng chi tiết, không gõ trong ô tìm)
  document.addEventListener('keydown', function (e) {
    if ((cheDo !== 'the' && cheDo !== 'bo') || !luoi.querySelector('.tv-fc') || (hop && hop.classList.contains('on')) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === ' ') { e.preventDefault(); latThe(); }
    else if (e.key === 'ArrowLeft') chuyenThe(-1);
    else if (e.key === 'ArrowRight') chuyenThe(1);
  });
  el.querySelector('.tv-che-do').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && b.dataset.cd !== cheDo) datCheDo(b.dataset.cd); });
  el.querySelectorAll('.tv-che-do button').forEach(function (b) { b.classList.toggle('on', b.dataset.cd === cheDo); b.setAttribute('aria-pressed', b.dataset.cd === cheDo); });

  function chonCap(c) {
    capDang = c; khoang = null;
    el.querySelector('.tv-mr-note').hidden = c !== 'MR';
    el.querySelectorAll('.tv-cap button').forEach(function (b) { b.classList.toggle('on', MOT_KHO ? b.dataset.nhom === nhomDang : b.dataset.cap === c); });
    luoi.innerHTML = '<div class="tv-trong">Đang tải từ vựng…</div>';
    if (loc) { loc = ''; tim.value = ''; }
    taiCap(c).then(function (d) {
      if (MOT_KHO) {
        coMoRong = d.some(function (w) { return nhomCua(w) === 'moRong'; });
        el.querySelectorAll('.tv-cap button').forEach(function (b) {
          var n = d.filter(function (w) { return nhomCua(w) === b.dataset.nhom; }).length;
          b.hidden = !coMoRong; b.textContent = NHOM.filter(function (x) { return x[0] === b.dataset.nhom; })[0][1] + ' · ' + n;
        });
        if (!coMoRong) nhomDang = 'tuVung';
      }
      ds = locNhom(d); veLuoi();
      var mh = /(?:^#|[#&])tu=([^&]+)/.exec(location.hash);
      if (mh) { var ma = decodeURIComponent(mh[1]), u = d.filter(function (x) { return x.ma === ma; })[0]; if (u) denTu(ma, u.han); } })
      .catch(function () { ds = []; luoi.innerHTML = '<div class="tv-trong">Chưa tải được dữ liệu, bạn kiểm tra mạng rồi thử lại nhé.</div>'; });
    if (nutLuyen) nutLuyen.href = ROOT + 'thu-vien/tu-vung/luyen-tap/' + (c === 'MR' ? '#hskMR' : '#hsk' + c);
    var nutNoi = el.querySelector('.tv-noi-chu'); if (nutNoi) nutNoi.href = ROOT + 'thu-vien/tu-vung/noi-chu/?cap=' + c + '&chang=1';
    if (!MOT_KHO) try { history.replaceState(null, '', '#hsk' + c); } catch (e) {}
  }
  function chonNhom(n) {
    if (!KHO[capDang]) return;
    nhomDang = n; ds = locNhom(KHO[capDang]);
    el.querySelectorAll('.tv-cap button').forEach(function (b) { b.classList.toggle('on', b.dataset.nhom === n); b.setAttribute('aria-selected', b.dataset.nhom === n); });
    if (loc) { loc = ''; tim.value = ''; }
    try { history.replaceState(null, '', location.pathname + location.search + (n === 'moRong' ? '#mo-rong' : '')); } catch (e) {}
    if (cheDo === 'bo') datCheDo('luoi');
    else { fc.thuTu = null; veLuoi(); }
  }

  // ---------- Bảng chi tiết một từ ----------
  var hop, viTri = 0;
  function moTu(i) {
    viTri = (i + hien.length) % hien.length; var w = hien[viTri];
    daXem(w);
    if (!hop) {
      hop = document.createElement('div'); hop.className = 'tv-hop';
      document.body.appendChild(hop);
      hop.addEventListener('click', function (e) {
        if (e.target === hop || e.target.closest('.tv-x')) return dong();
        if (e.target.closest('.tv-truoc')) return moTu(viTri - 1);
        if (e.target.closest('.tv-sau')) return moTu(viTri + 1);
        var o = e.target.closest('.tv-but-o');
        if (o && butHienTai[+o.dataset.k]) { butHienTai[+o.dataset.k].animateCharacter(); return; }
        var xem = e.target.closest('button.ctz-xem'); if (xem) { denTu(xem.dataset.ma, xem.dataset.han); return; }
        var m = e.target.closest('.tv-mo-py'); if (m) { m.classList.toggle('hien'); return; }
        var sao = e.target.closest('.tv-sao');
        if (sao && TD) { var w0 = hien[viTri]; TD.datKho(w0, !TD.laKho(w0.ma)); sao.outerHTML = nutSao(w0); veLuoiGiuCho(); return; }
      });
      document.addEventListener('keydown', function (e) {
        if (!hop.classList.contains('on')) return;
        if (e.key === 'Escape') dong(); if (e.key === 'ArrowLeft') moTu(viTri - 1); if (e.key === 'ArrowRight') moTu(viTri + 1);
        var m = e.target.closest && e.target.closest('.tv-mo-py'); if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); m.classList.toggle('hien'); }
      });
    }
    var coCauViet = w.cau.some(function (c) { return c.viet; });
    hop.innerHTML = '<div class="tv-ct">' +
      '<button type="button" class="tv-x" aria-label="Đóng">✕</button>' +
      // Đầu: chữ + loa | pinyin, nghĩa, nhãn
      '<div class="tv-dau">' +
        '<div class="tv-dau-chu"><div class="tv-ct-han hanzi">' + esc(w.han) + '</div>' + nutLoa(w.han, true, w.doc) + '</div>' +
        '<div class="tv-dau-tt"><div class="tv-ct-py">' + TV.pyHtml(w.py) + '</div>' +
          '<div class="tv-ct-nghia">' + esc(w.nghia) + '</div>' +
          '<div class="tv-the-tag">' + (w.hv ? '<span class="tag gold">Hán Việt: ' + esc(w.hv) + '</span>' : '') +
            (w.loai ? '<span class="tag">' + esc(w.loai) + '</span>' : '') + '<span class="tag red">' + esc(tenCap(w.cap || capDang)) + '</span>' + (MOT_KHO && coMoRong && nhomCua(w) === 'moRong' ? '<span class="tag">Từ mở rộng</span>' : '') + '</div>' +
          '<div class="tv-sao-hang">' + nutSao(w) + '</div>' +
        '</div>' +
      '</div>' +
      (coNhiHoa(w.han, w.doc) ? GHI_NHI : '') +
      (w.but ? '<div class="tv-muc tv-muc-but"><span class="tv-nhan">Thuận bút</span>' +
        '<div class="tv-but">' + w.but.split('').map(function (c, k) { return '<button type="button" class="tv-but-o" data-k="' + k + '" data-chu="' + c + '" aria-label="Xem lại thuận bút chữ ' + c + '"><span class="hanzi">' + c + '</span></button>'; }).join('') + '</div></div>' : (MOT_KHO ? '<div class="tv-muc tv-muc-but"><span class="tv-nhan">Thuận bút</span><p class="tv-but-ghi">Các chữ của từ này đã có thuận bút ở từ phía trước trong bài hoặc ở bài trước.</p></div>' : '')) +
      cauTaoHTML(w) +
      (!w.cum.length && !w.cau.length ? '<p class="tv-cho-nd">Cụm kết hợp và câu ví dụ của từ này đang được cô cập nhật 🌱</p>' : '') +
      (w.cum.length ? '<div class="tv-muc"><span class="tv-nhan">Cụm kết hợp</span><ul class="tv-cum">' + w.cum.map(function (c) {
        return '<li>' + ((w.cap || capDang) === '7-9' ? nutLoa(c.han, false).replace('class="tv-loa', 'class="tv-loa chi-file') : nutLoa(c.han, false)) + '<span class="tv-mo-py" tabindex="0"><span class="hanzi">' + esc(c.han) + '</span>' + (c.py ? '<i class="tv-py-an">' + esc(c.py) + '</i>' : '') + '</span></li>'; }).join('') + '</ul></div>' : '') +
      (w.cau.length ? '<div class="tv-muc"><span class="tv-nhan">Câu ví dụ</span><ol class="tv-cau">' + w.cau.map(function (c) {
          return '<li>' + nutLoa(c.han, false, c.doc) + '<div class="tv-mo-py" tabindex="0"><div class="hanzi">' + esc(c.han) + '</div>' + (c.py ? '<div class="tv-cau-py tv-py-an">' + esc(c.py) + '</div>' : '') + (c.viet ? '<div class="tv-cau-viet tv-py-an">' + esc(c.viet) + '</div>' : '') + '</div></li>'; }).join('') + '</ol></div>' +
        (!coNhiHoa(w.han, w.doc) && w.cau.some(function (c) { return coNhiHoa(c.han, c.doc); }) ? GHI_NHI : '') : '') +
      (w.cum.length || w.cau.length ? '<p class="tv-goi-y">👆 Bấm vào cụm từ, câu để xem phiên âm' + (coCauViet ? ' và nghĩa' : '') + (w.but ? ' · bấm ô chữ để xem lại thuận bút' : '') + '</p>' : '') +
      '<div class="tv-dieu-huong"><button type="button" class="tv-truoc">‹ Từ trước</button><span>' + (viTri + 1) + ' / ' + hien.length + '</span><button type="button" class="tv-sau">Từ sau ›</button></div>' +
      '</div>';
    hop.classList.add('on'); document.body.style.overflow = 'hidden';
    if (w.but) veThuanBut();
  }

  // ---------- Thuận bút động (thư viện Hanzi Writer) ----------
  var HW = null, hwCho = [];
  function taiHW(xong) {
    if (window.HanziWriter) return xong();
    hwCho.push(xong); if (HW) return;
    HW = document.createElement('script');
    HW.src = 'https://cdn.jsdelivr.net/npm/hanzi-writer@3.5.0/dist/hanzi-writer.min.js';
    HW.onload = function () { hwCho.splice(0).forEach(function (f) { f(); }); };
    document.head.appendChild(HW);
  }
  var butHienTai = [];
  function veThuanBut() {
    taiHW(function () {
      var o = hop.querySelectorAll('.tv-but-o'); butHienTai = [];
      if (typeof HanziWriter === 'undefined') return;   // mạng chặn thư viện: giữ chữ tĩnh
      o.forEach(function (box) {
        box.innerHTML = '';
        var wr = HanziWriter.create(box, box.dataset.chu, {
          width: box.clientWidth || 64, height: box.clientWidth || 64, padding: 3, showOutline: true, strokeAnimationSpeed: 1, delayBetweenStrokes: 220,
          strokeColor: '#0b5a2a', radicalColor: '#b31916', outlineColor: '#e8e1cf', drawingColor: '#0b5a2a',
          onLoadCharDataError: function () { box.innerHTML = '<span class="hanzi">' + box.dataset.chu + '</span>'; }
        });
        butHienTai.push(wr);
      });
      chayLanLuot();
    });
  }
  function chayLanLuot() {
    var i = 0;
    (function tiep() { if (i < butHienTai.length) butHienTai[i++].animateCharacter({ onComplete: tiep }); })();
  }
  function veLuoiGiuCho() { var n = soHien; veLuoi(true); soHien = n; }
  function dong() { hop.classList.remove('on'); document.body.style.overflow = ''; TV.dungDoc(); }

  // ---------- Sự kiện ----------
  document.addEventListener('click', function (e) {
    if (e.target.closest('.tv-loa')) return;   // nút loa: tu-vung-chung.js đã phát âm
    var t = e.target.closest('.tv-the'); if (t && el.contains(t)) moTu(+t.dataset.i);
    var c = e.target.closest('.tv-cap button'); if (c && el.contains(c)) { if (c.dataset.nhom) chonNhom(c.dataset.nhom); else chonCap(c.dataset.cap); }
  }, true);
  el.addEventListener('keydown', function (e) { var t = e.target.closest('.tv-the'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); moTu(+t.dataset.i); } });
  tim.addEventListener('input', function () { loc = tim.value; veLuoi(); });

  var hashDau = location.hash;                                // nhớ đường dẫn lúc mở trang (chonCap sẽ đổi địa chỉ thành #hsk…)
  var h = (location.hash.match(/hsk([\dMR-]+)/) || [])[1];
  chonCap(CAP.indexOf(h) >= 0 ? h : CAP[0]);
  if (MOT_KHO) TV.taiCap(CAP[0]).then(function () {
    var nb = el.querySelector('.tv-che-do [data-cd="bo"]'); if (!nb || !boThu().length) return;
    nb.hidden = false; el.querySelector('.tv-che-do').hidden = false;      // Chỉ còn hai cách xem: Danh sách · Thẻ bộ thủ (đã bỏ thẻ lật từng từ, cô chốt 14/11/2026)
    if (/(^#|[#&])bo\b/.test(hashDau)) datCheDo('bo');
  });
})();
