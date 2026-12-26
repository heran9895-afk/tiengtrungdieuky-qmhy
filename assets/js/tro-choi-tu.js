/* =========================================================
   KHUNG CHUNG CHO TRÒ CHƠI TỪ VỰNG (Gõ chữ rơi, Rắn săn chữ) · 13/12/2026
   Hai nơi dùng:
   - Thư viện: trang đặt window.QM_GTU_CF = { thuVien: true } → ô Cấp (HSK 1 … 7–9, Mở rộng) + Chặng 20 từ (như Luyện tập)
     + Tổng hợp tối đa 10 chặng; không gửi điểm, kỷ lục lưu trên máy.
   - Chương trình HSK 2.0 / 3.0: dùng cấu hình bài của nguon.js (window.QM_BB) → ô Bài + Tổng hợp (từ bài … đến bài …);
     gửi điểm lên Bảng xếp hạng (mã <maDiem>-<bài>-tro-choi-<trò>-<mức>; Tổng hợp chỉ nhận lượt đủ mọi bài).
   Dùng: QM_GTU({ el, tro: 'go-chu', ten: 'Gõ chữ rơi', MUC: { de: { ten: 'Dễ' }, … }, loc: w => true, man: ctx => {…} })
     ctx: { tu: [{han, py, nghia, hv, doc, cap}], ten, muc, khoa(true|false), gui(o, khu), docTu(w), bestKey(), oNhap(), docNhap(khung), baoKhongLuu() }
     man(ctx) được gọi mỗi khi đổi lựa chọn và tải xong từ: trò vẽ màn bắt đầu của mình.
   Cần: tu-vung-chung.js (QM_TV), khoang-bai.js (QM_KB); Chương trình thêm nguon.js, cau-hinh.js, diem-tro-choi.js.
   ========================================================= */
(function () {
  var TV = window.QM_TV, esc = TV ? TV.esc : function (s) { return String(s); };
  var CHANG = window.QM_CHANG || 20, TOI_DA_TV = 10;
  function luu(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function doc(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function chuan(r, cap) {   // dòng dữ liệu bài (khoá tiếng Việt) hoặc từ đã chuẩn hoá của QM_TV → một dạng chung
    if (r.han != null) return { han: r.han, py: r.py || '', nghia: r.nghia || '', hv: r.hv || '', doc: r.doc || '', cap: r.cap || cap };
    return { han: r['Chữ Hán'] || '', py: r['Pinyin'] || '', nghia: r['Nghĩa tiếng Việt'] || '', hv: r['Âm Hán Việt'] || '', doc: r['Đọc từ'] || '', cap: cap };
  }

  window.QM_GTU = function (opt) {
    var el = opt.el, TV_CF = window.QM_GTU_CF || {}, THU_VIEN = !!TV_CF.thuVien;
    var CF = THU_VIEN ? {} : (window.QM_BB || {});
    var KHOA_CHON = 'qmhy:' + opt.tro + '-chon';
    var q = new URLSearchParams(location.search);
    var S = { cap: '1', nhom: '', muc: 'de' };
    var cu = doc(KHOA_CHON, {});
    if (opt.MUC[cu.muc]) S.muc = cu.muc;
    if (opt.MUC[q.get('muc')]) S.muc = q.get('muc');
    var CAP = THU_VIEN ? TV.CAP.filter(function (c) { return c !== 'BAI'; }) : null;
    if (THU_VIEN) { S.cap = CAP.indexOf(q.get('cap')) >= 0 ? q.get('cap') : (CAP.indexOf(cu.cap) >= 0 ? cu.cap : '1'); }

    var NHOM = [], KB = null, DS_CAP = [], DS_DUNG = [], daTai = {};
    var CO = opt.chang || CHANG;   // số từ mỗi chặng (Một nét thành từ: 10 từ dài)
    el.innerHTML = '<div class="lt-thanh gt-thanh' + (THU_VIEN ? ' gt-tv' : '') + '">' +
      (THU_VIEN ? '<label class="lt-o"><span class="lt-o-nhan">Cấp</span><select class="gt-cap" aria-label="Chọn cấp">' +
        CAP.map(function (c) { return '<option value="' + c + '">' + esc(TV.tenCap(c)) + '</option>'; }).join('') + '</select></label>' : '') +
      '<label class="lt-o"><span class="lt-o-nhan">' + (THU_VIEN ? 'Chặng' : 'Bài') + '</span><select class="gt-nhom" aria-label="Chọn ' + (THU_VIEN ? 'chặng' : 'bài') + '"></select></label>' +
      '<label class="lt-o"><span class="lt-o-nhan">Mức độ</span><select class="gt-muc" aria-label="Chọn mức độ">' +
        Object.keys(opt.MUC).map(function (k) { return '<option value="' + k + '">' + esc(opt.MUC[k].ten) + '</option>'; }).join('') + '</select></label>' +
      (!THU_VIEN && CF.bxh ? '<a class="lt-o tc-bxh" href="' + esc(CF.bxh) + '?tro=' + opt.tro + '"><span class="lt-o-nhan">Xếp hạng</span><b>🏆 Xem bảng</b></a>' : '') +
      '</div><div class="gt-kb"></div><div class="gt-game"></div>';
    var sCap = el.querySelector('.gt-cap'), sNhom = el.querySelector('.gt-nhom'), sMuc = el.querySelector('.gt-muc'), oKb = el.querySelector('.gt-kb');
    var game = el.querySelector('.gt-game'), thanh = el.querySelector('.gt-thanh');
    if (sCap) sCap.value = S.cap;
    sMuc.value = S.muc;

    function nhomDang() { return NHOM.filter(function (n) { return n.ma === S.nhom; })[0] || NHOM[0]; }
    function laTH() { var n = nhomDang(); return !!(n && n.tongHop); }
    function datURL() {
      try { history.replaceState(null, '', '?' + (THU_VIEN ? 'cap=' + encodeURIComponent(S.cap) + '&' : '') + 'bai=' + S.nhom + (laTH() && KB ? KB.thamSo() : '') + '&muc=' + S.muc); } catch (e) {}
      luu(KHOA_CHON, { cap: S.cap, muc: S.muc });
    }
    // Danh sách nhóm: Thư viện = các chặng 20 từ của cấp; Chương trình = các bài trong nguon.js. Cuối cùng là Tổng hợp.
    function dungNhom() {
      if (THU_VIEN) {
        // opt.locTruoc: lọc từ hợp trò TRƯỚC rồi mới chia chặng (Một nét thành từ chỉ lấy từ 3 chữ trở lên)
        DS_DUNG = opt.locTruoc ? DS_CAP.filter(function (w) { return opt.loc(chuan(w, S.cap)); }) : DS_CAP;
        var n = Math.ceil(DS_DUNG.length / CO);
        NHOM = [];
        for (var i = 0; i < n; i++) NHOM.push({ ma: 'chang-' + (i + 1), ten: 'Chặng ' + (i + 1), cat: [i * CO, (i + 1) * CO] });
      } else NHOM = (CF.nhom || []).map(function (x) { return { ma: x.ma, ten: x.ten, diem: x.diem, tep: x.tep }; });
      var goc = NHOM.slice();
      if (!THU_VIEN && opt.chiTongHop) {   // Chương trình: mỗi bài quá ít từ → chỉ có một mục Tổng hợp gồm mọi bài
        NHOM = [{ ma: 'tong-hop', ten: 'Tổng hợp ' + goc[0].ten + ' – ' + goc[goc.length - 1].ten, tongHop: true, ds: goc }];
        KB = null;
      } else {
        KB = window.QM_KB && goc.length > 1 ? QM_KB(goc, THU_VIEN ? { toiDa: TOI_DA_TV, nhan: 'chặng' } : {}) : null;
        if (KB) NHOM.push({ ma: 'tong-hop', ten: 'Tổng hợp', tongHop: true });
      }
      sNhom.innerHTML = NHOM.map(function (x) { return '<option value="' + x.ma + '">' + esc(x.ten) + '</option>'; }).join('');
      var muon = q.get('bai');
      S.nhom = NHOM.some(function (x) { return x.ma === muon; }) ? muon : NHOM[0].ma;
      q = new URLSearchParams('');   // tham số đường dẫn chỉ dùng lần đầu
      sNhom.value = S.nhom;
      oKb.innerHTML = KB ? KB.html() : '';
      if (KB) { KB.gan(oKb, function () { datURL(); moNhom(); }); KB.hien(laTH()); }
    }
    function taiTep(t) { return daTai[t] || (daTai[t] = fetch(t).then(function (r) { if (!r.ok) throw r; return r.json(); })); }
    function taiNhom(n) {
      var ds = n.tongHop ? (KB ? KB.ds() : n.ds) : [n];
      if (THU_VIEN) {
        var a = ds[0].cat[0], b = ds[ds.length - 1].cat[1];
        return Promise.resolve(DS_DUNG.slice(a, b).map(function (w) { return chuan(w, S.cap); }));
      }
      var tep = []; ds.forEach(function (x) { tep = tep.concat(x.tep); });
      return Promise.all(tep.map(taiTep)).then(function (list) {
        var kq = [], co = {};
        list.forEach(function (d) { (Array.isArray(d) ? d : d.tu || []).forEach(function (r) { var w = chuan(r, 'BAI'); if (w.han && !co[w.han]) { co[w.han] = 1; kq.push(w); } }); });
        return kq;
      });
    }
    var luotTai = 0, ctx = null;
    function moNhom() {
      var n = nhomDang(), luot = ++luotTai;
      game.innerHTML = '<div class="gt-cho"><div class="tv-trong">Đang tải từ vựng…</div></div>';
      taiNhom(n).then(function (tu) {
        if (luot !== luotTai) return;
        tu = tu.filter(opt.loc || function () { return true; });
        ctx = {
          tu: tu, muc: S.muc, MUC: opt.MUC[S.muc], game: game,
          ten: TV_CF.boChang ? TV.tenCap(S.cap) : (THU_VIEN ? TV.tenCap(S.cap) + ' · ' : '') + (n.tongHop && KB ? KB.ten() : n.ten),   // boChang: lượt bốc từ ngẫu nhiên, không ghi số chặng
          thuVien: THU_VIEN,
          khoa: function (k) { thanh.classList.toggle('khoa', !!k); oKb.classList.toggle('khoa', !!k); },
          bestKey: function () { return 'qmhy:' + opt.tro + '|' + (THU_VIEN ? 'tv-' + S.cap : (CF.phamVi || 'ct')) + '|' + S.nhom + (n.tongHop && KB ? KB.khoa() : '') + '|' + S.muc; },
          coBxh: function () { return !THU_VIEN && !!window.QM_DIEM && !!window.QM_API && !(n.tongHop && KB && !KB.du()); },
          oNhap: function () {
            if (THU_VIEN || !window.QM_DIEM) return '';
            if (n.tongHop && KB && !KB.du()) return KB.baoKhongLuu();
            return QM_DIEM.oNhap();
          },
          docNhap: function (khung) { return !THU_VIEN && window.QM_DIEM ? QM_DIEM.docNhap(khung) : null; },
          gui: function (o, khu) {   // o = { score, total, bestStreak, durationSeconds, chiTiet, hoTen, lop }
            if (!khu) return;
            if (THU_VIEN || !window.QM_DIEM) return;
            if (n.tongHop && KB && !KB.du()) { khu.innerHTML = KB.baoKhongLuu(); return; }
            o.lesson = QM_DIEM.maBai(CF.maDiem == null ? 'h2' : CF.maDiem, n.tongHop ? (CF.tongHopDiem || 'tong-hop-bai0') : n.diem, opt.tro, S.muc);
            o.lessonTitle = (CF.tenDiem || '') + n.ten + ' · ' + opt.ten + ' · ' + opt.MUC[S.muc].ten;
            o.linkBxh = (CF.bxh || 'bang-xep-hang.html') + '?tro=' + opt.tro + '&bai=' + n.ma + '&muc=' + S.muc;
            QM_DIEM.gui(o, khu);
          },
          // Phát âm khi đúng: chỉ phát file giọng thu (không dùng giọng máy)
          docTu: function (w) {
            if (!w || !TV) return;
            if (w.doc && w.doc !== '-' && TV.coFile(w.doc)) TV.doc(w.doc);
            else if (TV.coFile(w.han)) TV.doc(w.han);
          }
        };
        opt.man(ctx);
      }).catch(function () { game.innerHTML = '<div class="gt-cho"><div class="tv-trong">Chưa tải được dữ liệu, bạn kiểm tra mạng rồi thử lại nhé.</div></div>'; });
    }
    function moCap() {
      game.innerHTML = '<div class="gt-cho"><div class="tv-trong">Đang tải từ vựng…</div></div>';
      var cap = S.cap;
      TV.taiCap(cap).then(function (ds) { if (cap !== S.cap) return; DS_CAP = ds; dungNhom(); datURL(); moNhom(); })
        .catch(function () { game.innerHTML = '<div class="gt-cho"><div class="tv-trong">Chưa tải được dữ liệu, bạn kiểm tra mạng rồi thử lại nhé.</div></div>'; });
    }
    if (sCap) sCap.addEventListener('change', function () { S.cap = sCap.value; moCap(); });
    sNhom.addEventListener('change', function () { S.nhom = sNhom.value; if (KB) KB.hien(laTH()); datURL(); moNhom(); });
    sMuc.addEventListener('change', function () { S.muc = sMuc.value; datURL(); moNhom(); });
    if (THU_VIEN) moCap(); else { dungNhom(); datURL(); moNhom(); }
  };

  // Tiện ích dùng chung cho các trò
  window.QM_GTU.esc = esc;
  window.QM_GTU.py = function (p) { return TV && TV.pyHtml ? TV.pyHtml(p) : esc(p); };   // pinyin có dấu ∥ (từ li hợp) vẽ bằng CSS
  window.QM_GTU.nghiaNgan = function (s) {
    var t = String(s || '').split(/\n/)[0].split(/[②③④⑤]/)[0].replace(/①/g, '').split(/[;；]/)[0].replace(/\s+/g, ' ').trim();
    return t || String(s || '').trim();
  };
  window.QM_GTU.tron = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0; var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  // Âm thanh hiệu ứng (Web Audio), tắt/bật chung khoá qm-am-hieu-ung
  var AC = null;
  window.QM_GTU.am = {
    bat: (function () { try { return localStorage.getItem('qm-am-hieu-ung') !== '0'; } catch (e) { return true; } })(),
    doi: function () { this.bat = !this.bat; try { localStorage.setItem('qm-am-hieu-ung', this.bat ? '1' : '0'); } catch (e) {} return this.bat; },
    tone: function (f, dur, type, vol, delay, f2) {
      if (!this.bat) return;
      try {
        if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
        if (AC.state === 'suspended') AC.resume();
        var t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
        o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
        g.gain.setValueAtTime(vol || .25, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
        o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + .02);
      } catch (e) {}
    },
    dung: function (c) { var k = Math.pow(2, Math.min(c || 0, 6) / 12); this.tone(660 * k, .1); this.tone(990 * k, .18, 'triangle', .2, .07); },
    sai: function () { this.tone(170, .25, 'sawtooth', .15, 0, 90); },
    mat: function () { this.tone(130, .3, 'sine', .4, 0, 45); },
    thuong: function () { var s = this; [784, 988, 1175, 1568].forEach(function (f, i) { s.tone(f, .16, 'triangle', .22, i * .07); }); },
    bat_dau: function () { var s = this; [523, 659, 784].forEach(function (f, i) { s.tone(f, .14, 'triangle', .25, i * .1); }); },
    het: function (thang) { var s = this; (thang ? [523, 659, 784, 1047] : [523, 440, 349, 262]).forEach(function (f, i) { s.tone(f, .22, 'triangle', .25, i * .15); }); }
  };
})();
