/* =========================================================
   CHỌN KHOẢNG BÀI CHO MỤC "TỔNG HỢP" — dùng chung cho Chém chữ Hán, Đỉnh luyện chữ, Bắn bóng bay (13/12/2026)
   Hàng "Từ bài … Đến bài …" hiện dưới thanh chọn khi chọn "Tổng hợp". Mặc định: đủ mọi bài.
   Đường dẫn: ?bai=tong-hop&tu=<mã bài>&den=<mã bài>.
   Bảng xếp hạng Tổng hợp chỉ nhận lượt chọn ĐỦ mọi bài (cô chốt 13/12/2026); khoảng hẹp vẫn chơi được, không lưu điểm.
   Tuỳ chọn: QM_KB(ds, { toiDa: số nhóm tối đa một lượt (Thư viện: 10 chặng), nhan: 'chặng' }).
   Dùng: const KB = QM_KB(dsBai);  // dsBai = các nhóm bài (không gồm mục Tổng hợp), theo thứ tự
         KB.html() đặt ngay sau thanh chọn; KB.gan(goc, khiDoi); KB.hien(true|false); KB.ds(); KB.du(); KB.ten(); KB.khoa(); KB.khoaChon(true|false)
   ========================================================= */
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function soDau(t) { var m = String(t).match(/\d+/); return m ? m[0] : t; }
  function soCuoi(t) { var m = String(t).match(/\d+/g); return m ? m[m.length - 1] : t; }

  window.QM_KB = function (BAI, tuyChon) {
    var TOI_DA = (tuyChon && tuyChon.toiDa) || BAI.length;   // số nhóm tối đa trong một lượt Tổng hợp (Thư viện: 10 chặng)
    var q = new URLSearchParams(location.search);
    var viTri = function (ma, mac) { var i = BAI.findIndex(function (b) { return b.ma === ma; }); return i < 0 ? mac : i; };
    var tu = viTri(q.get('tu'), 0), den = viTri(q.get('den'), BAI.length - 1);
    if (den < tu) { tu = 0; den = BAI.length - 1; }
    if (den - tu + 1 > TOI_DA) den = tu + TOI_DA - 1;
    var hang = null, sTu = null, sDen = null;
    var nhan = (tuyChon && tuyChon.nhan) || 'bài';
    var opt = BAI.map(function (b, i) { return '<option value="' + i + '">' + esc(b.ten) + '</option>'; }).join('');

    var KB = {
      html: function () {
        return '<div class="lt-thanh kb-hang" hidden>' +
          '<label class="lt-o"><span class="lt-o-nhan">Từ ' + nhan + '</span><select class="kb-tu" aria-label="Tổng hợp từ ' + nhan + '">' + opt + '</select></label>' +
          '<label class="lt-o"><span class="lt-o-nhan">Đến ' + nhan + '</span><select class="kb-den" aria-label="Tổng hợp đến ' + nhan + '">' + opt + '</select></label></div>';
      },
      gan: function (goc, khiDoi) {
        hang = goc.querySelector('.kb-hang'); sTu = goc.querySelector('.kb-tu'); sDen = goc.querySelector('.kb-den');
        sTu.value = tu; sDen.value = den;
        sTu.addEventListener('change', function () { tu = +sTu.value; if (den < tu || den - tu + 1 > TOI_DA) { den = Math.min(BAI.length - 1, Math.max(den, tu), tu + TOI_DA - 1); sDen.value = den; } khiDoi(); });
        sDen.addEventListener('change', function () { den = +sDen.value; if (den < tu || den - tu + 1 > TOI_DA) { tu = Math.max(0, Math.min(tu, den), den - TOI_DA + 1); sTu.value = tu; } khiDoi(); });
      },
      hien: function (on) { if (hang) hang.hidden = !on; },
      khoaChon: function (khoa) { if (sTu) sTu.disabled = sDen.disabled = !!khoa; },
      datDu: function () { tu = 0; den = Math.min(BAI.length, TOI_DA) - 1; if (sTu) { sTu.value = tu; sDen.value = den; } },
      ds: function () { return BAI.slice(tu, den + 1); },
      du: function () { return tu === 0 && den === BAI.length - 1; },
      // Tên hiển thị: "Tổng hợp" (đủ bài) · "Tổng hợp Bài 3–7" · "Tổng hợp Bài 4"
      ten: function () {
        if (KB.du()) return 'Tổng hợp';
        var a = BAI[tu].ten, b = BAI[den].ten;
        return 'Tổng hợp ' + (tu === den ? a : (String(a).replace(/\s*\d.*$/, '') || 'Bài') + ' ' + soDau(a) + '–' + soCuoi(b));
      },
      // phần thêm vào khoá kỷ lục trên máy ('' khi đủ bài, để giữ kỷ lục cũ)
      khoa: function () { return KB.du() ? '' : '~' + BAI[tu].ma + '~' + BAI[den].ma; },
      thamSo: function () { return KB.du() ? '' : '&tu=' + encodeURIComponent(BAI[tu].ma) + '&den=' + encodeURIComponent(BAI[den].ma); },
      baoKhongLuu: function () {
        return '<p class="dd-bao">Lượt <b>' + esc(KB.ten()) + '</b> để luyện thêm, không lên Bảng xếp hạng. Bảng Tổng hợp chỉ tính lượt chọn đủ ' +
          esc(BAI[0].ten) + ' → ' + esc(BAI[BAI.length - 1].ten) + '.</p>';
      }
    };
    return KB;
  };
})();
