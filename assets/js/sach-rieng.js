/* QUYỀN XEM BỘ SÁCH HSK 7–9 (顶石中文, 综合教程) — 26/12/2026, cô chốt bỏ mã.
   data/sach-rieng/<ds|zh>.json = mục lục (công khai); <bộ>-<bài>.json = bài; <bộ>-<bài>-c.json = từ của bài cho trò chơi Tổng hợp.
   Bài có mo:1 trong mục lục: ai cũng xem được. Bài khác mã hóa AES-GCM, khóa riêng từng bài do máy chủ tài khoản phát (lệnh khoaSach)
   cho tài khoản giáo viên và học sinh của lớp được cô mở bài đó (trang giáo viên → Lớp → 📖 Mở bài). Lớp mở (MO) không được phát khóa.
   Máy chủ chưa có lệnh khoaSach: tạm dùng mã cũ (dữ liệu data/hoc-rieng/). */
(function () {
  'use strict';
  var G = document.currentScript.src.replace(/assets\/js\/.*$/, ''), V = '20261226ze', KQ = 'qm-hr-quyen', KK = 'qm-hr-khoa', HAN = 7 * 864e5;
  var b64 = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  var bo = '', khoa = {}, cu = null, may = '', ai = '';                       // may: '' chưa hỏi · 'moi' · 'cu' (máy chủ chưa có lệnh) · 'loi'
  function lay(f) { return fetch(G + f + '?v=' + V).then(function (r) { if (!r.ok) throw Error('tai'); return r.json(); }); }
  function mo(o, k) {
    return crypto.subtle.importKey('raw', k, 'AES-GCM', false, ['decrypt']).then(function (x) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(o.n) }, x, b64(o.d)); })
      .then(function (d) { return JSON.parse(new TextDecoder().decode(d)); });
  }
  function doc(k) { try { return localStorage.getItem(k) || sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function ghi(k, v) { try { if (v) localStorage.setItem(k, v); else { localStorage.removeItem(k); sessionStorage.removeItem(k); } } catch (e) {} }
  function toi() { var T = window.QM_TK; if (!T || !T.phien || !T.phien()) return ''; return ((T.nguoiDung() || {}).email || '') + '|' + T.hoSoId(); }
  function choTK() { return new Promise(function (ok) { var n = 0; (function thu() { if (window.QM_TK || n++ > 80) return ok(); setTimeout(thu, 100); })(); }); }
  function hoi() {                                                            // hỏi máy chủ khóa của các bài được cấp
    var cho = ai; return window.QM_TK.goi('khoaSach', { hoSoId: window.QM_TK.hoSoId() }).then(function (d) {
      may = 'moi'; if (cho !== toi()) return false;
      var truoc = Object.keys(khoa).sort().join(); khoa = d.khoa || {}; ghi(KQ, JSON.stringify({ ai: cho, luc: Date.now(), khoa: khoa })); ghi(KK, '');
      return truoc !== Object.keys(khoa).sort().join();
    }, function (x) { may = /Lệnh không hợp lệ/i.test(x && x.message) ? 'cu' : 'loi'; if (may === 'cu') { var m = doc(KK); if (m) cu = b64(m); } return false; });
  }
  window.QM_SACH = {
    // Trả về mục lục; bài nào xem được thì b.xem = 1. doi(): gọi khi quyền đổi so với lần nhớ trên máy
    khoi: function (ma, doi) {
      bo = ma;
      return Promise.all([lay('data/sach-rieng/' + bo + '.json'), choTK()]).then(function (kq) {
        ai = toi(); var ML = kq[0], n = null; try { n = JSON.parse(doc(KQ) || 'null'); } catch (e) {}
        function danh() { ML.units.forEach(function (u) { u.bai.forEach(function (b) { b.xem = b.co && (b.mo || khoa[bo + '-' + b.id] || cu) ? 1 : 0; }); }); return ML; }
        if (!ai) { khoa = {}; ghi(KQ, ''); var m0 = doc(KK); if (m0) cu = b64(m0); return danh(); }
        if (n && n.ai === ai && Date.now() - n.luc < HAN) { khoa = n.khoa; may = 'moi'; hoi().then(function (d) { if (d) { danh(); if (doi) doi(ML); } }); return danh(); }
        return hoi().then(danh);
      });
    },
    // 'khach' chưa đăng nhập · 'chua' cô chưa mở · 'ma' máy chủ cũ, cần mã · 'loi' chưa hỏi được máy chủ
    lyDo: function () { return !toi() ? 'khach' : may === 'cu' ? 'ma' : may === 'loi' ? 'loi' : 'chua'; },
    bai: function (b, duoi) {                                                 // duoi '-c': bản gọn cho trò chơi Tổng hợp
      var i = bo + '-' + b.id, f = 'data/sach-rieng/' + i + (duoi || '') + '.json';
      if (b.mo) return lay(f);
      if (khoa[i]) return lay(f).then(function (o) { return mo(o, b64(khoa[i])); });
      if (cu) return lay('data/hoc-rieng/' + (bo === 'zh' ? 'z-' : '') + b.id + '.json').then(function (o) { return mo(o, cu); }).then(function (d) {
        if (!duoi) return d;
        var C = { P: {}, MEAN: {}, TRANH: {} }; d.LT.chem.forEach(function (c) { for (var k in C) Object.assign(C[k], c.chem[k] || {}); });
        return { tu: d.LT.tu, chem: C };
      });
      return Promise.reject(Error('khoa'));
    },
    nhapMa: function (ma) {                                                   // chỉ dùng khi máy chủ còn bản cũ
      return lay('data/hoc-rieng/muc-luc.json').then(function (o) {
        return crypto.subtle.importKey('raw', new TextEncoder().encode(ma.trim()), 'PBKDF2', false, ['deriveBits'])
          .then(function (g) { return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: b64(o.s), iterations: o.i }, g, 256); })
          .then(function (k) { k = new Uint8Array(k); return mo(o, k).then(function () { cu = k; ghi(KK, btoa(String.fromCharCode.apply(null, k))); }); });
      });
    },
    toi: toi
  };
})();
