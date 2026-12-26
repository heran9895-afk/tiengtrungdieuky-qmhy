/* =========================================================
   BỘ SÁCH HSK 7–9 (顶石中文, 综合教程): phát khóa xem bài — Tiếng Trung Diệu Kỳ, 26/12/2026
   Tệp RIÊNG trong dự án Apps Script "TTDK - Tai khoan" (đặt tên SachRieng). Dùng hàm có sẵn của tệp chính.
   Trong doPost của tệp chính thêm một dòng, ngay dưới dòng case 'lopCuaToi':
      case 'khoaSach':   return traVe(khoaSach(xacPhien(d), d));
   KHOA_MOI: chỉ điền trong bản cô dán vào Apps Script. KHÔNG đưa bản có khóa lên GitHub. Chạy một lần là khóa được cất
   vào Thuộc tính tập lệnh (KHOA_SACH); về sau dán bản để trống cũng vẫn chạy.
   ========================================================= */
var KHOA_MOI = '';
function khoaGocSach() {
  var pr = PropertiesService.getScriptProperties(), k = pr.getProperty('KHOA_SACH') || '';
  if (KHOA_MOI && KHOA_MOI !== k) { k = KHOA_MOI; pr.setProperty('KHOA_SACH', k); }
  if (!k) throw new Error('Máy chủ chưa có khóa sách');
  return k;
}
// Giáo viên: mọi bài. Học sinh: các bài "hsk7-9/ds-1-1", "hsk7-9/zh-1-4"… cô đã mở cho lớp thật của em (không tính Lớp mở, lớp đã đóng).
function khoaSach(p, d) {
  var ds = [], b, u;
  if (laGiaoVien(emailCua(p.sub))) {
    for (u = 1; u <= 8; u++) for (b = 1; b <= 3; b++) ds.push('ds-' + u + '-' + b);
    for (u = 1; u <= 3; u++) for (b = 1; b <= 10; b++) ds.push('zh-' + u + '-' + b);
  } else if (d.hoSoId) {
    dsLopCuaHs(hoSoCua(p, d.hoSoId)).forEach(function (m) {
      var l = lopTheoMa(m); if (!laLopThat(m) || !l || l.dong) return;
      moBaiCua(m).forEach(function (x) { var k = String(x).match(/^hsk7-9\/((?:ds|zh)-\d+-\d+)$/); if (k && ds.indexOf(k[1]) < 0) ds.push(k[1]); });
    });
  }
  var kq = {}; if (ds.length) { var goc = khoaGocSach(); ds.forEach(function (i) { kq[i] = Utilities.base64Encode(Utilities.computeHmacSha256Signature(i, goc)); }); }
  return { ok: true, khoa: kq };
}
// Chạy thử trong trình biên tập: chọn hàm này → Chạy → xem Nhật ký thực thi
function thuKhoaSach() { khoaGocSach(); Logger.log('Khóa sách đã sẵn sàng.'); }
