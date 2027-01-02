/* =========================================================
   TRANG GIÁO VIÊN — Tiếng Trung Diệu Kỳ (quy chuẩn 12, bổ sung 04/11/2026)
   Đọc / ghi qua máy chủ tài khoản (bản 2026-11-04a, lệnh gv…): chỉ email giáo viên gọi được.
   Điểm từng lượt lấy từ máy chủ điểm (QM_API ?action=attempts), ghép với hồ sơ theo họ tên + lớp.
   Danh sách bài / phần dựng tự động: cấp đang mở trong MENU (header.js) → thẻ bài ở trang cấp → data/…/bai-N.json.
   ========================================================= */
(function () {
  var app = document.getElementById('gv-app'); if (!app) return;
  var src = document.currentScript.src, ROOT = src.substring(0, src.indexOf('assets/js/giao-vien.js'));
  var V = (src.match(/\?v=([^&#]+)/) || [])[1] || '';
  var nutTaiLai = document.querySelector('.gv-tai-lai'), dongCapNhat = document.querySelector('.gv-cap-nhat');

  // ---------------- tiện ích ----------------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hai(n) { return ('0' + n).slice(-2); }
  function ngayGio(t, coNam) {
    if (!t) return '—';
    var d = new Date(t), thu = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()];
    return hai(d.getHours()) + ':' + hai(d.getMinutes()) + ' ' + thu + ' ' + hai(d.getDate()) + '/' + hai(d.getMonth() + 1) + (coNam ? '/' + d.getFullYear() : '');
  }
  function truoc(t) {
    if (!t) return 'chưa học';
    var s = (Date.now() - t) / 1000;
    if (s < 60) return 'vừa xong';
    if (s < 3600) return Math.floor(s / 60) + ' phút trước';
    if (s < 86400) return Math.floor(s / 3600) + ' giờ trước';
    if (s < 86400 * 30) return Math.floor(s / 86400) + ' ngày trước';
    return ngayGio(t, true).slice(9);
  }
  function chuoiDL(t) { var d = new Date(t); return d.getFullYear() + '-' + hai(d.getMonth() + 1) + '-' + hai(d.getDate()) + 'T' + hai(d.getHours()) + ':' + hai(d.getMinutes()); }
  function boDau(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
  function khoaHs(hoTen, lop) { return String(hoTen || '').replace(/\s+/g, ' ').trim().toLowerCase() + '|' + String(lop || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function tenGon(hoTen) { return String(hoTen || '').trim(); }
  var toastHen;
  function bao(t, loi) {
    var b = document.querySelector('.gv-toast'); if (!b) { b = document.createElement('div'); b.className = 'gv-toast'; document.body.appendChild(b); }
    b.textContent = t; b.classList.toggle('loi', !!loi); b.classList.add('on');
    clearTimeout(toastHen); toastHen = setTimeout(function () { b.classList.remove('on'); }, loi ? 6000 : 3200);
  }

  // Gọi máy chủ tài khoản; quá 45 giây chưa có phản hồi thì báo (máy chủ có thể đã lưu, chỉ là trả lời chậm)
  function goiMC(a, d) {
    return Promise.race([QM_TK.goi(a, d), new Promise(function (_, hong) {
      setTimeout(function () { hong(new Error('Máy chủ trả lời chậm. Cô bấm ↻ Làm mới để xem đã lưu chưa nhé.')); }, 45000);
    })]);
  }

  // Lưu ở nền: giao diện đổi ngay khi cô bấm, máy chủ (Apps Script, 2–6 giây / lệnh) lưu sau; lỗi thì báo và tải lại dữ liệu thật
  var dangLuu = 0, henTai;
  function luuNen(a, d, loiBao) {
    dangLuu++; dongCapNhat.textContent = '⏳ Đang lưu…';
    return goiMC(a, d).then(function (kq) {
      if (--dangLuu === 0) { dongCapNhat.textContent = '✓ Đã lưu ' + ngayGio(Date.now()).slice(0, 5); clearTimeout(henTai); henTai = setTimeout(function () { if (!dangLuu) taiDuLieu(true); }, 20000); }
      return kq;
    }, function (x) {
      dangLuu--; dongCapNhat.textContent = '⚠️ Chưa lưu được';
      bao('⚠️ ' + (loiBao ? loiBao + ': ' : '') + x.message, true); taiDuLieu(true);
      throw x;
    });
  }

  // ---------------- chờ tai-khoan.js nạp xong ----------------
  var lanCho = 0;
  (function cho() {
    if (window.QM_TK && (QM_TK.goi || typeof window.QM_TK_API !== 'undefined' && !window.QM_TK_API)) return batDau();
    if (++lanCho > 100) return manLoi('Không tải được phần tài khoản. Cô tải lại trang thử nhé.');
    setTimeout(cho, 100);
  })();

  function manLoi(html) { app.innerHTML = '<div class="gv-the gv-giua"><div class="gv-ico">⚠️</div><p>' + html + '</p></div>'; }
  function batDau() {
    if (!window.QM_TK_API || !window.QM_GOOGLE_CLIENT_ID || !QM_TK.goi) return manLoi('Web chưa nối máy chủ tài khoản (assets/js/cau-hinh.js: QM_TK_API, QM_GOOGLE_CLIENT_ID).');
    if (!QM_TK.phien()) {
      app.innerHTML = '<div class="gv-the gv-giua"><div class="gv-ico">🧑‍🏫</div><h2>Đăng nhập tài khoản giáo viên</h2>' +
        '<p>Trang này chỉ mở với email giáo viên. Cô đăng nhập bằng Google như học sinh, máy chủ sẽ nhận ra email của cô.</p>' +
        '<button type="button" class="gv-nut chinh gv-dn">Đăng nhập bằng Google</button></div>';
      app.querySelector('.gv-dn').addEventListener('click', function () { QM_TK.dangNhap('Đăng nhập bằng email giáo viên để vào trang giáo viên.'); });
      // đăng nhập xong (tai-khoan.js lưu phiên) thì tự vào
      var t = setInterval(function () { if (QM_TK.phien()) { clearInterval(t); taiDuLieu(); } }, 600);
      return;
    }
    taiDuLieu();
  }

  // ---------------- dữ liệu ----------------
  var D = null, CAT = null, DIEM = null, DIEM_DANG = null, TAB = 'tong-quan';
  var LOC = { lop: '', tim: '', xep: 'hoat-dong' };
  try { var tabCu = sessionStorage.getItem('gv-tab'); if (tabCu) TAB = tabCu; } catch (e) {}
  function taiDuLieu(imLang) {
    if (!imLang) app.innerHTML = '<p class="gv-cho">⏳ Đang tải dữ liệu lớp học…</p>';
    nutTaiLai.hidden = true;
    return Promise.all([goiMC('gvDuLieu', {}), CAT ? Promise.resolve(CAT) : taiMucLuc()]).then(function (kq) {
      D = kq[0]; CAT = kq[1]; QM_TK.laGiaoVien(); PT = null; PT_LOI = '';
      lamChiMuc(); nutTaiLai.hidden = false;
      if (!dangLuu) dongCapNhat.textContent = 'Cập nhật ' + ngayGio(Date.now()).slice(0, 5);
      var dangGo = imLang && document.activeElement && app.contains(document.activeElement) && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      if (!dangGo) ve();                       // cô đang gõ dở (trả lời tin, tìm kiếm…): giữ nguyên, lần bấm sau mới vẽ lại
    }).catch(function (e) {
      var m = String(e && e.message || e);
      if (/không phải tài khoản giáo viên/i.test(m)) return manLoi('Email <b>' + esc((QM_TK.nguoiDung() || {}).email || '') + '</b> không phải tài khoản giáo viên. Cô đăng xuất rồi đăng nhập bằng email giáo viên nhé.<br><br><button type="button" class="gv-nut" onclick="QM_TK.moTaiKhoan()">Tài khoản</button>');
      if (/Lệnh không hợp lệ/i.test(m)) return manLoi('Máy chủ tài khoản đang chạy bản cũ. Cô dán mã <b>Code.gs bản 2026-11-04a</b> vào Apps Script, chạy hàm <b>caiDat</b> một lần, rồi <b>Triển khai → Quản lý các bản triển khai → Phiên bản mới</b>.');
      if (!QM_TK.phien()) return batDau();
      manLoi('Chưa tải được dữ liệu: ' + esc(m) + '<br><br><button type="button" class="gv-nut" onclick="location.reload()">Thử lại</button>');
    });
  }
  nutTaiLai.addEventListener('click', function () { taiDuLieu(true); });

  // Mục lục bài: cấp đang mở trong MENU → thẻ bài ở trang cấp → phần của bài (cùng luật tai-khoan.js)
  var TEN_CT = { 'chuong-trinh-hsk': 'HSK 3.0', 'chuong-trinh-hsk-2': 'HSK 2.0' };
  var CT_DATA = { 'chuong-trinh-hsk': 'data/bai/', 'chuong-trinh-hsk-2': 'data/hsk2/' };
  function taiMucLuc() {
    var caps = [];
    (window.QM_MENU || []).forEach(function (m) {
      if (!TEN_CT[m.link.replace(/\/$/, '')]) return;
      (m.con || []).forEach(function (c) { var x = c.link.match(/^(chuong-trinh-hsk(?:-2)?)\/(hsk[^\/]+)\/$/); if (x && !c.sapCo) caps.push({ ct: x[1], cap: x[2], ten: TEN_CT[x[1]] + ' · ' + c.ten }); });
    });
    return Promise.all(caps.map(function (c) {
      return fetch(ROOT + c.ct + '/' + c.cap + '/index.html').then(function (r) { return r.text(); }).then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html'), ds = [];
        doc.querySelectorAll('a.card[href]').forEach(function (a) {
          var slug = (a.getAttribute('href').match(/^([a-z0-9-]+)\/?$/) || [])[1]; if (!slug || (c.cap === 'hsk7-9' && /^(dingshi|zonghe)$/.test(slug))) return;   // mọi mục của cấp: bai-N, on-tap-1-5, tro-choi…
          var h3 = a.querySelector('h3'), tag = a.querySelector('.tag');
          ds.push({ slug: slug, laBai: /^bai-\d/.test(slug), tenNgan: (tag ? tag.textContent.trim() : slug), tieuDe: h3 ? h3.textContent.trim() : '' });
        });
        var dsBai = ds.filter(function (b) { return b.laBai; });
        ds.filter(function (b) { return !b.laBai; }).forEach(function (b) {   // Trò chơi…: chỉ mở / khoá; Ôn tập tổng hợp (15/12/2026) và bài kiểm tra: giao được
          b.khoa = (c.ct === 'chuong-trinh-hsk-2' ? 'h2/' : '') + c.cap + '/' + b.slug; b.ct = c.ct; b.cap = c.cap; b.phan = [];
          var tag = b.tenNgan; b.tenNgan = b.tieuDe.replace(/^[^\wÀ-ỹ]+/, '') || b.slug; b.tieuDe = tag; b.ten = (c.ct === 'chuong-trinh-hsk-2' ? 'HSK 2.0 · ' : '') + b.tenNgan;
          if (/^kiem-tra-/.test(b.slug)) {                 // bài kiểm tra (2026-11-05): giao được, có giờ bắt đầu / hạn nộp; học sinh chỉ thấy khi được giao
            b.laKt = true; b.maDe = (c.ct === 'chuong-trinh-hsk-2' ? 'h2-' : '') + c.cap + '-' + b.slug;
            b.phan = [{ p: 'bai-kiem-tra', ten: 'Bài kiểm tra', ma: '', k: b.khoa + '/bai-kiem-tra', tenDu: b.ten }];
          }
        });
        // Ôn tập tổng hợp: các phần lấy theo thẻ ở trang on-tap-…/ (thêm phần / thêm trang ôn tập mới thì tự có ở đây)
        var dsOn = ds.filter(function (b) { return c.ct === 'chuong-trinh-hsk' && /^on-tap-\d+-\d+$/.test(b.slug); }).map(function (b) {
          return fetch(ROOT + c.ct + '/' + c.cap + '/' + b.slug + '/index.html').then(function (r) { if (!r.ok) throw r; return r.text(); }).then(function (h) {
            new DOMParser().parseFromString(h, 'text/html').querySelectorAll('a.ot-the[href]').forEach(function (a) {
              var p = (a.getAttribute('href').match(/^([a-z0-9-]+)\.html$/) || [])[1], h3 = a.querySelector('h3'); if (!p || !h3) return;
              var ten = h3.textContent.trim().replace(/^\d+\.\s*/, '');
              b.phan.push({ p: p, ten: ten, ma: '', k: b.khoa + '/' + p, tenDu: b.ten + ' · ' + ten });
            });
          }).catch(function () {});
        });
        return Promise.all(dsOn.concat(dsBai.map(function (b, i) {
          return fetch(ROOT + CT_DATA[c.ct] + b.slug + '.json' + (V ? '?v=' + V : '')).then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (d) {
            var tien = c.ct === 'chuong-trinh-hsk-2' ? 'h2/' : '', khoa = tien + c.cap + '/' + b.slug;
            var maBai = String(d.maBaiTap || '').replace(/-bai-tap$/, ''), so = b.slug.match(/\d+/g);
            var truocDo = i > 0 ? dsBai[i - 1] : null;
            b.khoa = khoa; b.ct = c.ct; b.cap = c.cap; b.ten = (c.ct === 'chuong-trinh-hsk-2' ? 'HSK 2.0 · ' : '') + b.tenNgan; b.tenDai = d.tenViet || b.tieuDe;
            b.phan = [];
            if (+so[0] > 1 && truocDo) b.phan.push({ p: 'test-dau-gio', ten: 'Test đầu giờ · ' + truocDo.tenNgan, ma: (tien ? 'h2-' : '') + 'test-dau-gio-' + truocDo.slug.replace('bai-', 'bai') });
            b.phan.push({ p: 'tu-vung', ten: 'Từ vựng', ma: '' });
            if ((d.nguPhap || []).length) b.phan.push({ p: 'ngu-phap', ten: 'Ngữ pháp', ma: '' });
            (d.chang || []).forEach(function (ch) { var s = String(ch.so).replace('.', '-'); b.phan.push({ p: 'on-tap-' + s, ten: ch.ten || 'Ôn tập từ vựng ' + ch.so, ma: maBai ? maBai + '-on-tap-tu-vung-' + s : '' }); });
            b.phanThem = d.phanThem || [];                  // phần riêng của bài (Bài 4: Luyện số đếm)
            b.phan.push({ p: 'bai-tap', ten: 'Bài tập', ma: maBai ? maBai + '-bai-tap' : '' });
          }).then(function () {                       // 22/12/2026: phần "Luyện theo dạng sách bài tập" giao được và theo dõi được như các phần khác
            return fetch(ROOT + CT_DATA[c.ct] + 'sach-bai-tap/' + b.slug + '.json', { method: 'HEAD' }).then(function (r) {
              if (r.ok) b.phan.push({ p: 'sach-bai-tap', ten: 'Luyện theo dạng sách bài tập', ma: '' }); }, function () {}).then(function () { (b.phanThem || []).forEach(function (x) { b.phan.push({ p: x.p, ten: x.ten, ma: '' }); }); });
          }).then(function () {
            b.phan.forEach(function (p) { p.k = b.khoa + '/' + p.p; p.tenDu = b.ten + ' · ' + p.ten; });
          });
        }))).then(function () { c.bai = ds; return c; });
      }).catch(function () { c.bai = []; return c; });
    }).concat([['ds', '顶石中文'], ['zh', '综合教程']].map(function (b) {   // 26/12/2026: bộ sách HSK 7–9, cô mở từng bài cho lớp (khoá mục "hsk7-9/ds-1-1", xem sach-rieng.js)
      return fetch(ROOT + 'data/sach-rieng/' + b[0] + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (m) {
        var ds = [];
        m.units.forEach(function (u) { u.bai.forEach(function (x) {
          if (!x.co) return; var k = 'hsk7-9/' + b[0] + '-' + x.id;
          ds.push({ slug: b[0] + '-' + x.id, khoa: k, ct: 'chuong-trinh-hsk', cap: 'sach-' + b[0], phan: [], tenNgan: 'Bài ' + x.id.replace('-', '.'), tieuDe: x.ten, ten: b[1] + ' · Bài ' + x.id.replace('-', '.'), tenDai: x.ten, moSan: !!x.mo });
        }); });
        return { ct: 'chuong-trinh-hsk', cap: 'sach-' + b[0], ten: 'HSK 7–9 · ' + b[1], sach: true, bai: ds };
      }).catch(function () { return { ct: 'chuong-trinh-hsk', cap: 'sach-' + b[0], ten: b[1], sach: true, bai: [] }; });
    })));
  }

  // ---------------- chỉ mục ----------------
  var HS = {}, LOP = {}, TT = {}, HOAT = {}, PHAN_TEN = {}, BAI_THEO_KHOA = {};
  function lamChiMuc() {
    HS = {}; LOP = {}; TT = {}; HOAT = {}; PHAN_TEN = {}; BAI_THEO_KHOA = {};
    D.lop.forEach(function (l) { LOP[l.maLop] = l; });
    LOP.MO = { maLop: 'MO', tenLop: 'Lớp mở', dong: false, ao: true, ghiChu: 'Em chưa có lớp · khách học ké · không tính thống kê' };
    D.hocSinh.forEach(function (h) { HS[h.hoSoId] = h; });
    D.trangThai.forEach(function (r) {
      (TT[r.hoSoId] = TT[r.hoSoId] || {})[r.phan] = r;
      if (r.t > (HOAT[r.hoSoId] || 0)) HOAT[r.hoSoId] = r.t;
      PHAN_TEN[r.phan] = r.tenPhan;
    });
    CAT.forEach(function (c) { c.bai.forEach(function (b) { BAI_THEO_KHOA[b.khoa] = b; b.phan.forEach(function (p) { PHAN_TEN[p.k] = p.tenDu; }); }); });
  }
  function giaoCuaHs(h) {                  // bài lớp của em đang được giao (đã tới giờ bắt đầu); một phần giao nhiều lần: lấy hạn muộn nhất
    var m = {}, bayGio = Date.now();
    D.giaoBai.forEach(function (g) { if (trongLop(h, g.maLop) && (!g.batDau || g.batDau <= bayGio) && (!m[g.phan] || g.hanNop > m[g.phan].hanNop)) m[g.phan] = g; });
    return Object.keys(m).map(function (k) { return m[k]; });
  }
  function moTuDo(khoa) { return (window.QM_MO_TU_DO || []).indexOf(khoa) >= 0; }
  function coLop(h) { return (!!h.maLop && h.maLop !== 'MO') || (h.lopThem || []).some(function (x) { return x && x !== 'MO'; }); }   // có ít nhất một lớp THẬT; không có = thuộc Lớp mở
  function trongLop(h, ma) { if (ma === 'MO') return !coLop(h) || !!h.laGv; return !!ma && (h.maLop === ma || (h.lopThem || []).indexOf(ma) >= 0 || (!!h.laGv && !!LOP[ma] && !LOP[ma].dong)); }   // một em có thể thuộc nhiều lớp (lớp chính + lớp thêm)
  function hsTrongLop(maLop) { return D.hocSinh.filter(function (h) { return trongLop(h, maLop); }); }
  function trangThaiGiao(g, h) {           // một em với một bài được giao
    var x = (TT[h.hoSoId] || {})[g.phan], bayGio = Date.now();
    if (x && x.tt === 'xong') return x.t > g.hanNop ? 'muon' : 'xong';
    if (g.hanNop < bayGio) return 'qua';
    return x ? 'dang' : 'chua';
  }
  var NHAN_TT = { xong: '✓ Đã xong', muon: '✓ Xong muộn', dang: '● Đang làm', chua: 'Chưa làm', qua: '⏰ Quá hạn' };

  // ---------------- khung trang ----------------
  var TABS = [['tong-quan', '📊 Tổng quan'], ['day', '🏫 Dạy trên lớp'], ['bo-cau', '📚 Bộ câu hỏi'], ['hoc-sinh', '🧑‍🎓 Học sinh'], ['lop', '🏫 Lớp & mở bài'], ['giao-bai', '📋 Giao bài'], ['kiem-tra', '📝 Kiểm tra'], ['tro-choi', '🎮 Trò chơi'], ['tin', '💬 Tin nhắn']];
  function tinMoi() { return (D.tinNhan || []).filter(function (t) { return t.trangThai !== 'xong'; }); }
  function ve() {
    app.innerHTML = '<nav class="gv-tabs" role="tablist">' + TABS.map(function (t) {
      return '<button type="button" role="tab" class="gv-tab' + (t[0] === TAB ? ' on' : '') + '" data-tab="' + t[0] + '" aria-selected="' + (t[0] === TAB) + '">' + t[1] + (t[0] === 'tin' && tinMoi().length ? ' <span class="gv-dem-tab">' + tinMoi().length + '</span>' : '') + '</button>';
    }).join('') + '</nav><div class="gv-noi"></div>';
    app.querySelector('.gv-tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) moTab(b.dataset.tab); });
    veTab();
  }
  function moTab(t) { TAB = t; try { sessionStorage.setItem('gv-tab', t); } catch (e) {} ve(); window.scrollTo({ top: app.offsetTop - 90, behavior: 'smooth' }); }
  function veTab() {
    var noi = app.querySelector('.gv-noi');
    dungTheoDoi();
    ({ 'tong-quan': veTongQuan, 'day': function (n) { if (window.QM_GV_DAY) QM_GV_DAY.ve(n, D, ROOT); else n.innerHTML = '<p class="gv-cho">Chưa nạp được tab Dạy trên lớp, cô tải lại trang nhé.</p>'; }, 'bo-cau': function (n) { if (window.QM_GV_BO) QM_GV_BO.ve(n, D, ROOT); else n.innerHTML = '<p class="gv-cho">Chưa nạp được tab Bộ câu hỏi, cô tải lại trang nhé.</p>'; }, 'hoc-sinh': veHocSinh, 'lop': veLop, 'giao-bai': veGiaoBai, 'kiem-tra': veKiemTra, 'tro-choi': veTroChoi, 'tin': veTin })[TAB](noi);
  }

  // =====================================================================
  // TỔNG QUAN
  // =====================================================================
  function nhomGiao(conHan) {               // gộp các dòng giao theo (lớp, phần, hạn)
    var bayGio = Date.now(), m = {};
    D.giaoBai.forEach(function (g) {
      if (conHan && g.hanNop < bayGio - 7 * 864e5) return;
      var k = g.maLop + '|' + g.phan + '|' + g.hanNop;
      if (!m[k]) m[k] = g;
    });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return a.hanNop - b.hanNop; });
  }
  // ---- Tổng quan mới (14/11/2026): 1 Ai cần quan tâm · Bài đang giao · 2 Lớp nào đang ở đâu · 3 Cả lớp sai ở đâu · 4 Hồ sơ từng em ----
  var PT = null, PT_NGAY = 0, PT_HT = 'tu-hoc', PT_DANG = false, PT_LOI = '', TQ = { lop: '', ngay: 30, thu: false, ht: 'tu-hoc' };
  function taiPhanTich() {
    if (PT_DANG || PT_LOI || (PT && PT_NGAY === TQ.ngay && PT_HT === TQ.ht)) return;
    PT_DANG = true;
    goiMC('gvPhanTich', { ngay: TQ.ngay, ht: TQ.ht }).then(function (r) { PT = r; PT_NGAY = r.ngay; PT_HT = TQ.ht; }, function (e) {
      PT_LOI = /Lệnh không hợp lệ/i.test(String(e && e.message)) ? 'Máy chủ chưa là bản 2026-11-14g (cô dán file mới vào Apps Script) nên chưa có số liệu phân tích.' : String(e && e.message || e);
    }).then(function () { PT_DANG = false; if ((TAB === 'tong-quan' && app.querySelector('.gv-tq')) || (TAB === 'hoc-sinh' && app.querySelector('.gv-bang-hs')) || (TAB === 'lop' && app.querySelector('.gv-lop.mo') && LOP_TAB[LOP_MO] === 'sai')) ve(); });
  }
  function phut(g) { g = Math.round(+g || 0); return g < 60 ? g + ' giây' : Math.round(g / 60) + ' phút'; }
  function tinhHs(h) { return !h.laGv && coLop(h) && (TQ.thu || !h.thu); }   // em ở Lớp mở (chưa có lớp thật) không tính thống kê
  function dsHsTQ() { return D.hocSinh.filter(function (h) { return tinhHs(h) && (!TQ.lop || (TQ.lop === '-' ? !h.maLop : trongLop(h, TQ.lop))); }); }
  function hoatCuoi(h) { var t = PT && PT.tg[h.hoSoId], x = HOAT[h.hoSoId] || 0; return Math.max(x, t && t.cuoi ? t.cuoi.c : 0); }
  var NK_SUA = Date.parse('2026-12-26T23:30:00+07:00');   // trước mốc này nhật ký ghi thiếu câu (lỗi nhat-ky.js đã sửa 26/12/2026): lượt "dở" cũ không đáng tin
  function luotCu(l) { return l.tt !== 'xong' && l.bd < NK_SUA; }
  function luotCua(id) { return PT ? PT.luot.filter(function (l) { return l.id === id; }) : []; }   // mới nhất trước
  function canQuanTam() {
    var bayGio = Date.now(), kq = [];
    dsHsTQ().filter(function (h) { return h.maLop; }).forEach(function (h) {
      var ly = [], d = 0, id = h.hoSoId, hoat = hoatCuoi(h);
      var qua = giaoCuaHs(h).filter(function (g) { return trangThaiGiao(g, h) === 'qua'; }).length;
      if (qua) { d += 3 * qua; ly.push(['do', qua + ' bài quá hạn']); }
      if (!hoat) { d += 2; ly.push(['xam', 'chưa học lần nào']); }
      else if (bayGio - hoat >= 7 * 864e5) { var n = Math.floor((bayGio - hoat) / 864e5); d += n >= 14 ? 3 : 2; ly.push(['xam', 'vắng ' + n + ' ngày']); }
      var lt = luotCua(id), xong = lt.filter(function (l) { return l.tt === 'xong' && l.sc >= 10; })[0];
      if (xong) { var pt = Math.round(xong.sd / xong.sc * 100); if (pt < 70) { d += pt < 50 ? 2 : 1; ly.push([pt < 50 ? 'do' : 'vang', 'lượt gần nhất ' + pt + '%']); } }
      var bo = lt.filter(function (l) { return l.tt === 'dang' && !luotCu(l) && bayGio - l.cn > 36e5 && bayGio - l.cn < 14 * 864e5; }).length;
      if (bo >= 3) { d += 1; ly.push(['vang', 'bỏ dở ' + bo + ' lượt']); }
      var T = PT && PT.tg[id];
      if (T && hoat >= bayGio - 7 * 864e5 && T.g7 < 300) { d += 1; ly.push(['vang', 'học rất ít (' + phut(T.g7) + '/tuần)']); }
      if (d) kq.push({ h: h, d: d, ly: ly });
    });
    return kq.sort(function (a, b) { return b.d - a.d || hoatCuoi(a.h) - hoatCuoi(b.h); });
  }
  function tienDoLopBai(maLop) {                // lớp × bài: % xong Kiến thức chung (chỉ phần chung), mở rộng ghi riêng
    var hs = hsTrongLop(maLop).filter(tinhHs), kq = [];
    var mo = D.moBai.filter(function (m) { return m.maLop === maLop; }).map(function (m) { return m.bai; });
    CAT.forEach(function (c) { c.bai.forEach(function (b) {
      if (!b.phan.length || b.laKt) return;
      var chung = b.phan.filter(function (p) { return p.p !== 'test-dau-gio'; }), coTien = hs.some(function (h) { return b.phan.some(function (p) { return (TT[h.hoSoId] || {})[p.k]; }); });
      if (mo.indexOf(b.khoa) < 0 && !coTien) return;
      var xong = 0, batDau = 0, mrX = 0, mrD = 0;
      hs.forEach(function (h) {
        var t = TT[h.hoSoId] || {}, dau = false;
        chung.forEach(function (p) { var x = t[p.k]; if (x) { dau = true; if (x.tt === 'xong') xong++; } });
        b.phan.forEach(function (p) { var x = t[p.k]; if (x && x.mr === 'xong') mrX++; else if (x && x.mr === 'dang') mrD++; });
        if (dau) batDau++;
      });
      var tong = hs.length * chung.length;
      kq.push({ b: b, pt: tong ? Math.round(xong / tong * 100) : 0, batDau: batDau, n: hs.length, mrX: mrX, mrD: mrD, mo: mo.indexOf(b.khoa) >= 0 });
    }); });
    return kq;
  }
  var TEN_DANG = { tm: 'Chọn thanh mẫu (phụ âm đầu)', vm: 'Chọn vận mẫu (vần)', td: 'Chọn thanh điệu', tranh: 'Nghe, chọn tranh', nghe: 'Nghe hiểu', 'doc-tranh': 'Đọc, chọn tranh', 'doc-ghep': 'Đọc, ghép', 'doc-dien': 'Đọc, điền từ', 'doc-hoi': 'Đọc, trả lời câu hỏi' };
  function tenDang(k) { return TEN_DANG[k] || k; }
  function tenBaiGon(b) { return String(b || '').replace(/\s*·\s*(?=·|$)/g, '').replace(/[\s·]+$/, ''); }
  function loiLop(ma) {
    ma = ma === undefined ? TQ.lop : ma;                         // câu cả lớp hay sai (lần đầu của mỗi em), gộp theo lớp đang lọc
    if (!PT) return { cau: [], dang: [] };
    var m = {};
    PT.cau.forEach(function (c) {
      if (ma && c.l !== ma) return;
      var k = c.p + '|' + c.m, x = m[k] = m[k] || { q: c.q, a: c.a, d: c.d, b: c.b, p: c.p, pn: c.pn || '', n: 0, s: 0, c: {} };
      x.n += c.n; x.s += c.s; Object.keys(c.c).forEach(function (o) { x.c[o] = (x.c[o] || 0) + c.c[o]; });
    });
    var cau = Object.keys(m).map(function (k) { return m[k]; }).filter(function (x) { return x.n >= 3 && x.s >= 2; })
      .sort(function (a, b) { return b.s / b.n - a.s / a.n || b.s - a.s; }).slice(0, 10);
    var ds = {}, dem = D.hocSinh.filter(function (h) { return tinhHs(h) && (!ma || (ma === '-' ? !h.maLop : trongLop(h, ma))); });
    dem.forEach(function (h) { var H = PT.hs[h.hoSoId]; if (H) Object.keys(H.d).forEach(function (k) { var x = ds[k] = ds[k] || [0, 0]; x[0] += H.d[k][0]; x[1] += H.d[k][1]; }); });
    var dang = Object.keys(ds).filter(function (k) { return ds[k][0] >= 10 && ds[k][1] > 0; }).map(function (k) { return { t: k, n: ds[k][0], s: ds[k][1] }; })
      .sort(function (a, b) { return b.s / b.n - a.s / a.n; }).slice(0, 6);
    return { cau: cau, dang: dang };
  }
  function viTriCau(x) {                       // câu này nằm ở đâu: bài nào, trang nào, phần nào + liên kết mở trang
    var p = String(x.p || ''), m, bai = tenBaiGon(x.b), tr = '', url = '';
    if ((m = p.match(/^h2-sbt-bai(\d+)/))) { bai = 'HSK 2.0 · Sách bài tập · Bài ' + m[1]; url = 'chuong-trinh-hsk-2/hsk1/bai-' + m[1] + '/sach-bai-tap.html'; }
    else if ((m = p.match(/^thi-sbt-bai(\d+)/))) { bai = 'Thi thử trên máy · Bài ' + m[1]; url = 'chuong-trinh-hsk/hsk1/bai-' + m[1] + '/sach-bai-tap.html#thi-thu'; }
    else if ((m = p.match(/^sbt-bai(\d+)/))) { bai = 'Sách bài tập · Bài ' + m[1]; url = 'chuong-trinh-hsk/hsk1/bai-' + m[1] + '/sach-bai-tap.html'; }
    else if ((m = p.match(/^bai(\d+)-bai-tap$/))) { tr = 'Bài tập'; url = 'chuong-trinh-hsk/hsk1/bai-' + m[1] + '/bai-tap.html'; }
    else if (p === 'dich') tr = 'Dịch Việt → Trung';
    else if (p === 'luyen-ngu-phap') tr = 'Luyện ngữ pháp';
    else if (p === 'luyen-so-dem') { tr = 'Luyện số đếm'; url = 'chuong-trinh-hsk/hsk1/bai-4/luyen-so-dem.html'; }
    else if (/^on-tap/.test(p)) tr = 'Ôn tập tổng hợp';
    var vt = [bai, tr].filter(Boolean).join(' · ') || p;
    return '<small class="gv-vitri">📍 <b>' + esc(vt) + '</b>' + (x.pn ? ' › Phần: ' + esc(x.pn) : '') + ' › Dạng: ' + esc(tenDang(x.d)) +
      (url ? ' &nbsp;<a href="' + esc(ROOT + url) + '" target="_blank" rel="noopener">Mở trang này ↗</a>' : '') + '</small>';
  }
  function loiCauHtml(loi) {
    var ht = { 'tu-hoc': 'chỉ em tự học (không tính buổi cô dạy trên lớp)', 'lop-co-gv': 'chỉ buổi lớp có cô', '': 'cả tự học và lớp có cô' }[TQ.ht];
    var gh = '<p class="gv-ghi"><b>Cách tính:</b> với mỗi câu, lấy <b>lần làm đầu tiên</b> của từng em (' + TQ.ngay + ' ngày gần đây), tỉ lệ sai = số em sai ÷ số em đã làm câu đó. Chỉ hiện câu có từ 3 em làm và ít nhất 2 em sai. Phạm vi: ' + ht + '; không tính tài khoản giáo viên / tài khoản thử. Em học nhiều lớp được tính ở lớp chính của em.</p>';
    if (!PT) return '<p class="gv-trong">' + (PT_DANG ? 'Đang tải…' : 'Chưa có số liệu.') + '</p>';
    return gh + (loi.cau.length ? '<ul class="gv-ds-chu-y gv-cau-sai">' + loi.cau.map(function (x) {
      var nham = Object.keys(x.c).sort(function (a, b) { return x.c[b] - x.c[a]; }).slice(0, 3).map(function (k) { return '<b>' + esc(k) + '</b> (' + x.c[k] + ' lần)'; }).join(', ');
      return '<li><div><span class="gv-chip do">' + x.s + '/' + x.n + ' em sai (' + Math.round(x.s / x.n * 100) + '%)</span> Câu: <b>' + esc(x.q) + '</b></div>' +
        '<div>✅ Đáp án đúng: <b>' + esc(x.a) + '</b>' + (nham ? ' &nbsp;·&nbsp; ❌ Các em hay chọn nhầm: ' + nham : '') + '</div>' + viTriCau(x) + '</li>'; }).join('') + '</ul>'
      : '<p class="gv-trong">Chưa có câu nào từ 3 em làm mà nhiều em sai.</p>');
  }
  function loiDangHtml(loi) {
    if (!PT) return '<p class="gv-trong">' + (PT_DANG ? 'Đang tải…' : 'Chưa có số liệu.') + '</p>';
    return '<p class="gv-ghi">Tính <b>mọi lượt trả lời</b> (kể cả làm lại); chỉ hiện dạng có từ 10 lượt trở lên.</p>' + (loi.dang.length ? '<ul class="gv-ds-chu-y">' + loi.dang.map(function (x) {
      return '<li><b>' + esc(tenDang(x.t)) + '</b> <span class="gv-chip vang">sai ' + Math.round(x.s / x.n * 100) + '%</span> <small>(' + x.s + ' câu sai trên ' + x.n + ' lượt trả lời)</small></li>'; }).join('') + '</ul>' : '<p class="gv-trong">Chưa đủ số liệu.</p>');
  }
  function loiHtml(loi) { return loiCauHtml(loi) + (PT && loi.dang.length ? '<h4>Dạng bài hay sai</h4>' + loiDangHtml(loi) : ''); }   // trong thư mục lớp: một cột
  function dangSaiCua(id, so) {
    var H = PT && PT.hs[id]; if (!H) return '';
    return Object.keys(H.d).filter(function (k) { return H.d[k][0] >= 5 && H.d[k][1] > 0; }).sort(function (a, b) { return H.d[b][1] / H.d[b][0] - H.d[a][1] / H.d[a][0]; }).slice(0, so || 2)
      .map(function (k) { return esc(tenDang(k)) + ' ' + Math.round(H.d[k][1] / H.d[k][0] * 100) + '%'; }).join(' · ');
  }
  function taiBuoiLop(noi) {
    var k = noi.querySelector('#gvBuoi'); if (!k) return;
    var ml = TQ.lop && TQ.lop !== '-' ? TQ.lop : ((D.lop.filter(function (l) { return !l.dong; })[0] || {}).maLop || '');
    if (!ml) { k.innerHTML = '<p class="gv-trong">Cô chọn một lớp ở bộ lọc phía trên nhé.</p>'; return; }
    k.innerHTML = '<p class="gv-cho">⏳ Đang tải…</p>';
    var hsLop = D.hocSinh.filter(function (h) { return trongLop(h, ml); });
    goiMC('gvDsBuoiHoc', { maLop: ml }).then(function (r) {
      var b = r.buoi || []; if (!b.length) { k.innerHTML = '<p class="gv-trong">Lớp này chưa có buổi học nào được lưu.</p>'; return; }
      k.innerHTML = b.map(function (x) {
        var cot = hsLop.filter(function (h) { return (x.cau || []).some(function (c) { return (c.goi || []).some(function (g) { return g.id === h.hoSoId; }); }); });
        return '<details class="gv-buoi"><summary><b>' + esc(x.tieuDe) + '</b> <small>(' + x.soCau + ' câu · ' + cot.length + ' em được gọi)</small></summary><div class="gv-bang-cuon"><table class="gv-bang"><thead><tr><th>Câu</th><th>Dạng</th>' +
          cot.map(function (h) { return '<th>' + esc(String(h.hoTen).split(' ').slice(-1)[0]) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          (x.cau || []).map(function (c) {
            return '<tr><td>' + c.n + '</td><td><small>' + esc(c.kieu || '') + '</small></td>' + cot.map(function (h) {
              var t = (c.goi || []).filter(function (g) { return g.id === h.hoSoId; });
              return '<td title="' + esc(t.map(function (g) { return g.chon; }).join(' | ')) + '">' + (t.length ? (t.some(function (g) { return g.dung; }) ? '✅' : '❌') + (t.length > 1 ? '<small>×' + t.length + '</small>' : '') : '') + '</td>';
            }).join('') + '</tr>';
          }).join('') + '</tbody></table></div></details>';
      }).join('');
    }).catch(function (e) { k.innerHTML = '<p class="gv-trong">⚠️ ' + esc(e.message || e) + '</p>'; });
  }
  function veTongQuan(noi) {
    taiPhanTich();
    var bayGio = Date.now(), ds = dsHsTQ(), tong = ds.length, trongLop = ds.filter(function (h) { return h.maLop; }).length;
    var hoc7 = ds.filter(function (h) { return hoatCuoi(h) > bayGio - 7 * 864e5; }).length;
    var tatGiao = nhomGiao(true).filter(function (g) { return !TQ.lop || TQ.lop === '-' ? true : g.maLop === TQ.lop; });
    var conHan = tatGiao.filter(function (g) { return g.hanNop >= bayGio; }), hetHan = tatGiao.filter(function (g) { return g.hanNop < bayGio; }).reverse();
    var chuaNop = [];
    hetHan.forEach(function (g) { var ten = hsTrongLop(g.maLop).filter(function (h) { return tinhHs(h) && trangThaiGiao(g, h) === 'qua'; }); if (ten.length) chuaNop.push([g, ten]); });
    var soChuaNop = chuaNop.reduce(function (s, x) { return s + x[1].length; }, 0);
    var tinh = PT_DANG ? '<p class="gv-cho">⏳ Đang tải số liệu từ nhật ký…</p>' : PT_LOI ? '<p class="gv-trong">⚠️ ' + esc(PT_LOI) + '</p>' : '';
    var loi = loiLop();

    var s = (tinMoi().length ? '<button type="button" class="gv-bao-tin" data-di="tin">💬 Có <b>' + tinMoi().length + '</b> tin nhắn chưa xử lý (xin mở bài, báo lỗi…) <span>Xem →</span></button>' : '') +
      '<div class="gv-tq"><div class="gv-loc gv-loc-tq">' + chonLopHtml(TQ.lop, true, 'tqlop') +
        '<select class="gv-chon" name="tqngay">' + [7, 30, 60, 90].map(function (n) { return '<option value="' + n + '"' + (TQ.ngay === n ? ' selected' : '') + '>Số liệu ' + n + ' ngày gần đây</option>'; }).join('') + '</select>' +
        '<select class="gv-chon" name="tqht"><option value="tu-hoc"' + (TQ.ht === 'tu-hoc' ? ' selected' : '') + '>Hình thức: tự học</option><option value="lop-co-gv"' + (TQ.ht === 'lop-co-gv' ? ' selected' : '') + '>Hình thức: lớp có cô</option><option value=""' + (TQ.ht === '' ? ' selected' : '') + '>Hình thức: cả hai</option></select>' +
        '<label class="gv-tick"><input type="checkbox" name="tqthu"' + (TQ.thu ? ' checked' : '') + '> gồm tài khoản thử</label></div>' +
      '<div class="gv-o-so">' +
        oSo('Học sinh', tong, trongLop + ' em trong lớp', 'xanh') +
        oSo('Học trong 7 ngày', hoc7, tong ? Math.round(hoc7 / tong * 100) + '% số em' : '', 'vang') +
        oSo('Bài đang giao', conHan.length, 'còn hạn', 'lam') +
        oSo('Chưa nộp', soChuaNop, 'lượt em × bài đã hết hạn', soChuaNop ? 'do' : 'xam') +
      '</div>' + tinh +
      '<div class="gv-hai-cot">' +
        '<div class="gv-the"><div class="gv-the-dau"><h3>📋 Bài đang giao</h3><button type="button" class="gv-nut nho" data-di="giao-bai">+ Giao bài</button></div>' +
          (conHan.length ? '<div class="gv-ds-giao">' + conHan.map(dongGiao).join('') + '</div>' : '<p class="gv-trong">Không có bài nào còn hạn. Bấm <b>+ Giao bài</b> để giao cho lớp.</p>') +
          (chuaNop.length ? '<div class="gv-the-dau" style="margin-top:14px"><h4>⏰ Hết hạn, chưa nộp</h4></div><ul class="gv-ds-chu-y">' + chuaNop.slice(0, 8).map(function (x) {
            return '<li><b>' + esc(PHAN_TEN[x[0].phan] || x[0].tenPhan) + '</b> <small>' + esc((LOP[x[0].maLop] || {}).tenLop || '') + ' · hạn ' + ngayGio(x[0].hanNop) + '</small> <button type="button" class="gv-nut nho chinh" data-giuc="nhom" data-phan="' + esc(x[0].phan) + '" data-lop="' + esc(x[0].maLop) + '" data-han="' + x[0].hanNop + '">🔔 Giục ' + x[1].length + ' em</button><br>' +
              x[1].map(function (h) { return '<button type="button" class="gv-ten-hs" data-hs="' + esc(h.hoSoId) + '">' + esc(h.hoTen) + '</button>'; }).join(', ') + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
        '<div class="gv-the"><div class="gv-the-dau"><h3>🕒 Hoạt động gần đây</h3></div>' + hoatDong() + '</div>' +
      '</div>' +
      '<div class="gv-hai-cot gv-hai-cot-sai">' +
        '<div class="gv-the"><div class="gv-the-dau"><h3>❓ Câu hay sai nhất · ' + (TQ.lop && TQ.lop !== '-' ? esc((LOP[TQ.lop] || {}).tenLop || '') : TQ.lop === '-' ? 'em chưa vào lớp' : 'gộp tất cả lớp') + '</h3></div>' + loiCauHtml(loi) + '</div>' +
        '<div class="gv-the"><div class="gv-the-dau"><h3>📉 Dạng bài hay sai</h3></div>' + loiDangHtml(loi) + '</div>' +
      '</div>' +
      '<div class="gv-the"><div class="gv-the-dau"><h3>🏫 Buổi học trên lớp</h3><button type="button" class="gv-nut nho" data-buoi="1">Xem các buổi đã lưu</button></div><div id="gvBuoi"><p class="gv-trong">Bảng từng em × từng câu của các buổi dạy bằng Phòng lớp (ô trống = em không được gọi ở câu đó).</p></div></div></div>';
    noi.innerHTML = s;
    noi.addEventListener('click', function (e) {
      if (xuLyGiuc(e)) return;
      var di = e.target.closest('[data-di]'); if (di) return moTab(di.dataset.di);
      var hs = e.target.closest('[data-hs]'); if (hs) return moHocSinh(hs.dataset.hs);
      if (e.target.closest('[data-buoi]')) return taiBuoiLop(noi);
    });
    noi.addEventListener('change', function (e) {
      var n = e.target.name;
      if (n === 'tqlop') TQ.lop = e.target.value; else if (n === 'tqngay') { TQ.ngay = +e.target.value; PT_LOI = ''; } else if (n === 'tqthu') TQ.thu = e.target.checked; else if (n === 'tqht') { TQ.ht = e.target.value; PT_LOI = ''; } else return;
      ve();
    });
  }
  function hoatDong() {                       // mỗi em một dòng kèm kết quả: "xong Bài 5 · Ôn tập 1, 18/20 đúng"
    var thay = {}, ds = [];
    if (PT) PT.luot.forEach(function (l) { var h = HS[l.id]; if (!h || !tinhHs(h) || ds.length >= 12 || thay[l.id + '|' + l.ph]) return; thay[l.id + '|' + l.ph] = 1; ds.push({ h: h, l: l }); });
    if (ds.length) return '<ul class="gv-ds-gan">' + ds.map(function (x) {
      var l = x.l, xong = l.tt === 'xong', cu = luotCu(l) || (xong && l.bd < NK_SUA && l.sc < 10);
      return '<li><span class="gv-dot ' + (xong ? 'xong' : 'dang') + '"></span><span><button type="button" class="gv-ten-hs" data-hs="' + esc(l.id) + '">' + esc(x.h.hoTen) + '</button> ' + (cu ? 'đã làm' : xong ? 'xong' : 'làm dở') + ' <i>' + esc(l.b || l.ph) + '</i>' +
        (cu ? ' <small>(bấm tên em để xem điểm)</small>' : ', ' + l.sd + '/' + l.sc + ' đúng' + (xong ? '' : ' (chưa hết)')) + '</span><small>' + truoc(l.cn) + '</small></li>'; }).join('') + '</ul>';
    var gan = D.trangThai.filter(function (r) { return HS[r.hoSoId] && tinhHs(HS[r.hoSoId]); }).sort(function (a, b) { return b.t - a.t; }).slice(0, 12);
    return gan.length ? '<ul class="gv-ds-gan">' + gan.map(function (r) {
      return '<li><span class="gv-dot ' + (r.tt === 'xong' ? 'xong' : 'dang') + '"></span><span><button type="button" class="gv-ten-hs" data-hs="' + esc(r.hoSoId) + '">' + esc(HS[r.hoSoId].hoTen) + '</button> ' +
        (r.tt === 'xong' ? 'xong' : 'đang học') + ' <i>' + esc(PHAN_TEN[r.phan] || r.tenPhan) + '</i></span><small>' + truoc(r.t) + '</small></li>'; }).join('') + '</ul>' : '<p class="gv-trong">Chưa có hoạt động.</p>';
  }
  function oSo(nhan, so, phu, mau) { return '<div class="gv-o ' + mau + '"><small>' + nhan + '</small><b>' + so + '</b><span>' + esc(phu) + '</span></div>'; }
  function giucLuc(hoSoId, phan) { var t = 0; (D.giuc || []).forEach(function (x) { if (x.hoSoId === hoSoId && x.phan === phan && x.giucLuc > t) t = x.giucLuc; }); return t; }
  function guiGiuc(items, nhan) {
    if (!items.length) return bao('Không có em nào để giục', true);
    bao('⏳ Đang gửi lời giục cho ' + items.length + ' em…');
    return goiMC('gvGiuc', { muc: items }).then(function (r) {
      D.giuc = r.giuc || D.giuc;
      bao('🔔 Đã giục ' + r.soGiuc + ' em' + (r.boQua ? ' · bỏ qua ' + r.boQua + ' em vừa được giục chưa đầy 3 giờ' : '') + '. Em mở web sẽ thấy nhắc cho tới khi nộp xong.');
      ve();
    }, function (x) { bao('⚠️ ' + (/Lệnh không hợp lệ/i.test(String(x && x.message)) ? 'Máy chủ chưa là bản 2026-11-15e (cô dán file mới vào Apps Script).' : x.message), true); });
  }
  function xuLyGiuc(e) {                       // nút 🔔 giục: một em hoặc cả nhóm chưa nộp một bài
    var n = e.target.closest('[data-giuc]'); if (!n) return false;
    var phan = n.dataset.phan, bayGio = Date.now();
    if (n.dataset.giuc === 'mot') { guiGiuc([{ hoSoId: n.dataset.hs, phan: phan }]); return true; }
    var g = { phan: phan, maLop: n.dataset.lop, hanNop: +n.dataset.han };
    var ds = hsTrongLop(g.maLop).filter(function (h) { return !h.laGv && !h.thu && trangThaiGiao(g, h) === 'qua'; });
    if (!ds.length) { bao('Không có em nào chưa nộp bài này', true); return true; }
    if (!confirm('Giục ' + ds.length + ' em chưa nộp "' + (PHAN_TEN[phan] || phan) + '"?\n(Em mở web sẽ thấy nhắc cho tới khi nộp xong)')) return true;
    guiGiuc(ds.map(function (h) { return { hoSoId: h.hoSoId, phan: phan }; })); return true;
  }
  function dongGiao(g) {
    var ds = hsTrongLop(g.maLop), dem = { xong: 0, muon: 0, dang: 0, chua: 0, qua: 0 }, l = LOP[g.maLop] || { tenLop: g.maLop };
    var hang = ds.map(function (h) { var t = trangThaiGiao(g, h); dem[t]++; return { h: h, t: t }; })
      .sort(function (a, b) { return 'qua chua dang muon xong'.indexOf(a.t) - 'qua chua dang muon xong'.indexOf(b.t) || a.h.hoTen.localeCompare(b.h.hoTen, 'vi'); });
    var quaN = hang.filter(function (x) { return x.t === 'qua' && !x.h.laGv; }).length;
    var xong = dem.xong + dem.muon, pt = ds.length ? Math.round(xong / ds.length * 100) : 0, het = g.hanNop < Date.now();
    return '<details class="gv-giao-dong"><summary><span class="gv-gd-chu"><b>' + esc(PHAN_TEN[g.phan] || g.tenPhan) + '</b>' +
      '<small>' + esc(l.tenLop) + ' · ' + (het ? 'Đã hết hạn ' : 'Hạn ') + ngayGio(g.hanNop) + '</small></span>' +
      '<span class="gv-gd-so"><b>nộp ' + xong + '/' + ds.length + '</b><i><em style="width:' + pt + '%"></em></i></span></summary>' +
      (quaN ? '<p><button type="button" class="gv-nut nho chinh" data-giuc="nhom" data-phan="' + esc(g.phan) + '" data-lop="' + esc(g.maLop) + '" data-han="' + g.hanNop + '">🔔 Giục ' + quaN + ' em chưa nộp</button></p>' : '') +
      (hang.length ? '<ul class="gv-gd-hs">' + hang.map(function (x) {
        var gl = x.t === 'qua' ? giucLuc(x.h.hoSoId, g.phan) : 0;
        return '<li><button type="button" class="gv-ten-hs" data-hs="' + esc(x.h.hoSoId) + '">' + esc(x.h.hoTen) + '</button><span class="gv-chip ' + x.t + '">' + NHAN_TT[x.t] + '</span>' +
          (x.t === 'qua' && !x.h.laGv ? ' <button type="button" class="gv-lk" data-giuc="mot" data-hs="' + esc(x.h.hoSoId) + '" data-phan="' + esc(g.phan) + '">🔔 Giục</button>' + (gl ? ' <small class="gv-da-giuc">đã giục ' + truoc(gl) + '</small>' : '') : '') + '</li>';
      }).join('') + '</ul>' : '<p class="gv-trong">Lớp chưa có học sinh.</p>') + (g.ghiChu ? '<p class="gv-ghi">📝 ' + esc(g.ghiChu) + '</p>' : '') + '</details>';
  }

  // =====================================================================
  // HỌC SINH
  // =====================================================================
  function soLieuHs(h) {
    var t = TT[h.hoSoId] || {}, xong = 0, dang = 0;
    Object.keys(t).forEach(function (k) { t[k].tt === 'xong' ? xong++ : dang++; });
    var giao = giaoCuaHs(h);
    var gx = 0, gq = 0;
    giao.forEach(function (g) { var s = trangThaiGiao(g, h); if (s === 'xong' || s === 'muon') gx++; if (s === 'qua') gq++; });
    return { xong: xong, dang: dang, giao: giao.length, giaoXong: gx, quaHan: gq, hoat: HOAT[h.hoSoId] || 0 };
  }
  function locHs() {
    var tim = boDau(LOC.tim).trim();
    var ds = D.hocSinh.filter(function (h) {
      if (LOC.lop === '-' ? coLop(h) : LOC.lop && !trongLop(h, LOC.lop)) return false;
      return !tim || boDau(h.hoTen + ' ' + h.email + ' ' + h.lop).indexOf(tim) >= 0;
    }).map(function (h) { return { h: h, s: soLieuHs(h) }; });
    var xep = { 'hoat-dong': function (a, b) { return b.s.hoat - a.s.hoat; }, 'ten': function (a, b) { return a.h.hoTen.split(' ').pop().localeCompare(b.h.hoTen.split(' ').pop(), 'vi') || a.h.hoTen.localeCompare(b.h.hoTen, 'vi'); },
      'xong': function (a, b) { return b.s.xong - a.s.xong; }, 'qua-han': function (a, b) { return b.s.quaHan - a.s.quaHan || b.s.hoat - a.s.hoat; } }[LOC.xep];
    return ds.sort(xep);
  }
  function chonLopHtml(giaTri, coTatCa, ten) {
    return '<select class="gv-chon" name="' + (ten || 'lop') + '">' + (coTatCa ? '<option value="">Tất cả lớp</option>' : '<option value="">— Không có lớp (tự học) —</option>') +
      D.lop.filter(function (l) { return !l.dong || l.maLop === giaTri; }).map(function (l) { return '<option value="' + esc(l.maLop) + '"' + (l.maLop === giaTri ? ' selected' : '') + '>' + esc(l.tenLop) + ' (' + esc(l.maLop) + ')</option>'; }).join('') +
      (coTatCa ? '<option value="-"' + (giaTri === '-' ? ' selected' : '') + '>Lớp mở (chưa có lớp)</option>' : '') + '</select>';
  }
  function veHocSinh(noi) {
    noi.innerHTML = '<div class="gv-the"><div class="gv-loc">' + chonLopHtml(LOC.lop, true) +
      '<input type="search" class="gv-tim" placeholder="🔎 Tìm tên, email…" value="' + esc(LOC.tim) + '">' +
      '<select class="gv-chon gv-xep"><option value="hoat-dong">Học gần nhất</option><option value="ten">Theo tên</option><option value="xong">Xong nhiều phần nhất</option><option value="qua-han">Nhiều bài quá hạn</option></select>' +
      '<button type="button" class="gv-nut nho gv-csv">⬇ Tải bảng (Excel)</button></div><div class="gv-bang-hs"></div></div>';
    noi.querySelector('.gv-xep').value = LOC.xep;
    var veBang = function () {
      var ds = locHs(), o = noi.querySelector('.gv-bang-hs');
      if (!ds.length) { o.innerHTML = '<p class="gv-trong">' + (D.hocSinh.length ? 'Không có em nào khớp bộ lọc.' : 'Chưa có học sinh nào tạo hồ sơ. Cô đưa mã lớp cho các em: đăng nhập Google → tạo hồ sơ → nhập mã lớp.') + '</p>'; return; }
      o.innerHTML = '<p class="gv-dem">' + ds.length + ' học sinh</p><table class="gv-bang"><thead><tr><th>Học sinh</th><th>Lớp</th><th>Đã xong</th><th>Đang học</th><th>Bài cô giao</th><th>Học gần nhất</th><th>7 ngày</th><th>Lượt gần nhất</th><th>Hay sai</th></tr></thead><tbody>' +
        ds.map(function (x) {
          var h = x.h, s = x.s, T = PT && PT.tg[h.hoSoId], lt = luotCua(h.hoSoId).filter(function (l) { return l.tt === 'xong' && l.sc; })[0];
          return '<tr data-hs="' + esc(h.hoSoId) + '" tabindex="0"><td data-n="Học sinh"><b>' + esc(h.hoTen) + '</b><small>' + esc(h.email) + '</small></td>' +
            '<td data-n="Lớp"><span>' + esc(h.lop) + (coLop(h) ? '' : ' <span class="gv-chip xam">lớp mở</span>') + '</span></td>' +
            '<td data-n="Đã xong"><span><b class="gv-so-xong">' + s.xong + '</b> phần</span></td><td data-n="Đang học"><span>' + s.dang + ' phần</span></td>' +
            '<td data-n="Bài cô giao"><span>' + (s.giao ? s.giaoXong + '/' + s.giao + (s.quaHan ? ' <span class="gv-chip qua">' + s.quaHan + ' quá hạn</span>' : '') : '—') + '</span></td>' +
            '<td data-n="Học gần nhất">' + truoc(s.hoat) + '</td>' +
            '<td data-n="7 ngày">' + (T ? phut(T.g7) + '<br><small>' + T.v7 + ' lần · TB ' + phut(T.v7 ? T.g7 / T.v7 : 0) + '</small>' : '—') + '</td>' +
            '<td data-n="Lượt gần nhất">' + (lt ? '<b class="gv-diem-so ' + (lt.sd / lt.sc >= .8 ? 'tot' : lt.sd / lt.sc >= .5 ? 'kha' : 'yeu') + '">' + lt.sd + '/' + lt.sc + '</b><br><small>' + esc(lt.b) + '</small>' : '—') + '</td>' +
            '<td data-n="Hay sai"><small>' + (dangSaiCua(h.hoSoId, 2) || '—') + '</small></td></tr>';
        }).join('') + '</tbody></table>';
    };
    taiPhanTich();
    veBang();
    noi.querySelector('select[name=lop]').addEventListener('change', function (e) { LOC.lop = e.target.value; veBang(); });
    noi.querySelector('.gv-tim').addEventListener('input', function (e) { LOC.tim = e.target.value; veBang(); });
    noi.querySelector('.gv-xep').addEventListener('change', function (e) { LOC.xep = e.target.value; veBang(); });
    noi.querySelector('.gv-csv').addEventListener('click', taiCsv);
    noi.querySelector('.gv-bang-hs').addEventListener('click', function (e) { var r = e.target.closest('[data-hs]'); if (r) moHocSinh(r.dataset.hs); });
    noi.querySelector('.gv-bang-hs').addEventListener('keydown', function (e) { var r = e.target.closest('[data-hs]'); if (r && e.key === 'Enter') moHocSinh(r.dataset.hs); });
  }
  function taiCsv() {
    var dong = [['Họ tên', 'Email', 'Lớp', 'Mã lớp', 'Phần đã xong', 'Phần đang học', 'Bài giao đã xong', 'Bài giao', 'Quá hạn', 'Học gần nhất']];
    locHs().forEach(function (x) { var h = x.h, s = x.s; dong.push([h.hoTen, h.email, h.lop, h.maLop, s.xong, s.dang, s.giaoXong, s.giao, s.quaHan, s.hoat ? ngayGio(s.hoat, true) : '']); });
    var csv = '﻿' + dong.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'hoc-sinh-' + chuoiDL(Date.now()).slice(0, 10) + '.csv'; document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- Chi tiết một học sinh ----------
  function taiDiem() {
    if (DIEM) return Promise.resolve(DIEM);
    if (!window.QM_API) return Promise.resolve([]);
    return DIEM_DANG || (DIEM_DANG = fetch(window.QM_API + '?action=attempts').then(function (r) { return r.json(); })
      .then(function (d) { DIEM = d && d.ok ? d.attempts || [] : []; return DIEM; }).catch(function () { DIEM_DANG = null; return null; }));
  }
  var pop;
  function moBang(html) {
    if (!pop) {
      pop = document.createElement('div'); pop.className = 'gv-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); document.body.appendChild(pop);
      pop.addEventListener('click', function (e) { if (e.target === pop || e.target.closest('.gv-pop-x')) dongBang(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop.classList.contains('on')) dongBang(); });
    }
    pop.innerHTML = '<div class="gv-pop-in"><button type="button" class="gv-pop-x" aria-label="Đóng">✕</button>' + html + '</div>';
    pop.classList.add('on'); document.body.classList.add('gv-mo'); pop.scrollTop = 0;
    return pop.querySelector('.gv-pop-in');
  }
  function dongBang() { if (pop) pop.classList.remove('on'); document.body.classList.remove('gv-mo'); }
  function veNhatKyHs(h, o) {                 // nhật ký học của một em: các lần truy cập (thời gian học thật), lượt làm, dạng hay sai, đánh dấu tài khoản thử
    if (!o || !document.body.contains(o)) return;
    var T = PT.tg[h.hoSoId], lt = luotCua(h.hoSoId).slice(0, 15), sai = dangSaiCua(h.hoSoId, 6);
    var ht = { 'tu-hoc': 'tự học', 'lop-co-gv': 'cùng cô' }, tt = { xong: 'xong', dang: 'bỏ dở' };
    o.innerHTML = '<p>' + (T ? 'Trong ' + PT.ngay + ' ngày: <b>' + T.vT + '</b> lần vào học, tổng <b>' + phut(T.gT) + '</b>, trung bình <b>' + phut(T.vT ? T.gT / T.vT : 0) + '</b>/lần · 7 ngày gần nhất <b>' + phut(T.g7) + '</b>' : 'Chưa có dữ liệu thời gian học.') + '</p>' +
      (T && T.ds.length ? '<table class="gv-bang gon"><thead><tr><th>Lúc vào</th><th>Học thật</th><th>Các trang</th></tr></thead><tbody>' + T.ds.map(function (v) {
        return '<tr><td data-n="Lúc vào">' + ngayGio(v.b) + '</td><td data-n="Học thật">' + phut(v.g) + '</td><td data-n="Các trang"><small>' + esc(v.t.split(' | ').map(function (x) { return x.replace(/^.*\/(?=[^\/]+$)/, ''); }).join(', ')) + '</small></td></tr>'; }).join('') + '</tbody></table>' : '') +
      '<p><b>Dạng hay sai:</b> ' + (sai || '—') + '</p>' +
      (lt.length ? '<table class="gv-bang gon"><thead><tr><th>Phần</th><th>Lúc</th><th>Đúng</th><th>Lần làm</th><th></th></tr></thead><tbody>' + lt.map(function (l) {
        return '<tr><td data-n="Phần">' + esc(l.b || l.ph) + (l.bo && l.bo !== 'tongHop' ? ' <small>(' + (l.bo === 'moRong' ? 'mở rộng' : 'chung') + ')</small>' : '') + '</td><td data-n="Lúc">' + ngayGio(l.cn) + '</td><td data-n="Đúng">' + l.sd + '/' + l.sc + '</td>' +
          '<td data-n="Lần làm">' + l.lan + ' · ' + (ht[l.ht] || l.ht) + '</td><td>' + (luotCu(l) ? '<small>ghi thiếu, xem Điểm các lượt làm</small>' : tt[l.tt] || '') + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="gv-trong">Chưa có lượt làm nào trong nhật ký.</p>') +
      '<p><label class="gv-tick"><input type="checkbox" class="gv-thu"' + (h.thu ? ' checked' : '') + '> Đây là tài khoản thử (không tính vào thống kê)</label></p>';
    o.querySelector('.gv-thu').addEventListener('change', function () {
      var v = this.checked; h.thu = v; bao(v ? 'Đã đánh dấu tài khoản thử' : 'Đã bỏ đánh dấu tài khoản thử');
      luuNen('gvDatThu', { hoSoId: h.hoSoId, thu: v }, 'Đánh dấu tài khoản thử').catch(function () {});
    });
  }
  function moHocSinh(id) {
    var h = HS[id]; if (!h) return;
    var t = TT[id] || {}, s = soLieuHs(h);
    // tiến độ theo bài: mọi bài trong mục lục có ít nhất một phần đã động tới, cộng bài được giao
    var giao = giaoCuaHs(h).sort(function (a, b) { return b.hanNop - a.hanNop; });
    var baiCo = [];
    CAT.forEach(function (c) { c.bai.forEach(function (b) {
      if (b.phan.some(function (p) { return t[p.k]; }) || giao.some(function (g) { return g.phan.indexOf(b.khoa + '/') === 0; })) baiCo.push(b);
    }); });
    var khac = Object.keys(t).filter(function (k) { return !baiCo.some(function (b) { return k.indexOf(b.khoa + '/') === 0; }); });
    var b = moBang('<div class="gv-hs-dau"><div class="gv-hs-ava">' + esc(tenGon(h.hoTen).split(' ').pop().charAt(0)) + '</div><div><h3>' + esc(h.hoTen) + '</h3>' +
        '<small>' + esc(h.email) + ' · tạo hồ sơ ' + ngayGio(h.taoLuc, true).slice(9) + '</small></div></div>' +
      '<div class="gv-o-so nho">' + oSo('Đã xong', s.xong, 'phần', 'xanh') + oSo('Đang học', s.dang, 'phần', 'vang') + oSo('Bài cô giao', s.giao ? s.giaoXong + '/' + s.giao : '—', s.quaHan ? s.quaHan + ' quá hạn' : 'đã xong', s.quaHan ? 'do' : 'lam') + oSo('Học gần nhất', '', truoc(s.hoat), 'xam') + '</div>' +
      '<div class="gv-hs-lop"><label>Lớp ' + chonLopHtml(h.maLop, false, 'chuyen') + '</label><button type="button" class="gv-nut nho chinh gv-luu-lop">Chuyển lớp</button>' +
        (h.maLop ? '' : '<small>Hiện em tự ghi lớp: <b>' + esc(h.lop) + '</b></small>') + '</div>' +
      '<div class="gv-hs-lop gv-lop-them"><b>➕ Học thêm các lớp khác</b>' + (h.laGv ? ' <small>(tài khoản giáo viên: tự thuộc TẤT CẢ lớp để cô xem giao diện học sinh)</small>' : '') + '<div class="gv-tick-ds">' +
        D.lop.filter(function (l) { return !l.dong && l.maLop !== h.maLop; }).map(function (l) {
          return '<label class="gv-tick"><input type="checkbox" name="lopthem" value="' + esc(l.maLop) + '"' + ((h.lopThem || []).indexOf(l.maLop) >= 0 || h.laGv ? ' checked' : '') + (h.laGv ? ' disabled' : '') + '> ' + esc(l.tenLop) + '</label>'; }).join('') +
        '</div>' + (h.laGv ? '' : '<button type="button" class="gv-nut nho chinh gv-luu-them">Lưu các lớp thêm</button>') + '</div>' +
      (giao.length ? '<h4>📋 Bài cô giao</h4><ul class="gv-gd-hs">' + giao.map(function (g) {
        var tt = trangThaiGiao(g, h); return '<li><span>' + esc(PHAN_TEN[g.phan] || g.tenPhan) + ' <small>· hạn ' + ngayGio(g.hanNop) + '</small></span><span class="gv-chip ' + tt + '">' + NHAN_TT[tt] + '</span></li>';
      }).join('') + '</ul>' : '') +
      '<h4>📚 Tiến độ từng bài</h4>' + (baiCo.length ? '<div class="gv-tien-do">' + baiCo.map(function (bai) {
        var xong = bai.phan.filter(function (p) { return t[p.k] && t[p.k].tt === 'xong'; }).length;
        return '<div class="gv-td-bai"><div class="gv-td-ten"><b>' + esc(bai.ten) + '</b><small>' + esc(bai.tenDai) + '</small><span>' + xong + '/' + bai.phan.length + '</span></div><div class="gv-td-phan">' +
          bai.phan.map(function (p) { var x = t[p.k]; return '<span class="gv-ph ' + (x ? (x.tt === 'xong' ? 'xong' : 'dang') : '') + '" title="' + esc(p.ten + (x ? ' · ' + (x.tt === 'xong' ? 'xong' : 'đang học') + ' ' + ngayGio(x.t) : ' · chưa mở')) + '">' + (x ? (x.tt === 'xong' ? '✓ ' : '● ') : '') + esc(p.ten.replace(/^Ôn tập từ vựng /, 'Ôn ').replace(/^Test đầu giờ.*/, 'Test')) + '</span>'; }).join('') + '</div></div>';
      }).join('') + '</div>' : '<p class="gv-trong">Em chưa mở phần nào của bài học.</p>') +
      (khac.length ? '<p class="gv-trong">Phần khác: ' + khac.map(function (k) { return esc(PHAN_TEN[k] || k) + (t[k].tt === 'xong' ? ' ✓' : ''); }).join(' · ') + '</p>' : '') +
      '<h4>📒 Nhật ký học</h4><div class="gv-nk"><p class="gv-cho">⏳ Đang tải…</p></div>' +
      '<h4>🎯 Điểm các lượt làm</h4><div class="gv-diem"><p class="gv-cho">⏳ Đang tải điểm…</p></div>');
    var nkO = b.querySelector('.gv-nk');
    (PT && PT_NGAY === TQ.ngay ? Promise.resolve() : goiMC('gvPhanTich', { ngay: TQ.ngay }).then(function (r) { PT = r; PT_NGAY = r.ngay; }))
      .then(function () { veNhatKyHs(h, nkO); }, function () { nkO.innerHTML = '<p class="gv-trong">Chưa có số liệu nhật ký (máy chủ cần cập nhật bản 2026-11-14g).</p>'; });
    var nutThem = b.querySelector('.gv-luu-them');
    if (nutThem) nutThem.addEventListener('click', function () {
      var chon = [].slice.call(b.querySelectorAll('input[name=lopthem]')).filter(function (x) { return x.checked; }).map(function (x) { return x.value; });
      var bo = [].slice.call(b.querySelectorAll('input[name=lopthem]')).filter(function (x) { return !x.checked; }).map(function (x) { return x.value; });
      h.lopThem = chon; bao('Đã lưu các lớp thêm cho ' + h.hoTen);
      luuNen('gvThemLop', { hoSoId: [id], maLop: chon, che: 'them' }, 'Thêm lớp').then(function () { return luuNen('gvThemLop', { hoSoId: [id], maLop: bo, che: 'bo' }, 'Bớt lớp'); }).catch(function () {});
    });
    b.querySelector('.gv-luu-lop').addEventListener('click', function (e) {
      var ma = b.querySelector('select[name=chuyen]').value;
      apChuyenLop([id], ma); dongBang(); ve();
      bao(ma ? 'Đã chuyển ' + h.hoTen + ' sang lớp ' + LOP[ma].tenLop : 'Đã bỏ ' + h.hoTen + ' khỏi lớp');
      luuNen('gvChuyenLop', { hoSoId: [id], maLop: ma }, 'Chuyển lớp').catch(function () {});
    });
    taiDiem().then(function (ds) {
      var o = b.querySelector('.gv-diem'); if (!o) return;
      if (ds == null) { o.innerHTML = '<p class="gv-trong">Chưa tải được điểm từ máy chủ điểm.</p>'; return; }
      var k = khoaHs(h.hoTen, h.lop), cua = ds.filter(function (r) { return khoaHs(r.hoTen, r.lop) === k; }).sort(function (x, y) { return new Date(y.thoiDiem) - new Date(x.thoiDiem); });
      if (!cua.length) { o.innerHTML = '<p class="gv-trong">Chưa có lượt nộp nào mang tên <b>' + esc(h.hoTen) + '</b>, lớp <b>' + esc(h.lop) + '</b>.</p>'; return; }
      o.innerHTML = '<table class="gv-bang gon"><thead><tr><th>Bài</th><th>Lượt</th><th>Điểm</th><th>Thời gian</th><th>Lúc nộp</th></tr></thead><tbody>' + cua.slice(0, 60).map(function (r) {
        var pt = +r.total ? Math.round(+r.score / +r.total * 100) : 0;
        return '<tr><td data-n="Bài">' + esc(r.lessonTitle || r.lesson) + '</td><td data-n="Lượt">' + esc(r.attemptNo) + '</td>' +
          '<td data-n="Điểm"><b class="gv-diem-so ' + (pt >= 80 ? 'tot' : pt >= 50 ? 'kha' : 'yeu') + '">' + esc(r.score) + '/' + esc(r.total) + '</b></td>' +
          '<td data-n="Thời gian">' + Math.floor((+r.durationSeconds || 0) / 60) + ':' + hai((+r.durationSeconds || 0) % 60) + '</td><td data-n="Lúc nộp">' + ngayGio(new Date(r.thoiDiem).getTime()) + '</td></tr>';
      }).join('') + '</tbody></table>' + (cua.length > 60 ? '<p class="gv-trong">Hiện 60 lượt gần nhất / ' + cua.length + '.</p>' : '');
    });
  }

  // =====================================================================
  // LỚP & MỞ BÀI
  // =====================================================================
  var LOP_MO = '';
  function veLop(noi) {
    var ds = D.lop.slice().sort(function (a, b) { return (a.dong - b.dong) || b.taoLuc - a.taoLuc; });
    noi.innerHTML = '<details class="gv-the gv-tao-lop-the"><summary><b>➕ Tạo lớp mới</b></summary><form class="gv-tao-lop">' +
        '<label>Tên lớp<input name="tenLop" required maxlength="40" placeholder="VD: HSK1 tối 2-4-6"></label>' +
        '<label>Mã lớp <span class="gv-phu">(bỏ trống: tự tạo)</span><input name="maMoi" maxlength="16" placeholder="VD: HSK1T3" style="text-transform:uppercase"></label>' +
        '<label class="rong">Ghi chú<input name="ghiChu" maxlength="200" placeholder="Lịch học, phòng…"></label>' +
        '<button type="submit" class="gv-nut chinh">Tạo lớp</button></form>' +
        '<p class="gv-trong">Bấm 📁 tên lớp để mở thư mục lớp. Học sinh vào lớp bằng cách: đăng nhập Google → tạo / sửa hồ sơ → nhập <b>mã lớp</b>. Em trong lớp chỉ vào được các bài cô đã mở cho lớp.</p></details>' +
      ds.map(theLop).join('') + theLop(LOP.MO);
    noi.querySelector('.gv-tao-lop').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target, n = f.querySelector('button'); n.disabled = true; n.textContent = '⏳ Đang tạo…';
      goiMC('gvLuuLop', { tenLop: f.tenLop.value, maMoi: f.maMoi.value, ghiChu: f.ghiChu.value }).then(function (d) {
        bao('Đã tạo lớp · mã ' + d.maLop); LOP_MO = d.maLop; LOP_TAB[d.maLop] = 'mo-bai';
        if (d.lop) { D.lop = d.lop; lamChiMuc(); ve(); }        // hiện lớp mới ngay, rồi tải lại toàn bộ ở nền
        taiDuLieu(true);
      }).catch(function (x) { n.disabled = false; n.textContent = 'Tạo lớp'; bao('⚠️ ' + x.message, true); });
    });
    noi.addEventListener('click', function (e) {
      if (xuLyGiuc(e)) return;
      var di = e.target.closest('[data-di]'); if (di) return moTab(di.dataset.di);
      var hs = e.target.closest('tr[data-hs]'); if (hs) return moHocSinh(hs.dataset.hs);
      var ten = e.target.closest('button[data-hs]'); if (ten) return moHocSinh(ten.dataset.hs);
      bamLop(e);
    });
    noi.addEventListener('keydown', function (e) { var r = e.target.closest('tr[data-hs]'); if (r && e.key === 'Enter') return moHocSinh(r.dataset.hs); var d = e.target.closest('.gv-lop-dau[data-l=mo]'); if (d && e.target === d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); bamLop({ target: d }); } });
    noi.addEventListener('change', doiMoBai);
    var tdo = noi.querySelector('.gv-td-lop'); if (tdo) khoiDongTheoDoi(tdo);
  }
  var LOP_TAB = {};
  var LOP_TABS = [['tien-trinh', '📈 Tiến trình'], ['theo-doi', '📡 Theo dõi'], ['bai-giao', '📋 Bài giao'], ['sai', '❓ Câu hay sai'], ['hoc-sinh', '🧑‍🎓 Hồ sơ từng em'], ['mo-bai', '📖 Mở bài'], ['quan-ly', '⚙️ Quản lý']];
  function ptLop(l) {                          // tab Tiến trình lớp
    var ds = hsTrongLop(l.maLop).filter(tinhHs), bayGio = Date.now(), rows = tienDoLopBai(l.maLop);
    var hoc7 = ds.filter(function (h) { return (HOAT[h.hoSoId] || 0) > bayGio - 7 * 864e5; }).length;
    var giao = nhomGiao(true).filter(function (g) { return g.maLop === l.maLop && g.hanNop >= bayGio; }).length;
    return '<div class="gv-o-so nho">' + oSo('Học sinh', ds.length, 'em trong lớp', 'xanh') + oSo('Học trong 7 ngày', hoc7, ds.length ? Math.round(hoc7 / ds.length * 100) + '% số em' : '', 'vang') + oSo('Bài đang giao', giao, 'còn hạn', 'lam') + '</div>' +
      '<p class="gv-ghi">% xong Kiến thức chung (từ vựng, ngữ pháp, ôn tập, bài tập); Mở rộng tính riêng.</p>' +
      (rows.length ? '<div class="gv-tq-bai">' + rows.map(function (r) {
        return '<div class="gv-tq-dong"><span class="gv-tq-ten"><b>' + esc(r.b.ten) + '</b>' + (r.mo ? '' : ' <small>(chưa mở)</small>') + '</span>' +
          '<span class="gv-pt-bar"><i style="width:' + r.pt + '%"></i></span><b class="gv-tq-so">' + r.pt + '%</b>' +
          '<small>' + r.batDau + '/' + r.n + ' em đã bắt đầu' + (r.mrX || r.mrD ? ' · Mở rộng: ' + r.mrX + ' xong, ' + r.mrD + ' đang' : '') + '</small></div>'; }).join('') + '</div>'
        : '<p class="gv-trong">Lớp chưa mở bài nào.</p>');
  }
  function bgLop(l) {                          // tab Bài giao: đang giao + đã hết hạn
    var bayGio = Date.now(), tat = nhomGiao(false).filter(function (g) { return g.maLop === l.maLop; });
    var con = tat.filter(function (g) { return g.hanNop >= bayGio; }), het = tat.filter(function (g) { return g.hanNop < bayGio; }).reverse();
    return '<div class="gv-the-dau"><h4>Đang giao (' + con.length + ')</h4><button type="button" class="gv-nut nho chinh" data-di="giao-bai">+ Giao bài</button></div>' +
      (con.length ? '<div class="gv-ds-giao">' + con.map(dongGiao).join('') + '</div>' : '<p class="gv-trong">Không có bài nào còn hạn.</p>') +
      '<div class="gv-the-dau" style="margin-top:14px"><h4>Đã hết hạn (' + het.length + ')</h4></div>' +
      (het.length ? '<div class="gv-ds-giao">' + het.slice(0, 20).map(dongGiao).join('') + '</div>' + (het.length > 20 ? '<p class="gv-trong">… và ' + (het.length - 20) + ' bài cũ hơn</p>' : '') : '<p class="gv-trong">Chưa có bài nào hết hạn.</p>');
  }
  function hsLopBang(l) {                      // tab Hồ sơ từng em
    var ds = hsTrongLop(l.maLop).map(function (h) { return { h: h, s: soLieuHs(h) }; }).sort(function (a, b) { return a.h.hoTen.split(' ').pop().localeCompare(b.h.hoTen.split(' ').pop(), 'vi') || a.h.hoTen.localeCompare(b.h.hoTen, 'vi'); });
    if (!ds.length) return '<p class="gv-trong">Lớp chưa có học sinh. Bấm <b>➕ Thêm học sinh</b> ở tab ⚙️ Quản lý.</p>';
    return '<div class="gv-cuon"><table class="gv-bang gon"><thead><tr><th>Em</th><th>Đã xong</th><th>Đang học</th><th>Bài cô giao</th><th>Học gần nhất</th></tr></thead><tbody>' + ds.map(function (x) {
      var h = x.h, s = x.s;
      return '<tr data-hs="' + esc(h.hoSoId) + '" tabindex="0"><td data-n="Em"><b>' + esc(h.hoTen) + '</b>' + (h.laGv ? ' <span class="gv-chip xam">giáo viên</span>' : h.thu ? ' <span class="gv-chip xam">thử</span>' : '') + '<small>' + esc(h.email) + '</small></td>' +
        '<td data-n="Đã xong"><span><b class="gv-so-xong">' + s.xong + '</b> phần</span></td><td data-n="Đang học"><span>' + s.dang + ' phần</span></td>' +
        '<td data-n="Bài cô giao"><span>' + (s.giao ? s.giaoXong + '/' + s.giao + (s.quaHan ? ' <span class="gv-chip qua">' + s.quaHan + ' quá hạn</span>' : '') : '—') + '</span></td>' +
        '<td data-n="Học gần nhất">' + truoc(s.hoat) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  function moBaiLop(l) {                       // tab Mở bài
    var mo = D.moBai.filter(function (m) { return m.maLop === l.maLop; }).map(function (m) { return m.bai; });
    return CAT.filter(function (c) { return c.bai.length && !(c.sach && l.ao); }).map(function (c) {
      return '<div class="gv-mb-cap"><div class="gv-mb-cap-dau"><b>' + esc(c.ten) + '</b><span><button type="button" class="gv-lk" data-l="mo-het" data-cap="' + esc(c.ct + '/' + c.cap) + '">Mở cả cấp</button> · <button type="button" class="gv-lk" data-l="khoa-het" data-cap="' + esc(c.ct + '/' + c.cap) + '">Khoá cả cấp</button></span></div>' +
        '<div class="gv-mb-ds">' + c.bai.map(function (b) {
          if (b.laKt) return '<div class="gv-cong tu-do" title="Bài kiểm tra không mở / khoá: học sinh chỉ thấy khi cô giao (tab 📋 Giao bài)"><span class="gv-cong-nut"></span><span><b>' + esc(b.tenNgan) + '</b><small>📝 Hiện khi cô giao bài</small></span></div>';
          if (b.moSan || moTuDo(b.khoa)) return '<div class="gv-cong on tu-do" title="Mở cho mọi người, kể cả chưa đăng nhập"><span class="gv-cong-nut"></span><span><b>' + esc(b.tenNgan) + '</b><small>🌐 Mở cho mọi người</small></span></div>';
          var on = mo.indexOf(b.khoa) >= 0;
          return '<label class="gv-cong' + (on ? ' on' : '') + '"><input type="checkbox" data-bai="' + esc(b.khoa) + '"' + (on ? ' checked' : '') + '><span class="gv-cong-nut"></span><span><b>' + esc(b.tenNgan) + '</b><small>' + esc(b.tieuDe) + '</small></span></label>';
        }).join('') + '</div></div>';
    }).join('') + '<p class="gv-trong">Bật là mở ngay cho lớp (học sinh thấy sau tối đa vài phút, hoặc khi tải lại trang). Giao bài thuộc bài chưa mở thì bài đó tự mở. Thư viện, Nhập môn và mục 🌐 luôn mở cho mọi người; mục khác chỉ học viên lớp được mở mới vào được. Hai bộ sách HSK 7–9 chỉ mở cho lớp có mã, không mở được ở Lớp mở.</p>';
  }
  function quanLyLop(l) {                      // tab Quản lý
    if (l.ao) return '<p class="gv-trong">🌐 <b>Lớp mở</b> gồm mọi tài khoản <b>chưa có mã lớp thật</b> (tự học, khách học ké, học sinh của giáo viên khác). Không cần thêm em vào đây: em đăng nhập là tự vào.</p><ul class="gv-ds-chu-y"><li>Số liệu của lớp này <b>không tính</b> vào Tổng quan, Câu hay sai, Dạng bài hay sai.</li><li>Em xem được các bài cô bật ở tab 📖 Mở bài (không bật thì chỉ thấy phần mở cho mọi người).</li><li>Cô xem em đang làm bao nhiêu câu ở tab 📡 Theo dõi.</li><li>Muốn đưa em vào lớp chính thức: mở hồ sơ em → chọn lớp hoặc ➕ Thêm học sinh ở lớp đó.</li></ul>';
    return '<div class="gv-lop-nut">' + (l.dong ? '' : '<button type="button" class="gv-nut nho chinh" data-l="them">➕ Thêm học sinh</button>') + '<button type="button" class="gv-nut nho" data-l="sua">✏️ Đổi tên</button>' +
      '<button type="button" class="gv-nut nho' + (l.dong ? '' : ' nhe') + '" data-l="dong">' + (l.dong ? '↺ Mở lại lớp' : '🔒 Đóng lớp') + '</button></div>' +
      '<p class="gv-trong">Mã lớp: <b>' + esc(l.maLop) + '</b>' + (l.ghiChu ? ' · ' + esc(l.ghiChu) : '') + (choLop(l.maLop).length ? ' · <b>' + choLop(l.maLop).length + ' email đang chờ</b> em đăng nhập' : '') + '.</p>';
  }
  // ---- Theo dõi lớp trực tiếp: mỗi em đã làm bao nhiêu câu, đúng / sai (chỉ phần em tự làm) ----
  var TD = { moc: {}, chon: {}, tuDong: {}, data: {} };
  function tenLamBai(p, b) {
    var m = String(p || '').match(/^h2-sbt-bai(\d+)/); if (m) return 'HSK 2.0 · Sách bài tập · Bài ' + m[1];
    m = String(p || '').match(/^sbt-bai(\d+)/); if (m) return 'Sách bài tập · Bài ' + m[1];
    m = String(p || '').match(/^thi-sbt-bai(\d+)/); if (m) return 'Thi thử trên máy · Bài ' + m[1];
    var g = tenBaiGon(b), tr = /bai-tap$/.test(p || '') ? ' · Bài tập' : p === 'dich' ? ' · Dịch' : '';
    return (g || p || '—') + tr;
  }
  function tuTD(ma) {
    var c = TD.chon[ma] || (TD.moc[ma] ? 'moc' : '60'), bayGio = Date.now();
    if (c === 'moc') return TD.moc[ma] || bayGio - 36e5;
    if (c === 'hnay') { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }
    return bayGio - (+c) * 6e4;
  }
  function khoiDongTheoDoi(o) {
    var ma = o.dataset.ma, lan = PC_LAN;
    try { var mc = +localStorage.getItem('gv-moc-' + ma); if (mc && Date.now() - mc < 864e5) TD.moc[ma] = mc; } catch (e) {}
    if (TD.tuDong[ma] == null) TD.tuDong[ma] = true;
    o.innerHTML = '<div class="gv-loc"><select class="gv-chon" name="tdtu">' + [['15', '15 phút gần nhất'], ['30', '30 phút gần nhất'], ['60', '1 giờ gần nhất'], ['120', '2 giờ gần nhất'], ['hnay', 'Từ 0 giờ hôm nay']].concat(TD.moc[ma] ? [['moc', 'Từ mốc ' + ngayGio(TD.moc[ma]).slice(0, 5)]] : []).map(function (x) {
        return '<option value="' + x[0] + '"' + ((TD.chon[ma] || (TD.moc[ma] ? 'moc' : '60')) === x[0] ? ' selected' : '') + '>Tính câu làm: ' + x[1] + '</option>'; }).join('') + '</select>' +
      '<button type="button" class="gv-nut nho" data-td="moc">⏱ Đặt mốc từ bây giờ</button><label class="gv-tick"><input type="checkbox" name="tdtd"' + (TD.tuDong[ma] ? ' checked' : '') + '> tự cập nhật 20 giây</label>' +
      '<button type="button" class="gv-nut nho" data-td="lam">↻ Cập nhật</button></div><p class="gv-ghi">Chỉ tính các câu em <b>tự làm</b> trên máy mình (không tính buổi cô dạy bằng Phòng lớp), cộng cả lượt làm lại và "Luyện lại câu sai". Không tính: xem thẻ từ, trò chơi, Khẩu ngữ, Luyện nghe. Máy em gửi số liệu về khoảng 25 giây một lần nên bảng chậm hơn thực tế chút ít.</p><div class="gv-td-bang"><p class="gv-cho">⏳ Đang tải…</p></div>';
    function ve1() {
      var kq = TD.data[ma], b = o.querySelector('.gv-td-bang'); if (!kq || !b) return;
      var bayGio = Date.now(), ds = kq.hs.slice().sort(function (a, c) { return (c.cuoi - a.cuoi) || a.hoTen.localeCompare(c.hoTen, 'vi'); });
      var lam = ds.filter(function (x) { return x.n; }), tn = lam.reduce(function (s, x) { return s + x.n; }, 0), td = lam.reduce(function (s, x) { return s + x.d; }, 0);
      b.innerHTML = '<div class="gv-o-so nho">' + oSo('Đã làm bài', lam.length + '/' + ds.length, 'em', 'xanh') + oSo('Tổng số câu', tn, 'cả lớp', 'lam') + oSo('Đúng', tn ? Math.round(td / tn * 100) + '%' : '—', td + ' đúng · ' + (tn - td) + ' sai', tn && td / tn < .5 ? 'do' : 'vang') + '</div>' +
        '<div class="gv-cuon"><table class="gv-bang gon"><thead><tr><th>Em</th><th>Đang làm</th><th>Đã làm</th><th>Đúng</th><th>Sai</th><th>Tỉ lệ</th><th>Cập nhật</th></tr></thead><tbody>' + ds.map(function (x) {
          var gap = x.cuoi ? bayGio - x.cuoi : 0, nhan = !x.n ? '<span class="gv-chip xam">chưa làm</span>' : gap < 9e4 ? '<span class="gv-chip xong">● đang làm</span>' : gap < 18e4 ? '<span class="gv-chip vang">vừa làm</span>' : '<span class="gv-chip qua">dừng ' + Math.round(gap / 6e4) + ' phút</span>';
          return '<tr data-td-hs="' + esc(x.id) + '" tabindex="0"><td data-n="Em"><b>' + esc(x.hoTen) + '</b></td><td data-n="Đang làm"><small>' + (x.n ? esc(tenLamBai(x.phan, x.bai)) : '—') + '</small></td>' +
            '<td data-n="Đã làm"><b>' + x.n + '</b></td><td data-n="Đúng"><span class="gv-so-xong">' + x.d + '</span></td><td data-n="Sai"><b style="color:#c62828">' + (x.n - x.d) + '</b></td>' +
            '<td data-n="Tỉ lệ">' + (x.n ? '<b class="gv-diem-so ' + (x.d / x.n >= .8 ? 'tot' : x.d / x.n >= .5 ? 'kha' : 'yeu') + '">' + Math.round(x.d / x.n * 100) + '%</b>' : '—') + '</td><td data-n="Cập nhật">' + nhan + '</td></tr>' +
            (TD.mo === x.id && x.sai.length ? '<tr class="gv-td-sai"><td colspan="7"><b>Các câu em vừa sai:</b><ul class="gv-gd-hs">' + x.sai.map(function (c) { return '<li>' + esc(c.q) + ' → đúng: <b>' + esc(c.a) + '</b> · em chọn: <b style="color:#c62828">' + esc(c.c) + '</b> <small>' + truoc(c.t) + '</small></li>'; }).join('') + '</ul></td></tr>' : '');
        }).join('') + '</tbody></table></div><p class="gv-ghi">Cập nhật lúc ' + ngayGio(kq.bayGio).slice(0, 5) + ' · tính từ ' + ngayGio(kq.tu) + '. Bấm tên em để xem các câu em vừa sai.</p>';
    }
    function keo() {
      clearTimeout(PC_HEN);
      goiMC('gvTheoDoiLop', { maLop: ma, tu: tuTD(ma) }).then(function (r) { TD.data[ma] = r; }, function (x) {
        var b = o.querySelector('.gv-td-bang'); if (b) b.innerHTML = '<p class="gv-trong">⚠️ ' + esc(/Lệnh không hợp lệ/i.test(String(x && x.message)) ? 'Máy chủ chưa là bản 2026-11-15f (cô dán file mới vào Apps Script).' : x.message) + '</p>';
      }).then(function () {
        if (lan !== PC_LAN || TAB !== 'lop' || !document.body.contains(o)) return;
        ve1(); if (TD.tuDong[ma]) PC_HEN = setTimeout(keo, document.hidden ? 60000 : 20000);
      });
    }
    o.addEventListener('change', function (e) {
      if (e.target.name === 'tdtu') { TD.chon[ma] = e.target.value; keo(); } else if (e.target.name === 'tdtd') { TD.tuDong[ma] = e.target.checked; if (e.target.checked) keo(); else clearTimeout(PC_HEN); }
    });
    o.addEventListener('click', function (e) {
      var n = e.target.closest('[data-td]');
      if (n && n.dataset.td === 'moc') { TD.moc[ma] = Date.now(); TD.chon[ma] = 'moc'; try { localStorage.setItem('gv-moc-' + ma, TD.moc[ma]); } catch (x) {} bao('Đã đặt mốc: từ giờ chỉ tính câu em làm sau lúc này'); return ve(); }
      if (n && n.dataset.td === 'lam') return keo();
      var r = e.target.closest('tr[data-td-hs]'); if (r) { TD.mo = TD.mo === r.dataset.tdHs ? '' : r.dataset.tdHs; ve1(); }
    });
    if (TD.data[ma]) ve1();
    keo();
  }
  function theLop(l) {                         // mỗi lớp là một thư mục: bấm tên để mở, bên trong chia tab
    var ds = hsTrongLop(l.maLop).filter(function (h) { return !l.ao || !h.laGv; }), mo = D.moBai.filter(function (m) { return m.maLop === l.maLop; }).length, mở = LOP_MO === l.maLop, tab = LOP_TAB[l.maLop] || (l.ao ? 'theo-doi' : 'tien-trinh');
    var thanh = '';
    if (mở) {
      var noiTab = { 'tien-trinh': ptLop, 'theo-doi': function (x) { return '<div class="gv-td-lop" data-ma="' + esc(x.maLop) + '"></div>'; }, 'bai-giao': bgLop, 'sai': function (x) { taiPhanTich(); return loiHtml(loiLop(x.maLop)); }, 'hoc-sinh': hsLopBang, 'mo-bai': moBaiLop, 'quan-ly': quanLyLop }[tab](l);
      thanh = '<div class="gv-tabs gv-tabs-nho gv-tabs-lop" role="tablist">' + LOP_TABS.filter(function (t) { return !l.ao || ['theo-doi', 'hoc-sinh', 'mo-bai', 'quan-ly'].indexOf(t[0]) >= 0; }).map(function (t) {
        return '<button type="button" class="gv-tab' + (t[0] === tab ? ' on' : '') + '" data-l="tab" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div class="gv-lop-than">' + noiTab + '</div>';
    }
    return '<div class="gv-the gv-lop' + (l.dong ? ' dong' : '') + (mở ? ' mo' : '') + '" data-lop="' + esc(l.maLop) + '">' +
      '<div class="gv-lop-dau" data-l="mo" role="button" tabindex="0"><div><h3>' + (mở ? '📂 ' : l.ao ? '🌐 ' : '📁 ') + esc(l.tenLop) + (l.dong ? ' <span class="gv-chip xam">đã đóng</span>' : '') + '</h3>' +
        '<small>' + ds.length + ' học sinh' + (choLop(l.maLop).length ? ' · <b>' + choLop(l.maLop).length + ' email đang chờ</b>' : '') + ' · mở ' + mo + ' bài' + (l.ghiChu ? ' · ' + esc(l.ghiChu) : '') + '</small></div>' +
        (l.ao ? '<span class="gv-chip xam">không tính thống kê</span>' : '<button type="button" class="gv-ma" data-l="chep" title="Chép mã lớp"><small>Mã lớp</small><b>' + esc(l.maLop) + '</b><span>⧉ chép</span></button>') + '</div>' + thanh + '</div>';
  }
  function bamLop(e) {
    var n = e.target.closest('[data-l]'), the = e.target.closest('[data-lop]'); if (!n || !the) return;
    var ma = the.dataset.lop, l = LOP[ma];
    if (n.dataset.l === 'mo') { LOP_MO = LOP_MO === ma ? '' : ma; ve(); return; }
    if (n.dataset.l === 'tab') { LOP_TAB[ma] = n.dataset.t; ve(); return; }
    if (n.dataset.l === 'chep') {
      var xong = function () { bao('Đã chép mã lớp ' + ma); };
      if (navigator.clipboard) navigator.clipboard.writeText(ma).then(xong, function () { prompt('Mã lớp', ma); }); else prompt('Mã lớp', ma);
    } else if (n.dataset.l === 'hs') { LOC.lop = ma; moTab('hoc-sinh'); }
    else if (n.dataset.l === 'them') moThemHs(ma);
    else if (n.dataset.l === 'sua') {
      var ten = prompt('Tên mới của lớp (mã lớp giữ nguyên):', l.tenLop); if (!ten || ten.trim() === l.tenLop) return;
      ten = ten.trim(); D.hocSinh.forEach(function (h) { if (h.maLop === ma) h.lop = ten; }); l.tenLop = ten; ve(); bao('Đã đổi tên lớp');
      luuNen('gvLuuLop', { maLop: ma, tenLop: ten }, 'Đổi tên lớp').catch(function () {});
    } else if (n.dataset.l === 'dong') {
      if (!l.dong && !confirm('Đóng lớp ' + l.tenLop + '? Học sinh mới không vào được bằng mã này nữa. Học sinh đã trong lớp vẫn giữ nguyên.')) return;
      var dong = !l.dong; l.dong = dong; ve(); bao(dong ? 'Đã đóng lớp' : 'Đã mở lại lớp');
      luuNen('gvLuuLop', { maLop: ma, dong: dong }, 'Đóng / mở lớp').catch(function () {});
    } else if (n.dataset.l === 'mo-het' || n.dataset.l === 'khoa-het') {
      var c = CAT.filter(function (c) { return c.ct + '/' + c.cap === n.dataset.cap; })[0];
      guiMoBai(ma, c.bai.filter(function (b) { return !b.moSan && !moTuDo(b.khoa) && !b.laKt; }).map(function (b) { return b.khoa; }), n.dataset.l === 'mo-het');
    }
  }
  function doiMoBai(e) {
    var i = e.target.closest('input[data-bai]'), the = e.target.closest('[data-lop]'); if (!i || !the) return;
    i.parentNode.classList.toggle('on', i.checked);
    guiMoBai(the.dataset.lop, [i.dataset.bai], i.checked);
  }
  function guiMoBai(ma, ds, mo) {
    var tenBai = {}; ds.forEach(function (k) { var b = BAI_THEO_KHOA[k]; if (b) tenBai[k] = b.ten + (b.tenDai ? ' · ' + b.tenDai : ''); });
    LOP_MO = ma;
    D.moBai = D.moBai.filter(function (m) { return !(m.maLop === ma && ds.indexOf(m.bai) >= 0); });   // sửa ngay trên trang
    if (mo) ds.forEach(function (k) { D.moBai.push({ maLop: ma, bai: k }); });
    var soMo = D.moBai.filter(function (m) { return m.maLop === ma; }).length;
    bao((mo ? 'Đã mở ' : 'Đã khoá ') + (ds.length > 1 ? ds.length + ' bài' : (BAI_THEO_KHOA[ds[0]] || {}).ten || ds[0]) + ' cho lớp ' + LOP[ma].tenLop);
    if (ds.length > 1) ve(); else { var c = app.querySelector('[data-lop="' + ma + '"] .gv-mo-bai summary .gv-chip'); if (c) { c.textContent = soMo + ' bài đã mở'; c.className = 'gv-chip ' + (soMo ? 'xong' : 'xam'); } }
    luuNen('gvMoBai', { maLop: ma, bai: ds, mo: mo, tenBai: tenBai }, 'Mở / khoá bài').catch(function () {});
  }

  // ---------- Thêm học sinh vào lớp: chọn em đã có hồ sơ · nhập trước email ----------
  function apChuyenLop(ids, ma) {            // sửa ngay trên trang (máy chủ lưu ở nền)
    ids.forEach(function (id) { var h = HS[id]; if (!h) return; h.maLop = ma || ''; if (ma) h.lop = LOP[ma].tenLop; });
  }
  function choLop(maLop) { return (D.moiLop || []).filter(function (m) { return m.maLop === maLop && !m.daNhan; }); }
  function moThemHs(ma) {
    var l = LOP[ma], ngoai = D.hocSinh.filter(function (h) { return !trongLop(h, ma); })
      .sort(function (a, b) { return (a.maLop ? 1 : 0) - (b.maLop ? 1 : 0) || a.hoTen.localeCompare(b.hoTen, 'vi'); });
    var chon = {};
    var b = moBang('<h3 class="gv-pop-tieu">➕ Thêm học sinh vào lớp ' + esc(l.tenLop) + '</h3>' +
      '<div class="gv-tabs gv-tabs-nho" role="tablist"><button type="button" class="gv-tab on" data-th="co">Em đã có hồ sơ</button><button type="button" class="gv-tab" data-th="email">Nhập trước email</button></div>' +
      '<div class="gv-th" data-th="co">' + (ngoai.length ? '<input type="search" class="gv-tim gv-tim-th" placeholder="🔎 Tìm tên, email, lớp…" style="width:100%;margin-bottom:8px">' +
        '<div class="gv-ds-chon">' + ngoai.map(function (h) {
          return '<label class="gv-o-chon" data-tim="' + esc(boDau(h.hoTen + ' ' + h.email + ' ' + h.lop)) + '"><input type="checkbox" data-hs="' + esc(h.hoSoId) + '"><span><b>' + esc(h.hoTen) + '</b><small>' + esc(h.email) + ' · ' +
            (h.maLop ? 'đang ở lớp ' + esc(h.lop) : 'tự ghi: ' + esc(h.lop)) + '</small></span></label>';
        }).join('') + '</div><button type="button" class="gv-nut chinh to gv-xep" disabled>Xếp vào lớp</button>'
        : '<p class="gv-trong">Em nào cũng đã ở lớp này. Em chưa đăng nhập lần nào thì dùng tab <b>Nhập trước email</b>.</p>') + '</div>' +
      '<div class="gv-th" data-th="email" hidden><p class="gv-trong" style="margin-top:0">Mỗi dòng một em: <b>email, Họ tên</b> (có thể dán thẳng hai cột từ Excel). Email đã có hồ sơ thì vào lớp ngay; chưa có thì em đăng nhập Google lần đầu sẽ được điền sẵn họ tên + mã lớp.</p>' +
        '<textarea class="gv-dan" rows="6" placeholder="an.nguyen@gmail.com, Nguyễn Văn An&#10;binh123@gmail.com, Trần Thị Bình"></textarea>' +
        '<button type="button" class="gv-nut chinh to gv-gui-email">Thêm vào lớp</button><div class="gv-kq"></div>' +
        '<h4>📨 Email đang chờ <span class="gv-dem-cho"></span></h4><ul class="gv-gd-hs gv-ds-cho"></ul></div>');
    function veCho() {
      var ds = choLop(ma), o = b.querySelector('.gv-ds-cho');
      b.querySelector('.gv-dem-cho').textContent = ds.length ? '(' + ds.length + ')' : '';
      o.innerHTML = ds.length ? ds.map(function (m) { return '<li><span>' + esc(m.hoTen || '—') + ' <small>· ' + esc(m.email) + '</small></span><button type="button" class="gv-lk" data-xoa="' + esc(m.email) + '">Bỏ</button></li>'; }).join('')
        : '<li><span class="gv-trong">Không có email nào đang chờ.</span></li>';
    }
    veCho();
    b.addEventListener('click', function (e) {
      var t = e.target.closest('[data-th]');
      if (t && t.classList.contains('gv-tab')) {
        b.querySelectorAll('.gv-tab').forEach(function (x) { x.classList.toggle('on', x === t); });
        b.querySelectorAll('.gv-th').forEach(function (x) { x.hidden = x.dataset.th !== t.dataset.th; });
        return;
      }
      if (e.target.closest('.gv-xep')) {
        var ids = Object.keys(chon);
        var chuaLop = ids.filter(function (id) { return !(HS[id] && HS[id].maLop); }), daLop = ids.filter(function (id) { return HS[id] && HS[id].maLop; });
        apChuyenLop(chuaLop, ma);
        daLop.forEach(function (id) { var h = HS[id]; h.lopThem = (h.lopThem || []).concat(ma); });   // em đã có lớp: THÊM lớp này, không đẩy khỏi lớp cũ
        dongBang(); LOP_MO = ''; ve(); bao('Đã thêm ' + ids.length + ' em vào lớp ' + l.tenLop);
        return (chuaLop.length ? luuNen('gvChuyenLop', { hoSoId: chuaLop, maLop: ma }, 'Xếp lớp') : Promise.resolve())
          .then(function () { return daLop.length ? luuNen('gvThemLop', { hoSoId: daLop, maLop: [ma], che: 'them' }, 'Thêm lớp') : null; }).catch(function () {});
      }
      if (e.target.closest('.gv-gui-email')) {
        var nut = e.target.closest('.gv-gui-email'), ds = docDanh(b.querySelector('.gv-dan').value);
        if (!ds.length) return bao('⚠️ Cô dán danh sách email trước nhé', true);
        nut.disabled = true; nut.textContent = '⏳ Đang thêm ' + ds.length + ' em…';
        return goiMC('gvMoiLop', { maLop: ma, ds: ds }).then(function (d) {
          nut.disabled = false; nut.textContent = 'Thêm vào lớp'; b.querySelector('.gv-dan').value = '';
          b.querySelector('.gv-kq').innerHTML = '<div class="gv-tom">' +
            (d.daXep.length ? '<p>✅ Vào lớp ngay (' + d.daXep.length + '): ' + d.daXep.map(esc).join(', ') + '</p>' : '') +
            (d.cho.length ? '<p>📨 Chờ em đăng nhập (' + d.cho.length + '): ' + d.cho.map(esc).join(', ') + '</p>' : '') +
            (d.canChon.length ? '<p>⚠️ Email dùng chung nhiều hồ sơ, chưa biết em nào: ' + d.canChon.map(esc).join(', ') + ' — cô ghi đúng họ tên của em hoặc xếp ở tab “Em đã có hồ sơ”.</p>' : '') +
            (d.sai.length ? '<p>❌ Không đọc được email: ' + d.sai.map(esc).join(', ') + '</p>' : '') + '</div>';
          return taiDuLieu(true).then(veCho);
        }).catch(function (x) { nut.disabled = false; nut.textContent = 'Thêm vào lớp'; bao('⚠️ ' + x.message, true); });
      }
      var xoa = e.target.closest('[data-xoa]');
      if (xoa) goiMC('gvXoaMoi', { email: xoa.dataset.xoa, maLop: ma }).then(function () {
        D.moiLop = D.moiLop.filter(function (m) { return !(m.email === xoa.dataset.xoa && m.maLop === ma); }); veCho(); bao('Đã bỏ ' + xoa.dataset.xoa);
      }).catch(function (x) { bao('⚠️ ' + x.message, true); });
    });
    b.addEventListener('change', function (e) {
      var i = e.target.closest('input[data-hs]'); if (!i) return;
      if (i.checked) chon[i.dataset.hs] = 1; else delete chon[i.dataset.hs];
      var n = Object.keys(chon).length, nut = b.querySelector('.gv-xep'); nut.disabled = !n; nut.textContent = n ? 'Xếp ' + n + ' em vào lớp' : 'Xếp vào lớp';
    });
    var tim = b.querySelector('.gv-tim-th');
    if (tim) tim.addEventListener('input', function () {
      var q = boDau(tim.value).trim(); b.querySelectorAll('.gv-ds-chon > label').forEach(function (x) { x.hidden = q && x.dataset.tim.indexOf(q) < 0; });
    });
  }
  function docDanh(txt) {                     // "email, Họ tên" · "Họ tên <tab> email" · chỉ email
    return String(txt || '').split(/\r?\n/).map(function (d) {
      d = d.trim(); if (!d) return null;
      var m = d.match(/[^\s,;<>\t]+@[^\s,;<>\t]+/), email = m ? m[0] : '';
      var ten = d.replace(email, '').replace(/[<>]/g, '').replace(/^[\s,;\t]+|[\s,;\t]+$/g, '').replace(/[\t;]+/g, ' ').replace(/\s+/g, ' ');
      return { email: email || d, hoTen: email ? ten : '' };
    }).filter(Boolean);
  }

  // =====================================================================
  // TIN NHẮN (máy chủ 2026-11-04c): xin mở bài, báo lỗi
  // =====================================================================
  var LOC_TIN = 'chua';
  var TEN_LOAI = { 'mo-bai': '🔓 Xin mở bài', 'bao-loi': '🐞 Báo lỗi', 'khac': '💬 Khác' };
  function veTin(noi) {
    var ds = (D.tinNhan || []).filter(function (t) { return LOC_TIN === 'tat-ca' || t.trangThai !== 'xong'; });
    noi.innerHTML = '<div class="gv-the"><div class="gv-loc"><select class="gv-chon gv-loc-tin"><option value="chua">Chưa xử lý (' + tinMoi().length + ')</option><option value="tat-ca">Tất cả (' + (D.tinNhan || []).length + ')</option></select>' +
      '<span class="gv-trong" style="margin:0">Học sinh / khách gửi bằng nút <b>💬 Nhắn cô</b> ở chân trang hoặc trên trang bài bị khoá.</span></div>' +
      (ds.length ? '<div class="gv-ds-tin">' + ds.map(theTin).join('') + '</div>' : '<p class="gv-trong">' + (LOC_TIN === 'chua' ? 'Không còn tin nào chưa xử lý. 🎉' : 'Chưa có tin nhắn nào.') + '</p>') + '</div>';
    noi.querySelector('.gv-loc-tin').value = LOC_TIN;
    noi.querySelector('.gv-loc-tin').addEventListener('change', function (e) { LOC_TIN = e.target.value; ve(); });
    noi.addEventListener('click', function (e) {
      var n = e.target.closest('[data-tin]'); if (!n) return;
      var t = (D.tinNhan || []).filter(function (x) { return x.maTin === n.dataset.tin; })[0]; if (!t) return;
      var l = n.dataset.l, the = n.closest('.gv-tin');
      if (l === 'xong' || l === 'mo-lai') return capNhatTin(t, { trangThai: l === 'xong' ? 'xong' : 'moi' }, l === 'xong' ? 'Đã đánh dấu xử lý xong' : 'Đã chuyển về chưa xử lý');
      if (l === 'tl') { var f = the.querySelector('.gv-tl-form'); f.hidden = !f.hidden; if (!f.hidden) f.querySelector('textarea').focus(); return; }
      if (l === 'gui') {
        var txt = the.querySelector('.gv-tl-form textarea').value.trim(); if (!txt) return bao('⚠️ Cô viết câu trả lời trước nhé', true);
        n.disabled = true; return capNhatTin(t, { traLoi: txt, trangThai: 'xong' }, 'Đã gửi trả lời');
      }
      if (l === 'mo') {
        D.moBai.push({ maLop: t.maLop, bai: t.muc });
        luuNen('gvMoBai', { maLop: t.maLop, bai: [t.muc], mo: true, tenBai: {} }, 'Mở bài').catch(function () {});
        return capNhatTin(t, { traLoi: t.traLoi || 'Cô đã mở bài cho lớp rồi nhé.', trangThai: 'xong' }, 'Đã mở bài cho lớp ' + ((LOP[t.maLop] || {}).tenLop || t.maLop));
      }
      if (l === 'hs') return moHocSinh(t.hoSoId);
    });
  }
  function capNhatTin(t, thayDoi, loiBao) {
    if (thayDoi.traLoi) { t.traLoi = thayDoi.traLoi; t.traLoiLuc = Date.now(); }
    if (thayDoi.trangThai) t.trangThai = thayDoi.trangThai === 'moi' ? 'mới' : thayDoi.trangThai;
    bao(loiBao); ve();
    return luuNen('gvTraLoi', Object.assign({ maTin: t.maTin }, thayDoi), 'Tin nhắn').catch(function () {});
  }
  function theTin(t) {
    var h = HS[t.hoSoId], l = LOP[t.maLop], xong = t.trangThai === 'xong';
    var daMo = t.maLop && D.moBai.some(function (m) { return m.maLop === t.maLop && m.bai === t.muc; });
    var tenMuc = t.muc ? ((BAI_THEO_KHOA[t.muc] || {}).ten || t.muc) : '';
    return '<div class="gv-tin' + (xong ? ' xong' : '') + '"><div class="gv-tin-dau"><span class="gv-chip ' + (t.loai === 'bao-loi' ? 'qua' : t.loai === 'mo-bai' ? 'dang' : 'xam') + '">' + (TEN_LOAI[t.loai] || t.loai) + '</span>' +
        '<b>' + (h ? '<button type="button" class="gv-ten-hs" data-tin="' + esc(t.maTin) + '" data-l="hs">' + esc(t.hoTen) + '</button>' : esc(t.hoTen || 'Không tên')) + '</b>' +
        '<small>' + (l ? esc(/^lớp(\s|$)/i.test(l.tenLop) ? l.tenLop : 'Lớp ' + l.tenLop) + ' · ' : t.coTaiKhoan ? 'chưa vào lớp · ' : 'khách chưa đăng nhập · ') + esc(t.email || t.lienHe) + '</small><span class="gv-tin-gio">' + truoc(t.thoiDiem) + '</span></div>' +
      '<p class="gv-tin-nd">' + esc(t.noiDung) + '</p>' +
      (t.trang ? '<p class="gv-tin-trang">📄 ' + esc(t.trang) + '</p>' : '') +
      (t.traLoi ? '<div class="gv-tin-tl"><b>Cô đã trả lời</b> <small>' + ngayGio(t.traLoiLuc) + '</small><p>' + esc(t.traLoi) + '</p></div>' : '') +
      (!t.coTaiKhoan ? '<p class="gv-trong">Khách chưa đăng nhập không đọc được câu trả lời trên web — cô liên hệ qua <b>' + esc(t.lienHe) + '</b>.</p>' : '') +
      '<div class="gv-tin-nut">' +
        (t.loai === 'mo-bai' && t.muc && t.maLop && !daMo && !xong ? '<button type="button" class="gv-nut nho chinh" data-tin="' + esc(t.maTin) + '" data-l="mo">🔓 Mở “' + esc(tenMuc) + '” cho lớp ' + esc(l ? l.tenLop : t.maLop) + '</button>' : '') +
        (t.loai === 'mo-bai' && t.coTaiKhoan && !t.maLop && h ? '<button type="button" class="gv-nut nho" data-tin="' + esc(t.maTin) + '" data-l="hs">➕ Xếp em vào lớp</button>' : '') +
        (t.coTaiKhoan ? '<button type="button" class="gv-nut nho" data-tin="' + esc(t.maTin) + '" data-l="tl">💬 Trả lời</button>' : '') +
        (xong ? '<button type="button" class="gv-nut nho nhe" data-tin="' + esc(t.maTin) + '" data-l="mo-lai">↺ Chưa xử lý</button>' : '<button type="button" class="gv-nut nho nhe" data-tin="' + esc(t.maTin) + '" data-l="xong">✓ Đã xử lý</button>') +
      '</div><div class="gv-tl-form" hidden><textarea rows="3" maxlength="2000" placeholder="Câu trả lời của cô (em thấy trong bảng tài khoản → 💬 Tin nhắn với cô)"></textarea>' +
        '<button type="button" class="gv-nut nho chinh" data-tin="' + esc(t.maTin) + '" data-l="gui">Gửi trả lời</button></div></div>';
  }

  // =====================================================================
  // GIAO BÀI
  // =====================================================================
  var CHON = { lop: {}, phan: {}, cap: '' };
  function veGiaoBai(noi) {
    var lopMo = D.lop.filter(function (l) { return !l.dong; });
    if (!CHON.cap && CAT.length) CHON.cap = CAT[0].ct + '/' + CAT[0].cap;
    var bayGio = new Date(), han = new Date(bayGio.getTime() + 2 * 864e5); han.setHours(21, 0, 0, 0);
    noi.innerHTML = '<div class="gv-giao-luoi">' +
      '<div class="gv-giao-trai">' +
        '<div class="gv-the"><h3><span class="gv-buoc">1</span> Chọn lớp</h3>' + (lopMo.length ? '<div class="gv-chon-lop">' + lopMo.map(function (l) {
          return '<label class="gv-o-chon"><input type="checkbox" data-lop="' + esc(l.maLop) + '"' + (CHON.lop[l.maLop] ? ' checked' : '') + '><span><b>' + esc(l.tenLop) + '</b><small>' + hsTrongLop(l.maLop).length + ' học sinh</small></span></label>';
        }).join('') + '</div>' : '<p class="gv-trong">Chưa có lớp. <button type="button" class="gv-lk" data-di="lop">Tạo lớp</button> trước nhé.</p>') + '</div>' +
        '<div class="gv-the"><h3><span class="gv-buoc">2</span> Chọn bài</h3>' +
          '<div class="gv-loc"><select class="gv-chon gv-cap">' + CAT.filter(function (c) { return c.bai.length && !c.sach; }).map(function (c) { var v = c.ct + '/' + c.cap; return '<option value="' + esc(v) + '"' + (v === CHON.cap ? ' selected' : '') + '>' + esc(c.ten) + '</option>'; }).join('') + '</select></div>' +
          '<div class="gv-ds-bai"></div></div>' +
      '</div>' +
      '<div class="gv-giao-phai"><div class="gv-the gv-dinh"><h3><span class="gv-buoc">3</span> Thời gian</h3>' +
        '<form class="gv-tg"><label>Bắt đầu từ<input type="datetime-local" name="batDau" value="' + chuoiDL(bayGio) + '"></label>' +
        '<label>Hạn nộp<input type="datetime-local" name="hanNop" value="' + chuoiDL(han) + '" required></label>' +
        '<label>Lời nhắn cho học sinh <span class="gv-phu">(tuỳ chọn)</span><input name="ghiChu" maxlength="300" placeholder="VD: Làm trước buổi thứ Năm"></label>' +
        '<div class="gv-tom"></div><button type="submit" class="gv-nut chinh to">Giao bài</button>' +
        '<p class="gv-trong">“Xong” = học sinh làm trọn một lượt (Bài tập, Ôn tập, Test: lượt Trộn tất cả · Từ vựng: xem đủ các từ chung (từ mở rộng không bắt buộc) · Ngữ pháp: xem đủ mọi điểm). <b>Ôn tập tổng hợp</b>: mỗi phần làm trọn một lượt (Từ vựng: lượt Trộn tất cả · Đọc hiểu: đủ các bài đọc · Khẩu ngữ: một gói · Dịch: một lượt Dịch câu).</p></form></div></div>' +
      '</div>' +
      '<div class="gv-the"><div class="gv-the-dau"><h3>🗂 Các đợt đã giao</h3></div><div class="gv-ds-dot"></div></div>';
    veDsBai(noi); veTom(noi); veDsDot(noi);
    noi.querySelector('.gv-cap').addEventListener('change', function (e) { CHON.cap = e.target.value; veDsBai(noi); });
    noi.addEventListener('change', function (e) {
      var l = e.target.closest('input[data-lop]'); if (l && e.target.closest('.gv-chon-lop')) { if (l.checked) CHON.lop[l.dataset.lop] = 1; else delete CHON.lop[l.dataset.lop]; veTom(noi); }
      var p = e.target.closest('input[data-phan]'); if (p) { if (p.checked) CHON.phan[p.dataset.phan] = 1; else delete CHON.phan[p.dataset.phan]; capNhatBai(p.closest('.gv-bai')); veTom(noi); }
      var cb = e.target.closest('input[data-ca-bai]'); if (cb) { cb.closest('.gv-bai').querySelectorAll('input[data-phan]').forEach(function (x) { x.checked = cb.checked; if (cb.checked) CHON.phan[x.dataset.phan] = 1; else delete CHON.phan[x.dataset.phan]; }); veTom(noi); }
    });
    noi.addEventListener('click', function (e) {
      var di = e.target.closest('[data-di]'); if (di) return moTab(di.dataset.di);
      var x = e.target.closest('[data-bo]'); if (x) { delete CHON.phan[x.dataset.bo]; var i = noi.querySelector('input[data-phan="' + x.dataset.bo + '"]'); if (i) { i.checked = false; capNhatBai(i.closest('.gv-bai')); } veTom(noi); }
      var d = e.target.closest('[data-dot]'); if (d) xuLyDot(d.dataset.dot, d.dataset.l, d);
    });
    noi.querySelector('.gv-tg').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, lops = Object.keys(CHON.lop), phans = Object.keys(CHON.phan), n = f.querySelector('button[type=submit]');
      if (!lops.length) return bao('⚠️ Cô chọn lớp ở bước 1', true);
      if (!phans.length) return bao('⚠️ Cô chọn bài ở bước 2', true);
      var bd = new Date(f.batDau.value).getTime() || Date.now(), hn = new Date(f.hanNop.value).getTime();
      if (!hn || hn <= bd) return bao('⚠️ Hạn nộp phải sau giờ bắt đầu', true);
      n.disabled = true; n.textContent = '⏳ Đang giao…';
      goiMC('gvGiaoBai', { maLop: lops, batDau: bd, hanNop: hn, ghiChu: f.ghiChu.value, phan: phans.map(function (k) {
        var b = BAI_THEO_KHOA[k.replace(/\/[^\/]+$/, '')] || {}; return { phan: k, ten: PHAN_TEN[k] || k, tenBai: (b.ten || '') + (b.tenDai ? ' · ' + b.tenDai : '') };
      }) }).then(function (d) {
        bao('Đã giao ' + phans.length + ' phần cho ' + lops.length + ' lớp' + (d.moThem ? ' · tự mở thêm ' + d.moThem + ' bài' : ''));
        CHON.phan = {}; taiDuLieu(true);
      }).catch(function (x) { n.disabled = false; n.textContent = 'Giao bài'; bao('⚠️ ' + x.message, true); });
    });
  }
  function veDsBai(noi) {
    var c = CAT.filter(function (c) { return c.ct + '/' + c.cap === CHON.cap; })[0], o = noi.querySelector('.gv-ds-bai');
    if (!c || !c.bai.length) { o.innerHTML = '<p class="gv-trong">Cấp này chưa có bài.</p>'; return; }
    o.innerHTML = c.bai.filter(function (b) { return b.phan.length; }).map(function (b) {
      return '<details class="gv-bai"><summary><span><b>' + esc(b.tenNgan) + '</b> <small>' + esc(b.tieuDe) + '</small></span><span class="gv-bai-dem"></span></summary>' +
        '<label class="gv-ca-bai"><input type="checkbox" data-ca-bai> Chọn cả bài</label><div class="gv-ds-phan">' + b.phan.map(function (p) {
          return '<label class="gv-o-chon nho"><input type="checkbox" data-phan="' + esc(p.k) + '"' + (CHON.phan[p.k] ? ' checked' : '') + '><span>' + esc(p.ten) + '</span></label>';
        }).join('') + '</div></details>';
    }).join('');
    o.querySelectorAll('.gv-bai').forEach(capNhatBai);
  }
  function capNhatBai(the) {
    if (!the) return;
    var ds = the.querySelectorAll('input[data-phan]'), n = 0; ds.forEach(function (x) { if (x.checked) n++; });
    the.querySelector('.gv-bai-dem').innerHTML = n ? '<span class="gv-chip xong">' + n + ' phần</span>' : '';
    the.querySelector('input[data-ca-bai]').checked = n === ds.length;
    if (n) the.open = true;
  }
  function veTom(noi) {
    var lops = Object.keys(CHON.lop), phans = Object.keys(CHON.phan), o = noi.querySelector('.gv-tom');
    var soHs = lops.reduce(function (s, m) { return s + hsTrongLop(m).length; }, 0);
    o.innerHTML = '<p><b>' + (lops.length ? lops.map(function (m) { return esc((LOP[m] || {}).tenLop || m); }).join(', ') : 'Chưa chọn lớp') + '</b>' + (lops.length ? ' · ' + soHs + ' học sinh' : '') + '</p>' +
      (phans.length ? '<ul>' + phans.map(function (k) { return '<li>' + esc(PHAN_TEN[k] || k) + ' <button type="button" class="gv-lk" data-bo="' + esc(k) + '" aria-label="Bỏ">✕</button></li>'; }).join('') + '</ul>' : '<p class="gv-trong">Chưa chọn bài.</p>');
    noi.querySelector('.gv-tg button[type=submit]').textContent = phans.length && lops.length ? 'Giao ' + phans.length + ' phần cho ' + lops.length + ' lớp' : 'Giao bài';
  }
  function veDsDot(noi) {
    var m = {};
    D.giaoBai.forEach(function (g) { (m[g.maDot] = m[g.maDot] || []).push(g); });
    var dots = Object.keys(m).map(function (k) { return { ma: k, ds: m[k], g: m[k][0] }; }).sort(function (a, b) { return b.g.taoLuc - a.g.taoLuc; });
    var o = noi.querySelector('.gv-ds-dot');
    if (!dots.length) { o.innerHTML = '<p class="gv-trong">Chưa giao bài nào.</p>'; return; }
    o.innerHTML = dots.slice(0, 40).map(function (d) {
      var lops = d.ds.map(function (g) { return g.maLop; }).filter(function (x, i, s) { return s.indexOf(x) === i; });
      var phans = d.ds.map(function (g) { return g.phan; }).filter(function (x, i, s) { return s.indexOf(x) === i; });
      var tong = 0, xong = 0;
      d.ds.forEach(function (g) { hsTrongLop(g.maLop).forEach(function (h) { tong++; var t = trangThaiGiao(g, h); if (t === 'xong' || t === 'muon') xong++; }); });
      var het = d.g.hanNop < Date.now(), chuaBd = d.g.batDau > Date.now();
      return '<div class="gv-dot-the"><div class="gv-dot-chu"><b>' + phans.map(function (k) { return esc(PHAN_TEN[k] || k); }).join(' · ') + '</b>' +
        '<small>' + lops.map(function (x) { return esc((LOP[x] || {}).tenLop || x); }).join(', ') + ' · giao ' + ngayGio(d.g.taoLuc) + (chuaBd ? ' · <b>bắt đầu ' + ngayGio(d.g.batDau) + '</b>' : '') + '</small>' +
        '<small class="' + (het ? 'gv-het' : '') + '">' + (het ? 'Đã hết hạn ' : 'Hạn ') + ngayGio(d.g.hanNop) + ' · xong ' + xong + '/' + tong + ' lượt' + (d.g.ghiChu ? ' · 📝 ' + esc(d.g.ghiChu) : '') + '</small></div>' +
        '<div class="gv-dot-nut"><button type="button" class="gv-nut nho" data-dot="' + esc(d.ma) + '" data-l="han">⏰ Đổi hạn</button><button type="button" class="gv-nut nho nhe" data-dot="' + esc(d.ma) + '" data-l="xoa">🗑 Xoá</button></div></div>';
    }).join('');
  }
  function xuLyDot(ma, l, nut) {
    var g = D.giaoBai.filter(function (x) { return x.maDot === ma; })[0]; if (!g) return;
    if (l === 'xoa') {
      if (!confirm('Xoá đợt giao này? Học sinh sẽ không thấy bài trong ô "Bài cô giao" nữa (tiến độ đã học vẫn giữ).')) return;
      D.giaoBai = D.giaoBai.filter(function (x) { return x.maDot !== ma; }); ve(); bao('Đã xoá đợt giao');
      luuNen('gvXoaGiao', { maDot: ma }, 'Xoá đợt giao').catch(function () {});
    } else if (l === 'han') {
      var o = nut.closest('.gv-dot-the'); if (o.querySelector('.gv-doi-han')) return;
      o.insertAdjacentHTML('beforeend', '<form class="gv-doi-han"><label>Hạn mới<input type="datetime-local" name="han" value="' + chuoiDL(g.hanNop) + '" required></label><button type="submit" class="gv-nut nho chinh">Lưu</button></form>');
      o.querySelector('.gv-doi-han').addEventListener('submit', function (e) {
        e.preventDefault(); var t = new Date(e.target.han.value).getTime();
        if (!t) return;
        D.giaoBai.forEach(function (x) { if (x.maDot === ma) x.hanNop = t; }); ve(); bao('Đã đổi hạn nộp');
        luuNen('gvSuaGiao', { maDot: ma, hanNop: t }, 'Đổi hạn').catch(function () {});
      });
    }
  }

  // =====================================================================
  // KIỂM TRA (2026-11-05a): nạp đề, bảng điểm, chấm tay câu dịch, cho làm lại, công bố đáp án
  // Đề + đáp án chỉ ở máy chủ tài khoản (trang KiemTraDe) — không đưa lên kho web công khai.
  // =====================================================================
  var KT = { ma: '', dl: null, mo: {}, dang: false };
  function dsKt() { var ds = []; (CAT || []).forEach(function (c) { c.bai.forEach(function (b) { if (b.laKt) ds.push(b); }); }); return ds; }
  function veKiemTra(noi) {
    var ds = dsKt();
    if (!ds.length) { noi.innerHTML = '<div class="gv-the"><p class="gv-trong">Chưa có bài kiểm tra nào trên web.</p></div>'; return; }
    if (!KT.ma || !ds.some(function (b) { return b.maDe === KT.ma; })) KT.ma = ds[0].maDe;
    var b = ds.filter(function (x) { return x.maDe === KT.ma; })[0];
    noi.innerHTML = '<div class="gv-the"><div class="gv-the-dau"><h3>📝 ' + esc(b.ten) + '</h3>' +
      (ds.length > 1 ? '<select class="gv-chon gv-kt-chon">' + ds.map(function (x) { return '<option value="' + esc(x.maDe) + '"' + (x.maDe === KT.ma ? ' selected' : '') + '>' + esc(x.ten) + '</option>'; }).join('') + '</select>' : '') + '</div>' +
      '<div class="gv-kt-de"><p class="gv-trong">⏳ Đang tải…</p></div>' +
      '<div class="gv-lop-nut"><label class="gv-nut nho">⬆ Nạp tệp đề (.json)<input type="file" accept=".json,application/json" class="gv-kt-tep" hidden></label>' +
      '<a class="gv-nut nho" href="' + ROOT + b.ct + '/' + b.cap + '/' + b.slug + '/" target="_blank" rel="noopener">👁 Xem thử như học sinh</a>' +
      '<button type="button" class="gv-nut nho" data-kt="tai">↻ Làm mới bảng điểm</button><button type="button" class="gv-nut nho nhe" data-kt="csv">⬇ Tải bảng điểm (Excel)</button><button type="button" class="gv-nut nho nhe" data-kt="tai-de">⬇ Tải tệp đề đang dùng (.json)</button></div>' +
      '<p class="gv-trong">Giao bài ở tab <button type="button" class="gv-lk" data-di="giao-bai">📋 Giao bài</button> (chọn “' + esc(b.tenNgan) + ' · Bài kiểm tra”, đặt giờ bắt đầu và hạn nộp). Học sinh chỉ thấy bài từ giờ bắt đầu; mỗi em làm một lượt ' +
      '(đồng hồ tính từ lúc em bấm Bắt đầu, không quá hạn nộp).</p></div>' +
      '<div class="gv-kt-noi"></div>';
    var sel = noi.querySelector('.gv-kt-chon'); if (sel) sel.addEventListener('change', function () { KT.ma = sel.value; KT.dl = null; moTab('kiem-tra'); });
    noi.querySelector('.gv-kt-tep').addEventListener('change', function (e) { napDe(e.target.files[0], noi); e.target.value = ''; });
    noi.addEventListener('click', function (e) {
      var di = e.target.closest('[data-di]'); if (di) return moTab(di.dataset.di);
      var k = e.target.closest('[data-kt]'); if (!k) return;
      var l = k.dataset.kt;
      if (l === 'tai') taiKt(noi);
      else if (l === 'csv') csvKt(b);
      else if (l === 'tai-de') taiDeKt();
      else if (l === 'xem') { KT.mo[k.dataset.hs] = !KT.mo[k.dataset.hs]; veBangKt(noi); }
      else if (l === 'lai') {
        var r = (KT.dl.bai || []).filter(function (x) { return x.hoSoId === k.dataset.hs; })[0];
        if (!confirm('Xoá bài làm của ' + (r ? r.hoTen : 'em này') + ' để em làm lại từ đầu? Điểm cũ mất hẳn. (Còn trong hạn giao thì em mới làm lại được.)')) return;
        k.disabled = true;
        goiMC('gvKtLamLai', { maDe: KT.ma, hoSoId: k.dataset.hs }).then(function () { bao('Đã cho làm lại'); taiKt(noi); }).catch(function (x) { k.disabled = false; bao('⚠️ ' + x.message, true); });
      } else if (l === 'cham') {
        var o = k.closest('.gv-kt-cham'), i = o.querySelector('input'), v = i.value.trim().replace(',', '.');
        k.disabled = true;
        goiMC('gvKtCham', { maDe: KT.ma, hoSoId: k.dataset.hs, id: k.dataset.id, diem: v === '' ? '' : +v }).then(function (d) {
          var r = KT.dl.bai.filter(function (x) { return x.hoSoId === k.dataset.hs; })[0]; if (r) { r.kq = d.kq; r.chamTay = d.chamTay; }
          bao('Đã lưu điểm câu ' + k.dataset.so); veBangKt(noi);
        }).catch(function (x) { k.disabled = false; bao('⚠️ ' + x.message, true); });
      }
    });
    noi.addEventListener('change', function (e) {
      var c = e.target.closest('input[data-cong-bo]'); if (!c) return;
      var ma = c.dataset.congBo, bat = c.checked; c.disabled = true;
      goiMC('gvKtCongBo', { maDe: KT.ma, maLop: ma, bat: bat }).then(function () {
        KT.dl.congBo = KT.dl.congBo.filter(function (x) { return x !== ma; }); if (bat) KT.dl.congBo.push(ma);
        bao(bat ? 'Đã công bố đáp án cho lớp ' + (LOP[ma] || {}).tenLop : 'Đã ẩn đáp án'); veBangKt(noi);
      }).catch(function (x) { c.disabled = false; c.checked = !bat; bao('⚠️ ' + x.message, true); });
    });
    if (KT.dl && KT.dl.maDe === KT.ma) veBangKt(noi); else taiKt(noi);
  }
  function napDe(tep, noi) {
    if (!tep) return;
    var fr = new FileReader();
    fr.onload = function () {
      var de; try { de = JSON.parse(fr.result); } catch (x) { return bao('⚠️ Tệp không phải JSON hợp lệ', true); }
      var soCau = (de.phan || []).reduce(function (s, p) { return s + (p.cau || []).length; }, 0);
      if (!confirm('Nạp đề “' + (de.ten || de.maDe) + '” (' + soCau + ' câu, phiên bản ' + (de.phienBan || '?') + ') lên máy chủ?\nĐề cũ vẫn được giữ trong Sheet. Em nào đang làm bài sẽ chấm theo đề mới.')) return;
      bao('⏳ Đang nạp đề…');
      goiMC('gvKtDe', { maDe: KT.ma, json: de }).then(function (d) { bao('Đã nạp đề · ' + d.soCau + ' câu'); taiKt(noi); }).catch(function (x) { bao('⚠️ ' + x.message, true); });
    };
    fr.readAsText(tep);
  }
  function taiKt(noi) {
    var o = noi.querySelector('.gv-kt-noi'); if (o && !KT.dl) o.innerHTML = '<p class="gv-cho">⏳ Đang tải bảng điểm…</p>';
    return goiMC('gvKtBang', { maDe: KT.ma }).then(function (d) { d.maDe = KT.ma; KT.dl = d; if (TAB === 'kiem-tra') veBangKt(noi); })
      .catch(function (x) { if (o) o.innerHTML = '<p class="gv-loi">⚠️ ' + esc(x.message) + (/Lệnh không hợp lệ/.test(x.message) ? ' — máy chủ tài khoản cần bản 2026-11-05a.' : '') + '</p>'; });
  }
  function ktCau(de) { var ds = []; ((de && de.phan) || []).forEach(function (p) { p.cau.forEach(function (c) { c._p = p; ds.push(c); }); }); return ds; }
  function soD(x) { return x == null ? '—' : String(Math.round(x * 100) / 100).replace('.', ','); }
  function ktTraLoi(c, x) {
    if (x == null || x === '') return '<i class="gv-phu">(bỏ trống)</i>';
    if (c.dang === 'chon') return esc(c.pa[x]);
    if (c.dang === 'dungsai') return x ? 'Đúng' : 'Sai';
    if (c.dang === 'ghep') return c.trai.map(function (t, i) { return esc(t) + '–' + (x[i] == null ? '?' : esc(c.phai[x[i]])); }).join(' · ');
    if (c.dang === 'nhom') return c.tu.map(function (t, i) { return esc(t) + ':' + (x[i] == null ? '?' : esc(c.nhom[x[i]])); }).join(' · ');
    if (c.dang === 'ghepBo') return x.map(function (i) { return esc(c.o[i]); }).join(' + ');
    if (c.dang === 'xep') return esc(x.map(function (i) { return c.khoi[i]; }).join(''));
    return esc(x);
  }
  function ktDapAn(c) {
    var d = c.dapAn;
    if (c.dang === 'chon') return esc(c.pa[d]);
    if (c.dang === 'dungsai') return d ? 'Đúng' : 'Sai';
    if (c.dang === 'ghep') return c.trai.map(function (t, i) { return esc(t) + '–' + esc(c.phai[d[i]]); }).join(' · ');
    if (c.dang === 'nhom') return c.nhom.map(function (n, g) { return esc(n) + ': ' + c.tu.filter(function (_, i) { return d[i] === g; }).map(esc).join(' '); }).join(' · ');
    if (c.dang === 'ghepBo') return d.map(function (i) { return esc(c.o[i]); }).join(' + ');
    return esc([].concat(d)[0]) + (c.chapNhan && c.chapNhan.length ? ' <small class="gv-phu">(nhận thêm: ' + c.chapNhan.map(esc).join(' · ') + ')</small>' : '');
  }
  function veBangKt(noi) {
    var o = noi.querySelector('.gv-kt-noi'), dd = noi.querySelector('.gv-kt-de'); if (!o || !KT.dl) return;
    var d = KT.dl, de = d.de, cau = ktCau(de), b = dsKt().filter(function (x) { return x.maDe === KT.ma; })[0], k = b.khoa + '/bai-kiem-tra', bayGio = Date.now();
    var tongMax = cau.reduce(function (s, c) { return s + (+c.diem || 0); }, 0);
    dd.innerHTML = de ? '<p>✅ Đề trên máy chủ: <b>' + cau.length + ' câu · ' + soD(tongMax) + ' điểm · ' + de.phut + ' phút</b> · phiên bản ' + esc(de.phienBan || '') + '</p>'
      : '<p class="gv-loi">⚠️ Máy chủ chưa có đề. Cô bấm <b>⬆ Nạp tệp đề</b> và chọn tệp đề bên soạn gửi.</p>';
    var giao = D.giaoBai.filter(function (g) { return g.phan === k; }), lops = [];
    giao.forEach(function (g) { if (lops.indexOf(g.maLop) < 0) lops.push(g.maLop); });
    var theoHs = {}; (d.bai || []).forEach(function (r) { theoHs[r.hoSoId] = r; });
    var dsHs = [];
    lops.forEach(function (m) { hsTrongLop(m).forEach(function (h) { dsHs.push({ h: h, r: theoHs[h.hoSoId] || null }); }); });
    (d.bai || []).forEach(function (r) { if (!dsHs.some(function (x) { return x.h.hoSoId === r.hoSoId; })) dsHs.push({ h: HS[r.hoSoId] || { hoSoId: r.hoSoId, hoTen: r.hoTen, lop: r.lop, maLop: r.maLop }, r: r }); });
    dsHs.sort(function (a, b) { return String(a.h.lop).localeCompare(b.h.lop) || String(a.h.hoTen).localeCompare(b.h.hoTen, 'vi'); });
    var nop = dsHs.filter(function (x) { return x.r && x.r.trangThai === 'nop'; });
    var lopHtml = lops.length ? lops.map(function (m) {
      var gs = giao.filter(function (g) { return g.maLop === m; }).sort(function (a, b) { return b.hanNop - a.hanNop; }), g = gs[0];
      var hs = dsHs.filter(function (x) { return trongLop(x.h, m); }), xong = hs.filter(function (x) { return x.r && x.r.trangThai === 'nop'; }), dang = hs.filter(function (x) { return x.r && x.r.trangThai === 'dang'; });
      var cb = d.congBo.indexOf(m) >= 0;
      return '<div class="gv-kt-lop"><div><b>' + esc((LOP[m] || {}).tenLop || m) + '</b><small>Từ ' + ngayGio(g.batDau) + ' · hạn ' + ngayGio(g.hanNop) + (g.hanNop < bayGio ? ' (đã hết hạn)' : g.batDau > bayGio ? ' (chưa tới giờ)' : ' (đang mở)') + '</small>' +
        '<small>Đã nộp ' + xong.length + '/' + hs.length + (dang.length ? ' · đang làm ' + dang.length : '') + '</small></div>' +
        '<label class="gv-cong' + (cb ? ' on' : '') + '"><input type="checkbox" data-cong-bo="' + esc(m) + '"' + (cb ? ' checked' : '') + '><span class="gv-cong-nut"></span><span><b>Công bố đáp án</b><small>' + (cb ? 'Học sinh đã nộp xem được đáp án' : 'Tắt: đáp án tự hiện sau hạn nộp') + '</small></span></label></div>';
    }).join('') : '<p class="gv-trong">Chưa giao bài kiểm tra này cho lớp nào.</p>';
    var phan = de ? de.phan : [];
    var bang = '<table class="gv-bang gv-kt-bang"><thead><tr><th>Học sinh</th><th>Lớp</th><th>Trạng thái</th><th>Tổng</th>' + phan.map(function (p) { return '<th title="' + esc(p.ten) + '">' + esc(p.ten.split(' ')[0]) + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' +
      dsHs.map(function (x) {
        var r = x.r, kq = r && r.kq, tt;
        if (!r) tt = '<span class="gv-chip">Chưa làm</span>';
        else if (r.trangThai === 'dang') tt = '<span class="gv-chip dang">● Đang làm · còn ' + Math.max(0, Math.ceil((r.hetGioLuc - bayGio) / 60000)) + ' phút</span>';
        else tt = '<span class="gv-chip xong">✓ Nộp ' + ngayGio(r.nopLuc) + '</span>';
        var cho = kq && kq.choCham ? ' <span class="gv-chip qua" title="Câu dịch / gõ chờ cô chấm">' + kq.choCham + ' chờ chấm</span>' : '';
        return '<tr><td data-n="Học sinh"><span>' + esc(x.h.hoTen) + '</span></td><td data-n="Lớp"><span>' + esc(x.h.lop || '') + '</span></td><td data-n="Trạng thái"><span>' + tt + '</span></td>' +
          '<td data-n="Tổng"><span><b>' + (kq ? soD(kq.tong) : '—') + '</b>' + cho + '</span></td>' +
          phan.map(function (p) { var y = kq && kq.phan[p.ma]; return '<td data-n="' + esc(p.ten) + '"><span>' + (y ? soD(y.diem) + '/' + soD(y.toiDa) : '—') + '</span></td>'; }).join('') +
          '<td><span>' + (r ? '<button type="button" class="gv-nut nho" data-kt="xem" data-hs="' + esc(r.hoSoId) + '">' + (KT.mo[r.hoSoId] ? '▲ Đóng' : '📄 Xem bài') + '</button> <button type="button" class="gv-nut nho nhe" data-kt="lai" data-hs="' + esc(r.hoSoId) + '">↺ Cho làm lại</button>' : '') + '</span></td></tr>' +
          (r && KT.mo[r.hoSoId] && de ? '<tr class="gv-kt-chi-tiet"><td colspan="' + (5 + phan.length) + '">' + chiTietBai(r, cau) + '</td></tr>' : '');
      }).join('') + '</tbody></table>';
    var thongKe = '';
    if (de && nop.length) {
      thongKe = '<div class="gv-the"><h3>📊 Tỉ lệ đúng từng câu (' + nop.length + ' bài đã nộp)</h3><div class="gv-kt-tk">' + cau.map(function (c) {
        var dung = nop.filter(function (x) { var y = x.r.kq && x.r.kq.cau[c.id]; return y && y.dung; }).length, tl = Math.round(dung / nop.length * 100);
        return '<span class="gv-kt-tk-o ' + (tl >= 80 ? 'tot' : tl >= 50 ? 'vua' : 'kem') + '" title="Câu ' + c.so + ' · ' + esc(c._p.ten) + ' · ' + esc(String(c.de).slice(0, 60)) + '"><b>' + c.so + '</b>' + tl + '%</span>';
      }).join('') + '</div><p class="gv-trong">Xanh ≥ 80% · vàng 50–79% · đỏ dưới 50% (câu nên chữa trên lớp).</p></div>';
    }
    o.innerHTML = '<div class="gv-the"><h3>🏫 Lớp được giao</h3>' + lopHtml + '</div>' +
      '<div class="gv-the"><h3>🧾 Bảng điểm</h3>' + (dsHs.length ? '<div class="gv-cuon">' + bang + '</div>' : '<p class="gv-trong">Chưa có học sinh.</p>') + '</div>' + thongKe;
  }
  function chiTietBai(r, cau) {
    var kq = r.kq || { cau: {} };
    return '<div class="gv-kt-ct">' + cau.map(function (c) {
      var y = kq.cau[c.id] || {}, tay = c.dang === 'go' && c.chamTay;
      var cls = y.d == null ? 'cho' : y.dung ? 'dung' : y.d > 0 ? 'nua' : 'sai';
      return '<div class="gv-kt-c ' + cls + '"><div class="gv-kt-c-dau"><b>Câu ' + c.so + '</b> <small>' + esc(c._p.ten) + '</small><span>' + (y.d == null ? 'chờ chấm' : soD(y.d) + '/' + soD(c.diem)) + (y.tay ? ' ✍️' : '') + '</span></div>' +
        '<div class="gv-kt-c-de">' + esc(c.de) + (c.hoi ? ' ' + esc(c.hoi) : '') + '</div>' +
        '<div>Em làm: <b class="hanzi">' + ktTraLoi(c, r.traLoi[c.id]) + '</b></div><div class="gv-phu">Đáp án: ' + ktDapAn(c) + '</div>' +
        (tay && r.traLoi[c.id] ? '<div class="gv-kt-cham">Cô chấm: <input type="text" inputmode="decimal" value="' + (r.chamTay[c.id] != null ? soD(r.chamTay[c.id]) : '') + '" placeholder="0–' + soD(c.diem) + '" size="4"> / ' + soD(c.diem) +
          ' <button type="button" class="gv-nut nho chinh" data-kt="cham" data-hs="' + esc(r.hoSoId) + '" data-id="' + c.id + '" data-so="' + c.so + '">Lưu</button>' + (r.chamTay[c.id] != null ? ' <small class="gv-phu">để trống + Lưu: về điểm máy chấm</small>' : '') + '</div>' : '') +
        '</div>';
    }).join('') + '</div>';
  }
  function taiDeKt() {                      // tải đề đang dùng trên máy chủ về máy (để sửa rồi nạp lại)
    if (!KT.dl || !KT.dl.de) return bao('⚠️ Chưa tải được đề, cô bấm ↻ Làm mới bảng điểm rồi thử lại', true);
    var s = JSON.stringify(KT.dl.de, function (k, v) { return k === '_p' ? undefined : v; }, 1);
    var blob = new Blob([s], { type: 'application/json;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'de-' + KT.ma + '.json'; document.body.appendChild(a); a.click(); a.remove();
  }
  function csvKt(b) {
    if (!KT.dl || !KT.dl.de) return bao('⚠️ Chưa có dữ liệu', true);
    var de = KT.dl.de, cau = ktCau(de), q = function (s) { s = String(s == null ? '' : s); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    var dong = [['Họ tên', 'Lớp', 'Trạng thái', 'Nộp lúc', 'Tổng', 'Chờ chấm'].concat(de.phan.map(function (p) { return p.ten; }), cau.map(function (c) { return 'Câu ' + c.so; }))];
    (KT.dl.bai || []).forEach(function (r) {
      var kq = r.kq || { phan: {}, cau: {} };
      dong.push([r.hoTen, r.lop, r.trangThai === 'nop' ? 'Đã nộp' : 'Đang làm', r.nopLuc ? ngayGio(r.nopLuc, true) : '', soD(kq.tong), kq.choCham || 0]
        .concat(de.phan.map(function (p) { return soD((kq.phan[p.ma] || {}).diem); }), cau.map(function (c) { var y = kq.cau[c.id] || {}; return y.d == null ? 'chờ' : soD(y.d); })));
    });
    var blob = new Blob(['﻿' + dong.map(function (r) { return r.map(q).join(','); }).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bang-diem-' + KT.ma + '.csv'; document.body.appendChild(a); a.click(); a.remove();
  }

  // =====================================================================
  // TRÒ CHƠI (2026-11-04e): phiên chơi cá nhân có mã — cô tạo mã, theo dõi trực tiếp từng em
  //   Tiến trình trực tiếp: máy chủ tài khoản (gvXemPhien, 3 giây / lần khi đang mở bảng theo dõi).
  //   Tổng số lượt, lần đầu, lần tốt nhất: máy chủ điểm (?action=attempts&lesson=<mã bài>), ghép theo họ tên + lớp như bảng xếp hạng.
  // =====================================================================
  var TRO = [
    { ma: 'bong-bay', ten: 'Bắn bóng bay', ico: '🎈', tep: 'ban-bong-bay.html', coMuc: true, donVi: 'câu' },
    { ma: 'chem-chu', ten: 'Chém chữ Hán', ico: '🍉', tep: 'chem-chu.html', donVi: 'giây' },
    { ma: 'dinh-luyen-chu', ten: 'Đỉnh luyện chữ', ico: '🧩', tep: 'dinh-luyen-chu.html', donVi: 'câu' }
  ];
  var MUC_TC = [['de', 'Dễ'], ['tb', 'Trung bình'], ['kho', 'Khó']];
  var TRO_THEO_MA = {}; TRO.forEach(function (t) { TRO_THEO_MA[t.ma] = t; });
  var NGUON_TC = null, PC_CHON = { ct: '', tro: 'bong-bay', bai: '', muc: 'tb', lop: '' }, PC_MO = '', PC_LIVE = {}, PC_DIEM = {}, PC_HEN = null, PC_LAN = 0;
  try { var pcCu = JSON.parse(sessionStorage.getItem('gv-pc') || '{}'); if (pcCu.chon) PC_CHON = pcCu.chon; if (pcCu.mo) PC_MO = pcCu.mo; } catch (e) {}
  function luuPC() { try { sessionStorage.setItem('gv-pc', JSON.stringify({ chon: PC_CHON, mo: PC_MO })); } catch (e) {} }
  function taiNguonTC() {                   // danh sách bài của trò chơi: chạy nguon.js của từng cấp có thư mục tro-choi
    if (NGUON_TC) return Promise.resolve(NGUON_TC);
    return Promise.all(CAT.map(function (c) {
      return fetch(ROOT + c.ct + '/' + c.cap + '/tro-choi/nguon.js').then(function (r) { if (!r.ok) throw r; return r.text(); }).then(function (txt) {
        var w = {}; new Function('window', txt)(w);
        var N = w.QM_NGUON_TC; if (!N) return null;
        var bai = N.BAI.map(function (b) { return { ma: b.ma, ten: b.ten, diem: b.diem }; });
        if (N.CHUNG.tongHop && bai.length > 1) bai.push({ ma: 'tong-hop', ten: 'Tổng hợp', diem: N.CHUNG.tongHopDiem });
        return { khoa: c.ct + '/' + c.cap, ct: c.ct, cap: c.cap, ten: c.ten, maDiem: N.CHUNG.maDiem || '', tenDiem: N.CHUNG.tenDiem || '', bai: bai };
      }).catch(function () { return null; });
    })).then(function (ds) { NGUON_TC = ds.filter(Boolean); return NGUON_TC; });
  }
  function maBaiTC(ng, bai, tro, muc) { return [ng.maDiem, bai.diem, 'tro-choi', tro].concat(muc ? [muc] : []).filter(Boolean).join('-'); }
  function linkVao(ma) { return new URL(ROOT + 'choi/?ma=' + ma, location.href).href; }
  function phienCon(p) { return !p.ketThuc && Date.now() - p.taoLuc < 6 * 3600e3; }
  function dungTheoDoi() { clearTimeout(PC_HEN); PC_HEN = null; PC_LAN++; }   // mọi lượt kéo đang chờ đều bỏ

  function veTroChoi(noi) {
    noi.innerHTML = '<p class="gv-cho">⏳ Đang tải danh sách trò chơi…</p>';
    taiNguonTC().then(function (ds) {
      if (TAB !== 'tro-choi') return;
      if (PC_MO) return veTheoDoi(noi, PC_MO);
      if (!ds.length) { noi.innerHTML = '<div class="gv-the"><p class="gv-trong">Chưa tìm thấy trò chơi nào trong các cấp đang mở.</p></div>'; return; }
      if (!ds.some(function (n) { return n.khoa === PC_CHON.ct; })) PC_CHON.ct = ds[0].khoa;
      var dsPh = D.phienChoi || [], dangMo = dsPh.filter(phienCon), cu = dsPh.filter(function (p) { return !phienCon(p); });
      var lopMo = D.lop.filter(function (l) { return !l.dong; });
      noi.innerHTML = '<div class="gv-the"><div class="gv-the-dau"><h3>🎮 Tạo mã vào chơi</h3></div>' +
        '<form class="gv-pc-tao">' +
          '<label>Lớp<select name="lop" class="gv-chon"><option value="">Không theo lớp (ai có mã đều vào)</option>' + lopMo.map(function (l) { return '<option value="' + esc(l.maLop) + '"' + (l.maLop === PC_CHON.lop ? ' selected' : '') + '>' + esc(l.tenLop) + '</option>'; }).join('') + '</select></label>' +
          '<label>Chương trình<select name="ct" class="gv-chon">' + ds.map(function (n) { return '<option value="' + esc(n.khoa) + '"' + (n.khoa === PC_CHON.ct ? ' selected' : '') + '>' + esc(n.ten) + '</option>'; }).join('') + '</select></label>' +
          '<label>Trò chơi<select name="tro" class="gv-chon">' + TRO.map(function (t) { return '<option value="' + t.ma + '"' + (t.ma === PC_CHON.tro ? ' selected' : '') + '>' + t.ico + ' ' + t.ten + '</option>'; }).join('') + '</select></label>' +
          '<label>Bài<select name="bai" class="gv-chon"></select></label>' +
          '<label class="gv-pc-muc">Mức độ<select name="muc" class="gv-chon">' + MUC_TC.map(function (m) { return '<option value="' + m[0] + '"' + (m[0] === PC_CHON.muc ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select></label>' +
          '<button type="submit" class="gv-nut chinh">Tạo mã</button></form>' +
        '<p class="gv-trong">Học sinh đăng nhập, vào <b>' + esc(linkVao('').replace(/\?ma=$/, '')) + '</b> (hoặc quét QR) và nhập mã 5 số. Bài, mức cố định theo mã; Bắn bóng bay chơi dạng 🔀 Trộn tất cả. Điểm vẫn lưu về Sheet như mọi lần.</p></div>' +
        '<div class="gv-the"><div class="gv-the-dau"><h3>📡 Phiên đang mở</h3></div>' + (dangMo.length ? '<div class="gv-pc-ds">' + dangMo.map(thePhien).join('') + '</div>' : '<p class="gv-trong">Chưa có phiên nào đang mở.</p>') + '</div>' +
        (cu.length ? '<details class="gv-the gv-pc-cu"><summary><h3>🗂 Phiên trước (' + cu.length + ')</h3></summary><div class="gv-pc-ds">' + cu.map(thePhien).join('') + '</div></details>' : '');
      var f = noi.querySelector('.gv-pc-tao');
      function veBai() {
        var ng = ds.filter(function (n) { return n.khoa === f.ct.value; })[0];
        if (!ng.bai.some(function (b) { return b.ma === PC_CHON.bai; })) PC_CHON.bai = ng.bai[0].ma;
        f.bai.innerHTML = ng.bai.map(function (b) { return '<option value="' + esc(b.ma) + '"' + (b.ma === PC_CHON.bai ? ' selected' : '') + '>' + esc(b.ten) + '</option>'; }).join('');
        f.querySelector('.gv-pc-muc').hidden = !TRO_THEO_MA[f.tro.value].coMuc;
      }
      veBai();
      f.addEventListener('change', function () { PC_CHON = { lop: f.lop.value, ct: f.ct.value, tro: f.tro.value, bai: f.bai.value, muc: f.muc.value }; veBai(); PC_CHON.bai = f.bai.value; luuPC(); });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var ng = ds.filter(function (n) { return n.khoa === f.ct.value; })[0], bai = ng.bai.filter(function (b) { return b.ma === f.bai.value; })[0], t = TRO_THEO_MA[f.tro.value];
        var muc = t.coMuc ? f.muc.value : '', n = f.querySelector('button'); n.disabled = true; n.textContent = '⏳ Đang tạo…';
        goiMC('gvTaoPhien', { maLop: f.lop.value, tro: t.ma, tenTro: t.ten, bai: bai.ma, tenBai: ng.tenDiem + (ng.cap !== 'hsk1' ? ng.cap.toUpperCase() + ' · ' : '') + bai.ten,
          muc: muc, lesson: maBaiTC(ng, bai, t.ma, muc), trang: ng.ct + '/' + ng.cap + '/tro-choi/' + t.tep }).then(function (d) {
          D.phienChoi = [d.phien].concat(D.phienChoi || []);
          PC_MO = d.phien.ma; luuPC(); bao('Đã tạo mã ' + d.phien.ma); veTroChoi(noi); chieuMa(d.phien);
        }).catch(function (x) {
          n.disabled = false; n.textContent = 'Tạo mã';
          bao('⚠️ ' + (/Lệnh không hợp lệ/.test(x.message) ? 'Máy chủ tài khoản chưa cập nhật bản 2026-11-04e' : x.message), true);
        });
      });
      noi.onclick = function (e) { var b = e.target.closest('[data-pc]'); if (b) { PC_MO = b.dataset.pc; luuPC(); veTroChoi(noi); } };
    });
  }
  function tenTroPh(p) { var t = TRO_THEO_MA[p.tro]; return (t ? t.ico + ' ' : '') + p.tenTro; }
  function mucPh(p) { return p.muc ? ' · ' + ((MUC_TC.filter(function (m) { return m[0] === p.muc; })[0] || [])[1] || p.muc) : ''; }
  function thePhien(p) {
    return '<button type="button" class="gv-pc-the' + (phienCon(p) ? ' con' : '') + '" data-pc="' + esc(p.ma) + '"><span class="gv-pc-so">' + esc(p.ma) + '</span>' +
      '<span class="gv-pc-chu"><b>' + esc(tenTroPh(p)) + '</b><small>' + esc(p.tenBai + mucPh(p)) + '</small>' +
      '<small>' + (p.maLop ? esc((LOP[p.maLop] || {}).tenLop || p.maLop) : 'Không theo lớp') + ' · ' + ngayGio(p.taoLuc) + (p.ketThuc ? ' · đã kết thúc' : '') + '</small></span><span class="gv-pc-di">Theo dõi ›</span></button>';
  }
  function chieuMa(p) {
    var link = linkVao(p.ma);
    var b = moBang('<div class="gv-pc-chieu"><p class="gv-pc-chieu-tro">' + esc(tenTroPh(p)) + ' · ' + esc(p.tenBai + mucPh(p)) + '</p>' +
      '<div class="gv-pc-chieu-qr"></div><p class="gv-pc-chieu-nhan">Mã vào chơi</p><div class="gv-pc-chieu-ma">' + esc(p.ma) + '</div>' +
      '<p class="gv-pc-chieu-link">Đăng nhập → vào <b>' + esc(link.replace(/^https?:\/\//, '').replace(/\?ma=\d+$/, '')) + '</b> → nhập mã</p>' +
      '<div class="gv-pc-chieu-nut"><button type="button" class="gv-nut nho" data-l="chep">⧉ Chép link</button><button type="button" class="gv-nut nho" data-l="toan">⛶ Toàn màn hình</button></div></div>');
    b.classList.add('gv-pc-pop');
    var o = b.querySelector('.gv-pc-chieu-qr');
    if (window.QRCode) { try { new window.QRCode(o, { text: link, width: 220, height: 220, correctLevel: window.QRCode.CorrectLevel.M }); } catch (e) {} }
    b.querySelector('.gv-pc-chieu-nut').addEventListener('click', function (e) {
      var n = e.target.closest('[data-l]'); if (!n) return;
      if (n.dataset.l === 'chep') { (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(function () { bao('Đã chép link vào chơi'); }, function () { prompt('Chép link:', link); }); }
      else { var x = b.closest('.gv-pop') || b; if (document.fullscreenElement) document.exitFullscreen(); else if (x.requestFullscreen) x.requestFullscreen().catch(function () {}); }
    });
  }

  // ---------- Bảng theo dõi một phiên ----------
  function veTheoDoi(noi, ma) {
    var p = (D.phienChoi || []).filter(function (x) { return x.ma === ma; })[0] || (PC_LIVE[ma] || {}).phien;
    if (!p) { PC_MO = ''; luuPC(); return veTroChoi(noi); }
    var con = phienCon(p);
    noi.innerHTML = '<div class="gv-the gv-pc-dau"><button type="button" class="gv-lk gv-pc-ve">‹ Các phiên chơi</button>' +
      '<div class="gv-pc-tieu"><div><h3>' + esc(tenTroPh(p)) + '</h3><small>' + esc(p.tenBai + mucPh(p)) + ' · ' + (p.maLop ? esc((LOP[p.maLop] || {}).tenLop || p.maLop) : 'Không theo lớp') + ' · tạo ' + ngayGio(p.taoLuc) + '</small></div>' +
      '<button type="button" class="gv-ma gv-pc-ma" data-l="chieu" title="Chiếu mã + QR"><small>Mã vào chơi</small><b>' + esc(p.ma) + '</b><span>📺 chiếu mã</span></button></div>' +
      '<div class="gv-pc-nut">' + (p.ketThuc ? '<span class="gv-chip">Đã kết thúc ' + ngayGio(p.ketThuc) + '</span><button type="button" class="gv-nut nho" data-l="mo-lai">↺ Mở lại</button>'
        : !con ? '<span class="gv-chip">Mã đã hết hạn (quá 6 giờ)</span>' : '<span class="gv-chip xong gv-pc-song">● Đang mở</span><button type="button" class="gv-nut nho nhe" data-l="ket-thuc">■ Kết thúc phiên</button>') +
      '<span class="gv-pc-cap"></span></div></div>' +
      '<div class="gv-o-so nho gv-pc-so-lieu"></div><div class="gv-the"><div class="gv-pc-bang"><p class="gv-cho">⏳ Đang tải tiến trình…</p></div>' +
      '<p class="gv-trong">Lượt đang chơi cập nhật vài giây một lần. <b>Tổng lượt · Lần đầu · Tốt nhất</b> tính từ điểm đã lưu về Sheet (mọi lần em chơi bài này, cả ngoài phiên). Bấm tên em để xem chi tiết.</p></div>';
    noi.onclick = function (e) {
      if (e.target.closest('.gv-pc-ve')) { PC_MO = ''; luuPC(); dungTheoDoi(); return veTroChoi(noi); }
      var h = e.target.closest('[data-hs]'); if (h) return moHocSinh(h.dataset.hs);
      var n = e.target.closest('[data-l]'); if (!n) return;
      if (n.dataset.l === 'chieu') chieuMa(p);
      if (n.dataset.l === 'ket-thuc' || n.dataset.l === 'mo-lai') {
        var mo = n.dataset.l === 'mo-lai';
        if (!mo && !confirm('Kết thúc phiên ' + p.ma + '? Học sinh không vào được nữa; em đang chơi vẫn chơi hết lượt, điểm vẫn lưu.')) return;
        n.disabled = true;
        goiMC('gvKetThucPhien', { ma: p.ma, moLai: mo }).then(function (d) {
          D.phienChoi = (D.phienChoi || []).map(function (x) { return x.ma === p.ma ? d.phien : x; });
          if (mo && Date.now() - d.phien.taoLuc > 6 * 3600e3) bao('Đã mở lại, nhưng mã đã quá 6 giờ nên em không vào được. Cô tạo mã mới nhé.', true);
          else bao(mo ? 'Đã mở lại phiên ' + p.ma : 'Đã kết thúc phiên ' + p.ma);
          veTheoDoi(noi, p.ma);
        }).catch(function (x) { n.disabled = false; bao('⚠️ ' + x.message, true); });
      }
    };
    if (PC_LIVE[ma]) veBangPhien(noi, p);
    keoPhien(noi, p, true);
  }
  function keoPhien(noi, p, lanDau) {
    dungTheoDoi();
    var lan = PC_LAN;
    var diemCu = PC_DIEM[p.ma];
    var canDiem = lanDau || !diemCu || Date.now() - diemCu.t > 20000;
    Promise.all([QM_TK.goi('gvXemPhien', { ma: p.ma }).catch(function (x) { return { loi: x.message }; }), canDiem ? taiDiemPhien(p) : Promise.resolve(null)]).then(function (kq) {
      if (!kq[0].loi) {
        var cu = PC_LIVE[p.ma], soXongCu = cu ? cu.em.reduce(function (s, x) { return s + x.ds.length; }, 0) : 0;
        PC_LIVE[p.ma] = { phien: kq[0].phien, em: kq[0].em, t: Date.now() };
        var soXong = kq[0].em.reduce(function (s, x) { return s + x.ds.length; }, 0);
        if (soXong > soXongCu && !canDiem) { PC_DIEM[p.ma] = null; }   // có em vừa xong lượt: lần sau tải lại điểm từ Sheet
      }
      if (lan !== PC_LAN || TAB !== 'tro-choi' || PC_MO !== p.ma || !document.body.contains(noi)) return;
      var cap = noi.querySelector('.gv-pc-cap');
      if (cap) cap.textContent = kq[0].loi ? '⚠️ ' + kq[0].loi : 'Cập nhật ' + ngayGio(Date.now()).slice(0, 5) + ':' + hai(new Date().getSeconds());
      veBangPhien(noi, p);
      if (phienCon(p) || lanDau) PC_HEN = setTimeout(function () { keoPhien(noi, p); }, document.hidden ? 15000 : 3000);
    });
  }
  function taiDiemPhien(p) {
    if (!window.QM_API) return Promise.resolve(null);
    return fetch(window.QM_API + '?action=attempts&lesson=' + encodeURIComponent(p.lesson)).then(function (r) { return r.json(); }).then(function (d) {
      var ds = (d && d.ok ? d.attempts || [] : []).filter(function (r) { return r.lesson === p.lesson; });
      PC_DIEM[p.ma] = { t: Date.now(), ds: ds };
    }).catch(function () {});
  }
  function dongDiem(ds) {                   // các lượt của một em (máy chủ điểm) → tổng lượt, lần đầu, tốt nhất
    if (!ds.length) return null;
    var dau = ds.slice().sort(function (a, b) { return (+a.attemptNo || 0) - (+b.attemptNo || 0) || new Date(a.thoiDiem) - new Date(b.thoiDiem); })[0];
    var tot = ds.slice().sort(function (a, b) { return (+b.score) - (+a.score) || (+a.durationSeconds || 0) - (+b.durationSeconds || 0); })[0];
    return { so: ds.length, dau: dau, tot: tot };
  }
  function oDiem(r) {
    if (!r) return '<span class="gv-trong">—</span>';
    var pt = +r.total ? Math.round(+r.score / +r.total * 100) : 0;
    return '<span><b class="gv-diem-so ' + (pt >= 60 ? 'tot' : pt >= 35 ? 'kha' : 'yeu') + '">' + esc(r.score) + '</b><small>' + Math.floor((+r.durationSeconds || 0) / 60) + ':' + hai((+r.durationSeconds || 0) % 60) + ' · ' + ngayGio(new Date(r.thoiDiem).getTime()).slice(6) + '</small></span>';
  }
  function veBangPhien(noi, p) {
    var L = PC_LIVE[p.ma] || { em: [] }, Dm = PC_DIEM[p.ma] || (PC_DIEM[p.ma] === null ? null : { ds: [] }), t = TRO_THEO_MA[p.tro] || {}, bayGio = Date.now();
    var dsDiem = (Dm && Dm.ds) || [];
    // danh sách em: lớp của phiên + em đã vào + (không theo lớp) em có điểm bài này
    var hang = {}, thuTu = [];
    function lay(k, o) { if (!hang[k]) { hang[k] = o; thuTu.push(k); } return hang[k]; }
    if (p.maLop) hsTrongLop(p.maLop).forEach(function (h) { lay(h.hoSoId, { hoSoId: h.hoSoId, hoTen: h.hoTen, lop: h.lop }); });
    L.em.forEach(function (x) { var r = lay(x.hoSoId || x.id, { hoSoId: x.hoSoId, hoTen: x.hoTen, lop: x.lop }); r.vao = x; });
    var theoTen = {}; thuTu.forEach(function (k) { theoTen[khoaHs(hang[k].hoTen, hang[k].lop)] = hang[k]; });
    var nhom = {};
    dsDiem.forEach(function (r) { var k = khoaHs(r.hoTen, r.lop); (nhom[k] = nhom[k] || []).push(r); });
    Object.keys(nhom).forEach(function (k) {
      if (!theoTen[k] && !p.maLop) { var r0 = nhom[k][0]; theoTen[k] = lay('d:' + k, { hoTen: r0.hoTen, lop: r0.lop }); }
      if (theoTen[k]) theoTen[k].diem = dongDiem(nhom[k]);
    });
    var ds = thuTu.map(function (k) { return hang[k]; });
    function trangThai(r) {
      var v = r.vao; if (!v) return 'chua';
      var h = v.hien; if (!h) return 'vao';
      if (h.xong) return 'xong';
      return bayGio - h.t < 25000 ? 'choi' : 'dung';
    }
    ds.forEach(function (r) { r.tt = trangThai(r); });
    var THU = { choi: 0, dung: 1, vao: 2, xong: 3, chua: 4 };
    ds.sort(function (a, b) { return THU[a.tt] - THU[b.tt] || a.hoTen.split(' ').pop().localeCompare(b.hoTen.split(' ').pop(), 'vi') || a.hoTen.localeCompare(b.hoTen, 'vi'); });
    var dem = { vao: ds.filter(function (r) { return r.vao; }).length, choi: ds.filter(function (r) { return r.tt === 'choi'; }).length,
      xong: ds.filter(function (r) { return r.vao && r.vao.ds.length; }).length, luot: L.em.reduce(function (s, x) { return s + x.ds.length; }, 0) };
    var so = noi.querySelector('.gv-pc-so-lieu');
    if (so) so.innerHTML = oSo('Đã vào', dem.vao + (p.maLop ? '/' + hsTrongLop(p.maLop).length : ''), p.maLop ? 'em trong lớp' : 'em', 'xanh') + oSo('Đang chơi', dem.choi, 'cập nhật trong 25 giây', 'vang') +
      oSo('Xong ít nhất 1 lượt', dem.xong, 'trong phiên này', 'lam') + oSo('Lượt xong', dem.luot, 'trong phiên này', 'xam');
    var o = noi.querySelector('.gv-pc-bang'); if (!o) return;
    if (!ds.length) { o.innerHTML = '<p class="gv-trong">Chưa có em nào vào phiên. Cô bấm <b>📺 chiếu mã</b> cho cả lớp quét QR nhé.</p>'; return; }
    function oHien(r) {
      var v = r.vao;
      if (!v) return '<span class="gv-chip">Chưa vào</span>';
      var h = v.hien;
      if (!h) return '<span class="gv-chip dang">Đã vào · chưa bấm Bắt đầu</span>';
      var pt = h.n ? Math.min(100, Math.round(h.c / h.n * 100)) : 0;
      var chi = (t.donVi === 'giây' ? h.c + '/' + h.n + ' giây' : 'Câu ' + h.c + '/' + h.n) + ' · <b>' + h.d + '</b> điểm · ✓ ' + h.dg + (h.mang != null && t.donVi === 'giây' ? ' · ' + '♥'.repeat(h.mang) : '');
      if (h.xong) return '<div class="gv-pc-tien xong"><i style="width:100%"></i></div><small>✓ Xong lượt: <b>' + h.d + '</b> điểm · đúng ' + h.dg + (t.donVi === 'giây' ? ' từ' : '/' + h.n) + ' · ' + truoc(h.t) + '</small>';
      return '<div class="gv-pc-tien' + (r.tt === 'dung' ? ' dung' : '') + '"><i style="width:' + pt + '%"></i></div><small>' + chi + (r.tt === 'dung' ? ' · ⏸ ' + truoc(h.t) : '') + '</small>';
    }
    o.innerHTML = '<table class="gv-bang gv-pc-tbl"><thead><tr><th>Học sinh</th><th>Lượt đang chơi</th><th>Trong phiên</th><th>Tổng lượt</th><th>Lần đầu</th><th>Tốt nhất</th></tr></thead><tbody>' + ds.map(function (r) {
      var dm = r.diem, trongPhien = r.vao ? r.vao.ds.length : 0;
      return '<tr' + (r.hoSoId && HS[r.hoSoId] ? ' data-hs="' + esc(r.hoSoId) + '" tabindex="0"' : '') + ' class="tt-' + r.tt + '"><td data-n="Học sinh"><b>' + esc(r.hoTen) + '</b><small>' + esc(r.lop) + '</small></td>' +
        '<td data-n="Lượt đang chơi" class="gv-pc-o-hien">' + oHien(r) + '</td>' +
        '<td data-n="Trong phiên">' + (trongPhien ? '<span><b>' + trongPhien + '</b> lượt</span>' : '—') + '</td>' +
        '<td data-n="Tổng lượt">' + (Dm === null ? '…' : dm ? '<b>' + dm.so + '</b>' : '0') + '</td>' +
        '<td data-n="Lần đầu">' + (Dm === null ? '…' : oDiem(dm && dm.dau)) + '</td>' +
        '<td data-n="Tốt nhất">' + (Dm === null ? '…' : oDiem(dm && dm.tot)) + '</td></tr>';
    }).join('') + '</tbody></table>';
  }

  // Mở chi tiết học sinh từ mọi nơi trên trang
  window.QM_GV = { moHocSinh: function (id) { moHocSinh(id); } };
})();
