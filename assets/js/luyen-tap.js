/* =========================================================
   LUYỆN TỪ VỰNG — Tiếng Trung Diệu Kỳ
   Thanh điều khiển 3 ô ngang nhau: Chặng · Dạng bài · Pinyin. Đổi ô nào bài tự bắt đầu lại.
   Dạng bài: Chọn chữ Hán · Nghe chọn từ · Chọn pinyin · Ghép cặp · Ghép cụm từ · Điền từ vào câu · Sắp xếp câu ·
   Xếp câu theo nghĩa · Hỏi – đáp · Ghép bộ thủ · Gõ chữ Hán · Trộn tất cả.
   Bài học còn có câu ĐẶC BIỆT (không phải một từ): câu ngữ pháp (laNP, lấy từ nguPhap của bài), cặp hỏi – đáp (laHD, hoiDap của bài),
   chữ ghép (laBo), nhóm ghép cặp (laGhep). Không ghi tiến độ Leitner / từ khó cho câu đặc biệt.
   Chặng đặc biệt: 🧠 Ôn thông minh (từ hay sai, lâu chưa ôn) · 🎲 Ngẫu nhiên (từ chưa thuộc).
   Dữ liệu + phát âm: tu-vung-chung.js · Tiến độ + từ khó: tien-do.js (nhúng cả hai TRƯỚC file này).
   Thêm dạng bài trắc nghiệm mới: thêm một mục vào DANG theo khuôn de/hoi/dap/giai, thêm tên vào DANG_DS và TI_LE.
   ========================================================= */
(function () {
  var TV = window.QM_TV, TD = window.QM_TIENDO, el = document.getElementById('luyen-tap');
  // Chế độ BÀI HỌC (trang Bài tập của Chương trình HSK): trang đặt window.QM_BAI_TAP = { ma: 'bai1-bai-tap', ten: 'Bài 1', tang: 'so' }
  // và nạp kho riêng của bài qua tu-vung-chung.js (QM_CAP = ['BAI'], QM_TEP). Không đặt thì chạy như Thư viện.
  var BAI = window.QM_BAI_TAP || null;
  // Kiểu LƯỢT NHANH (Ôn tập từ vựng, Test đầu giờ): QM_BAI_TAP.nhanh = { soCau: 10, phut: 8 }; QM_BAI_TAP.chang = số chặng (Ôn tập).
  // Kho từ của bài trước (để lấy đáp án nhiễu trong phạm vi đã học) nạp qua QM_TEP.TRUOC.
  var NHANH = BAI && BAI.nhanh ? BAI.nhanh : null;
  // Kiểu NHÚNG (trang 顶石中文, hoc-rieng.js): window.QM_LT_NHUNG = { cap, ma, nghe: có dùng dạng cần giọng đọc không, dinh: thanh ghim trên đầu }
  var NHUNG = window.QM_LT_NHUNG || null, KHONG_NGHE = !!NHUNG && !NHUNG.nghe;
  if (!TV || !TD || !el) return;
  var esc = TV.esc, CHANG = window.QM_CHANG || 20;
  var CAP = TV.CAP;                                         // HSK 1 … 7-9, Mở rộng
  var SO_CAP = ['1', '2', '3'];                             // sơ cấp: mặc định hiện pinyin ở đề bài
  var ON_TM = -2, NGAU = -1;                                // giá trị ô Chặng cho Ôn thông minh / Ngẫu nhiên

  // ---------- Tiện ích ----------
  function tron(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // Tách nghĩa thành các cụm nghĩa: bỏ phần ghi chú trong ngoặc, cắt theo dấu phẩy / chấm phẩy / số ①②…
  function cumNghia(w) {
    if (w._cn) return w._cn;
    var t = String(w.nghia || '').toLowerCase().replace(/\([^)]*\)|（[^）]*）|\[[^\]]*\]/g, ' ');
    var ds = t.split(/[,;，；/]|[\u2460-\u2473]|\bvà\b/).map(function (x) { return gonNghia(x); }).filter(function (x) { return x.length >= 2; });
    return (w._cn = ds.length ? ds : [gonNghia(t)]);
  }
  function gonNghia(s) { return String(s).normalize('NFC').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim(); }   // GIỮ dấu tiếng Việt: "chờ" ≠ "chỗ", "đại sư" ≠ "đại sứ"
  // Hai từ trùng nghĩa nếu có chung ít nhất một cụm nghĩa (北 "phương bắc" và 北边 "phía bắc, phương bắc")
  function trungNghia(a, b) { var cb = cumNghia(b); return cumNghia(a).some(function (x) { return cb.indexOf(x) >= 0; }); }
  // "Gần nghĩa" (chặt hơn trungNghia, CHỈ để chọn đáp án nhiễu): chữ này nằm trong chữ kia (做 / 做饭, 国 / 中国, 请 / 请问) hoặc một cụm nghĩa chứa trọn cụm nghĩa kia ("đi làm" ⊃ "làm", "anh ấy" ⊃ "anh")
  function ganNghia(a, b) {
    if (trungNghia(a, b) || (a.han && b.han && (a.han.indexOf(b.han) >= 0 || b.han.indexOf(a.han) >= 0))) return true;
    var ca = cumNghia(a), cb = cumNghia(b);
    return ca.some(function (x) { return cb.some(function (y) { return (' ' + x + ' ').indexOf(' ' + y + ' ') >= 0 || (' ' + y + ' ').indexOf(' ' + x + ' ') >= 0; }); });
  }
  // 3 đáp án nhiễu: cùng cấp, ưu tiên cùng từ loại; không trùng chữ, không trùng nghĩa chính
  function loaiChinh(w) {                                    // "đại từ / danh từ tập hợp" → nhóm "danh"; đại từ và danh từ cùng đứng được ở vị trí chủ ngữ, tân ngữ
    var l = String(w.loai || '').split(/[\/,;(]/)[0].trim().toLowerCase();
    return /^(đại từ|danh từ)/.test(l) ? 'danh' : l;
  }
  // khacLoai = true (dạng Điền từ): nhiễu phải KHÁC từ loại, vì cùng từ loại thì điền vào chỗ trống cũng hợp ngữ pháp (我 / 你 / 我们)
  function dapAnNhieu(w, kho, khacLoai, loc) {
    var hop = kho.filter(function (x) { return x.ma !== w.ma && x.han !== w.han && x.nghia && !ganNghia(x, w) && (!loc || loc(x)); });   // loại từ có chung nghĩa (北 / 北边)
    var lw = loaiChinh(w);
    var cung = tron(hop.filter(function (x) { return lw && loaiChinh(x) === lw; })), khac = tron(hop.filter(function (x) { return !(lw && loaiChinh(x) === lw); }));
    if (khacLoai && lw) { var t = cung; cung = khac; khac = (loc || khac.length >= 3) ? [] : t; }   // Điền từ ở bài học (có loc): không lùi về cùng từ loại — cùng loại thì điền được
    var chon = [], daCo = {};
    cung.concat(khac).some(function (x) {
      if (daCo[x.han] || chon.some(function (y) { return ganNghia(x, y); })) return false;
      daCo[x.han] = 1; chon.push(x); return chon.length === 3;
    });
    return chon;
  }

  // Nhiễu cho câu ngữ pháp (Điền) và Ghép cụm từ: chỉ lấy loại từ KHÔNG đứng được ở chỗ trống đó (chặt hơn luật "khác từ loại"):
  // D danh/đại từ · P phó từ · T trợ từ · V động từ · A tính từ. Không bao giờ dùng 们 (ghép sau đại từ thành từ đúng), 不 / 没 (đứng trước gần như mọi ĐT, TT).
  var KHONG_NHIEU = ['们', '不', '没', '没有'];
  var DAI_TU_NGUOI = ['我', '你', '您', '他', '她', '它', '我们', '你们', '他们', '她们', '大家'], DAI_TU_HOI = ['什么', '谁', '哪', '哪儿', '哪里', '怎么', '几', '多少'], CHI_THI = ['这', '那', '哪'];
  function lopTu(x) { var l = loaiChinh(x); return l === 'danh' ? 'D' : l === 'phó từ' ? 'P' : l === 'trợ từ' ? 'T' : l === 'động từ' ? 'V' : l === 'tính từ' ? 'A' : ''; }
  function chonNhieu(kho, lops, tru, hop) {
    var kq = [], daCo = {};
    tron(kho).forEach(function (x) {
      if (daCo[x.han] || KHONG_NHIEU.indexOf(x.han) >= 0 || (tru || []).indexOf(x.han) >= 0 || !x.nghia || lops.indexOf(lopTu(x)) < 0 || (hop && !hop(x))) return;
      daCo[x.han] = 1; kq.push(x);
    });
    return kq;
  }
  function dacBiet(w) { return !!(w && (w.laBo || w.laGhep || w.laNP || w.laHD)); }

  // ---------- Khung trang ----------
  el.innerHTML =
    '<div class="tv-cap lt-cap" role="tablist">' + CAP.map(function (c) {
      return '<button type="button" role="tab" data-cap="' + c + '"' + (c === 'MR' ? ' class="tv-cap-mr"' : '') + '>' + TV.tenCap(c) + '</button>'; }).join('') +
      '<button type="button" role="tab" data-cap="KHO" class="lt-cap-kho">⭐ Từ khó <span class="lt-so-kho"></span></button>' +
      '<button type="button" role="tab" data-cap="LOI" class="lt-cap-kho">📕 Sổ lỗi <span class="lt-so-loi"></span></button></div>' +
    (BAI ? '<div class="lt-hs"><label>Họ tên đầy đủ<input type="text" class="lt-hs-ten" autocomplete="name" placeholder="VD: Nguyễn Văn An"></label>' +
      '<label>Lớp<input type="text" class="lt-hs-lop" placeholder="VD: HSK1-K3"></label>' +
      '<p class="lt-hs-ghi">' + (BAI.onTap ? 'Bài làm từng câu được gửi về cho cô giáo để theo dõi và cải tiến bài học. Phần này không xếp hạng.' : 'Điền để lưu điểm lên Bảng xếp hạng. Không điền vẫn làm bài được, chỉ là không lưu điểm.') + '</p></div>' : '') +
    '<div class="lt-thanh" id="lt-thanh">' +
      (BAI ? '<label class="lt-o lt-o-bo" hidden><span class="lt-o-nhan">Bộ câu hỏi</span><select class="lt-chon-bo" aria-label="Chọn bộ câu hỏi"></select></label>' : '') +
      '<label class="lt-o"><span class="lt-o-nhan">Chặng</span><select class="lt-chon-chang" aria-label="Chọn chặng"></select></label>' +
      '<label class="lt-o"><span class="lt-o-nhan">Dạng bài</span><select class="lt-chon-dang" aria-label="Chọn dạng bài"></select></label>' +
      '<button type="button" class="lt-o lt-o-py" aria-pressed="true" title="Hiện / ẩn pinyin ở đề bài"><span class="lt-o-nhan">Pinyin</span><b class="lt-py-tt"></b></button>' +
    '</div>' +
    '<div class="lt-tong"></div>' +
    '<div class="lt-bai" aria-live="polite"><div class="tv-trong">Đang tải từ vựng…</div></div>';
  var thanh = el.querySelector('.lt-thanh'), selChang = el.querySelector('.lt-chon-chang'), selDang = el.querySelector('.lt-chon-dang'),
      nutPy = el.querySelector('.lt-o-py'), khuTong = el.querySelector('.lt-tong'), khuBai = el.querySelector('.lt-bai');

  var S = { cap: '1', chang: 0, dang: 'tron', pinyin: true, kho: [], ds: [], bo: 'tongHop' };
  // 3 BỘ CÂU HỎI (cô chốt 14/11/2026): Kiến thức chung · Nội dung mở rộng · Tổng hợp. Nhãn có sẵn trên từng từ (w.nhom = 'moRong' | khác).
  // Ngữ pháp, hỏi – đáp, hội thoại, chữ ghép, ôn bài cũ thuộc Kiến thức chung; bộ Mở rộng chỉ hỏi từ mở rộng. Hoàn thành phần luyện tập = Kiến thức chung hoặc Tổng hợp.
  function nhomTu(w) { return w && w.nhom === 'moRong' ? 'moRong' : 'chung'; }
  var GOC = null;
  if (BAI) {
    el.querySelector('.lt-cap').hidden = true;
    var oTen = el.querySelector('.lt-hs-ten'), oLop = el.querySelector('.lt-hs-lop');
    try { var hs = JSON.parse(localStorage.getItem('qmhy:hoSo') || '{}'); oTen.value = hs.hoTen || ''; oLop.value = hs.lop || ''; } catch (e) {}
    if (window.QM_NK) QM_NK.khach({ hoTen: oTen.value, lop: oLop.value });
    [oTen, oLop].forEach(function (o) { o.addEventListener('change', function () { if (window.QM_NK) QM_NK.khach({ hoTen: oTen.value, lop: oLop.value });
      try { localStorage.setItem('qmhy:hoSo', JSON.stringify({ hoTen: oTen.value.trim(), lop: oLop.value.trim() })); } catch (e) {}
    }); });
  }
  var daTuongTac = false;                                   // lần mở trang đầu: không tự cuộn
  function demKho() { var n = TD.dsKho().length; el.querySelector('.lt-so-kho').textContent = n ? '(' + n + ')' : ''; var m = TD.dsLoi ? TD.dsLoi().length : 0; var o = el.querySelector('.lt-so-loi'); if (o) o.textContent = m ? '(' + m + ')' : ''; }
  function laKhoLoi(c) { return c === 'KHO' || c === 'LOI'; }
  var LOC_BAI = '';                                          // Sổ lỗi: lọc theo bài ('' = tất cả)

  // ---------- Cấp ----------
  var GHEP_BAI = [], BO_THU = {};                            // chữ ghép + bộ thủ của bài (chế độ bài học)
  var NP_BAI = [], HD_BAI = [], CAU_KHO = [], CAU_THEO_TU = {}, PHAM_VI = null;                              // câu ngữ pháp (mỗi ý ngữ pháp một nhóm câu) · cặp hỏi – đáp của bài
  var TU_DIEN = {};                                          // chuỗi đã là từ / cụm / có trong câu: dùng loại nhiễu của Ghép cụm từ
  var CT = { chu: {}, tp: {} };                              // cấu tạo chữ HSK 1–3 (Thư viện), dùng chung với trang tra cứu
  TV.taiCauTao().then(function (d) { CT = d; });
  function chonCap(c) {
    S.cap = c; S.pinyin = laKhoLoi(c) || c === 'BAI' || SO_CAP.indexOf(c) >= 0;
    el.querySelectorAll('.lt-cap button').forEach(function (b) { b.classList.toggle('on', b.dataset.cap === c); });
    khuBai.innerHTML = '<div class="tv-trong">Đang tải từ vựng…</div>'; khuTong.innerHTML = '';
    if (!BAI && !NHUNG) try { history.replaceState(null, '', c === 'KHO' ? '#tu-kho' : c === 'LOI' ? '#so-loi' : '#hsk' + c); } catch (e) {}
    var coTruoc = BAI && (window.QM_TEP || {}).TRUOC;
    var hsk = BAI ? ['1', '2', '3'].map(function (x) { return TV.taiCap(x).catch(function () { return []; }); }) : [];
    var tai = c === 'KHO' ? taiTuKho() : c === 'LOI' ? taiSoLoi() : Promise.all([TV.taiCap(c), coTruoc ? TV.taiCap('TRUOC').catch(function () { return []; }) : []].concat(hsk)).then(function (kq) {
      var d = kq[0], truoc = kq[1];
      if (BAI) { TU_DIEN = {}; kq.slice(2).forEach(function (ds) { ds.forEach(function (w) { TU_DIEN[w.han] = 1; }); }); CUM_CACHE = {}; }
      if (!BAI) return { kho: d, ds: d };
      var raw = (TV.DL || {})[c] || {}, rawT = (TV.DL || {}).TRUOC || {};   // dữ liệu riêng của bài: chữ ghép, bộ thủ, chặng
      BO_THU = {};
      (rawT.boThu || []).concat(raw.boThu || []).forEach(function (b) { BO_THU[b.boThu] = b; });
      [rawT.thanhPhan, raw.thanhPhan].forEach(function (tp) { Object.keys(tp || {}).forEach(function (k) { if (!BO_THU[k]) BO_THU[k] = tp[k]; }); });
      GHEP_BAI = raw.ghepChu || [];
      var ds = d, kho = truoc.concat(d);
      kho.forEach(function (w) { TU_DIEN[w.han] = 1; (w.cum || []).forEach(function (x) { TU_DIEN[x.han] = 1; }); });
      // Kho câu luyện (cauLuyen) của bài này + các bài trước: thêm câu cho Điền từ, Sắp xếp, Xếp theo nghĩa; câu gắn "np" vào nhóm ngữ pháp
      var cauC = function (c) { return { han: c.han, py: c.py || '', viet: c.viet || '', doc: c.doc || '', tu: c.tu || [], np: c.np || '' }; };
      CAU_KHO = (raw.cauLuyen || []).map(cauC).concat((rawT.cauLuyen || []).map(cauC));
      CAU_THEO_TU = {}; CAU_KHO.forEach(function (c) { c.tu.forEach(function (h) { (CAU_THEO_TU[h] = CAU_THEO_TU[h] || []).push(c); }); });
      PHAM_VI = null;
      NP_BAI = BAI.chang ? [] : docNguPhap(raw.nguPhap || [], kho, (raw.cauLuyen || []).map(cauC));      // Ôn tập từng chặng: chưa hỏi ngữ pháp
      HD_BAI = docHoiDap((raw.hoiDap || []).concat(hdTuHoiThoai(raw.hoiThoai || [])), raw.chang || []);
      if (BAI.chang && raw.chang) {                          // Ôn tập: chỉ hỏi từ của chặng; nhiễu lấy từ bài trước + các chặng tới chặng này
        var ch = raw.chang[BAI.chang - 1] || { tu: [] }, daHoc = {};
        raw.chang.slice(0, BAI.chang).forEach(function (x) { x.tu.forEach(function (h) { daHoc[h] = 1; }); });
        ds = d.filter(function (w) { return ch.tu.indexOf(w.han) >= 0; });
        kho = truoc.concat(d.filter(function (w) { return daHoc[w.han]; }));
        GHEP_BAI = GHEP_BAI.filter(function (g) { return (ch.ghepChu || []).indexOf(g.chu) >= 0; });
        HD_BAI = HD_BAI.filter(function (h) { return h.chang && h.chang <= BAI.chang; });   // hỏi – đáp gắn chặng: chỉ lấy tới chặng đang ôn
        PHAM_VI = {};                                          // câu trong kho chỉ dùng khi mọi chữ đã học tới chặng này (hoặc là tên nhân vật)
        kho.forEach(function (w) { Array.from(w.han).forEach(function (c) { PHAM_VI[c] = 1; }); });
        (raw.tenRieng || []).concat(rawT.tenRieng || []).forEach(function (t) { Array.from(t).forEach(function (c) { PHAM_VI[c] = 1; }); });
      }
      return { kho: kho, ds: ds };
    });
    tai.then(function (r) {
      if (S.cap !== c) return;
      S.kho = r.kho; S.ds = r.ds;
      GOC = BAI ? { ds: r.ds, np: NP_BAI, hd: HD_BAI, ghep: GHEP_BAI } : null; S.bo = 'tongHop'; apDungBo();
      // mở sẵn chặng đầu tiên chưa thuộc hết
      S.chang = 0;
      for (var i = 0; i * CHANG < S.ds.length; i++) { if (TD.dem(S.ds.slice(i * CHANG, (i + 1) * CHANG)).thuoc < Math.min(CHANG, S.ds.length - i * CHANG)) { S.chang = i; break; } }
      veThanh(); batDau(); if (daTuongTac) giuTrongManHinh();
    }).catch(function () { khuBai.innerHTML = '<div class="tv-trong">Chưa tải được dữ liệu, bạn kiểm tra mạng rồi thử lại nhé.</div>'; });
  }
  function apDungBo() {
    if (!GOC) return;
    var chung = GOC.ds.filter(function (w) { return nhomTu(w) === 'chung'; }), mr = GOC.ds.filter(function (w) { return nhomTu(w) === 'moRong'; });
    if (!chung.length || !mr.length) S.bo = 'tongHop';       // bài / chặng chỉ có một nhóm: không chia bộ
    if (S.bo === 'chung') { S.ds = chung; NP_BAI = GOC.np; HD_BAI = GOC.hd; GHEP_BAI = GOC.ghep; }
    else if (S.bo === 'moRong') { S.ds = mr; NP_BAI = []; HD_BAI = []; GHEP_BAI = []; }
    else { S.ds = GOC.ds; NP_BAI = GOC.np; HD_BAI = GOC.hd; GHEP_BAI = GOC.ghep; }
    var o = el.querySelector('.lt-o-bo'); if (!o) return;
    var coCa = chung.length && mr.length;
    o.hidden = !coCa;
    if (coCa) {
      var sel = o.querySelector('select');
      sel.innerHTML = '<option value="tongHop">🔀 Tổng hợp · ' + GOC.ds.length + ' từ</option><option value="chung">🧱 Kiến thức chung · ' + chung.length + ' từ</option><option value="moRong">🌱 Nội dung mở rộng · ' + mr.length + ' từ</option>';
      sel.value = S.bo;
    }
  }
  // Câu ví dụ ngữ pháp → câu đặc biệt laNP. Mỗi điểm ngữ pháp là một nhóm; mỗi lượt bốc 1 câu của nhóm.
  // Điền từ: đục đúng thành phần trọng tâm (ô "codinh" / "pho" trong phần tách màu) khi nó là một từ đã học; Sắp xếp: tách khối như câu từ vựng.
  function docNguPhap(np, kho, khoCau) {
    var theoHan = {}, CAU_TU = {}; kho.forEach(function (w) { if (!theoHan[w.han]) theoHan[w.han] = w; (w.cau || []).forEach(function (c) { CAU_TU[c.han] = 1; }); });
    var nhom = [];
    np.forEach(function (p) {
      var cau = [];                                          // mỗi ĐIỂM ngữ pháp một nhóm (gồm câu của mọi ý); mỗi lượt bốc 1 câu
      (p.y || []).forEach(function (y, yi) {
        (y.viDu || []).forEach(function (v, vi) {
          var c = { han: v[0], py: v[1] || '', viet: v[2] || '', doc: '' }, m = { laNP: true, ma: 'np:' + p.id + ':' + yi + ':' + vi, han: c.han, cau: c,
            np: p.ten, dapAnText: c.han, dang: [] };
          var vt = 0, dien = null;
          (v[3] || []).forEach(function (t) {
            var tu = theoHan[t[0]];
            if (!dien && tu && (t[1] === 'codinh' || t[1] === 'pho') && c.han.indexOf(t[0], vt) === vt) dien = { cau: c, tu: tu, viTri: vt };
            vt += t[0].length;
          });
          if (dien) {                                       // nhiễu theo vị trí: thay TT/ĐT/PT bằng trợ từ, thay trợ từ bằng phó từ, thay đại từ bằng phó/trợ từ
            var la = lopTu(dien.tu), lops = la === 'T' ? ['P'] : la === 'D' ? ['P', 'T'] : la === 'P' || la === 'V' || la === 'A' ? ['T'] : [];
            dien.nhieuDs = chonNhieu(kho, lops, [dien.tu.han], function (x) { return !trungNghia(x, dien.tu); });
            if (dien.nhieuDs.length >= 2) { m.dien = dien; m.dang.push('dien'); }
          }
          var X = tachKhoi(c); if (X) { X.cau = c; m.xep = X; m.dang.push('xep'); }   // 29/10/2026: bỏ dạng Xếp câu theo nghĩa (đề không có nghĩa tiếng Việt)
          if (m.dang.length) cau.push(m);
        });
      });
      // câu trong kho câu luyện gắn điểm này: Điền từ đục từ trọng tâm của công thức (ô "codinh" / "pho": 的, 吗, 这 / 那 / 哪, 太, 还, 想, 是, 不, 也…)
      var trongTam = [];
      (p.congThuc || []).forEach(function (dong) { dong.forEach(function (o) { if (o[1] === 'codinh' || o[1] === 'pho') String(o[0]).split(/[\s\/·…+]+/).forEach(function (t) { if (theoHan[t] && trongTam.indexOf(t) < 0) trongTam.push(t); }); }); });
      (khoCau || []).filter(function (c) { return c.np === p.id; }).forEach(function (c, vi) {
        var m = { laNP: true, ma: 'np:' + p.id + ':kho' + vi, han: c.han, cau: c, np: p.ten, dapAnText: c.han, dang: [] };
        var tt = trongTam.filter(function (t) { return c.han.indexOf(t) >= 0; })[0];
        if (tt) {
          var dien = { cau: c, tu: theoHan[tt], viTri: c.han.indexOf(tt) }, la = lopTu(dien.tu), lops = la === 'T' ? ['P'] : la === 'D' ? ['P', 'T'] : la === 'P' || la === 'V' || la === 'A' ? ['T'] : [];
          dien.nhieuDs = chonNhieu(kho, lops, [tt], function (x) { return !trungNghia(x, dien.tu); });
          if (dien.nhieuDs.length >= 2) { m.dien = dien; m.dang.push('dien'); }
        }
        var X = tachKhoi(c); if (X && X.ep <= 1) { X.cau = c; m.xep = X; m.dang.push('xep'); }   // 29/10/2026: bỏ dạng Xếp câu theo nghĩa (đề không có nghĩa tiếng Việt)
        if (m.dang.length) cau.push(m);
      });
      var khac = cau.filter(function (m) { return !CAU_TU[m.han]; });   // ưu tiên câu không trùng câu ví dụ từ vựng (tránh gặp một câu hai lần trong lượt)
      var chon = khac.length ? khac : cau; chon.forEach(function (m) { m.nhom = nhom.length; });
      if (cau.length) nhom.push(chon);
    });
    return nhom;
  }
  // Hỏi – đáp (hoiDap của bài): { hoi: [chữ Hán, pinyin, nghĩa], dap: [...], nhieu: [[...], [...], [...]], chang: "1" | "3.1" … }
  function docHoiDap(hd, chang) {
    var daCo = {};
    hd = hd.filter(function (h) { if (daCo[h.hoi[0]]) return false; daCo[h.hoi[0]] = 1; return true; });
    return hd.map(function (h, i) {
      var vt = -1; chang.forEach(function (x, j) { if (String(x.so) === String(h.chang)) vt = j + 1; });
      var cau = function (a) { return { han: a[0], py: a[1] || '', viet: a[2] || '', doc: a[3] || '' }; };
      return { laHD: true, ma: 'hd:' + i, han: h.hoi[0], hoi: cau(h.hoi), dap: cau(h.dap), nhieu: (h.nhieu || []).map(cau), chang: vt > 0 ? vt : 0, dapAnText: h.dap[0] };
    }).filter(function (h) { return h.nhieu.length >= 2; });
  }
  // Hội thoại của bài (hoiThoai): mỗi lượt đáp có câu nhiễu → một câu Hỏi – đáp (nghe lượt trước, chọn lượt đáp)
  function hdTuHoiThoai(ht) {
    var kq = [];
    ht.forEach(function (h) { Object.keys(h.nhieu || {}).forEach(function (k) {
      var a = h.luot[+k - 1], b = h.luot[+k]; if (!a || !b) return;
      var c = function (x) { return [x.han, x.py || '', x.viet || '', x.doc || '']; };
      kq.push({ hoi: c(a), dap: c(b), nhieu: h.nhieu[k].map(c), chang: h.chang, hoiThoai: h.ten });
    }); });
    return kq;
  }
  function trongPhamVi(c) { if (!PHAM_VI) return true; return Array.from(c.han).every(function (x) { return !/[\u3400-\u9fff]/.test(x) || PHAM_VI[x]; }); }
  // Điền từ (câu từ vựng + câu kho): nhiễu khác nhóm từ loại (quy chuẩn 06) VÀ phải chắc chắn không điền được vào chỗ trống.
  // SIẾT 15/11/2026 (cô yêu cầu mỗi câu trắc nghiệm chỉ một đáp án đúng): chỉ giữ chữ nhiễu mà câu ghép ra KHÔNG nói được; bỏ mọi chữ có thể hợp lý:
  //  · tính từ: bỏ hết (老师好, 学好, 好朋友, 好吗 … đứng được hầu như mọi chỗ)
  //  · động từ: chỉ lấy 吃 喝 坐 进 và chỉ khi sau nó còn từ khác (吃学生 vô nghĩa); bỏ ĐT đứng cuối cụm (他没有坐 · 我去喝), trước 吗 / 的
  //    (các ĐT 想 去 有 是 说 请 叫 问 认识 见… ghép được với người, nơi chốn: 想妈妈, 去中国, 有学生是越南人)
  //  · danh / đại từ: bỏ khi đứng đầu câu (chủ ngữ), sau ĐT (tân ngữ), sau danh từ, sau 的 / tính từ, trước danh từ hoặc 的; sau 很 / 太 chỉ lấy đại từ người
  //  · phó từ: bỏ khi sau nó là ĐT, TT, phó từ (也 + ĐT điền được); 还 + danh từ (huán); sau đại từ cuối câu (我也。)
  //  · trợ từ: 吗 chỉ nhiễu khi chỗ trống không sát dấu ？; 的 chỉ nhiễu sau phó từ / trợ từ / đầu câu; 们 chỉ nhiễu khi bên trái không phải người
  //  · từ chưa phân lớp (喂, 没关系, 不客气) và từ nhiều lớp mà một lớp trùng đáp án (工作 = danh từ / động từ): bỏ
  var DONG_AN_TOAN = ['吃', '喝', '坐', '进'], NGUOI_BEN_TRAI = DAI_TU_NGUOI.concat(['老师', '学生', '同学', '朋友', '男朋友', '女朋友', '爸爸', '妈妈', '爷爷', '奶奶', '姥姥', '姥爷', '哥哥', '姐姐', '弟弟', '妹妹', '男人', '女人', '男生', '女生', '人']);
  function hopLyDien(cau, w) {
    if (!BAI) return null;
    var h = cau.han, i = h.indexOf(w.han), traiTho = h.slice(0, i), trai = traiTho.replace(/[，。？！、：\s]+$/, ''), phai = h.slice(i + w.han.length);
    var theoHan = {}; S.kho.forEach(function (x) { if (!theoHan[x.han]) theoHan[x.han] = x; });
    var dauCau = !trai || /[，。？！：、]\s*$/.test(traiTho);
    var tuTrai = null, tuPhai = null;
    if (!dauCau) for (var L0 = Math.min(4, trai.length); L0 > 0 && !tuTrai; L0--) tuTrai = theoHan[trai.slice(-L0)] || null;
    for (var R0 = Math.min(4, phai.length); R0 > 0 && !tuPhai; R0--) tuPhai = theoHan[phai.slice(0, R0)] || null;
    var motMinh = !phai || /^[，。！？、：]/.test(phai), hoi = /[？?]/.test(h), phaiLa = !!phai && !tuPhai && !motMinh;   // phaiLa: bên phải là chữ chưa học (学, 一个, tên riêng…): không chắc nó là ĐT hay TT
    var dapL = lopsCua(w); if (!dapL.length && lopTu(w)) dapL = [lopTu(w)];
    var lt = tuTrai ? lopsCua(tuTrai) : [], rt = tuPhai ? lopsCua(tuPhai) : [];
    var Lc = function (c) { return lt.indexOf(c) >= 0; }, Rc = function (c) { return rt.indexOf(c) >= 0; }, traiHan = tuTrai ? tuTrai.han : '';
    return function (x) {
      if (KHONG_NHIEU.indexOf(x.han) >= 0) return false;
      var cx = lopsCua(x);
      if (!cx.length) return false;                           // chưa phân lớp (喂, 没关系, 不客气…)
      var has = function (c) { return cx.indexOf(c) >= 0; };
      if (dapL.some(has)) return false;                       // trùng một lớp với đáp án (kể cả từ nhiều lớp như 工作): điền được
      if (motMinh && dauCau) return cx.length === 1 && (cx[0] === 'P' || cx[0] === 'T') && !(cx[0] === 'T' && x.han === '吗' && hoi);   // chỗ trống là cả một vế / lượt đáp (＿，妈妈！ · B：＿！)
      if (has('A')) return false;
      if (has('V')) {
        if (cx.length > 1 || DONG_AN_TOAN.indexOf(x.han) < 0 || motMinh || phaiLa || Rc('T') || Rc('A') || Rc('P')) return false;   // 吃很好 nói được
      }
      if (has('D')) {
        if (dauCau || Lc('V') || Lc('D') || Lc('A') || Lc('T') || Rc('D') || Rc('T') || (!tuTrai && trai)) return false;   // bên trái là chữ lạ (tên riêng…): không chắc
        if (Lc('P') && ['很', '太'].indexOf(traiHan) >= 0 && DAI_TU_NGUOI.indexOf(x.han) < 0) return false;                  // 很男人, 很中国, 很学生, 很家 nói được: sau 很 / 太 chỉ lấy đại từ người (很你 không nói)
        if (Lc('P') && traiHan === '还' && DAI_TU_NGUOI.indexOf(x.han) >= 0) return false;                                   // 还你 (trả lại bạn)
      }
      if (has('P')) {
        if (cx.length > 1 || phaiLa || Rc('V') || Rc('A') || Rc('P')) return false;     // 他们也学中文 (学 chưa học vẫn là ĐT)
        if (Rc('D') && (['很', '太', '还'].indexOf(x.han) >= 0)) return false;
        if (x.han === '还' && Lc('V')) return false;                  // 想还, 去还 (huán)
        if (Lc('P') && ['很', '太'].indexOf(traiHan) < 0) return false;
        if (x.han === '也' && motMinh && Lc('D')) return false;
      }
      if (has('T')) {
        if (x.han === '吗' && motMinh && hoi) return false;
        if (x.han === '的' && !(dauCau || Lc('P') || Lc('T'))) return false;
        if (x.han === '们' && ((tuTrai && NGUOI_BEN_TRAI.indexOf(traiHan) >= 0) || (!tuTrai && trai))) return false;
      }
      var g = [trai ? trai.slice(-1) + x.han : '', phai ? x.han + phai.charAt(0) : '', tuTrai ? tuTrai.han + x.han : '', tuPhai ? x.han + tuPhai.han : ''];
      return !g.some(function (s) { return s && TU_DIEN[s]; });
    };
  }
  // Ôn bài cũ (Bài tập, lượt Trộn tất cả): thêm tối đa 6 từ của các bài trước — ưu tiên ⭐ từ khó, từ đang yếu (hộp thấp), rồi từ lâu chưa luyện
  var ON_VONG_TOI_DA = 6, B_ON_VONG = {};
  function onBaiCu() {
    var cua = {}; S.ds.forEach(function (w) { cua[w.han] = 1; });
    var cu = S.kho.filter(function (w) { return !cua[w.han] && w.nghia && !dacBiet(w); }), daCo = {};
    cu = cu.filter(function (w) { if (daCo[w.han]) return false; daCo[w.han] = 1; return true; });
    var bayGio = Date.now();
    return cu.map(function (w) { var t = TD.chiTiet(w.ma);
      var d = (TD.laKho(w.ma) ? 10 : 0) + (t ? (4 - t.h) * 2 + t.s + Math.min((bayGio - (t.t || bayGio)) / 864e5, 14) / 2 : 3) + Math.random() * 3;
      return { w: w, d: d }; }).sort(function (a, b) { return b.d - a.d; }).slice(0, ON_VONG_TOI_DA).map(function (x) { return x.w; });
  }
  function bocNP() { return NP_BAI.map(function (n) { return n[Math.floor(Math.random() * n.length)]; }); }   // mỗi điểm ngữ pháp một câu
  function hopDang(w, k) {                                   // câu / từ này làm được dạng k không
    if (w.laBo) return k === 'bo';
    if (w.laGhep) return k === 'ghep';
    if (w.laHD) return k === 'hoidap';
    if (w.laNP) return w.dang.indexOf(k) >= 0;
    if (k === 'hoidap' || k === 'bo') return false;
    return !DANG[k].dungDuoc || DANG[k].dungDuoc(w);
  }
  function taiTuKho() {                                     // từ khó có thể nằm ở nhiều cấp: tải đúng những cấp cần
    var ds = TD.dsKho(), caps = {};
    ds.forEach(function (x) { caps[x.cap] = 1; });
    return Promise.all(Object.keys(caps).map(function (c) { return TV.taiCap(c).catch(function () { return []; }); })).then(function (nhom) {
      var tatCa = [].concat.apply([], nhom), theoMa = {};
      tatCa.forEach(function (w) { theoMa[w.ma] = w; });
      return { kho: tatCa, ds: ds.map(function (x) { return theoMa[x.ma]; }).filter(Boolean) };
    });
  }

  // Sổ lỗi: các từ còn sai trong sổ (sai nhiều nhất lên đầu); lọc theo bài; câu ngữ pháp / hỏi đáp chỉ liệt kê để xem lại
  function taiSoLoi() {
    var tat = TD.dsLoi(), caps = {};
    S.loiTat = tat;
    tat.forEach(function (e) { if (e.ma) caps[e.cap] = 1; });
    return Promise.all(Object.keys(caps).map(function (c) { return TV.taiCap(c).catch(function () { return []; }); })).then(function (nhom) {
      var tatCa = [].concat.apply([], nhom), theoMa = {};
      tatCa.forEach(function (w) { theoMa[w.ma] = w; });
      var ds = tat.filter(function (e) { return e.ma && (!LOC_BAI || e.b === LOC_BAI); }).map(function (e) { return theoMa[e.ma]; }).filter(Boolean);
      return { kho: tatCa, ds: ds };
    });
  }
  function veSoLoi() {                                       // phần trên danh sách luyện: lọc theo bài + bảng lỗi hay sai (kể cả câu)
    var tat = S.loiTat || [], bai = [];
    tat.forEach(function (e) { if (e.b && bai.indexOf(e.b) < 0) bai.push(e.b); });
    var cau = tat.filter(function (e) { return !e.ma && (!LOC_BAI || e.b === LOC_BAI); });
    var tu = tat.filter(function (e) { return e.ma && (!LOC_BAI || e.b === LOC_BAI); });
    var li = function (e) { return '<li><b>' + esc(e.de || '') + '</b> → ' + esc(e.da || '') + ' <small>sai ' + e.n + ' lần · ' + esc(e.dang || '') + (e.b ? ' · ' + esc(e.b) : '') + '</small></li>'; };
    khuTong.innerHTML = '<div class="lt-so-loi-dau"><label>Bài <select class="lt-loc-loi"><option value="">Tất cả bài</option>' + bai.map(function (b) { return '<option value="' + esc(b) + '"' + (b === LOC_BAI ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') + '</select></label>' +
      '<span class="lt-goi-y"> · ' + tu.length + ' từ · ' + cau.length + ' câu · đúng liên tiếp 3 lần thì ra khỏi sổ</span></div>' +
      (tu.length ? '<ul class="lt-so-loi-ds">' + tu.slice(0, 12).map(li).join('') + (tu.length > 12 ? '<li><small>… và ' + (tu.length - 12) + ' từ nữa</small></li>' : '') + '</ul>' : '') +
      (cau.length ? '<div class="lt-nhan">Câu cần xem lại (ngữ pháp, hỏi – đáp, ôn tập)</div><ul class="lt-so-loi-ds">' + cau.slice(0, 15).map(li).join('') + '</ul>' : '');
    var s = khuTong.querySelector('.lt-loc-loi'); if (s) s.addEventListener('change', function () { LOC_BAI = this.value; chonCap('LOI'); });
  }

  // ---------- Thanh điều khiển: Chặng · Dạng bài · Pinyin ----------
  function veThanh() {
    demKho();
    var ds = S.ds, kho = laKhoLoi(S.cap);
    if (BAI) {
      selChang.innerHTML = '<option value="0">' + (BAI.tenLuot || 'Toàn bài') + ' · ' + ds.length + ' từ' + (GHEP_BAI.length ? ' + ' + GHEP_BAI.length + ' chữ ghép' : '') +
        (!NHANH && NP_BAI.length ? ' + ' + NP_BAI.length + ' câu ngữ pháp' : '') + (!NHANH && HD_BAI.length ? ' + ' + Math.min(HD_TOI_DA, HD_BAI.length) + ' hỏi – đáp' : '') +
        (!NHANH && !BAI.chang && S.kho.length > S.ds.length ? ' + ' + ON_VONG_TOI_DA + ' từ ôn bài cũ' : '') +
        (NHANH ? ' · ' + NHANH.soCau + ' câu · ' + NHANH.phut + ' phút' : '') + '</option>';
      selChang.disabled = true;
    } else if (kho) {
      selChang.innerHTML = '<option value="0">' + (S.cap === 'LOI' ? '📕 ' + ds.length + ' từ trong sổ lỗi' : '⭐ ' + ds.length + ' từ khó') + ' · ' + Math.min(CHANG, ds.length) + ' từ/lượt</option>';
      selChang.disabled = true;
    } else {
      var soChang = Math.ceil(ds.length / CHANG), daHoc = ds.some(function (w) { return TD.chiTiet(w.ma); });
      selChang.disabled = false;
      selChang.innerHTML = (daHoc ? '<option value="' + ON_TM + '">🧠 Ôn thông minh (từ hay sai, lâu chưa ôn)</option>' : '') +
        '<option value="' + NGAU + '">🎲 Ngẫu nhiên (từ chưa thuộc)</option>' +
        Array.apply(null, Array(soChang)).map(function (_, i) {
          var phan = ds.slice(i * CHANG, (i + 1) * CHANG), d = TD.dem(phan);
          return '<option value="' + i + '">Chặng ' + (i + 1) + (d.thuoc === phan.length ? ' ✓' : ' · ' + d.thuoc + '/' + phan.length) + ' · ' + phan.slice(0, 3).map(function (w) { return w.han; }).join(' ') + '</option>';
        }).join('');
      if (S.chang === ON_TM && !daHoc) S.chang = 0;
    }
    selChang.value = kho ? '0' : String(S.chang);
    if (S.dang === 'bo' && !coBo()) S.dang = 'tron';
    if (S.dang === 'hoidap' && !HD_BAI.length) S.dang = 'tron';
    selDang.innerHTML = DANG_DS.filter(function (k) { return (k !== 'bo' || coBo()) && (k !== 'hoidap' || HD_BAI.length); }).map(function (k) { return '<option value="' + k + '">' + DANG[k].ico + ' ' + DANG[k].ten + '</option>'; }).join('');
    selDang.value = S.dang;
    capNhatPy();
    var d = TD.dem(ds), n = ds.length || 1;                  // tổng tiến độ của cấp
    khuTong.innerHTML = ds.length ? '<div class="lt-vach"><i class="thuoc" style="width:' + (d.thuoc / n * 100) + '%"></i><i class="dang" style="width:' + (d.dang / n * 100) + '%"></i></div>' +
      '<div class="lt-chu-thich"><span><i class="thuoc"></i>Đã thuộc ' + d.thuoc + '</span><span><i class="dang"></i>Đang học ' + d.dang + '</span><span><i class="moi"></i>Mới ' + d.moi + '</span></div>' : '';
    if (S.cap === 'LOI') veSoLoi();
  }
  function capNhatPy() {
    nutPy.setAttribute('aria-pressed', S.pinyin); nutPy.classList.toggle('on', S.pinyin);
    nutPy.querySelector('.lt-py-tt').textContent = S.pinyin ? 'Hiện' : 'Ẩn';
    khuBai.classList.toggle('an-py', !S.pinyin);
  }
  if (BAI) el.querySelector('.lt-chon-bo').addEventListener('change', function () { S.bo = this.value; apDungBo(); S.chang = 0; veThanh(); batDau(); giuTrongManHinh(); });
  selChang.addEventListener('change', function () { S.chang = +selChang.value; batDau(); giuTrongManHinh(); });
  selDang.addEventListener('change', function () { S.dang = selDang.value; batDau(); giuTrongManHinh(); });
  nutPy.addEventListener('click', function () { S.pinyin = !S.pinyin; capNhatPy(); });   // chỉ ẩn/hiện, không làm lại bài

  // Ôn thông minh: điểm ưu tiên = còn yếu (hộp thấp) + hay sai + lâu chưa ôn; thiếu thì bù bằng từ mới
  function onThongMinh(ds) {
    var bayGio = Date.now();
    var hoc = ds.map(function (w) {
      var t = TD.chiTiet(w.ma); if (!t) return null;
      var ngay = (bayGio - (t.t || bayGio)) / 864e5;
      return { w: w, diem: (4 - t.h) * 3 + t.s * 2 - t.d * 0.5 + Math.min(ngay, 30) / 3 + Math.random() * 1.5 };
    }).filter(Boolean).sort(function (a, b) { return b.diem - a.diem; }).map(function (x) { return x.w; });
    var luot = hoc.slice(0, CHANG);
    if (luot.length < CHANG) luot = luot.concat(ds.filter(function (w) { return !TD.chiTiet(w.ma); }).slice(0, CHANG - luot.length));
    return luot;
  }
  function dsLuot() {
    var ds = S.ds;
    if (BAI) return ds.slice();                               // bài học: làm hết kho của bài, không chia chặng 20 từ
    if (S.cap === 'KHO') return tron(ds).sort(function (a, b) { return TD.hop(a.ma) - TD.hop(b.ma); }).slice(0, CHANG);
    if (S.cap === 'LOI') return ds.slice(0, CHANG);           // Sổ lỗi: sai nhiều nhất làm trước (ds đã xếp sẵn)
    if (S.chang === ON_TM) return onThongMinh(ds);
    if (S.chang === NGAU) {
      var chua = ds.filter(function (w) { return TD.trangThai(w.ma) !== 'thuoc'; });
      return tron(chua.length ? chua : ds).slice(0, CHANG);
    }
    return ds.slice(S.chang * CHANG, (S.chang + 1) * CHANG);
  }

  // ---------- Âm thanh hiệu ứng: tự tạo bằng trình duyệt (Web Audio), không dùng file, nhẹ và không lo bản quyền ----------
  // Nút 🔊/🔇 trên mỗi câu để tắt/bật; trang nhớ lựa chọn trên máy.
  var AM = { bat: true, ctx: null };
  try { AM.bat = localStorage.getItem('qm-am-hieu-ung') !== '0'; } catch (e) {}
  var NOT = {   // mỗi âm là chuỗi nốt [tần số Hz, thời lượng giây]
    dung: [[880, .09], [1318.5, .16]],                  // ting–ting vui
    sai:  [[233, .12], [196, .2]],                      // "bụp" trầm nhẹ
    cham: [[660, .045]],                                // chạm chọn ô
    ghep: [[784, .07], [1046.5, .12]],                  // ghép đúng một cặp
    xong: [[523.3, .1], [659.3, .1], [784, .1], [1046.5, .28]],   // hoàn thành lượt (điểm cao)
    xongVua: [[523.3, .12], [659.3, .22]]                         // hoàn thành lượt (điểm vừa)
  };
  function amThanh(loai) {
    if (CHAM || !AM.bat || !NOT[loai]) return;
    try {
      var C = AM.ctx || (AM.ctx = new (window.AudioContext || window.webkitAudioContext)());
      if (C.state === 'suspended') C.resume();
      var t = C.currentTime + .01, to = loai === 'sai' ? .07 : .09;
      NOT[loai].forEach(function (n) {
        var o = C.createOscillator(), g = C.createGain();
        o.type = loai === 'sai' ? 'triangle' : 'sine'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(to, t + .012); g.gain.exponentialRampToValueAtTime(.0005, t + n[1]);
        o.connect(g); g.connect(C.destination); o.start(t); o.stop(t + n[1] + .02);
        t += n[1] * .85;
      });
    } catch (e) {}                                     // trình duyệt không hỗ trợ: im lặng, không ảnh hưởng bài
  }
  function nutAm() { return '<button type="button" class="lt-am' + (AM.bat ? ' on' : '') + '" aria-pressed="' + AM.bat + '" aria-label="' + (AM.bat ? 'Tắt' : 'Bật') + ' âm thanh hiệu ứng" title="' + (AM.bat ? 'Tắt' : 'Bật') + ' âm thanh hiệu ứng">' + (AM.bat ? '🔊' : '🔇') + '</button>'; }
  function doiAm(nut) {
    AM.bat = !AM.bat; try { localStorage.setItem('qm-am-hieu-ung', AM.bat ? '1' : '0'); } catch (e) {}
    khuBai.querySelectorAll('.lt-am').forEach(function (b) { b.outerHTML = nutAm(); });
    if (AM.bat) amThanh('cham');
  }

  // ---------- Làm bài ----------
  // ---------- CHẤM MỘT LƯỢT Ở CUỐI (cô chốt 28/12/2026) ----------
  // Học sinh chọn / sửa đáp án thoải mái, đi tới đi lui giữa các câu; bấm Nộp bài thì mới chấm đúng – sai, và liệt kê đáp án mọi câu ở cuối.
  // Mỗi câu đã mở là một "trang" { i, n, k, tt }: tt = trạng thái (B.dap, B.xep…) để vẽ lại y như cũ. Khi nộp: vẽ lại từng trang rồi chạy đúng hàm chấm cũ.
  // Phòng lớp (cô mở phòng, gọi từng em) vẫn chấm ngay từng câu.
  var CHAM = false, TT = ['dap', 'xep', 'bo', 'go', 'ghep', 'cum', 'hd'], BT = '(bỏ trống)';
  function lopDang() { return !!(window.QM_LT_LOP && QM_LT_LOP.dangBat()); }
  function hoan() { return !!B && !CHAM && !B.daNop && !lopDang(); }
  function loaiTrang() { return khuBai.querySelector('.lt-ghep') ? 'ghep' : khuBai.querySelector('.lt-de-xep') ? 'xep' : khuBai.querySelector('.lt-bo') ? 'bo' : khuBai.querySelector('.lt-go') ? 'go' : 'dap'; }
  function cat() { var t = B.trang && B.trang[B.vt]; if (!t) return; t.tt = {}; TT.forEach(function (k) { if (B[k] && B[k].i === t.i) t.tt[k] = B[k]; }); }
  function napTrang(j) { var t = B.trang[j]; B.vt = j; B.i = t.i; TT.forEach(function (k) { B[k] = t.tt[k] || null; }); }
  function moTrang(j) { cat(); napTrang(j); veCauMoi(); themChuyen(); luuTam(); giuTrongManHinh(); }
  function daTraLoi(t) {
    var x = t.tt || {};
    if (t.k === 'ghep') return !!x.ghep && Object.keys(x.ghep.cap || {}).length === x.ghep.ds.length;
    if (t.k === 'xep') return !!x.xep && x.xep.dat.length === x.xep.X.khoi.length;
    if (t.k === 'bo') return !!x.bo && x.bo.chon.length > 0;
    if (t.k === 'go') return !!x.go && !!String(x.go.v || '').trim();
    return !!x.dap && x.dap.chon != null;
  }
  function veCau() {
    if (!hoan()) { khuBai.classList.remove('hoan'); return B.i >= B.hang.length ? veKetQua() : void veCauMoi(); }
    if (!B.trang) { B.trang = []; B.vt = -1; }
    khuBai.classList.add('hoan');
    if (B.i >= B.hang.length) return veNop();
    if (veCauMoi() === true) return;                         // câu vừa rồi bị bỏ khỏi lượt, câu sau đã tự vẽ
    var k = loaiTrang();
    B.trang.push({ i: B.i, n: k === 'ghep' && !B.hang[B.i].laGhep ? B.ghep.ds.length : 1, k: k }); B.vt = B.trang.length - 1;
    themChuyen(); luuTam();
  }
  function denCuoi() { var t = B.trang[B.trang.length - 1]; return !t || t.i + t.n >= B.hang.length; }
  function themChuyen() {
    var c = khuBai.querySelector('.qm-chuyen'); if (c) c.remove();
    var t = B.trang[B.vt], cuoi = t.i + t.n >= B.hang.length;
    khuBai.insertAdjacentHTML('beforeend', TV.thanhChuyen({ dau: B.vt === 0, cuoi: cuoi, nop: !cuoi && denCuoi() }));
  }
  function diTiep(ep) {
    if (!hoan()) return;
    var g = B.vt < B.trang.length && loaiTrang() === 'go' && khuBai.querySelector('.lt-go-o');
    if (g && !ep && laLatinh(g.value) && !B.go.nhac) { B.go.nhac = 1; khuBai.querySelector('.lt-go-bao').innerHTML = NHAC_LATINH; return; }
    TV.dungDoc(); amThanh('cham');
    if (B.vt + 1 < B.trang.length) return moTrang(B.vt + 1);
    cat(); var t = B.trang[B.trang.length - 1]; B.vt = B.trang.length; B.i = t ? t.i + t.n : B.i;
    veCau(); giuTrongManHinh();
  }
  function diLui() { if (!hoan() || B.vt < 1) return; TV.dungDoc(); amThanh('cham'); moTrang(B.vt - 1); }
  function toiNop() { cat(); B.vt = B.trang.length; var t = B.trang[B.vt - 1]; B.i = t.i + t.n; TV.dungDoc(); veCau(); giuTrongManHinh(); }
  function veNop() {
    B.vt = B.trang.length; TV.dungDoc();
    khuBai.innerHTML = '<div class="lt-dau-bai"><span class="lt-dem">Kiểm tra lại trước khi nộp</span><span class="lt-dau-nut">' + oDongHo() + nutAm() + '</span></div>' +
      TV.oNop(B.trang.map(function (t) { return { so: t.n > 1 ? (t.i + 1) + '–' + (t.i + t.n) : t.i + 1, xong: daTraLoi(t) }; }));
    luuTam();
  }
  function chamTrang(t) {
    if (t.k === 'ghep') return chamHetGhep();
    if (t.k === 'xep') return kiemTraXep();
    if (t.k === 'bo') return kiemTraBo();
    if (t.k === 'go') return kiemTraGo();
    traLoi(khuBai.querySelector('.lt-dap-o.chon'));
  }
  function nopBai() {
    if (!hoan() || !B.trang) return;
    cat(); dungDongHo(); TV.dungDoc(); khuBai.classList.remove('hoan');
    var ket = document.createElement('div'); ket.className = 'qm-xl-ds';
    CHAM = true;
    try {
      B.trang.forEach(function (t, j) {
        napTrang(j); veCauMoi(); chamTrang(t); B.i = t.i;
        var kq = khuBai.querySelector('.lt-ket'), o = document.createElement('div'), w = B.hang[t.i];
        o.className = 'qm-xl-cau ' + (kq && kq.classList.contains('dung') ? 'dung' : 'sai');
        khuBai.querySelectorAll('.lt-nut-tiep, .lt-vach, .lt-am, .lt-dong-ho, .lt-diem-nho, .lt-go-phu, .lt-go-kt, .lt-goi-y-nut').forEach(function (x) { x.remove(); });
        var sao = khuBai.querySelector('.lt-sao'); if (sao && !dacBiet(w)) sao.outerHTML = nutSao(w, true).replace('lt-sao', 'lt-sao lt-sao-ds');
        while (khuBai.firstChild) o.appendChild(khuBai.firstChild);
        ket.appendChild(o);
      });
      var c = B.trang[B.trang.length - 1];
      for (var j = c ? c.i + c.n : B.i; j < B.hang.length; j++) {   // hết giờ: câu chưa mở tới tính là sai
        var m = B.hang[j]; B.sai++; B.chuoi = 0;
        B.ct.push({ stt: B.ct.length + 1, dang: DANG[kieuCau(j)].ten, cauHoi: m.han, dapAn: m.laBo ? m.phan.join(' + ') : (m.laGhep ? '' : (m.dapAnText || m.han)), chon: '(hết giờ)', dung: false });
        ket.insertAdjacentHTML('beforeend', '<div class="qm-xl-cau sai"><div class="lt-dau-bai"><span class="lt-dem">' + DANG[kieuCau(j)].ten + ' · ' + (j + 1) + '/' + B.hang.length + '</span></div><div class="lt-ket sai">⏰ Hết giờ, chưa làm</div><p class="lt-de-phu">' + honHop(m.laGhep ? m.han : m.laNP || m.laHD || m.laBo ? m.han : m.han + ' · ' + m.py + ' · ' + m.nghia) + '</p></div>');
      }
    } finally { CHAM = false; }
    B.i = B.hang.length; B.daNop = true; xoaTam();
    veKetQua();
    khuBai.appendChild(TV.khungXemLai(ket, B.sai));
    document.dispatchEvent(new CustomEvent('qm-tien-do'));
    window.scrollTo(0, Math.max(0, khuBai.getBoundingClientRect().top + scrollY - 90));
  }
  // ----- Lưu tạm lượt đang làm trên máy: chưa nộp mà lỡ thoát thì lần sau làm tiếp (từ vựng ghi bằng mã, không chép cả kho) -----
  var DA_HOI = {};
  function khoaTam() { return 'qm-lt-do:' + (BAI ? BAI.ma + (BAI.chang ? '-' + BAI.chang : '') : NHUNG ? NHUNG.ma + '-' + NHUNG.cap : 'tv-' + S.cap); }
  function bangMa() {
    var m = {}; S.kho.concat(S.ds, (GOC && GOC.ds) || []).forEach(function (w) { m[w.ma] = w; });
    NP_BAI.concat((GOC && GOC.np) || []).forEach(function (n) { (Array.isArray(n) ? n : [n]).forEach(function (x) { m[x.ma] = x; }); });
    HD_BAI.concat((GOC && GOC.hd) || []).forEach(function (x) { m[x.ma] = x; }); return m;
  }
  function goiTam() {
    var m = bangMa(), x = Object.assign({}, B); delete x.goc; if (B.vt < B.trang.length) { cat(); TT.forEach(function (k) { delete x[k]; }); }
    return JSON.stringify({ B: x, cd: CAU_DIEN, bo: S.bo, dang: S.dang, chang: S.chang }, function (k, v) { return v && typeof v === 'object' && v.ma && m[v.ma] === v ? { __m: v.ma } : v; });
  }
  function tomTam() { var n = B.trang.filter(daTraLoi).length; return 'đã làm ' + n + ' / ' + B.hang.length + ' câu'; }
  function luuTam() {
    if (!hoan() || !B.trang || !B.trang.length) return;
    try {
      cat(); var g = goiTam();
      if (LD && B.nhanh) LD.luu(LD_KHOA, { ten: BAI.ten || 'Từ vựng', tom: tomTam(), du: { v: 2, s: g, giay: Math.round((Date.now() - B.luc) / 1000), conLai: conLai() } });
      else localStorage.setItem(khoaTam(), JSON.stringify({ t: Date.now(), tom: tomTam(), du: { v: 2, s: g, giay: Math.round((Date.now() - B.luc) / 1000) } }));
    } catch (e) {}
  }
  function xoaTam() { try { localStorage.removeItem(khoaTam()); } catch (e) {} if (LD) LD.xoa(LD_KHOA); }
  function docTam() {
    try { var e = JSON.parse(localStorage.getItem(khoaTam()) || 'null'); if (!e || !e.du || Date.now() - e.t > 7 * 864e5) return null; return e; } catch (er) { return null; }
  }
  function moTam(e) {
    try {
      var m = bangMa(), hong = false;
      var d = JSON.parse(e.du.s, function (k, v) { if (v && v.__m) { if (!m[v.__m]) hong = true; return m[v.__m]; } return v; });
      if (hong || !d.B || !d.B.trang || !d.B.trang.length) return false;
      if (d.B.nhanh) { if (e.du.conLai != null) d.B.het = Date.now() + e.du.conLai * 1000; if (d.B.het <= Date.now()) return false; }
      if (BAI && d.bo && d.bo !== S.bo) { S.bo = d.bo; apDungBo(); }
      S.dang = d.dang; if (!BAI) S.chang = d.chang; veThanh();
      CAU_DIEN = d.cd || {}; CAU_XEP = {}; B = d.B; B.goc = B.hang; B.luc = Date.now() - (e.du.giay || 0) * 1000;
      if (B.nhanh) chayDongHo();
      TV.dungDoc(); khuBai.classList.add('hoan');
      if (B.vt >= B.trang.length) { var c = B.trang[B.trang.length - 1]; B.i = c.i + c.n; if (B.i < B.hang.length) veCau(); else veNop(); }
      else { napTrang(B.vt); veCauMoi(); themChuyen(); }
      return true;
    } catch (er) { return false; }
  }
  var B = null;   // lượt đang làm: hàng đợi, vị trí, đúng/sai, dạng của từng câu (khi trộn)
  function batDau(dsRieng) {
    if (!S.ds.length) {
      khuBai.innerHTML = '<div class="tv-trong">' + (S.cap === 'LOI' ? 'Sổ lỗi đang trống' + (LOC_BAI ? ' ở bài này' : '') + ' 🎉 Làm bài sai, từ đó sẽ tự vào đây; đúng liên tiếp 3 lần thì tự ra khỏi sổ.' : S.cap === 'KHO' ? 'Bạn chưa có từ khó nào. Làm bài sai, từ đó sẽ tự vào đây; hoặc bấm ☆ ở trang tra cứu để tự thêm. 🌱'
        : 'Cấp này đang được cô cập nhật, bạn quay lại sau nhé! 🌱') + '</div>';
      return;
    }
    dungDongHo();
    if (!(LD && NHANH) && !dsRieng && !lopDang() && !DA_HOI[khoaTam()]) {   // vừa mở trang: còn lượt chưa nộp thì hỏi làm tiếp
      DA_HOI[khoaTam()] = 1; var et = docTam(); if (et) { B = null; return hoiLamTiep(et); }
    }
    DA_HOI[khoaTam()] = 1;
    CAU_DIEN = {}; CAU_XEP = {};                             // mỗi lượt bốc lại câu cho Điền từ / Sắp xếp
    if (NHANH && S.dang === 'tron' && !dsRieng) return batDauNhanh();
    var ds = dsRieng || dsLuot();
    if (BAI && !dsRieng) {                                   // bài học: thêm câu ngữ pháp (mỗi ý một câu) và hỏi – đáp
      if (S.dang === 'tron' || S.dang === 'dien' || S.dang === 'xep' || S.dang === 'dich') ds = ds.concat(bocNP());
      if (S.dang === 'tron') ds = ds.concat(tron(HD_BAI).slice(0, HD_TOI_DA));
      if (S.dang === 'tron' && !BAI.chang && S.bo !== 'moRong') { var ov = onBaiCu(); B_ON_VONG = {}; ov.forEach(function (w) { B_ON_VONG[w.ma] = 1; }); ds = ds.concat(ov); }
      else if (S.dang === 'hoidap') ds = HD_BAI.slice();
    }
    ds = tron(ds);
    var D = DANG[S.dang];
    if (S.dang !== 'tron') {
      var truoc = ds.length; ds = ds.filter(function (w) { return hopDang(w, S.dang); });
      if (!ds.length) {
        khuBai.innerHTML = '<div class="tv-trong">' + (S.dang === 'nghe' ? 'Máy này chưa có giọng đọc tiếng Trung nên chưa làm được dạng Nghe. Bạn thử mở bằng Chrome hoặc chọn dạng bài khác nhé.'
          : 'Các từ trong lượt này chưa có câu ví dụ phù hợp cho dạng bài này (cấp cao đang được cô bổ sung câu). Bạn chọn dạng khác nhé.') + '</div>';
        return;
      }
      if (ds.length < truoc && S.dang !== 'hoidap') TV.baoLoi('Đã bỏ qua ' + (truoc - ds.length) + ' từ chưa có dữ liệu cho dạng bài này.');
    }
    var boCau = BAI ? GHEP_BAI.map(function (g) { return { ma: 'bo:' + g.chu, han: g.chu, phan: g.phan, laBo: true }; }) : [];
    if (!BAI && coBo()) {                                    // Thư viện HSK 1–3: chữ trong các từ của lượt (trộn: tối đa 5 câu)
      var thay = {};
      ds.forEach(function (w) { if (w.laBo) return; Array.from(w.han).forEach(function (c) { if (CT.chu[c] && !thay[c]) { thay[c] = 1; boCau.push({ ma: 'bo:' + c, han: c, phan: CT.chu[c].p, laBo: true }); } }); });
      boCau = tron(boCau).slice(0, S.dang === 'bo' ? CHANG : 5);
    }
    if (!BAI && S.dang === 'bo' && !boCau.length) {
      khuBai.innerHTML = '<div class="tv-trong">Các từ trong lượt này chưa có chữ nào trong danh sách ghép bộ thủ đã duyệt. Bạn chọn chặng khác hoặc dạng khác nhé.</div>';
      return;
    }
    if (S.dang === 'bo') ds = dsRieng ? ds.filter(function (w) { return w.laBo; }) : tron(boCau);
    else if (S.dang === 'hoidap') ds = ds.filter(function (w) { return w.laHD; });
    else if (S.dang === 'tron' && !dsRieng && boCau.length) { // rải đều câu ghép bộ thủ trong lượt (không dồn cục)
      var buoc = (ds.length + boCau.length) / (boCau.length + 1);
      tron(boCau).forEach(function (b, j) { ds.splice(Math.min(ds.length, Math.round((j + 1) * buoc)), 0, b); });
    }
    else if (S.dang !== 'tron') ds = ds.filter(function (w) { return !w.laBo && !w.laHD; });
    B = { goc: ds, hang: ds.slice(), i: 0, dung: 0, sai: 0, daSai: {}, kieu: [], ct: [], chuoi: 0, chuoiMax: 0,
          luc: Date.now(), dayDu: !!BAI && S.dang === 'tron' && !dsRieng };
    TV.dungDoc(); veCau();
  }
  // ---------- Lượt nhanh: 10 câu bốc ngẫu nhiên, mỗi dạng tối đa 3 câu, ưu tiên mỗi câu một từ khác nhau; đồng hồ đếm ngược ----------
  // ---------- Lượt làm dở (chỉ Ôn tập tổng hợp: QM_BAI_TAP.onTap + luot-do.js): lưu sau mỗi câu, lần sau vào làm tiếp ----------
  var LD = BAI && BAI.onTap && window.QM_LD ? window.QM_LD : null, LD_KHOA = LD ? 'on-tap-' + ((String(window.QM_OT_TEP || '').match(/on-tap-(\d+-\d+)/) || [])[1] || '1-5') + '/' + BAI.onTap + '-luyen' : '', LD_HOI = false;
  function luuDo(iTiep) {
    if (!LD || !B || !B.nhanh || CHAM || B.i >= B.hang.length || !lopDang()) return;   // chấm một lượt ở cuối: lưu bằng luuTam()
    var hang = [];
    for (var j = 0; j < B.hang.length; j++) {
      var m = B.hang[j];
      if (m.laBo) hang.push({ bo: m.han, phan: m.phan });
      else if (m.laGhep) hang.push({ ghep: m.ghepDs.map(function (w) { return w.ma; }) });
      else if (dacBiet(m)) return;                             // câu ngữ pháp / hỏi – đáp: chưa lưu được (trang Ôn tập không dùng)
      else hang.push({ w: m.ma });
    }
    var i = Math.min(iTiep, B.hang.length); if (i >= B.hang.length) return;
    LD.luu(LD_KHOA, { ten: BAI.ten || 'Từ vựng', tom: 'câu ' + (i + 1) + ' / ' + B.hang.length,
      du: { hang: hang, kieu: B.kieu, i: i, dung: B.dung, sai: B.sai, daSai: Object.keys(B.daSai), ct: B.ct, chuoi: B.chuoi, chuoiMax: B.chuoiMax,
        giay: Math.round((Date.now() - B.luc) / 1000), conLai: conLai(), cauDem: B.cauDem, nk: B.nk || '' } });
  }
  function khoiPhucDo(e) {
    if (e.du.v === 2) { var okT = moTam(e); if (!okT) LD.xoa(LD_KHOA); return okT; }
    var theoMa = {}; S.kho.concat(S.ds).forEach(function (w) { theoMa[w.ma] = w; });
    var d = e.du, hang = [], hong = false;
    d.hang.forEach(function (h, j) {
      if (h.w) { if (theoMa[h.w]) hang.push(theoMa[h.w]); else hong = true; }
      else if (h.bo) hang.push({ ma: 'bo:' + h.bo, han: h.bo, phan: h.phan, laBo: true });
      else if (h.ghep) { var g = h.ghep.map(function (m) { return theoMa[m]; }); if (g.some(function (w) { return !w; })) hong = true; else hang.push({ ma: 'ghep:' + j, han: g.map(function (w) { return w.han; }).join(' · '), laGhep: true, ghepDs: g }); }
    });
    if (hong || d.i >= hang.length || d.conLai <= 0) { LD.xoa(LD_KHOA); return false; }
    var daSai = {}; d.daSai.forEach(function (m) { var w = theoMa[m] || hang.filter(function (x) { return x.ma === m; })[0]; if (w) daSai[m] = w; });
    B = { goc: hang, hang: hang, i: d.i, dung: d.dung, sai: d.sai, daSai: daSai, kieu: d.kieu || [], ct: d.ct || [], chuoi: d.chuoi || 0, chuoiMax: d.chuoiMax || 0,
          luc: Date.now() - (d.giay || 0) * 1000, dayDu: true, nhanh: true, het: Date.now() + d.conLai * 1000, cauDem: d.cauDem || {}, nk: d.nk || '' };
    chayDongHo(); TV.dungDoc(); veCau(); return true;
  }
  function hoiLamTiep(e) {                                   // đầu lượt: còn lượt dở thì hỏi làm tiếp hay làm lượt mới
    khuBai.innerHTML = '<div class="ot-lam-tiep card"><div>📌 Bạn còn lượt làm dở: <b>' + esc(e.tom) + '</b> · lưu ' + esc(window.QM_LD ? QM_LD.luc(e.t) : new Date(e.t).toLocaleString('vi-VN')) + '</div>' +
      '<div class="ot-lam-tiep-nut"><button type="button" class="btn solid lt-ld-tiep">▶ Làm tiếp</button><button type="button" class="btn lt-ld-bo">Bỏ, làm lượt mới</button></div></div>';
    HOI_TAM = e;
  }
  var HOI_TAM = null;
  function batDauNhanh() {
    if (LD && !LD_HOI) { var e0 = LD.doc(LD_KHOA); if (e0 && e0.du) { LD_HOI = true; return hoiLamTiep(e0); } }
    LD_HOI = true;
    B = { nhanh: true, cauDem: {}, i: -1 };                 // để chọn câu ngay lúc bốc biết lượt nhanh (không lặp câu)
    var DS = ['chu', 'nghe', 'py', 'dien', 'xep', 'ghep', 'cum'].concat(GHEP_BAI.length ? ['bo'] : [], NP_BAI.length ? ['np'] : [], HD_BAI.length ? ['hoidap'] : []);
    var npCon = tron(bocNP());
    var dem = {}, hang = [], kieu = [], dung = {}, toiDa = 3, tu = tron(S.ds), vong = 0;
    function tuKe(k) {                                       // từ kế tiếp chưa dùng mà dạng này làm được (hết thì cho dùng lại)
      var hop = tu.filter(function (w) { if (DANG[k].dungDuoc && !DANG[k].dungDuoc(w)) return false; var c = cauDeCua(w, k); return !c || conLuot(c); });
      return hop.filter(function (w) { return !dung[w.ma]; })[0] || hop[Math.floor(Math.random() * hop.length)];
    }
    while (hang.length < NHANH.soCau && vong++ < 200) {
      var k = tron(DS.filter(function (x) { return (dem[x] || 0) < toiDa; }))[0];
      if (!k) { toiDa++; continue; }                         // ít dạng dùng được (vd thiếu câu ví dụ): nới trần để vẫn đủ số câu
      var muc = null;
      if (k === 'bo') {                                      // mỗi chữ ghép hỏi tối đa một lần trong lượt
        var g = tron(GHEP_BAI.filter(function (x) { return !dung['bo:' + x.chu]; }))[0];
        if (!g) { dem[k] = 99; continue; }
        muc = { ma: 'bo:' + g.chu, han: g.chu, phan: g.phan, laBo: true };
      }
      else if (k === 'np') {                                 // câu ngữ pháp: mỗi ý tối đa một câu trong lượt; dạng bốc trong các dạng câu đó làm được
        var npm = npCon[0], dd = npm && tron(npm.dang.filter(function (x) { return (dem[x] || 0) < toiDa; }))[0];
        if (!npm || !dd) { dem[k] = 99; continue; }       // hết câu, hoặc các dạng câu đã đủ trần: thôi bốc câu ngữ pháp
        npCon.shift(); if (!conLuot(npm.han)) continue;
        muc = npm; dung[muc.ma] = 1; dem[k] = (dem[k] || 0) + 1; dem[dd] = (dem[dd] || 0) + 1; hang.push(muc); kieu.push(dd); B.cauDem[npm.han] = 1; continue;   // tính chung trần với dạng hiển thị
      }
      else if (k === 'hoidap') {
        var hd = tron(HD_BAI.filter(function (x) { return !dung[x.ma] && conLuot(x.hoi.han); }))[0];
        if (!hd) { dem[k] = 99; continue; }
        muc = hd;
      }
      else if (k === 'ghep') {
        var nhom = [];
        tron(S.ds).forEach(function (w) { if (nhom.length < 4 && !nhom.some(function (x) { return x.han === w.han || pyGon(x.py) === pyGon(w.py) || ganNghia(x, w); })) nhom.push(w); });
        if (nhom.length < 3) { dem[k] = 99; continue; }
        muc = { ma: 'ghep:' + hang.length, han: nhom.map(function (w) { return w.han; }).join(' · '), laGhep: true, ghepDs: nhom };
      } else { var w = tuKe(k); if (!w) { dem[k] = 99; continue; } muc = w; }
      dung[muc.ma] = 1; dem[k] = (dem[k] || 0) + 1; hang.push(muc); kieu.push(k);
      var deC = cauDeCua(muc, k); if (deC) B.cauDem[deC] = (B.cauDem[deC] || 0) + 1;   // giữ chỗ câu đã dùng ngay khi bốc
    }
    B = { goc: hang, hang: hang, i: 0, dung: 0, sai: 0, daSai: {}, kieu: kieu, ct: [], chuoi: 0, chuoiMax: 0, luc: Date.now(), dayDu: true, nhanh: true,
          het: Date.now() + NHANH.phut * 60000 };
    if (LD) LD.xoa(LD_KHOA);
    chayDongHo(); TV.dungDoc(); veCau(); luuDo(0);
  }
  var dongHo = null;
  function dungDongHo() { if (dongHo) clearInterval(dongHo); dongHo = null; }
  function conLai() { return Math.max(0, Math.ceil((B.het - Date.now()) / 1000)); }
  function chuDongHo() { var g = conLai(); return '⏱ ' + Math.floor(g / 60) + ':' + ('0' + g % 60).slice(-2); }
  function oDongHo() { return B && B.nhanh ? '<span class="lt-dong-ho' + (conLai() <= 60 ? ' gap' : '') + '">' + chuDongHo() + '</span>' : ''; }
  function chayDongHo() {
    dungDongHo();
    dongHo = setInterval(function () {
      if (!B || !B.nhanh) return dungDongHo();
      khuBai.querySelectorAll('.lt-dong-ho').forEach(function (x) { x.textContent = chuDongHo(); x.classList.toggle('gap', conLai() <= 60); });
      if (conLai() <= 0) hetGio();
    }, 500);
  }
  function hetGio() {                                        // hết giờ: tự nộp, câu chưa làm tính sai
    if (hoan() && B.trang) { B.hetGio = true; return nopBai(); }
    dungDongHo();
    var daXong = !!khuBai.querySelector('.lt-nut-tiep:not([hidden]) .lt-tiep');
    for (var j = B.i + (daXong ? 1 : 0); j < B.hang.length; j++) {
      var m = B.hang[j]; B.sai++; B.chuoi = 0;
      B.ct.push({ stt: B.ct.length + 1, dang: DANG[kieuCau(j)].ten, cauHoi: m.han, dapAn: m.laBo ? m.phan.join(' + ') : (m.laGhep ? '' : (m.dapAnText || m.han)), chon: '(hết giờ)', dung: false });
    }
    B.i = B.hang.length; B.hetGio = true; TV.dungDoc(); amThanh('sai'); veKetQua();
  }
  function kieuCau(i) {                                      // dạng của câu thứ i (trộn: bốc theo tỉ lệ của tầng, nhớ lại để không đổi khi vẽ lại)
    if (B.hang[i] && B.hang[i].laBo) return 'bo';
    if (B.hang[i] && B.hang[i].laGhep) return 'ghep';
    if (B.hang[i] && B.hang[i].laHD) return 'hoidap';
    if (B.hang[i] && B.hang[i].laNP) {
      var mN = B.hang[i];
      if (mN.dang.indexOf(S.dang) >= 0) return S.dang;
      return B.kieu[i] || (B.kieu[i] = tron(mN.dang)[0]);
    }
    if (S.dang !== 'tron') return S.dang;
    return B.kieu[i] || (B.kieu[i] = boc(B.hang[i], i));
  }
  function veCauMoi() {
    var w = B.hang[B.i], k = kieuCau(B.i);
    if (BAI && k !== 'ghep' && k !== 'bo') {
      var k2 = giuLuat(w, k);
      if (k2 === null) { B.hang.splice(B.i, 1); B.kieu.splice(B.i, 1); veCau(); return true; }   // câu ngữ pháp không còn câu nào chưa dùng hết lượt: bỏ khỏi lượt
      w = B.hang[B.i]; if (k2 !== k) { B.kieu[B.i] = k2; k = k2; }
      var de = cauDeCua(w, k); if (de) chotCau(de);
    }
    if (['ghep', 'xep', 'dich', 'bo', 'go'].indexOf(k) >= 0) {
      if (k === 'ghep') veGhep(); else if (k === 'xep' || k === 'dich') veXep(w, k); else if (k === 'bo') veBo(w); else veGo(w);
      if (window.QM_LT_LOP && QM_LT_LOP.dangBat() && QM_LT_LOP.cauKhac) QM_LT_LOP.cauKhac(k);   // phòng lớp: cô thao tác thay em trên máy mình
      return;
    }
    veTracNghiem(w, k);
  }
  function dauCau(w, k) {                                    // hàng trên của mỗi câu: tiến độ lượt + dạng + nút ⭐
    var tong = B.hang.length;
    return '<div class="lt-dau-bai"><span class="lt-dem">' + (S.dang === 'tron' ? '🔀 ' : '') + DANG[k].ten + (B_ON_VONG[w.ma] && S.dang === 'tron' ? ' <span class="tag lt-on-vong">↺ Ôn bài cũ</span>' : '') + ' · ' + (B.i + 1) + '/' + tong +
      (BAI ? ' <span class="lt-diem-nho">Điểm ' + B.dung + (B.chuoi > 1 ? ' · 🔥 ' + B.chuoi : '') + '</span>' : '') + '</span><span class="lt-dau-nut">' + oDongHo() + nutAm() + (dacBiet(w) ? '' : nutSao(w)) + '</span></div>' +
      '<div class="lt-vach lt-vach-bai"><i class="thuoc" style="width:' + (B.i / tong * 100) + '%"></i></div>';
  }
  function nutSao(w, coMa) {
    var on = TD.laKho(w.ma);
    return '<button type="button" class="tv-sao lt-sao' + (on ? ' on' : '') + '"' + (coMa ? ' data-ma="' + esc(w.ma) + '"' : '') + ' aria-pressed="' + on + '" aria-label="' + (on ? 'Bỏ khỏi' : 'Thêm vào') + ' danh sách từ khó">' + (on ? '★' : '☆') + '<span>Từ khó</span></button>';
  }
  function tiep() { B.i++; luuDo(B.i); TV.dungDoc(); veCau(); giuTrongManHinh(); }
  // ct: { dang, cauHoi, dapAn, chon } để gửi chi tiết từng câu lên Google Sheet (chế độ bài học)
  function ghiKetQua(w, dung, tuThemKho, ct) {
    if (dung) { B.chuoi++; B.chuoiMax = Math.max(B.chuoiMax, B.chuoi); } else B.chuoi = 0;
    if (ct) B.ct.push({ stt: B.ct.length + 1, dang: ct.dang, cauHoi: ct.cauHoi, dapAn: ct.dapAn, chon: ct.chon, dung: dung });
    if (ct && window.QM_LT_LOP && QM_LT_LOP.onGhi && QM_LT_LOP.dangBat()) { try { QM_LT_LOP.onGhi(dung, ct); } catch (e) {} }
    if (ct && TD.ghiLoi) {                                   // Sổ lỗi: sai thì vào sổ, đúng liên tiếp 3 lần thì ra
      try {
        var tenB = BAI ? (BAI.ten || '') : '', de = chu(String(ct.cauHoi || '')), da = chu(String(ct.dapAn || ''));
        if (dacBiet(w)) TD.ghiLoi('c|' + ct.dang + '|' + de.slice(0, 50), dung, { dang: ct.dang, de: de, da: da, b: tenB });
        else TD.ghiLoi('w|' + w.ma, dung, { ma: w.ma, cap: w.cap, dang: ct.dang, de: de, da: da, b: tenB || (S.cap && !laKhoLoi(S.cap) ? TV.tenCap(S.cap) : '') });
      } catch (e) {}
    }
    if (ct && window.QM_NK) {                                // nhật ký từng câu (mọi chế độ, kể cả luyện riêng và lượt bỏ dở) — gửi về máy chủ tài khoản
      try {
        if (!B.nk) B.nk = QM_NK.batDauLuot({ phan: BAI ? BAI.ma : NHUNG ? NHUNG.ma : (S.cap === 'LOI' ? 'thu-vien-so-loi' : S.cap === 'KHO' ? 'thu-vien-tu-kho' : 'thu-vien-hsk' + S.cap), bai: BAI ? (BAI.ten || '') + (BAI.tenLuot ? ' · ' + BAI.tenLuot : '') : (S.cap === 'KHO' ? 'Từ khó' : TV.tenCap(S.cap)),
          nhomBo: S.bo || 'tongHop' });
        QM_NK.cau(B.nk, { stt: B.ct.length, dang: ct.dang, maCau: w && w.ma ? w.ma : '', deBai: ct.cauHoi, dapAn: ct.dapAn, chon: ct.chon, dung: dung, nhom: nhomTu(w) });
      } catch (e) {}
    }
    if (!dacBiet(w)) TD.ghi(w, dung);
    if (dung) B.dung++; else { B.sai++; B.daSai[w.ma] = w; }
    luuDo(B.i + 1);
    if (!dung && tuThemKho && !dacBiet(w) && !TD.laKho(w.ma)) { TD.datKho(w, true); return true; }
    return false;
  }
  // Chuỗi trộn chữ Hán + pinyin / chữ Việt: chỉ bọc phần chữ Hán bằng font chữ Hán (pinyin, chữ Việt giữ font giao diện)
  function honHop(t) { return esc(t).replace(/[\u3400-\u9fff\uff0c\u3002\uff1f\uff01\uff1a]+/g, function (m) { return '<span class="hanzi">' + m + '</span>'; }); }
  function chu(html) { var d = document.createElement('div'); d.innerHTML = html; return d.textContent.trim(); }
  function tags(w) { return (w.hv ? '<span class="tag gold">Hán Việt: ' + esc(w.hv) + '</span>' : '') + (w.loai ? '<span class="tag">' + esc(w.loai) + '</span>' : ''); }
  function khuatDuoi() { var sf = document.querySelector('.sf'); return sf ? sf.getBoundingClientRect().top : innerHeight; }   // mép trên thanh cuối trang
  // Khung bài bị cuộn khuất thì đưa lên ngay dưới header (đủ chỗ thì giữ cả thanh điều khiển, màn nhỏ thì ưu tiên khung bài).
  // Header chung tự thu gọn khi cuộn nên căn lại thêm một lần sau khi header đổi chiều cao.
  function giuTrongManHinh() {
    var hdr = document.querySelector('.sh-header'), ghim = NHUNG && NHUNG.dinh ? document.querySelector(NHUNG.dinh) : null, them = ghim ? ghim.offsetHeight : 0;
    function day() {
      var tren = (hdr ? hdr.getBoundingClientRect().bottom : 0) + them, duoi = khuatDuoi();
      var moc = (khuBai.getBoundingClientRect().bottom - thanh.getBoundingClientRect().top) <= duoi - tren - 12 ? thanh : khuBai;
      var r = moc.getBoundingClientRect();
      if (Math.abs(r.top - tren - 8) > 12) window.scrollTo(0, Math.max(0, r.top + scrollY - tren - 8));
    }
    var r = khuBai.getBoundingClientRect(), tren = (hdr ? hdr.getBoundingClientRect().bottom : 0) + them;
    if (r.top < tren || r.bottom > khuatDuoi()) { day(); setTimeout(day, 380); }
  }

  // ---------- Các dạng bài ----------
  var TONE = { 'ā': ['a', 1], 'á': ['a', 2], 'ǎ': ['a', 3], 'à': ['a', 4], 'ē': ['e', 1], 'é': ['e', 2], 'ě': ['e', 3], 'è': ['e', 4], 'ī': ['i', 1], 'í': ['i', 2], 'ǐ': ['i', 3], 'ì': ['i', 4],
    'ō': ['o', 1], 'ó': ['o', 2], 'ǒ': ['o', 3], 'ò': ['o', 4], 'ū': ['u', 1], 'ú': ['u', 2], 'ǔ': ['u', 3], 'ù': ['u', 4], 'ǖ': ['ü', 1], 'ǘ': ['ü', 2], 'ǚ': ['ü', 3], 'ǜ': ['ü', 4],
    'Ā': ['A', 1], 'Á': ['A', 2], 'Ǎ': ['A', 3], 'À': ['A', 4], 'Ē': ['E', 1], 'É': ['E', 2], 'Ě': ['E', 3], 'È': ['E', 4], 'Ō': ['O', 1], 'Ó': ['O', 2], 'Ǒ': ['O', 3], 'Ò': ['O', 4] };
  var DAU = {};                                              // ngược lại: 'a3' -> 'ǎ'
  Object.keys(TONE).forEach(function (k) { DAU[TONE[k][0] + TONE[k][1]] = k; });
  function pyGon(py) { return String(py || '').toLowerCase().replace(/[\s·'’-]/g, ''); }
  // Đổi thanh điệu: giữ nguyên âm, thay dấu thanh ở một âm tiết → ra các phương án "gần đúng" để luyện tai, luyện mắt
  // Cách đọc khác CÓ THẬT của cùng chữ (biến điệu 不 bù/bú, 一 yī/yí/yì, hoặc từ đồng tự 好 hào, 看 kān…): không được làm nhiễu vì cũng đúng
  var DOC_KHAC = { '不': [['bù', 'bú']], '一': [['yī', 'yí'], ['yī', 'yì'], ['yí', 'yì'], ['yí', 'yī'], ['yì', 'yī'], ['yì', 'yí']], '好': [['hǎo', 'hào']], '少': [['shǎo', 'shào']], '看': [['kàn', 'kān']],
    '会': [['huì', 'kuài']], '还': [['hái', 'huán']], '了': [['le', 'liǎo']], '地': [['dì', 'de']], '得': [['de', 'dé'], ['de', 'děi']], '的': [['de', 'dí'], ['de', 'dì']], '都': [['dōu', 'dū']], '行': [['xíng', 'háng']], '长': [['cháng', 'zhǎng']], '为': [['wèi', 'wéi']], '数': [['shù', 'shǔ']], '重': [['zhòng', 'chóng']] };
  function bienThePy(py, han) {
    var ch = Array.from(py), vt = [];
    ch.forEach(function (c, i) { if (TONE[c]) vt.push(i); });
    var kq = [], daCo = {}; daCo[py] = 1;
    Array.from(han || '').forEach(function (c) { (DOC_KHAC[c] || []).forEach(function (kc) {
      var i = -1; while ((i = py.indexOf(kc[0], i + 1)) >= 0) daCo[py.slice(0, i) + kc[1] + py.slice(i + kc[0].length)] = 1; }); });
    tron(vt).forEach(function (i) {
      var goc = TONE[ch[i]];
      tron([1, 2, 3, 4].filter(function (t) { return t !== goc[1]; })).forEach(function (t) {
        var moi = ch.slice(); moi[i] = DAU[goc[0] + t] || ch[i];
        var s = moi.join(''); if (!daCo[s]) { daCo[s] = 1; kq.push(s); }
      });
    });
    // nhiều âm tiết: xen phương án đổi 2 âm tiết cho đa dạng
    if (vt.length > 1) {
      var m2 = ch.slice(); vt.slice(0, 2).forEach(function (i) { var g = TONE[ch[i]]; m2[i] = DAU[g[0] + (g[1] % 4 + 1)] || ch[i]; });
      var s2 = m2.join(''); if (!daCo[s2]) kq.unshift(s2);
    }
    return kq;
  }
  function soChu(w) { return Array.from(w.han || '').length; }
  // Đáp án nhiễu cho dạng Nghe: ưu tiên từ đọc gần giống (cùng phụ âm/vần, khác thanh); loại hẳn từ đọc y hệt (他/她/它 đều là tā)
  function nhieuNghe(w) {
    var goc = TV.boDau(w.py), dau = goc.slice(0, 2), pg = pyGon(w.py);
    var hop = S.kho.filter(function (x) { return x.ma !== w.ma && x.han !== w.han && pyGon(x.py) !== pg && x.doc !== '-'; });
    var gan = tron(hop.filter(function (x) { return TV.boDau(x.py) === goc || (TV.boDau(x.py).slice(0, 2) === dau && soChu(x) === soChu(w)); }));
    var cungDo = tron(hop.filter(function (x) { return soChu(x) === soChu(w); }));
    var chon = [], daCo = {};
    gan.concat(cungDo, tron(hop)).some(function (x) { if (daCo[x.ma] || daCo[pyGon(x.py)]) return false; daCo[x.ma] = daCo[pyGon(x.py)] = 1; chon.push(x); return chon.length === 3; });
    return chon;
  }
  function coAm(w) { return !KHONG_NGHE && w.doc !== '-' && TV.coGiong(w.doc); }
  function nutNghe(w) { return '<button type="button" class="tv-loa lt-nghe" data-doc="' + esc(w.doc || w.han) + '" aria-label="Nghe lại">' + TV.LOA + '</button>'; }
  var dA = function (k, html, dung) { return { k: k, html: html, dung: !!dung }; };   // một ô đáp án
  var hanO = function (x) { return '<span class="lt-dap-chu hanzi">' + esc(x.han) + '</span><span class="lt-dap-py">' + TV.pyHtml(x.py) + '</span>'; };

  // ---------- Tách câu ví dụ thành các khối (dùng pinyin có dấu cách theo từ để biết chỗ cắt chữ Hán) ----------
  var TRO_TU = '的了吗呢吧啊呀哦着过得地们';                          // trợ từ đứng lẻ thì gộp vào khối phía trước
  var LUONG_TU = '个本只张件位条次块口家种双些点辆杯瓶岁';               // lượng từ đi sau số / 这 那 thì gộp làm một khối
  var SO_CHI = '一二三四五六七八九十两几这那哪每半';
  var TOI_DA_KHOI = 8;
  var HO = '李王陈白张刘杨黄赵周吴徐孙马朱胡林郭何高罗郑梁谢宋唐许韩冯邓曹彭曾萧田董潘袁蔡蒋余于杜叶程魏苏吕丁任沈姚卢姜崔钟谭陆汪范金石廖贾夏韦付方邹熊白孟秦邱江尹薛闫段雷侯龙史陶黎贺顾毛郝龚邵万钱严覃武戴莫孔向汤安';   // họ thường gặp                                           // câu dài hơn thì gộp bớt các khối ngắn liền nhau
  function laHan(c) { return /[\u3400-\u9fff]/.test(c); }
  function demAmTiet(tu) {                                       // số âm tiết = số cụm nguyên âm (dấu ' và - ngắt âm tiết)
    var s = tu.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ü|u\u0308/g, 'v');
    return (s.match(/[aeiouv]+/g) || []).length;
  }
  function tachKhoi(cau) {
    var han = Array.from(cau.han), py = String(cau.py || '');
    var tuPy = py.split(/[\s，。？！、,.?!；;：:“”"‘’（）()…—]+/).filter(function (x) { return /[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/.test(x); });
    var khoi = [], j = 0;
    function boQuaDau() { var d = ''; while (j < han.length && !laHan(han[j])) d += han[j++]; return d; }
    var dauCau = boQuaDau();
    if (dauCau.trim()) return null;                              // câu mở đầu bằng ký tự lạ (số, chữ Latin…): bỏ
    for (var k = 0; k < tuPy.length; k++) {
      var n = demAmTiet(tuPy[k]); if (!n) return null;
      var chu = '';
      for (var m = 0; m < n; m++) { if (j >= han.length || !laHan(han[j])) return null; chu += han[j++]; }
      if (han[j] === '儿' && /r$/i.test(tuPy[k]) && !/^[eé]r$/i.test(tuPy[k].normalize('NFD').replace(/[\u0300-\u036f]/g, ''))) chu += han[j++];   // 儿化: wánr = 玩儿
      var dau = boQuaDau();
      khoi.push({ han: chu, py: tuPy[k], dau: dau.trim() });
    }
    if (j !== han.length) return null;                           // không khớp hết câu: không dùng
    // tên riêng viết hoa liền nhau (Lǐ Wén, Wáng Yīxuě…): họ và tên là một khối, không cắt đôi
    for (var q = khoi.length - 1; q > 0; q--) {
      var a0 = khoi[q - 1], a1 = khoi[q];
      if (!a0.dau && /^[A-ZĀÁǍÀĒÉĚÈŌÓǑÒ]/.test(a0.py) && /^[A-ZĀÁǍÀĒÉĚÈŌÓǑÒ]/.test(a1.py) && (q - 1 > 0 || HO.indexOf(a0.han) >= 0))   // đầu câu: chỉ gộp khi là họ (Wǒ viết hoa vì đứng đầu câu)
        khoi.splice(q - 1, 2, { han: a0.han + a1.han, py: a0.py + ' ' + a1.py, dau: a1.dau });
    }
    // A 不 A (是不是, 好不好…): cấu trúc vừa học, giữ làm một khối
    for (var r = khoi.length - 2; r > 0; r--) {
      if (khoi[r].han === '不' && !khoi[r - 1].dau && !khoi[r].dau && khoi[r - 1].han === khoi[r + 1].han)
        khoi.splice(r - 1, 3, { han: khoi[r - 1].han + '不' + khoi[r + 1].han, py: khoi[r - 1].py + ' ' + khoi[r].py + ' ' + khoi[r + 1].py, dau: khoi[r + 1].dau });
    }
    // gộp trợ từ đứng lẻ vào khối trước
    var gop = [];
    khoi.forEach(function (x) {
      var truoc = gop[gop.length - 1];
      var soLuong = truoc && !truoc.dau && x.han.length === 1 && LUONG_TU.indexOf(x.han) >= 0 && SO_CHI.indexOf(truoc.han.slice(-1)) >= 0;   // 一 + 个 → 一个
      if (truoc && !truoc.dau && x.han.length === 1 && (TRO_TU.indexOf(x.han) >= 0 || soLuong)) { truoc.han += x.han; truoc.py += ' ' + x.py; truoc.dau = x.dau; }
      else gop.push(x);
    });
    // quá nhiều khối: gộp cặp liền nhau ngắn nhất (không gộp qua dấu câu)
    var ep = 0;                                                  // số lần phải gộp ép (càng ít càng tự nhiên)
    while (gop.length > TOI_DA_KHOI) {
      var tot = -1, ngan = 1e9;
      for (var i = 0; i < gop.length - 1; i++) { if (gop[i].dau) continue; var d = gop[i].han.length + gop[i + 1].han.length; if (d < ngan) { ngan = d; tot = i; } }
      if (tot < 0) break;
      gop.splice(tot, 2, { han: gop[tot].han + gop[tot + 1].han, py: gop[tot].py + ' ' + gop[tot + 1].py, dau: gop[tot + 1].dau }); ep++;
    }
    if (gop.length < 3 || gop.length > TOI_DA_KHOI) return null;
    var cuoi = gop[gop.length - 1].dau; gop[gop.length - 1].dau = '';
    // dấu câu giữa câu (dấu phẩy…) đi theo khối đứng trước nó
    return { khoi: gop.map(function (x) { return { han: x.han + x.dau, py: x.py }; }), cuoi: cuoi, ep: ep };
  }

  // Câu ví dụ dùng cho dạng câu (nhớ lại để lần sau không tính lại)
  var CAU_DIEN = {}, CAU_XEP = {};
  // Câu của một từ: 2 câu ví dụ + câu trong kho câu luyện có từ đó (đúng phạm vi chặng). Mỗi LƯỢT bốc lại ngẫu nhiên (batDau xoá nhớ),
  // nên làm nhiều lượt gặp câu khác nhau; trong một lượt thì giữ nguyên.
  function cauCua(w) {
    var dai = S.kho.filter(function (x) { return x.han.length > w.han.length && x.han.indexOf(w.han) >= 0; }).map(function (x) { return x.han; });   // 我 nằm trong 我们: không đục
    return (w.cau || []).concat(CAU_THEO_TU[w.han] || []).filter(function (c, i, a) { return c.han.indexOf(w.han) >= 0 && !dai.some(function (d) { return c.han.indexOf(d) >= 0; }) &&
      trongPhamVi(c) && conLuot(c.han) && a.findIndex(function (x) { return x.han === c.han; }) === i; });
  }
  function cauDien(w) {                                      // chỉ chọn câu có đủ ít nhất 2 đáp án nhiễu không điền được vào chỗ trống
    if (!(w.ma in CAU_DIEN)) CAU_DIEN[w.ma] = tron(cauCua(w)).filter(function (c) {
      if ((c.han.split(w.han).join('').match(/[\u3400-\u9fff]/g) || []).length < 2) return false;   // ngoài chỗ trống phải còn ít nhất 2 chữ (bỏ "＿！")
      return !BAI || dapAnNhieu(w, S.kho, true, hopLyDien(c, w)).length >= 2; })[0] || null;
    return CAU_DIEN[w.ma];
  }
  // Một câu làm đề tối đa 3 lần trong lượt Bài tập; lượt nhanh 10 câu (Ôn tập, Test) không lặp câu nào.
  function toiDaCau() { return B && B.nhanh ? 1 : 3; }
  function conLuot(han) { return !B || !B.cauDem || (B.cauDem[han] || 0) < toiDaCau(); }
  function chotCau(han) {                                    // ghi nhận câu đã ra đề ở câu hỏi thứ B.i (mỗi câu hỏi tính một lần)
    if (!B.cauDem) B.cauDem = {};
    if (!B.daChot) B.daChot = {};
    if (B.daChot[B.i] === han) return;
    B.daChot[B.i] = han; B.cauDem[han] = (B.cauDem[han] || 0) + 1;
  }
  function cauDeCua(w, k) {                                  // câu làm đề của câu hỏi (nếu có)
    if (w.laHD) return w.hoi.han;
    if (k === 'dien') { var sp = dienCua(w); return sp && sp.cau.han; }
    if (k === 'xep' || k === 'dich') { var X = xepCua(w); return X && X.cau.han; }
    return null;
  }
  // Trước khi vẽ: câu đã chọn mà hết lượt dùng → chọn câu khác của từ đó / của điểm ngữ pháp đó; không còn thì đổi dạng (Trộn) hoặc bỏ câu ngữ pháp
  function giuLuat(w, k) {
    var han = cauDeCua(w, k);
    if (!han || (B.daChot && B.daChot[B.i] === han) || conLuot(han)) return k;
    if (w.laNP) {
      var nhom = NP_BAI[w.nhom] || [], thay = tron(nhom).filter(function (m) { return m.ma !== w.ma && conLuot(m.han) && m.dang.indexOf(k) >= 0; })[0];
      if (thay) { B.hang[B.i] = thay; return k; }
      return null;
    }
    if (!w.laHD) {
      delete CAU_DIEN[w.ma]; delete CAU_XEP[w.ma];
      if (cauDeCua(w, k)) return k;
      if (S.dang === 'tron') return 'chu';
    }
    return k;
  }
  function cauXep(w) {
    if (!(w.ma in CAU_XEP)) {
      var hop = cauCua(w).map(function (c) { var t = tachKhoi(c); if (t) t.cau = c; return t; }).filter(function (t) { return t && t.ep <= 1; });   // tách tự nhiên (gộp ép tối đa 1 lần)
      CAU_XEP[w.ma] = hop[Math.floor(Math.random() * hop.length)] || null;
    }
    return CAU_XEP[w.ma];
  }
  // Điền từ: { cau, tu (đáp án), viTri (câu ngữ pháp: chỉ đục đúng chỗ này; câu từ vựng: đục mọi chỗ có từ) }
  function dienCua(w) { if (w.laNP) return w.dien || null; var c = cauDien(w); return c ? { cau: c, tu: w } : null; }
  function cauDucLo(sp) {
    var h = sp.cau.han, o = '<span class="lt-o-trong" aria-label="chỗ trống">&nbsp;</span>';
    if (sp.viTri == null) return h.split(sp.tu.han).map(esc).join(o);
    return esc(h.slice(0, sp.viTri)) + o + esc(h.slice(sp.viTri + sp.tu.han.length));
  }
  function nutGoiY(c) { return !BAI && c && c.viet ? '<button type="button" class="lt-goi-y-nut" data-viet="' + esc(c.viet) + '">💡 Gợi ý nghĩa câu</button>' : ''; }
  function cauDayDu(c, w) {                                   // câu hoàn chỉnh sau khi trả lời: chữ (tô từ đang học) + loa + pinyin + nghĩa
    var dam = w && !w.laNP && w.han ? w.han : (w && w.dien ? w.dien.tu.han : '');
    var han = dam ? c.han.split(dam).map(esc).join('<b>' + esc(dam) + '</b>') : esc(c.han);
    return '<div class="lt-cau-du"><div class="lt-cau-han">' + TV.nutLoa(c.han, false, c.doc) + '<span class="hanzi">' + han + '</span></div>' +
      (c.py ? '<div class="lt-cau-py">' + esc(c.py) + '</div>' : '') + (c.viet ? '<div class="lt-cau-viet">' + esc(c.viet) + '</div>' : '') + '</div>';
  }

  // Ghép cụm từ: cụm = từ đang hỏi + một từ khác đã học (đứng trước hoặc sau). Nhiễu KHÁC nhóm từ loại với đáp án,
  // và ghép với từ đang hỏi KHÔNG ra một từ / cụm có thật (không có trong kho HSK 1–3, cụm từ, câu ví dụ đã học) → không có hai đáp án cùng đúng.
  // SIẾT 15/11/2026 (cô báo ＿工作: 也 và 什么 đều ghép được): nhiễu chỉ lấy trong DANH SÁCH CHO PHÉP theo vị trí và lớp từ (nhieuChoPhep),
  // không còn lấy "mọi từ cùng lớp". Từ nhiều lớp (工作 = danh từ / động từ) phải đúng với MỌI lớp.
  function lopsCua(x) {                                       // các lớp từ của một từ (D danh/đại từ · V · A · P · T); "danh từ / động từ" → D + V
    var kq = [];
    String(x.loai || '').split('/').forEach(function (p) {
      p = p.trim().toLowerCase();
      var l = /^(đại từ|danh từ)/.test(p) ? 'D' : /^phó từ/.test(p) ? 'P' : /^trợ từ/.test(p) ? 'T' : /^động từ/.test(p) ? 'V' : /^tính từ/.test(p) ? 'A' : '';
      if (l && kq.indexOf(l) < 0) kq.push(l);
    });
    return kq;
  }
  // Chữ được phép làm nhiễu quanh từ w (truoc = chỗ trống đứng TRƯỚC w). Mỗi chữ ở đây ghép với w KHÔNG ra cụm hoàn chỉnh nào:
  //  · trước danh từ: 还 再 只 也 吗 们 (không lấy 很 太: 很男人, 很中国 nói được; không lấy 的: 的人 là một phần của "X的人"; đại từ người: bỏ 还 vì 还你 = trả lại bạn; đại từ hỏi: chỉ 吗 们 vì 还什么, 也什么 nói được)
  //  · trước động từ thuần: 吗 的 们 (không lấy phó từ: 也 再 只 还 + ĐT là cụm đúng; không lấy 很 太: 很想, 太有)
  //  · trước danh từ / động từ (工作): chỉ 吗 们 (也工作, 再工作, 的工作, 很工作 đều ghép được)
  //  · trước tính từ: 吗 的 们
  //  · sau phó từ: đại từ người + 吗 的 们 (không lấy danh từ: 很男人, 很中国 nói được; không lấy 这 那 哪: 不那么, 只这样); 还: chỉ 吗 的 们 (还我 = trả lại tôi)
  //  · sau động từ: 们 也 只 (không lấy 还 再 太 很: 去还书, 想再, 想太多, 有很多 là đoạn đầu cụm đúng); 没有: 们 只 (没有也行)
  //  · sau tính từ: 也 再 还 们 (không lấy 很 太 只: 对很多人好, 大只, 小只)
  //  · sau danh từ / đại từ: 再 还 太 只 很 (không lấy 也: 我也 là câu đáp gọn); sau 这 那 哪: bỏ 只 (哪只猫)
  function nhieuChoPhep(w, truoc) {
    var K = lopsCua(w), h = w.han, co = function (l) { return K.indexOf(l) >= 0; };
    if (truoc) {
      if (co('V') && co('D')) return ['吗', '们'];
      if (co('V')) return ['吗', '的', '们'];
      if (co('A')) return ['吗', '的', '们'];
      if (co('D')) return DAI_TU_HOI.indexOf(h) >= 0 ? ['吗', '们'] : DAI_TU_NGUOI.indexOf(h) >= 0 ? ['再', '只', '也', '吗', '们'] : ['还', '再', '只', '也', '吗', '们'];
      return [];
    }
    if (co('P')) return (h === '还' ? [] : DAI_TU_NGUOI).concat(['吗', '的', '们']);
    if (co('V') && co('D')) return [];                        // danh từ / động từ đứng trước chỗ trống (工作＿): chưa có ca nào, không lấy nhiễu
    if (co('V')) return h === '没有' ? ['们', '只'] : ['们', '也', '只'];
    if (co('A')) return ['也', '再', '还', '们'];
    if (co('D')) return CHI_THI.indexOf(h) >= 0 ? ['再', '还', '太', '很'] : ['再', '还', '太', '只', '很'];
    return [];
  }
  var CUM_CACHE = {};
  function cumCua(w) {
    if (w.ma in CUM_CACHE) return CUM_CACHE[w.ma];
    var kq = [], theoHan = {};
    S.kho.forEach(function (x) { if (!theoHan[x.han]) theoHan[x.han] = x; });
    var cau = S.kho.map(function (x) { return (x.cau || []).map(function (c) { return c.han; }).join('|'); }).join('|');
    (w.cum || []).forEach(function (c) {
      var truoc = c.han.indexOf(w.han) !== 0, phan = truoc ? c.han.slice(0, c.han.length - w.han.length) : c.han.slice(w.han.length);
      if (truoc && c.han.slice(-w.han.length) !== w.han) return;
      var p = theoHan[phan]; if (!p || p.han === w.han || !c.py) return;
      var ghep = function (x) { return truoc ? x.han + w.han : w.han + x.han; }, cho = nhieuChoPhep(w, truoc), tru = [p.han, w.han], daCo = {}, nhieu = [];
      tron(S.kho).forEach(function (x) {
        if (cho.indexOf(x.han) < 0 || daCo[x.han] || tru.indexOf(x.han) >= 0 || !x.nghia) return;   // không xét chung nghĩa: đề chỉ hiện chữ + pinyin (吗 "không?" vẫn làm nhiễu của 不)
        var g = ghep(x); if (TU_DIEN[g] || cau.indexOf(g) >= 0) return;
        daCo[x.han] = 1; nhieu.push(x);
      });
      if (nhieu.length >= 2) kq.push({ c: c, p: p, truoc: truoc, nhieuDs: nhieu });
    });
    return (CUM_CACHE[w.ma] = kq.length ? kq : null);
  }
  function cumDang(w) {                                      // cụm của câu đang làm (giữ nguyên khi vẽ lại)
    if (B.cum && B.cum.i === B.i && B.cum.ma === w.ma) return B.cum.c;
    var ds = cumCua(w), c = ds[Math.floor(Math.random() * ds.length)];
    c = { c: c.c, p: c.p, truoc: c.truoc, nhieu: tron(c.nhieuDs).slice(0, 3) };
    B.cum = { i: B.i, ma: w.ma, c: c }; return c;
  }
  function hdKieu(w) {                                       // kiểu câu Hỏi – đáp đang làm (giữ nguyên khi vẽ lại)
    if (B.hd && B.hd.i === B.i && B.hd.ma === w.ma) return B.hd.k;
    var am = TV.coGiong(w.hoi.doc), k = { hoi: am ? 'nghe' : 'doc', dap: am && Math.random() < .5 ? 'nghe' : 'chu' };
    B.hd = { i: B.i, ma: w.ma, k: k }; return k;
  }
  function xepCua(w) { return w.laNP ? w.xep || null : cauXep(w); }

  var DANG = {
    tron:  { ten: 'Trộn tất cả', ico: '🔀' },
    chu: { ten: 'Chọn chữ Hán', ico: '✍️', lop: 'chu',
      de: function (w) { return '<div class="lt-de-nghia">' + esc(w.nghia) + '</div>'; },
      hoi: function (w) { return 'Chữ Hán nào mang nghĩa này?' + (w.loai ? ' <span class="tag">' + esc(w.loai) + '</span>' : ''); },
      dap: function (w) { return [dA(w.ma, hanO(w), 1)].concat(dapAnNhieu(w, S.kho).map(function (x) { return dA(x.ma, hanO(x)); })); },
      giai: function (w) { return giaiTu(w); } },
    nghe: { ten: 'Nghe chọn từ', ico: '🎧', lop: 'chu', dungDuoc: coAm,
      de: function (w) { return '<div class="lt-de-nghe">' + nutNghe(w) + '<small>Bấm loa để nghe lại</small></div>'; },
      hoi: function () { return 'Bạn nghe thấy từ nào?'; },
      dap: function (w) { return [dA(w.ma, hanO(w), 1)].concat(nhieuNghe(w).map(function (x) { return dA(x.ma, hanO(x)); })); },
      giai: function (w) { return giaiTu(w) + '<div class="lt-tu-nghia nho">' + esc(w.nghia) + '</div>'; },
      sauKhiVe: function (w) { setTimeout(function () { var n = khuBai.querySelector('.lt-nghe'); if (n) TV.doc(w.doc || w.han, n); }, 250); } },
    py: { ten: 'Chọn pinyin', ico: '🔤', lop: 'py',
      de: function (w) { return '<div class="lt-de-chu"><span class="hanzi">' + esc(w.han) + '</span></div><div class="lt-de-phu">' + esc(w.nghia) + '</div>'; },
      hoi: function () { return 'Chọn phiên âm đúng (chú ý thanh điệu)'; },
      dap: function (w) {
        var bt = bienThePy(w.py, w.han).slice(0, 3);
        if (bt.length < 3) dapAnNhieu(w, S.kho).some(function (x) { if (bt.indexOf(x.py) < 0 && x.py !== w.py) bt.push(x.py); return bt.length === 3; });
        return [dA(w.py, TV.pyHtml(w.py), 1)].concat(bt.map(function (p) { return dA(p, TV.pyHtml(p)); }));
      },
      giai: function (w) { return '<div class="lt-giai-tu">' + TV.nutLoa(w.han, false, w.doc) + '<span class="lt-tu-py">' + TV.pyHtml(w.py) + '</span></div>'; } },
    dien: { ten: 'Điền từ vào câu', ico: '🧱', lop: 'chu', dungDuoc: function (w) { return !!dienCua(w); },
      de: function (w) { return '<div class="lt-de-cau hanzi">' + cauDucLo(dienCua(w)) + '</div>' + (w.laNP ? '<div class="lt-de-phu">📐 Ngữ pháp: ' + honHop(w.np) + '</div>' : ''); },
      hoi: function (w) { return 'Chọn từ điền vào chỗ trống' + nutGoiY(dienCua(w).cau); },
      dap: function (w) { var sp = dienCua(w), t = sp.tu, nh = w.laNP ? tron(w.dien.nhieuDs).slice(0, 3) : dapAnNhieu(t, S.kho, true, hopLyDien(sp.cau, t));
        return [dA(t.ma, hanO(t), 1)].concat(nh.map(function (x) { return dA(x.ma, hanO(x)); })); },
      giai: function (w) { return cauDayDu(dienCua(w).cau, w.laNP ? w : dienCua(w).tu); },
      cauHoi: function (w) { return dienCua(w).cau.han; },
      anDeKhiXong: true },
    cum: { ten: 'Ghép cụm từ', ico: '🔗', lop: 'chu', dungDuoc: function (w) { return BAI && !!cumCua(w); },
      de: function (w) { var c = cumDang(w); return '<div class="lt-de-cau hanzi">' + (c.truoc ? '<span class="lt-o-trong" aria-label="chỗ trống">&nbsp;</span>' + esc(w.han) : esc(w.han) + '<span class="lt-o-trong" aria-label="chỗ trống">&nbsp;</span>') + '</div>' +
        '<div class="lt-de-phu"><span class="lt-py-de">' + TV.pyHtml(w.py) + '</span> · ' + esc(w.nghia) + '</div>'; },
      hoi: function (w) { return 'Chọn từ ghép với <b class="hanzi">' + esc(w.han) + '</b> thành cụm từ đúng'; },
      dap: function (w) { var c = cumDang(w); return [dA(c.p.ma, hanO(c.p), 1)].concat(c.nhieu.map(function (x) { return dA(x.ma, hanO(x)); })); },
      giai: function (w) { var c = cumDang(w); return '<div class="lt-giai-tu"><span class="hanzi">' + esc(c.c.han) + '</span>' + TV.nutLoa(c.c.han, false) + '<span class="lt-tu-py">' + esc(c.c.py) + '</span></div>'; },
      cauHoi: function (w) { var c = cumDang(w); return c.truoc ? '＿' + w.han : w.han + '＿'; },
      anDeKhiXong: true },
    // Hỏi – đáp là bài NGHE: câu hỏi chỉ có loa (chữ Hán + pinyin ẩn, hiện sau khi trả lời). Đáp án trộn hai kiểu theo từng câu:
    // "chu" hiện chữ Hán để chọn · "nghe" mỗi đáp án một loa, nghe rồi chọn. Máy không có giọng tiếng Trung: hiện chữ câu hỏi ("doc").
    hoidap: { ten: 'Hỏi – đáp', ico: '💬', lop: function (w) { return 'cau hd-' + hdKieu(w).dap; },
      de: function (w) {
        var k = hdKieu(w), chuHoi = '<div class="lt-hd-chu-hoi">' + TV.nutLoa(w.hoi.han, false, w.hoi.doc) + '<span class="lt-hd-chu"><span class="hanzi">' + esc(w.hoi.han) + '</span><span class="lt-hd-py">' + esc(w.hoi.py) + '</span></span></div>';
        if (k.hoi === 'doc') return '<div class="lt-de-cau lt-hd-hoi">' + chuHoi + '</div>';
        return '<div class="lt-de-nghe lt-hd-hoi">' + nutNghe(w.hoi) + '<small>Bấm loa để nghe lại câu hỏi</small></div><div class="lt-hd-an">' + chuHoi + '</div>';
      },
      hoi: function (w) { var k = hdKieu(w);
        return (k.hoi === 'doc' ? '💬 Đọc câu hỏi, chọn câu trả lời phù hợp' : '🎧 Nghe câu hỏi, chọn câu trả lời phù hợp') +
          (k.dap === 'nghe' ? '<small class="lt-hd-goi-y">Bấm 🔊 ở từng ô để nghe các câu trả lời, rồi bấm vào ô để chọn</small>' : ''); },
      dap: function (w) {
        var o = function (c) { return '<span class="tv-loa lt-hd-loa" role="button" tabindex="0" data-doc="' + esc(c.doc || c.han) + '" aria-label="Nghe câu trả lời">' + TV.LOA + '</span>' +
          '<span class="lt-hd-o"><span class="lt-dap-cau hanzi">' + esc(c.han) + '</span><span class="lt-dap-py">' + esc(c.py) + '</span></span>'; };
        return [dA('d', o(w.dap), 1)].concat(w.nhieu.map(function (c, i) { return dA('n' + i, o(c)); })); },
      sauKhiVe: function (w) { if (hdKieu(w).hoi === 'nghe') setTimeout(function () { var n = khuBai.querySelector('.lt-hd-hoi .lt-nghe'); if (n) TV.doc(w.hoi.doc || w.hoi.han, n); }, 250); },
      giai: function (w) { return (w.hoi.viet || w.dap.viet) ? '<div class="lt-hd-nghia">' + (w.hoi.viet ? '<span>' + esc(w.hoi.viet) + '</span>' : '') + (w.dap.viet ? '<span>→ ' + esc(w.dap.viet) + '</span>' : '') + '</div>' : ''; },
      cauHoi: function (w) { return w.hoi.han; } },   // giữ câu hỏi trên đề; đáp án đúng đã tô xanh trong các phương án (kèm pinyin) → lời giải chỉ cần nghĩa
    ghep: { ten: 'Ghép cặp', ico: '🧩', nhom: 5 },
    xep: { ten: 'Sắp xếp câu', ico: '🪜', dungDuoc: function (w) { return !!xepCua(w); } },
    dich: { ten: 'Xếp câu theo nghĩa', ico: '🧭', dungDuoc: function (w) { var X = xepCua(w); return BAI && !!(X && X.cau.viet); } },
    bo:  { ten: 'Ghép bộ thủ', ico: '🀄' },
    go:  { ten: 'Gõ chữ Hán', ico: '⌨️' }
  };
  var DANG_DS = ['tron', 'chu', 'nghe', 'py', 'ghep', 'cum', 'dien', 'xep', 'hoidap', 'bo', 'go'].filter(function (k) { return !(NHANH && k === 'go') && !(KHONG_NGHE && k === 'nghe') && (BAI || ['cum', 'dich', 'hoidap'].indexOf(k) < 0); });   // lượt nhanh: tắt gõ chữ; cụm, theo nghĩa, hỏi đáp: chỉ bài học
  var HD_TOI_DA = 8;                                         // Bài tập: mỗi lượt tối đa 8 cặp hỏi – đáp (bốc ngẫu nhiên, lượt sau đổi)
  var CAP_BO = ['1', '2', '3', 'KHO', 'LOI'];                       // Thư viện: Ghép bộ thủ chỉ áp dụng HSK 1–3 (và Từ khó)
  function coBo() { return BAI || CAP_BO.indexOf(S.cap) >= 0; }
  function giaiTu(w) { return '<div class="lt-giai-tu"><span class="hanzi">' + esc(w.han) + '</span>' + TV.nutLoa(w.han, false, w.doc) + '<span class="lt-tu-py">' + TV.pyHtml(w.py) + '</span></div>'; }

  // Trộn tất cả: tỉ lệ các dạng theo tầng (sơ cấp nặng phát âm, trung cấp nặng ngữ cảnh câu, cao cấp nặng mặt chữ)
  var TI_LE = {
    so:    { chu: 2, nghe: 3, py: 3, ghep: 1, dien: 2, xep: 2, go: 2 },
    trung: { chu: 2, nghe: 2, py: 2, ghep: 1, dien: 3, xep: 3, go: 2 },
    cao:   { chu: 3, nghe: 2, py: 2, ghep: 1, dien: 2, xep: 1, go: 1 },
    bai:   { chu: 2, nghe: 3, py: 3, ghep: 1, cum: 2, dien: 2, xep: 3, go: 2 }   // bài học (quy chuẩn Bài tập); Ghép bộ thủ, câu ngữ pháp, hỏi – đáp đi riêng
  };
  function tang() { if (BAI) return 'bai'; return SO_CAP.indexOf(S.cap) >= 0 ? 'so' : ['4', '5', '6'].indexOf(S.cap) >= 0 ? 'trung' : 'cao'; }
  function boc(w, i) {
    var tl = Object.assign({}, TI_LE[tang()]), tui = [];
    if (BAI && NP_BAI.length) { tl.xep = 1; tl.cum = 3; }  // bài có câu ngữ pháp (phần lớn là Sắp xếp): bớt Sắp xếp của câu từ vựng cho cân
    Object.keys(tl).forEach(function (k) {
      if (k === 'ghep' && B.hang.slice(i).filter(function (x) { return !dacBiet(x); }).length < 4) return;   // ghép cần ít nhất 4 từ còn lại
      if (DANG[k].dungDuoc && !DANG[k].dungDuoc(w)) return;
      for (var n = 0; n < tl[k]; n++) tui.push(k);
    });
    // Lượt Trộn dài (từ 12 câu): ĐỦ MỌI DẠNG trong lượt (Nhiên chốt 24/11/2026). Dạng nào chưa xuất hiện thì được ưu tiên bốc; xác suất tăng dần
    // theo số câu còn lại để các dạng rải đều, không dồn đầu lượt; Ghép cặp (cần ≥ 4 từ còn lại) bắt buộc bốc trước khi còn ≤ 11 từ.
    if (!NHANH && S.dang === 'tron' && B.hang.length >= 12 && tui.length) {
      var dung = {}; for (var j = 0; j < i; j++) if (B.kieu[j]) dung[B.kieu[j]] = 1;
      var chua = tui.filter(function (k, x, a) { return a.indexOf(k) === x && !dung[k]; }), con = B.hang.length - i;
      if (chua.length && (chua.indexOf('ghep') >= 0 && con <= 11 || Math.random() < chua.length / Math.max(chua.length, con - 4)))
        return chua.indexOf('ghep') >= 0 && con <= 11 ? 'ghep' : chua[Math.floor(Math.random() * chua.length)];
    }
    return tui[Math.floor(Math.random() * tui.length)] || 'chu';
  }

  // Trắc nghiệm gọn: đề + 4 đáp án 2×2 + nút "Câu tiếp" ngay dưới; lời giải hiện ngay trong khung đề
  function veTracNghiem(w, kieu) {
    var D = DANG[kieu];
    var dap = B.dap && B.dap.i === B.i ? B.dap.ds : tron(D.dap(w));
    B.dap = { i: B.i, ds: dap, kieu: kieu, chon: B.dap && B.dap.i === B.i && !lopDang() ? B.dap.chon : null };
    khuBai.innerHTML = dauCau(w, kieu) +
      '<div class="lt-de">' + D.de(w) + '<p class="lt-hoi">' + D.hoi(w) + '</p></div>' +
      '<div class="lt-dap ' + (typeof D.lop === 'function' ? D.lop(w) : D.lop) + '">' + dap.map(function (x, k) {
        return '<button type="button" class="lt-dap-o' + (B.dap.chon === k ? ' chon' : '') + '" data-k="' + k + '" data-so="' + (k + 1) + '"' + '><span class="lt-so">' + (k + 1) + '</span>' + x.html + '</button>';
      }).join('') + '</div>' +
      '<div class="lt-nut-the lt-nut-tiep" hidden><button type="button" class="btn solid lt-tiep"></button></div>';
    if (D.sauKhiVe && !CHAM) D.sauKhiVe(w);
    if (window.QM_LT_LOP && QM_LT_LOP.dangBat()) QM_LT_LOP.sauVeCau();
  }
  function traLoi(nut) {
    var w = B.hang[B.i], hop = khuBai.querySelector('.lt-dap');
    if (!hop || hop.classList.contains('xong')) return;
    if (hoan()) {                                            // chưa nộp bài: chỉ đánh dấu ô đang chọn, đổi lại được
      B.dap.chon = +nut.dataset.k; hop.querySelectorAll('.lt-dap-o').forEach(function (b) { b.classList.toggle('chon', b === nut); b.setAttribute('aria-pressed', b === nut); });
      amThanh('cham'); return luuTam();
    }
    hop.classList.add('xong');
    var ds = B.dap.ds, D = DANG[B.dap.kieu], dung = !!nut && ds[+nut.dataset.k].dung;
    hop.querySelectorAll('.lt-dap-o').forEach(function (b) { b.disabled = true; if (ds[+b.dataset.k].dung) b.classList.add('dung'); });
    if (!dung && nut) nut.classList.add('sai');
    amThanh(dung ? 'dung' : 'sai');
    var dungO = ds.filter(function (x) { return x.dung; })[0];
    var themKho = ghiKetQua(w, dung, true, { dang: D.ten + (w.laNP ? ' · ngữ pháp' : ''), cauHoi: B.dap.kieu === 'chu' ? w.nghia : D.cauHoi ? D.cauHoi(w) : w.han,
      dapAn: chu(dungO.html), chon: nut ? chu(ds[+nut.dataset.k].html) : BT });
    var saoO = khuBai.querySelector('.lt-sao'); if (saoO) saoO.outerHTML = nutSao(w);
    var de = khuBai.querySelector('.lt-de'); de.classList.add('xong');   // thu gọn đề để lời giải không đẩy nút Câu tiếp xuống
    if (D.anDeKhiXong) de.querySelectorAll('.lt-de-cau, .lt-de-phu, .lt-de > .lt-tu-py').forEach(function (x) { x.remove(); });   // câu hoàn chỉnh trong lời giải thay cho đề
    khuBai.querySelector('.lt-hoi').outerHTML = '<div class="lt-giai"><div class="lt-ket ' + (dung ? 'dung' : 'sai') + '">' +
      (dung ? '🎉 Chính xác!' : (nut ? '❌ Chưa đúng' : '❌ Bỏ trống') + (themKho ? ' · đã thêm vào ⭐ Từ khó' : '')) + '</div>' + D.giai(w) + '</div>';
    hienNutTiep();
  }
  function hienNutTiep() {
    if (CHAM) return;
    var nt = khuBai.querySelector('.lt-nut-tiep'); nt.hidden = false;
    nt.innerHTML = '<button type="button" class="btn solid lt-tiep">' + (B.i + 1 < B.hang.length ? 'Câu tiếp ›' : 'Xem kết quả ›') + '</button>';
    nt.querySelector('.lt-tiep').focus({ preventScroll: true });
    if (nt.getBoundingClientRect().bottom > khuatDuoi()) giuTrongManHinh();   // nút Câu tiếp bị khuất thì đưa khung bài lên
  }

  // ---------- Sắp xếp câu: chạm khối bên dưới để đưa lên dòng trả lời, chạm khối trên dòng để trả về ----------
  function veXep(w, k) {
    var cu = B.xep && B.xep.i === B.i && !B.xep.xong ? B.xep : null, X = cu ? cu.X : xepCua(w), n = X.khoi.length, thuTu = cu && cu.thuTu, dich = k === 'dich';
    if (!thuTu) do { thuTu = tron(X.khoi.map(function (_, i) { return i; })); } while (n > 1 && thuTu.every(function (v, i) { return v === i; }));   // không để trùng thứ tự gốc
    B.xep = { i: B.i, X: X, dat: cu ? cu.dat : [], dich: dich, thuTu: thuTu };
    khuBai.innerHTML = dauCau(w, dich ? 'dich' : 'xep') +
      '<div class="lt-de lt-de-xep">' + (dich ? '<div class="lt-de-nghia lt-de-dich">' + esc(X.cau.viet) + '</div>' : '') +
        '<p class="lt-hoi">' + (dich ? 'Xếp các khối thành câu tiếng Trung có nghĩa như trên' : 'Sắp xếp các khối thành câu đúng' + nutGoiY(X.cau)) +
        (w.laNP ? ' <span class="tag">📐 ' + honHop(w.np) + '</span>' : '') + '</p>' +
        '<div class="lt-xep-dong" aria-label="Câu của bạn"><span class="lt-xep-cho">Chạm các khối bên dưới theo thứ tự</span></div></div>' +
      '<div class="lt-xep-kho">' + thuTu.map(function (i) {
        return '<button type="button" class="lt-khoi" data-i="' + i + '"><span class="hanzi">' + esc(X.khoi[i].han) + '</span><span class="lt-khoi-py lt-py-de">' + esc(X.khoi[i].py) + '</span></button>'; }).join('') + '</div>' +
      '<div class="lt-nut-the lt-nut-tiep"><button type="button" class="btn lt-xep-xoa">↺ Xếp lại</button><button type="button" class="btn solid lt-xep-kt" disabled>Kiểm tra</button></div>';
    if (B.xep.dat.length) veDongXep();
  }
  function veDongXep() {
    var Bx = B.xep, dong = khuBai.querySelector('.lt-xep-dong');
    dong.innerHTML = Bx.dat.length ? Bx.dat.map(function (i) { return '<button type="button" class="lt-khoi tren" data-i="' + i + '"><span class="hanzi">' + esc(Bx.X.khoi[i].han) + '</span></button>'; }).join('') +
      (Bx.dat.length === Bx.X.khoi.length ? '<span class="lt-xep-cuoi hanzi">' + esc(Bx.X.cuoi) + '</span>' : '') : '<span class="lt-xep-cho">Chạm các khối bên dưới theo thứ tự</span>';
    khuBai.querySelectorAll('.lt-xep-kho .lt-khoi').forEach(function (b) { b.classList.toggle('da-dat', Bx.dat.indexOf(+b.dataset.i) >= 0); });
    khuBai.querySelector('.lt-xep-kt').disabled = Bx.dat.length !== Bx.X.khoi.length;
  }
  function chamXep(nut) {
    var Bx = B.xep; if (!Bx || Bx.xong) return;
    var i = +nut.dataset.i;
    if (nut.classList.contains('tren')) Bx.dat.splice(Bx.dat.indexOf(i), 1);
    else if (Bx.dat.indexOf(i) < 0) Bx.dat.push(i);
    amThanh('cham'); veDongXep(); luuTam();
  }
  function kiemTraXep() {
    var Bx = B.xep, w = B.hang[B.i]; if (!Bx || Bx.xong) return;
    Bx.xong = true;
    var cua = Bx.dat.map(function (i) { return Bx.X.khoi[i].han; }).join(''), goc = Bx.X.khoi.map(function (k) { return k.han; }).join('');
    var dung = cua === goc;                                         // so theo chữ: hai khối giống nhau đổi chỗ vẫn tính đúng
    amThanh(dung ? 'dung' : 'sai');
    ghiKetQua(w, dung, false, { dang: (Bx.dich ? 'Xếp câu theo nghĩa' : 'Sắp xếp câu') + (w.laNP ? ' · ngữ pháp' : ''), cauHoi: Bx.dich ? Bx.X.cau.viet : Bx.X.cau.han, dapAn: goc + Bx.X.cuoi, chon: cua ? cua + Bx.X.cuoi : BT });   // xếp câu có thể có nhiều cách đúng → sai không tự thêm vào Từ khó
    khuBai.querySelector('.lt-xep-dong').classList.add(dung ? 'dung' : 'sai');
    khuBai.querySelectorAll('.lt-khoi').forEach(function (b) { b.disabled = true; });
    var de = khuBai.querySelector('.lt-de-xep'); de.classList.add('xong');
    khuBai.querySelector('.lt-xep-kho').remove();
    var dd = de.querySelector('.lt-de-dich'); if (dd) dd.remove();
    de.querySelector('.lt-hoi').outerHTML = '<div class="lt-giai"><div class="lt-ket ' + (dung ? 'dung' : 'sai') + '">' + (dung ? '🎉 Chính xác!' : !cua ? '❌ Bỏ trống' : '❌ Chưa khớp với câu gốc') + '</div>' +
      (dung || !cua ? '' : '<p class="lt-xep-note">Câu gốc ở dưới. Có câu xếp được nhiều cách; thấy câu mình cũng đúng thì hỏi cô nhé.</p>') +
      cauDayDu(Bx.X.cau, w) + '</div>';
    hienNutTiep();
  }

  // ---------- Ghép bộ thủ (bài học): chọn đủ các thành phần ghép thành chữ ----------
  // Thành phần không phải bộ thủ (尔, 五, 你…) vẫn được giải thích ngắn trong lời giải.
  var THANH_PHAN = { '尔': { pinyin: 'ěr', ten: 'thành phần 尔', nghia: 'phần bên phải của 你' }, '五': { pinyin: 'wǔ', ten: 'chữ 五', nghia: 'số 5, gợi âm đọc' },
    '你': { pinyin: 'nǐ', ten: 'chữ 你', nghia: 'bạn' } };
  function moTaPhan(p) {
    var b = BO_THU[p], t = CT.tp[p] || {};
    if (b) return { pinyin: b.pinyin || '', ten: b.ten || '', nghia: b.nghia || '', ghiChu: t.ghiChu || '' };
    if (t.ten) return { pinyin: t.py || '', ten: t.ten, nghia: t.nghia || '', ghiChu: t.ghiChu || '' };
    b = THANH_PHAN[p] || {}; return { pinyin: b.pinyin || '', ten: b.ten || '', nghia: b.nghia || '', ghiChu: '' };
  }
  // Thành phần nhiễu KHÔNG được là cách tách khác cũng đúng của chữ: nằm trong chữ (去 trong 法 → loại 去 khác chữ), dạng biến thể của cùng bộ (讠/言, 氵/水, 亻/人…),
  // hoặc là thành phần con / thành phần cha của một phần đúng (相 = 木 + 目: có 木, 目 thì không dùng 相 làm nhiễu và ngược lại)
  var BO_TUONG_DUONG = [['讠', '言'], ['氵', '水'], ['亻', '人'], ['忄', '心'], ['扌', '手'], ['钅', '金'], ['饣', '食'], ['刂', '刀'], ['王', '玉'], ['月', '⺼', '肉'], ['艹', '艸'], ['辶', '走'], ['犭', '犬'], ['罒', '网'], ['灬', '火'], ['日', '曰'], ['口', '囗']];
  function boGanDung(w, p) {
    if (w.han.indexOf(p) >= 0) return true;
    var tuong = false;
    BO_TUONG_DUONG.forEach(function (g) { if (g.indexOf(p) >= 0 && w.phan.some(function (q) { return g.indexOf(q) >= 0; })) tuong = true; });
    if (tuong) return true;
    var con = function (x, y) { var m = /[（(]([^）)]*)[）)]/.exec(moTaPhan(x).nghia || ''); return !!m && m[1].indexOf(y) >= 0; };   // x gồm y
    return w.phan.some(function (q) { return con(q, p) || con(p, q); });
  }
  function veBo(w) {
    var tatCa = {};
    GHEP_BAI.forEach(function (g) { g.phan.forEach(function (p) { tatCa[p] = 1; }); });
    Object.keys(BO_THU).forEach(function (p) { tatCa[p] = 1; });
    if (!BAI) Object.keys(CT.tp).forEach(function (p) { tatCa[p] = 1; });
    var nhieu = tron(Object.keys(tatCa).filter(function (p) { return w.phan.indexOf(p) < 0 && !boGanDung(w, p); })).slice(0, Math.max(3, 6 - w.phan.length));
    var o = B.bo && B.bo.i === B.i ? B.bo.o : tron(w.phan.concat(nhieu));
    B.bo = { i: B.i, o: o, chon: B.bo && B.bo.i === B.i && !B.bo.xong ? B.bo.chon : [] };
    khuBai.innerHTML = dauCau(w, 'bo') +
      '<div class="lt-de"><div class="lt-de-chu"><span class="hanzi">' + esc(w.han) + '</span></div><p class="lt-hoi">Chọn đủ các thành phần ghép thành chữ này' + (CT.chu[w.han] ? ' <span class="tag">' + esc(CT.chu[w.han].k) + '</span>' : '') + '</p></div>' +
      '<div class="lt-bo">' + o.map(function (p, k) { return '<button type="button" class="lt-bo-o' + (B.bo.chon.indexOf(p) >= 0 ? ' chon' : '') + '" data-p="' + esc(p) + '"><span class="hanzi">' + esc(p) + '</span></button>'; }).join('') + '</div>' +
      '<div class="lt-nut-the lt-nut-tiep"><button type="button" class="btn solid lt-bo-kt" disabled>Kiểm tra</button></div>';
  }
  function chamBo(nut) {
    var Bo = B.bo; if (!Bo || Bo.xong) return;
    var p = nut.dataset.p, k = Bo.chon.indexOf(p);
    if (k >= 0) Bo.chon.splice(k, 1); else Bo.chon.push(p);
    nut.classList.toggle('chon', k < 0); amThanh('cham');
    khuBai.querySelector('.lt-bo-kt').disabled = !Bo.chon.length; luuTam();
  }
  function kiemTraBo() {
    var Bo = B.bo, w = B.hang[B.i]; if (!Bo || Bo.xong || (!Bo.chon.length && !CHAM)) return;
    Bo.xong = true;
    var dung = Bo.chon.length === w.phan.length && w.phan.every(function (p) { return Bo.chon.indexOf(p) >= 0; });
    khuBai.querySelectorAll('.lt-bo-o').forEach(function (b) {
      b.disabled = true; var co = w.phan.indexOf(b.dataset.p) >= 0;
      if (co) b.classList.add('dung'); else if (b.classList.contains('chon')) b.classList.add('sai');
    });
    amThanh(dung ? 'dung' : 'sai');
    ghiKetQua(w, dung, false, { dang: 'Ghép bộ thủ', cauHoi: w.han, dapAn: w.phan.join(' + '), chon: Bo.chon.join(' + ') || BT });
    khuBai.querySelector('.lt-de').classList.add('xong', 'lt-de-bo');   // lời giải đã ghi lại chữ: ẩn chữ to ở đề cho gọn
    khuBai.querySelector('.lt-hoi').outerHTML = '<div class="lt-giai"><div class="lt-ket ' + (dung ? 'dung' : 'sai') + '">' + (dung ? '🎉 Chính xác!' : Bo.chon.length ? '❌ Chưa đúng' : '❌ Bỏ trống') + '</div>' +
      '<div class="lt-bo-giai"><span class="hanzi">' + esc(w.han) + '</span> = ' + w.phan.map(function (p) { var m = moTaPhan(p);
        return '<span class="lt-bo-phan"><b class="hanzi">' + esc(p) + '</b><small>' + esc([m.pinyin, m.ten, m.nghia].filter(Boolean).join(' · ')) + '</small></span>'; }).join('<i>+</i>') + '</div>' +
      w.phan.map(function (p) { return moTaPhan(p).ghiChu; }).filter(function (g, i, a) { return g && a.indexOf(g) === i; }).map(function (g) { return '<p class="lt-bo-ghi">💡 ' + esc(g) + '</p>'; }).join('') + '</div>';
    khuBai.querySelector('.lt-nut-tiep').innerHTML = '';
    hienNutTiep();
  }

  // ---------- Gõ chữ Hán (bài học): nhìn phiên âm + nghĩa, gõ lại chữ Hán bằng bộ gõ tiếng Trung ----------
  var DAU_NUA = /[,.?!:;"'()]/, DAU_TOAN = /[，。？！：；“”‘’（）、…]/g;
  function chamGo(dapAn, go) {                                // đúng / sai chữ / thiếu dấu câu / dấu nửa chiều
    if (go === dapAn) return 'dung';
    var a = dapAn.replace(DAU_TOAN, ''), b = go.replace(DAU_TOAN, '').replace(/[,.?!:;"'()]/g, '');
    if (a !== b) return 'chu';
    return DAU_NUA.test(go) ? 'nua' : 'dau';
  }
  // Hai kiểu đề, máy chọn ngẫu nhiên: 🎧 Nghe rồi gõ (máy không có giọng đọc thì tự đổi sang kiểu nghĩa) · 📝 Nhìn nghĩa rồi gõ
  // (pinyin ở đề theo nút "Pinyin": người mới bật để có gợi ý). Chấm rộng tay: gõ một từ khác trong kho mà đọc y hệt (kiểu nghe)
  // hoặc chung nghĩa (kiểu nghĩa) vẫn tính đúng, vì đề không phân biệt được.
  function veGo(w) {
    var kieu = B.go && B.go.i === B.i ? B.go.kieu : (coAm(w) && Math.random() < .5 ? 'nghe' : 'nghia');
    var chuBai = {}; (BAI ? S.kho : tron(S.kho).slice(0, 60)).forEach(function (x) { Array.from(x.han).forEach(function (c) { chuBai[c] = 1; }); });
    var cua = Array.from(w.han), nhieu = tron(Object.keys(chuBai).filter(function (c) { return cua.indexOf(c) < 0; })).slice(0, Math.max(3, 6 - cua.length));
    var o = B.go && B.go.i === B.i ? B.go.o : tron(cua.concat(nhieu));
    B.go = { i: B.i, o: o, kieu: kieu, v: B.go && B.go.i === B.i ? B.go.v || '' : '' };
    var de = kieu === 'nghe'
      ? '<div class="lt-de-nghe">' + nutNghe(w) + '<small>Bấm loa để nghe lại</small></div><p class="lt-hoi">🎧 Nghe rồi gõ chữ Hán (bật bộ gõ tiếng Trung Pinyin)</p>'
      : '<div class="lt-de-nghia">' + esc(w.nghia) + '</div><div class="lt-tu-py lt-py-de">' + TV.pyHtml(w.py) + '</div>' +
        '<p class="lt-hoi">📝 Gõ chữ Hán mang nghĩa này' + (w.loai ? ' <span class="tag">' + esc(w.loai) + '</span>' : '') + '</p>';
    khuBai.innerHTML = dauCau(w, 'go') + '<div class="lt-de">' + de + '</div>' +
      '<div class="lt-go"><input type="text" class="lt-go-o" lang="zh-CN" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Gõ chữ Hán">' +
        '<button type="button" class="btn solid lt-go-kt">Kiểm tra</button></div>' +
      '<p class="lt-go-bao" aria-live="polite"></p>' +
      '<div class="lt-go-phu"><button type="button" class="lt-go-giup">Không gõ được? Bấm chọn chữ</button>' +
        '<div class="lt-go-chu" hidden>' + o.map(function (c) { return '<button type="button" class="lt-go-c hanzi" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') +
        '<button type="button" class="lt-go-xoa" aria-label="Xoá một chữ">⌫</button></div></div>' +
      '<div class="lt-nut-the lt-nut-tiep" hidden><button type="button" class="btn solid lt-tiep"></button></div>';
    var inp = khuBai.querySelector('.lt-go-o');
    inp.value = B.go.v; if (CHAM) return;
    var gx = B.go; inp.addEventListener('input', function () { gx.v = inp.value; gx.nhac = 0; khuBai.querySelector('.lt-go-bao').textContent = ''; luuTam(); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); e.stopPropagation(); if (hoan()) diTiep(); else kiemTraGo(); } });
    if (daTuongTac || B.i) setTimeout(function () { inp.focus({ preventScroll: true }); }, 50);
    if (kieu === 'nghe') setTimeout(function () { var n = khuBai.querySelector('.lt-nghe'); if (n) TV.doc(w.doc || w.han, n); }, 250);
  }
  var NHAC_LATINH = '⌨️ Bạn đang gõ <b>chữ cái Latinh</b>. Hãy bật <b>bộ gõ tiếng Trung (Pinyin)</b> rồi gõ lại, hoặc bấm "Không gõ được?" để chọn chữ.';
  function laLatinh(v) { return /^[A-Za-z\u00C0-\u024F\u1E00-\u1EFF'·]+$/.test(String(v || '').replace(/\s+/g, '')); }
  function kiemTraGo() {
    var w = B.hang[B.i], inp = khuBai.querySelector('.lt-go-o'), bao = khuBai.querySelector('.lt-go-bao');
    if (!inp || inp.disabled) return;
    var go = inp.value.replace(/\s+/g, '');
    if (!go && !CHAM) { bao.textContent = 'Bạn chưa gõ gì cả.'; return; }
    if (!CHAM && laLatinh(go)) { bao.innerHTML = NHAC_LATINH; return; }   // đang gõ chữ cái Latinh: không tính sai, nhắc bật bộ gõ
    inp.disabled = true; khuBai.querySelector('.lt-go-kt').disabled = true;
    khuBai.querySelectorAll('.lt-go-c, .lt-go-xoa, .lt-go-giup').forEach(function (b) { b.disabled = true; });
    var kieu = B.go.kieu, kq = chamGo(w.han, go), khac = null;
    if (kq !== 'dung') {                                     // từ khác trong kho cũng khớp đề (đọc y hệt / chung nghĩa)
      khac = S.kho.filter(function (x) { return x.han === go.replace(DAU_TOAN, '') && x.ma !== w.ma &&
        (kieu === 'nghe' ? pyGon(x.py) === pyGon(w.py) : trungNghia(x, w)); })[0] || null;
      if (khac) kq = 'dung';
    }
    var dung = kq === 'dung';
    amThanh(dung ? 'dung' : 'sai');
    var themKho = ghiKetQua(w, dung, true, { dang: 'Gõ chữ Hán · ' + (kieu === 'nghe' ? 'nghe' : 'nhìn nghĩa'), cauHoi: kieu === 'nghe' ? '🎧 ' + w.py : w.nghia, dapAn: w.han, chon: go || BT });
    khuBai.querySelector('.lt-sao').outerHTML = nutSao(w);
    inp.classList.add(dung ? 'dung' : 'sai');
    bao.innerHTML = '';
    khuBai.querySelector('.lt-de').classList.add('xong');
    khuBai.querySelector('.lt-hoi').outerHTML = '<div class="lt-giai"><div class="lt-ket ' + (dung ? 'dung' : 'sai') + '">' +
      (dung ? (khac ? '🎉 Cũng đúng! ' + esc(khac.han) + ' cũng ' + (kieu === 'nghe' ? 'đọc là ' + esc(khac.py) : 'mang nghĩa này') + '. Từ của câu này là:' : '🎉 Chính xác!') : '❌ ' + (!go ? 'Bỏ trống' : { chu: 'Sai chữ', dau: 'Đúng chữ nhưng thiếu hoặc thừa dấu câu', nua: 'Dấu câu phải là dấu tiếng Trung (toàn chiều), vd ，。？！' })[kq] + (themKho ? ' · đã thêm vào ⭐ Từ khó' : '')) + '</div>' + giaiTu(w) + '</div>';
    hienNutTiep();
  }

  // ---------- Ghép cặp 2 cột: mỗi lượt 4–5 từ, ngẫu nhiên một trong 3 kiểu, lượt sau không lặp kiểu lượt trước ----------
  // Chạm một ô bên trái rồi một ô bên phải (thứ tự nào cũng được). Từ trùng pinyin / trùng nghĩa chính vẫn tính đúng.
  var KIEU_GHEP = [
    { trai: 'han', phai: 'ng', ten: 'Chữ Hán ↔ Nghĩa' },
    { trai: 'han', phai: 'py', ten: 'Chữ Hán ↔ Pinyin' },
    { trai: 'py',  phai: 'ng', ten: 'Pinyin ↔ Nghĩa' }
  ];
  var TEN_COT = { han: 'Chữ Hán', py: 'Pinyin', ng: 'Nghĩa' }, TEN_COT_NHO = { han: 'chữ Hán', py: 'pinyin', ng: 'nghĩa' };
  var kieuGhepTruoc = -1;
  function noiDungO(w, loai) { return loai === 'han' ? '<span class="hanzi">' + esc(w.han) + '</span>' : loai === 'py' ? TV.pyHtml(w.py) : esc(w.nghia); }
  function giongNhau(a, b, loai) { return a === b || (loai === 'han' ? a.han === b.han : loai === 'py' ? pyGon(a.py) === pyGon(b.py) : trungNghia(a, b)); }
  // Hai từ "đụng nhau" trong một lượt ghép: cùng chữ, hoặc cùng pinyin (khi có cột pinyin), hoặc chung nghĩa (khi có cột nghĩa)
  // → nối kiểu nào cũng hợp lý, không chấm được. Chọn nhóm từ không đụng nhau, từ bị đụng dời xuống sau trong lượt.
  function dungNhau(a, b, K) {
    var cot = [K.trai, K.phai];
    return a.han === b.han || (cot.indexOf('py') >= 0 && pyGon(a.py) === pyGon(b.py)) || (cot.indexOf('ng') >= 0 && trungNghia(a, b));
  }
  function chonNhomGhep(n, K) {
    var con = B.hang.slice(B.i), nhom = [], doi = [];
    con.forEach(function (w) { if (!dacBiet(w) && nhom.length < n && !nhom.some(function (x) { return dungNhau(x, w, K); })) nhom.push(w); else doi.push(w); });
    B.hang = B.hang.slice(0, B.i).concat(nhom, doi);
    return nhom;
  }
  function veGhep() {
    if (B.ghep && B.ghep.i === B.i && B.ghep.phai && B.trang) return veKhungGhep();   // mở lại nhóm đã làm
    var chon = [0, 1, 2].filter(function (k) { return k !== kieuGhepTruoc; }), ki = chon[Math.floor(Math.random() * chon.length)];
    kieuGhepTruoc = ki;
    var K = KIEU_GHEP[ki];
    var muc = B.hang[B.i];
    var ds = muc && muc.laGhep ? muc.ghepDs : chonNhomGhep(Math.min(DANG.ghep.nhom, B.hang.length - B.i), K), n = ds.length;
    if (S.dang === 'tron' && n < 3) { B.kieu[B.i] = 'chu'; return veTracNghiem(B.hang[B.i], 'chu'); }   // trộn: không đủ từ để ghép thì đổi sang dạng khác
    B.ghep = { i: B.i, ds: ds, K: K, sai: {}, xong: 0, a: null, b: null, cap: {}, phai: tron(ds.map(function (_, i) { return i; })) };
    veKhungGhep();
  }
  function veKhungGhep() {
    var G = B.ghep, ds = G.ds, n = ds.length, K = G.K, muc = B.hang[B.i];
    G.a = G.b = null;
    // Một lưới duy nhất, xếp xen kẽ ô trái – ô phải theo từng hàng: hai ô cùng hàng luôn cao bằng nhau, tiêu đề thẳng cột với ô
    var trai = ds.map(function (_, i) { return i; }), phai = G.phai;
    function o(ben, loai, i) { return '<button type="button" class="lt-gh-o ' + loai + '" data-ben="' + ben + '" data-i="' + i + '">' + noiDungO(ds[i], loai) + '</button>'; }
    var hang = trai.map(function (i, r) { return o('a', K.trai, i) + o('b', K.phai, phai[r]); }).join('');
    khuBai.innerHTML = '<div class="lt-dau-bai"><span class="lt-dem">' + (S.dang === 'tron' ? '🔀 ' : '') + 'Ghép cặp · ' + K.ten + ' · ' + (muc && muc.laGhep ? (B.i + 1) + '/' + B.hang.length : 'từ ' + (B.i + 1) + '–' + (B.i + n) + '/' + B.hang.length) + '</span><span class="lt-dau-nut">' + oDongHo() + nutAm() + '</span></div>' +
      '<div class="lt-vach lt-vach-bai"><i class="thuoc" style="width:' + (B.i / B.hang.length * 100) + '%"></i></div>' +
      '<p class="lt-hoi lt-hoi-ghep">Ghép mỗi <b>' + TEN_COT_NHO[K.trai] + '</b> với <b>' + TEN_COT_NHO[K.phai] + '</b> tương ứng</p>' +
      '<div class="lt-ghep k-' + K.trai + '-' + K.phai + '"><div class="lt-gh-nhan ' + K.trai + '">' + TEN_COT[K.trai] + '</div><div class="lt-gh-nhan ' + K.phai + '">' + TEN_COT[K.phai] + '</div>' + hang + '</div>' +
      '<div class="lt-nut-the lt-nut-tiep" hidden><button type="button" class="btn solid lt-tiep"></button></div>';
    veCap();
  }
  // Chưa nộp: mỗi cặp vừa nối mang chung một số + màu; chạm lại một ô đã nối thì gỡ cặp đó ra để nối lại
  function veCap() {
    var G = B.ghep, so = {}; Object.keys(G.cap || {}).forEach(function (a) { so['a' + a] = so['b' + G.cap[a].b] = G.cap[a].so; });
    khuBai.querySelectorAll('.lt-gh-o').forEach(function (b) { var s0 = so[b.dataset.ben + b.dataset.i]; b.classList.toggle('cap', !!s0); if (s0) b.dataset.cap = s0; else b.removeAttribute('data-cap'); b.classList.remove('chon'); });
  }
  function noiGhep(nut) {
    var G = B.ghep, ben = nut.dataset.ben, i = +nut.dataset.i;
    if (nut.dataset.cap) {
      Object.keys(G.cap).forEach(function (a) { if (G.cap[a].so === +nut.dataset.cap) delete G.cap[a]; });
      G.a = G.b = null; amThanh('cham'); veCap(); return luuTam();
    }
    if (G[ben] === nut) { nut.classList.remove('chon'); G[ben] = null; return; }
    if (G[ben]) G[ben].classList.remove('chon');
    G[ben] = nut; nut.classList.add('chon'); amThanh('cham');
    if (!G.a || !G.b) return;
    var dung = {}, s0 = 1; Object.keys(G.cap).forEach(function (a) { dung[G.cap[a].so] = 1; }); while (dung[s0]) s0++;
    G.cap[G.a.dataset.i] = { b: +G.b.dataset.i, so: s0 }; G.a = G.b = null; veCap(); luuTam();
  }
  function chamHetGhep() {
    var G = B.ghep, loai = G.K.phai; G.chu = {};
    G.ds.forEach(function (wa, i) {
      var c = G.cap[i], wb = c && G.ds[c.b], ok = !!wb && giongNhau(wa, wb, G.K.phai) && giongNhau(wa, wb, G.K.trai);
      G.chu[wa.ma] = ok ? 'đúng' : wb ? 'ghép với ' + (loai === 'py' ? wb.py : loai === 'ng' ? wb.nghia : wb.han) : BT;
      if (!ok) G.sai[wa.ma] = 1;
      [['a', i]].concat(c ? [['b', c.b]] : []).forEach(function (x) { var o = khuBai.querySelector('.lt-gh-o[data-ben="' + x[0] + '"][data-i="' + x[1] + '"]'); if (o) o.classList.add(ok ? 'dung' : 'sai'); });
    });
    khuBai.querySelectorAll('.lt-gh-o').forEach(function (b) { b.disabled = true; });
    xongGhep();
    khuBai.querySelector('.lt-ghep').insertAdjacentHTML('afterend', '<ul class="lt-ds-sai lt-gh-dap">' + G.ds.map(function (w) {
      return '<li class="' + (G.sai[w.ma] ? 'sai' : 'dung') + '"><span class="hanzi">' + esc(w.han) + '</span><span class="lt-ds-py">' + TV.pyHtml(w.py) + '</span><span class="lt-ds-nghia">' + esc(w.nghia) + '</span>' + nutSao(w, true).replace('lt-sao', 'lt-sao lt-sao-ds') + '</li>'; }).join('') + '</ul>');
  }
  function chamGhep(nut) {
    var G = B.ghep; if (!G || nut.disabled) return;
    if (hoan()) return noiGhep(nut);
    var ben = nut.dataset.ben;
    if (G[ben] === nut) { nut.classList.remove('chon'); G[ben] = null; return; }   // chạm lại ô đang chọn: bỏ chọn
    if (G[ben]) G[ben].classList.remove('chon');
    G[ben] = nut; nut.classList.add('chon');
    if (!G.a || !G.b) return amThanh('cham');
    var a = G.a, b = G.b; G.a = G.b = null; a.classList.remove('chon'); b.classList.remove('chon');
    var wa = G.ds[+a.dataset.i], wb = G.ds[+b.dataset.i];
    if (giongNhau(wa, wb, G.K.phai) && giongNhau(wa, wb, G.K.trai)) {
      a.disabled = b.disabled = true; a.classList.add('dung'); b.classList.add('dung'); amThanh('ghep');
      setTimeout(function () { a.classList.add('an'); b.classList.add('an'); }, 450);   // mờ đi nhưng giữ chỗ để ô khác không nhảy vị trí
      if (++G.xong === G.ds.length) xongGhep();
    } else {
      G.sai[wa.ma] = 1; amThanh('sai');
      [a, b].forEach(function (x) { x.classList.add('sai'); setTimeout(function () { x.classList.remove('sai'); }, 650); });
    }
  }
  function xongGhep() {
    var G = B.ghep, muc = B.hang[B.i];
    if (muc && muc.laGhep) {                                 // lượt nhanh: cả nhóm là 1 câu; tiến độ, từ khó vẫn ghi cho từng từ
      G.ds.forEach(function (w) { TD.ghi(w, !G.sai[w.ma]); if (G.sai[w.ma] && !TD.laKho(w.ma)) TD.datKho(w, true); });
      var ok = !Object.keys(G.sai).length;
      ghiKetQua(muc, ok, false, { dang: 'Ghép cặp · ' + G.K.ten, cauHoi: muc.han, dapAn: G.ds.map(function (w) { return w.han + ' ' + w.py; }).join(', '), chon: ok ? 'đúng ngay' : 'ghép nhầm ' + Object.keys(G.sai).length + ' từ' + (G.chu ? ': ' + G.ds.filter(function (w) { return G.sai[w.ma]; }).map(function (w) { return w.han + ' ' + G.chu[w.ma]; }).join(', ') : '') });
      khuBai.querySelector('.lt-hoi-ghep').outerHTML = '<div class="lt-ket ' + (ok ? 'dung' : 'sai') + ' lt-hoi-ghep">' + (ok ? (CHAM ? '🎉 Ghép đúng hết!' : '🎉 Ghép đúng hết ngay lần đầu!') : (CHAM ? '❌ Chưa đúng ' : '🧩 Xong! Ghép nhầm ') + Object.keys(G.sai).length + ' từ (đã thêm vào ⭐ Từ khó)') + '</div>';
      return hienNutTiep();
    }
    G.ds.forEach(function (w) { ghiKetQua(w, !G.sai[w.ma], true, { dang: 'Ghép cặp · ' + G.K.ten, cauHoi: w.han, dapAn: w.han + ' — ' + (G.K.phai === 'py' || G.K.trai === 'py' ? w.py : '') + (G.K.phai === 'ng' ? ' ' + w.nghia : ''), chon: G.chu ? G.chu[w.ma] : G.sai[w.ma] ? 'ghép nhầm' : 'đúng ngay' }); });
    var soSai = Object.keys(G.sai).length;
    khuBai.querySelector('.lt-hoi-ghep').outerHTML = '<div class="lt-ket ' + (soSai ? 'sai' : 'dung') + ' lt-hoi-ghep">' + (soSai ? (CHAM ? '❌ Chưa đúng ' : '🧩 Xong! Ghép nhầm ') + soSai + ' từ (đã thêm vào ⭐ Từ khó)' : (CHAM ? '🎉 Ghép đúng hết!' : '🎉 Ghép đúng hết ngay lần đầu!')) + '</div>';
    B.i += G.ds.length - 1;                                            // nhóm ghép tính là nhiều từ; tiep() cộng thêm 1
    hienNutTiep();
  }

  // ---------- Kết quả ----------
  function veKetQua() {
    dungDongHo();
    if (LD && B && B.nhanh) LD.xoa(LD_KHOA);
    khuBai.classList.remove('hoan');
    var tong = B.dung + B.sai, sai = Object.keys(B.daSai).map(function (k) { return B.daSai[k]; });
    var soTuSai = sai.filter(function (w) { return !dacBiet(w); }).length;
    var tl = tong ? Math.round(B.dung / tong * 100) : 0;
    var loi = tl === 100 ? 'Xuất sắc! Đúng hết rồi 🎉' : tl >= 80 ? 'Rất tốt! Ôn lại vài từ còn sai là chắc 💪' : tl >= 50 ? 'Khá rồi, luyện thêm một lượt nữa nhé 🌱' : 'Từ mới mà, cứ từ từ. Làm lại lượt nữa sẽ nhớ hơn 🌱';
    amThanh(tl >= 80 ? 'xong' : 'xongVua');
    var coChangSau = !BAI && !laKhoLoi(S.cap) && S.chang >= 0 && (S.chang + 1) * CHANG < S.ds.length;
    veThanh();                                                // cập nhật số "thuộc x/20" trong ô chặng và thanh tổng
    khuBai.innerHTML = '<div class="lt-ket-qua card">' + (B.hetGio ? '<p class="lt-het-gio">⏰ Hết giờ! Bài đã tự nộp, câu chưa làm tính là sai.</p>' : '') + '<div class="lt-diem">' + tl + '%</div><p class="lt-loi">' + loi + '</p>' +
      '<p class="lt-goi-y">Đúng ' + B.dung + ' / ' + tong + ' câu' + (BAI ? ' · 🔥 Chuỗi dài nhất ' + B.chuoiMax + ' · ⏱ ' + thoiGian(B.giay = Math.round((Date.now() - B.luc) / 1000)) : '') + '</p>' +
      (BAI ? '<div class="lt-luu" aria-live="polite"></div>' : '') +
      (sai.length ? (B.daNop ? '<details class="lt-ds-gap"><summary>⭐ ' + (soTuSai === sai.length ? 'Từ cần ôn lại' : 'Từ và câu cần ôn lại') + ' (' + sai.length + ')</summary>' : '<div class="lt-nhan">' + (soTuSai === sai.length ? 'Từ cần ôn lại' : 'Từ và câu cần ôn lại') + '</div>') + '<ul class="lt-ds-sai">' + sai.map(function (w) {
        if (w.laGhep) return '<li><span class="hanzi">🧩</span><span class="lt-ds-py"></span><span class="lt-ds-nghia">Ghép cặp: ' + esc(w.han) + '</span><span></span></li>';
        if (w.laBo) return '<li><span class="hanzi">' + esc(w.han) + '</span><span class="lt-ds-py"></span><span class="lt-ds-nghia">Ghép bộ thủ: ' + esc(w.phan.join(' + ')) + '</span><span></span></li>';
        if (w.laNP) return '<li class="lt-ds-cau"><span class="hanzi">📐</span><span class="lt-ds-py"></span><span class="lt-ds-nghia">' + honHop(w.np) + ': ' + honHop(w.han) + '</span><span></span></li>';
        if (w.laHD) return '<li class="lt-ds-cau"><span class="hanzi">💬</span><span class="lt-ds-py"></span><span class="lt-ds-nghia">' + honHop(w.hoi.han) + ' → ' + honHop(w.dap.han) + '</span><span></span></li>';
        return '<li><span class="hanzi">' + esc(w.han) + '</span><span class="lt-ds-py">' + TV.pyHtml(w.py) + '</span><span class="lt-ds-nghia">' + esc(w.nghia) + '</span>' + nutSao(w, true).replace('lt-sao', 'lt-sao lt-sao-ds') + '</li>';
      }).join('') + '</ul>' + (B.daNop ? '</details>' : '') : '') +
      '<div class="lt-nut-kq">' + (sai.length ? '<button type="button" class="btn solid lt-lam-sai">Luyện lại ' + sai.length + (soTuSai === sai.length ? ' từ sai' : ' câu sai') + '</button>' : '') +
        (coChangSau ? '<button type="button" class="btn' + (sai.length ? '' : ' solid') + ' lt-chang-sau">Chặng ' + (S.chang + 2) + ' ›</button>' : '') +
        (BAI ? (B.daNop ? '' : '<button type="button" class="btn lt-xem-lai">📋 Xem lại bài</button>') + '<button type="button" class="btn lt-luot-moi">Làm lượt mới</button>' : '<button type="button" class="btn lt-lai">Làm lại lượt này</button>') + '</div>' +
      (BAI && !B.daNop ? '<div class="lt-xem-ct" hidden>' + B.ct.map(function (c) { return '<div class="lt-ct ' + (c.dung ? 'dung' : 'sai') + '"><b>' + c.stt + '. ' + esc(c.dang) + '</b> · ' + honHop(c.cauHoi) +
        '<br>Đáp án: ' + honHop(c.dapAn) + '' + (c.dung ? ' ✓' : ' · Bạn chọn: ' + honHop(c.chon || '—') + '') + '</div>'; }).join('') + '</div>' : '') + '</div>';
    if (BAI) guiDiem();
    if (BAI && B.dayDu && window.QM_PHAN) { if (S.bo === 'moRong') { if (QM_PHAN.danhDauMR) QM_PHAN.danhDauMR(); } else QM_PHAN.danhDau('xong'); }   // làm trọn một lượt Trộn tất cả của Kiến thức chung (hoặc Tổng hợp): phần này đã xong; Mở rộng chỉ ghi dấu riêng
    if (BAI && (!B.dayDu || S.bo === 'moRong')) {             // 22/12/2026: báo rõ lượt này không tính hoàn thành phần bài
      var nk = khuBai.querySelector('.lt-nut-kq');
      if (nk) nk.insertAdjacentHTML('beforebegin', '<p class="lt-chua-tinh">⚠️ ' + (B.dayDu
        ? 'Lượt <b>Nội dung mở rộng</b> chỉ ghi riêng, <b>chưa tính hoàn thành</b> phần này. Muốn được tính <b>✓ Đã xong</b>, em chọn bộ <b>🧱 Kiến thức chung</b> hoặc <b>🔀 Tổng hợp</b>, dạng <b>🔀 Trộn tất cả</b> và làm hết một lượt nhé.'
        : 'Lượt này <b>chưa tính hoàn thành</b> phần này (chỉ lượt <b>🔀 Trộn tất cả</b> làm hết từ đầu mới được tính). Muốn được tính <b>✓ Đã xong</b>, em chọn dạng <b>🔀 Trộn tất cả</b> rồi bấm <b>Làm lượt mới</b> nhé.') + '</p>');
    }
    if (window.QM_NK && B.nk) QM_NK.xongLuot(B.nk, Math.round((Date.now() - B.luc) / 1000));   // nhật ký: lượt làm trọn
    giuTrongManHinh();
  }

  // ---------- Gửi điểm lên Google Sheet (Apps Script) — chỉ lượt đầy đủ: dạng "Trộn tất cả", làm hết bài ----------
  function thoiGian(g) { var p = Math.floor(g / 60), q = g % 60; return (p ? p + ' phút ' : '') + q + ' giây'; }
  function guiDiem() {
    var khu = khuBai.querySelector('.lt-luu'); if (!khu) return;
    if (BAI.onTap && window.QM_OTG) {                         // Ôn tập tổng hợp: mọi lượt gửi bài làm về Sheet (otLuot), không lên Bảng xếp hạng
      var hs0 = { hoTen: (el.querySelector('.lt-hs-ten').value || '').trim(), lop: (el.querySelector('.lt-hs-lop').value || '').trim() };
      QM_OTG.gui({ maLuot: QM_OTG.maLuot(), phan: BAI.onTap + (B.dayDu ? '' : '-rieng'), hoTen: hs0.hoTen, lop: hs0.lop, batDau: new Date(B.luc).toISOString(),
        giay: B.giay, soCau: B.dung + B.sai, soDung: B.dung, bo: S.bo,
        cau: B.ct.map(function (c) { return { stt: c.stt, maCau: '', dang: c.dang, nhom: '', deBai: c.cauHoi, dapAn: c.dapAn, chon: c.chon, dung: c.dung ? 1 : 0 }; }) }, khu, BAI.ten);
      return;
    }
    if (!B.dayDu || S.bo !== 'tongHop') { khu.innerHTML = '<p class="lt-luu-ghi">Lượt luyện riêng (một dạng bài hoặc luyện lại từ sai) không tính lên Bảng xếp hạng. Chọn dạng <b>🔀 Trộn tất cả</b> để làm bài tính điểm.</p>'; return; }
    var api = window.QM_API;
    if (!api) { khu.innerHTML = '<p class="lt-luu-ghi">Bảng xếp hạng chưa được nối với Google Sheet nên kết quả chưa được lưu.</p>'; return; }
    var hoTen = (el.querySelector('.lt-hs-ten').value || '').trim(), lop = (el.querySelector('.lt-hs-lop').value || '').trim();
    if (!hoTen || !lop) {
      khu.innerHTML = '<div class="lt-luu-form"><p>Điền họ tên và lớp để lưu điểm lần này:</p><input type="text" class="lt-luu-ten" placeholder="Họ tên đầy đủ" value="' + esc(hoTen) + '">' +
        '<input type="text" class="lt-luu-lop" placeholder="Lớp" value="' + esc(lop) + '"><button type="button" class="btn solid lt-luu-gui">Lưu điểm</button></div>';
      return;
    }
    khu.innerHTML = '<p class="lt-luu-ghi">⏳ Đang lưu kết quả…</p>';
    var goi = { action: 'submit', lesson: BAI.ma, lessonTitle: BAI.ten || '', hoTen: hoTen, lop: lop, score: B.dung, total: B.dung + B.sai,
      hoSoId: window.QM_TK ? QM_TK.hoSoId() : '',
      bestStreak: B.chuoiMax, durationSeconds: NHANH && B.nhanh ? Math.min(B.giay, NHANH.phut * 60) : B.giay, chiTiet: B.ct };
    fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(goi) })   // text/plain: tránh bước kiểm tra CORS của trình duyệt
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok) throw new Error((d && d.loi) || 'Máy chủ không nhận kết quả');
        khu.innerHTML = '<p class="lt-luu-ok">✅ Đã lưu kết quả (lượt ' + d.attemptNo + ', ' + d.soCau + ' câu).' + '</p>';
      })
      .catch(function (e) {
        var m = e.message || 'lỗi mạng';
        if (/Mã bài/.test(m)) m += ' — máy chủ điểm đang chạy bản cũ, giáo viên cần triển khai phiên bản mới của Apps Script';
        khu.innerHTML = '<p class="lt-luu-loi">⚠️ Chưa lưu được kết quả: ' + esc(m) + '</p><button type="button" class="btn lt-luu-lai">Gửi lại</button>';
      });
  }

  // ---------- Sự kiện ----------
  function maPlan(m) { return m.laBo ? { bo: m.han, phan: m.phan } : m.laGhep ? { ghep: m.ghepDs.map(function (w) { return w.ma; }) } : m.laNP ? { np: m.ma } : m.laHD ? { hd: m.ma } : { w: m.ma }; }
  function maCua(m) { return m.laGhep ? m.ghepDs.map(function (w) { return w.ma; }) : [m.ma]; }
  // Bộ đề lớp: chụp danh sách câu + dạng của lượt hiện tại (chốt cố định) / dựng lại lượt từ bản chụp, bỏ các câu đã làm
  function chotBo() {
    if (!B || !B.hang || !B.hang.length || B.nhanh) return null;
    for (var j = 0; j < B.hang.length; j++) kieuCau(j);
    return { v: 1, bo: S.bo || '', dang: S.dang, hang: B.hang.map(maPlan), kieu: B.hang.map(function (m, j) { return kieuCau(j); }) };
  }
  function daLamBo(xongCauNay) { var a = []; B.hang.slice(0, B.i + (xongCauNay ? 1 : 0)).forEach(function (m) { a = a.concat(maCua(m)); }); return a; }
  function napBo(plan, daLam) {
    if (!plan || !plan.hang) return 0;
    if (plan.bo && BAI) { S.bo = plan.bo; apDungBo(); var sb = el.querySelector('.lt-chon-bo'); if (sb) sb.value = plan.bo; }
    S.dang = plan.dang || 'tron'; if (selDang) selDang.value = S.dang;
    dungDongHo(); CAU_DIEN = {}; CAU_XEP = {};
    var theo = {}, np = {}, hd = {}, da = {}; (daLam || []).forEach(function (m) { da[m] = 1; });
    S.kho.concat(S.ds).forEach(function (w) { theo[w.ma] = w; });
    NP_BAI.concat((GOC && GOC.np) || []).forEach(function (n) { (Array.isArray(n) ? n : [n]).forEach(function (m) { np[m.ma] = m; }); });
    HD_BAI.concat((GOC && GOC.hd) || []).forEach(function (m) { hd[m.ma] = m; });
    var hang = [], kieu = [];
    plan.hang.forEach(function (h, j) {
      var m = h.w ? theo[h.w] : h.np ? np[h.np] : h.hd ? hd[h.hd] : h.bo ? { ma: 'bo:' + h.bo, han: h.bo, phan: h.phan, laBo: true } : null;
      if (h.ghep) { var g = h.ghep.map(function (x) { return theo[x]; }); if (g.some(function (x) { return !x; })) return; m = { ma: 'ghep:' + j, han: g.map(function (w) { return w.han; }).join(' · '), laGhep: true, ghepDs: g }; }
      if (!m || maCua(m).some(function (x) { return da[x]; })) return;
      hang.push(m); kieu.push(plan.kieu[j]);
    });
    if (!hang.length) return 0;
    B = { goc: hang, hang: hang, i: 0, dung: 0, sai: 0, daSai: {}, kieu: kieu, ct: [], chuoi: 0, chuoiMax: 0, luc: Date.now(), dayDu: true };
    TV.dungDoc(); veCau(); return hang.length;
  }
  window.QM_LT_API = { khu: khuBai, B: function () { return B; }, traLoi: traLoi, chu: chu, tenBai: function () { return BAI ? BAI.ten : ''; },
    batDau: function () { batDau(); }, chotBo: chotBo, napBo: napBo, daLam: daLamBo, bo: function () { return S.bo || ''; } };   // cho phong-lop-gv.js (phòng lớp)
  khuBai.addEventListener('click', function (e) {
    var t = e.target;
    var sao = t.closest('.lt-sao');
    if (sao) {
      var w = sao.dataset.ma ? B.daSai[sao.dataset.ma] || B.hang.filter(function (x) { return x.ma === sao.dataset.ma; })[0] : B.hang[B.i];
      if (w) { TD.datKho(w, !TD.laKho(w.ma)); sao.outerHTML = sao.dataset.ma ? nutSao(w, true).replace('lt-sao', 'lt-sao lt-sao-ds') : nutSao(w); }
      return;
    }
    if (t.closest('.tv-loa')) return;
    if (t.closest('.qm-sau')) return diTiep();
    if (t.closest('.qm-truoc')) return diLui();
    if (t.closest('.qm-toi-nop')) return toiNop();
    if (t.closest('.qm-nop')) return nopBai();
    var oc = t.closest('.qm-o-cau'); if (oc) return moTrang(+oc.dataset.j);
    var am = t.closest('.lt-am'); if (am) return doiAm(am);
    var gy = t.closest('.lt-goi-y-nut'); if (gy) { gy.outerHTML = '<span class="lt-goi-y-viet">' + esc(gy.dataset.viet) + '</span>'; return; }
    var o = t.closest('.lt-dap-o'); if (o) { if (window.QM_LT_LOP && QM_LT_LOP.dangBat()) return; return traLoi(o); }   // phòng lớp: học sinh trả lời trên máy các em, cô không bấm trực tiếp
    var g = t.closest('.lt-gh-o'); if (g) return chamGhep(g);
    var k = t.closest('.lt-khoi'); if (k) return chamXep(k);
    var bo = t.closest('.lt-bo-o'); if (bo) return chamBo(bo);
    if (t.closest('.lt-bo-kt')) return kiemTraBo();
    if (t.closest('.lt-go-kt')) return kiemTraGo();
    if (t.closest('.lt-go-giup')) { khuBai.querySelector('.lt-go-chu').hidden = false; t.closest('.lt-go-giup').hidden = true; return; }
    var gc = t.closest('.lt-go-c'); if (gc) { var ip = khuBai.querySelector('.lt-go-o'); ip.value += gc.dataset.c; B.go.v = ip.value; amThanh('cham'); return luuTam(); }
    if (t.closest('.lt-go-xoa')) { var ip2 = khuBai.querySelector('.lt-go-o'); ip2.value = Array.from(ip2.value).slice(0, -1).join(''); B.go.v = ip2.value; return luuTam(); }
    if (t.closest('.lt-xem-lai')) { var xc = khuBai.querySelector('.lt-xem-ct'); xc.hidden = !xc.hidden; return; }
    if (t.closest('.lt-luot-moi')) { batDau(); return giuTrongManHinh(); }
    if (t.closest('.lt-ld-tiep')) { var e1 = LD && NHANH ? LD.doc(LD_KHOA) : HOI_TAM; if (!(e1 && (LD && NHANH ? khoiPhucDo(e1) : moTam(e1)))) { TV.baoLoi('Lượt làm dở không dùng tiếp được, bạn làm lượt mới nhé.'); xoaTam(); batDau(); } return giuTrongManHinh(); }
    if (t.closest('.lt-ld-bo')) { xoaTam(); batDau(); return giuTrongManHinh(); }
    if (t.closest('.lt-luu-lai')) return guiDiem();
    if (t.closest('.lt-luu-gui')) {
      el.querySelector('.lt-hs-ten').value = khuBai.querySelector('.lt-luu-ten').value; el.querySelector('.lt-hs-lop').value = khuBai.querySelector('.lt-luu-lop').value;
      el.querySelector('.lt-hs-ten').dispatchEvent(new Event('change')); return guiDiem();
    }
    if (t.closest('.lt-xep-xoa')) { B.xep.dat = []; veDongXep(); return luuTam(); }
    if (t.closest('.lt-xep-kt')) return kiemTraXep();
    if (t.closest('.lt-tiep')) return tiep();
    if (t.closest('.lt-lam-sai')) { batDau(Object.keys(B.daSai).map(function (k) { return B.daSai[k]; })); return giuTrongManHinh(); }
    if (t.closest('.lt-lai')) { batDau(B.goc); return giuTrongManHinh(); }
    if (t.closest('.lt-chang-sau')) { S.chang++; selChang.value = String(S.chang); batDau(); return giuTrongManHinh(); }
  });
  // Bàn phím: 1–4 chọn đáp án · Enter kiểm tra / câu tiếp
  document.addEventListener('keydown', function (e) {
    if (!B || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || (NHUNG && !el.offsetParent)) return;
    if (e.key === 'Enter') {
      if (hoan() && B.trang) { if (e.target.closest && e.target.closest('.qm-chuyen, .qm-nop-hop, a, .sh-header, .lt-thanh')) return; if (B.vt < B.trang.length) { e.preventDefault(); diTiep(); } return; }
      var kt = khuBai.querySelector('.lt-xep-kt:not(:disabled)'), tp = khuBai.querySelector('.lt-tiep'), bk = khuBai.querySelector('.lt-bo-kt:not(:disabled)');
      if (tp) { e.preventDefault(); return tiep(); }
      if (kt) { e.preventDefault(); return kiemTraXep(); }
      if (bk) { e.preventDefault(); return kiemTraBo(); }
      return;
    }
    var o = khuBai.querySelectorAll('.lt-dap-o'), n = +e.key;
    if (n >= 1 && n <= o.length && !B.daNop && !lopDang() && !khuBai.querySelector('.lt-dap.xong')) { e.preventDefault(); traLoi(o[n - 1]); }
  });

  el.querySelector('.lt-cap').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { daTuongTac = true; chonCap(b.dataset.cap); } });
  document.addEventListener('qm-tien-do', demKho);

  var h = location.hash;
  if (NHUNG) el.querySelector('.lt-cap').hidden = true;
  if (BAI) chonCap('BAI');
  else if (NHUNG) chonCap(NHUNG.cap);
  else if (/^#tu-kho/.test(h)) chonCap('KHO');
  else if (/^#so-loi/.test(h)) chonCap('LOI');
  else { var c = (h.match(/hsk([\dMR-]+)/) || [])[1]; chonCap(CAP.indexOf(c) >= 0 ? c : '1'); }
})();
