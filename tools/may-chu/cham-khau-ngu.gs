/* ChamKhauNgu.gs — Máy nhận xét câu trả lời khẩu ngữ tự do (đặt câu, trả lời câu hỏi, nói thành đoạn).
   Bản 2026-12-20a. Dán vào máy chủ tài khoản như MỘT TỆP RIÊNG, và thêm 1 dòng vào switch của doPost (Code.gs):
       case 'chamKN':     return traVe(chamKN(xacPhien(d), d));
   Khoá Gemini: Cài đặt dự án → Thuộc tính tập lệnh → GEMINI_KEY = khoá của dự án "TTDK cham khau ngu" (gói MIỄN PHÍ, không gắn thanh toán).
   Hết lượt miễn phí thì Gemini báo lỗi, máy trả { ok:false } — không phát sinh tiền.
   Ghi mỗi lượt vào trang tính "ChamKN" để cô xem lại. */
var KN_MO_HINH = ['gemini-flash-lite-latest', 'gemini-flash-latest'];   // mô hình 1 nhanh (~0,5 s); bận thì thử mô hình 2
var KN_TRAN_HS = 40;      // mỗi tài khoản tối đa 40 lượt / ngày
var KN_TRAN_WEB = 600;    // cả web tối đa 600 lượt / ngày (dưới hạn mức miễn phí)

function chamKN(p, d) {
  var key = PropertiesService.getScriptProperties().getProperty('GEMINI_KEY');
  if (!key) return { ok: false, loi: 'Máy chủ chưa có khoá chấm (GEMINI_KEY)' };
  var nghe = String(d.nghe || '').trim().slice(0, 400);
  if (!nghe) return { ok: false, loi: 'Máy chưa nghe được em nói gì' };
  var ngay = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyyMMdd');
  var C = CacheService.getScriptCache();
  var kHs = 'kn:' + ngay + ':' + p.sub, kWeb = 'kn:' + ngay + ':web';
  var nHs = +(C.get(kHs) || 0), nWeb = +(C.get(kWeb) || 0);
  if (nHs >= KN_TRAN_HS) return { ok: false, het: true, loi: 'Hôm nay em đã dùng hết ' + KN_TRAN_HS + ' lượt máy nhận xét. Mai em luyện tiếp nhé!' };
  if (nWeb >= KN_TRAN_WEB) return { ok: false, het: true, loi: 'Hôm nay máy nhận xét đã hết lượt chung. Em nhờ cô nghe giúp nhé!' };
  C.put(kHs, String(nHs + 1), 21600); C.put(kWeb, String(nWeb + 1), 21600);

  var dang = { tu: 'Đặt câu với từ cho sẵn', hinhTu: 'Nhìn tranh, đặt câu với từ cho sẵn', hinh: 'Nhìn tranh, trả lời câu hỏi', thuc: 'Trả lời câu hỏi về bản thân', doan: 'Nói thành đoạn theo chủ đề' }[d.dang] || 'Trả lời';
  var de = String(d.de || '').slice(0, 600), mau = String(d.mau || '').slice(0, 300), trinhDo = String(d.trinhDo || 'HSK 1').slice(0, 20);
  var lenh = [
    'Bạn là giáo viên tiếng Trung, chấm bài nói của học sinh Việt Nam trình độ ' + trinhDo + '.',
    'Dạng bài: ' + dang + '.',
    'Đề: ' + de,
    mau ? 'Câu trả lời mẫu (chỉ để tham khảo, học sinh được trả lời khác nếu hợp lý): ' + mau : '',
    'Chữ máy nhận dạng giọng nói nghe được từ học sinh: ' + nghe,
    'Lưu ý: chữ do máy nhận dạng nên có thể sai chữ đồng âm; nếu đọc theo âm mà hợp lý thì coi là đúng, không bắt lỗi chính tả.',
    'Với tranh, bạn không xem được tranh: dựa vào câu mẫu để biết nội dung tranh.',
    'Hãy đánh giá: có đúng yêu cầu đề không (dùng đúng từ cho sẵn / trả lời đúng câu hỏi), ngữ pháp, dùng từ. Khen điểm tốt, chỉ ra tối đa 2 lỗi chính.',
    'Trả về JSON đúng mẫu: {"diem": số nguyên 0-10, "dat": true/false, "nhanXet": "1–3 câu tiếng Việt, thân thiện, ngắn gọn", "cauSua": "câu tiếng Trung đã sửa hoặc câu hay hơn (để trống nếu đã tốt)", "pinyinSua": "pinyin có dấu của cauSua"}'
  ].filter(String).join('\n');
  var r, ma;
  for (var k = 0; k < KN_MO_HINH.length; k++) {
    r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + KN_MO_HINH[k] + ':generateContent', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { 'x-goog-api-key': key },
      payload: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: lenh }] }],
        generationConfig: { temperature: 0.2, responseMimeType: 'application/json', maxOutputTokens: 1024 } })
    });
    ma = r.getResponseCode();
    if (ma !== 429 && ma !== 500 && ma !== 503) break;
  }
  if (ma === 429 || ma === 503) return { ok: false, het: true, loi: 'Máy nhận xét đang bận hoặc hết lượt miễn phí. Em thử lại sau ít phút nhé!' };
  if (ma !== 200) return { ok: false, loi: 'Máy nhận xét chưa trả lời được (mã ' + ma + ')' };
  var kq;
  try {
    var t = JSON.parse(r.getContentText()).candidates[0].content.parts.map(function (x) { return x.text || ''; }).join('');
    kq = JSON.parse(t.replace(/^```(json)?|```$/g, '').trim());
  } catch (e) { return { ok: false, loi: 'Máy nhận xét trả lời không đọc được, em thử lại nhé' }; }
  var nx = { diem: Math.max(0, Math.min(10, Math.round(+kq.diem || 0))), dat: !!kq.dat,
    nhanXet: String(kq.nhanXet || '').slice(0, 500), cauSua: String(kq.cauSua || '').slice(0, 200), pinyinSua: String(kq.pinyinSua || '').slice(0, 300) };
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName('ChamKN');
    if (!sh) { sh = ss.insertSheet('ChamKN'); sh.appendRow(['luc', 'sub', 'hoSoId', 'trang', 'dang', 'de', 'nghe', 'diem', 'nhanXet', 'cauSua']); }
    sh.appendRow([new Date(), p.sub, String(d.hoSoId || ''), String(d.trang || '').slice(0, 120), String(d.dang || ''), de, nghe, nx.diem, nx.nhanXet, nx.cauSua]);
  } catch (e) {}
  return { ok: true, nx: nx, conLuot: KN_TRAN_HS - nHs - 1 };
}
