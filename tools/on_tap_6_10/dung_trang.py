# -*- coding: utf-8 -*-
"""Dựng các trang của thẻ Ôn tập tổng hợp Bài 6–10: python3 tools/on_tap_6_10/dung_trang.py

Không viết khuôn riêng: chép các trang của Ôn tập tổng hợp Bài 1–5 (đã có đủ bộ máy mới nhất: gọi tên, phòng chơi, phòng lớp…)
rồi thay tên bài, đường dẫn dữ liệu, lời mô tả. Sửa giao diện chung ở trang 1–5 rồi chạy lại tệp này là trang 6–10 theo kịp.
Khẩu ngữ: chỉ dựng khi đã có data/bai/khau-ngu-6-10.json (KHAU_NGU = True).
"""
import os, re, json

GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NGUON = os.path.join(GOC, 'chuong-trinh-hsk', 'hsk1', 'on-tap-1-5')
THU = os.path.join(GOC, 'chuong-trinh-hsk', 'hsk1', 'on-tap-6-10')
V = '20261203a'
KHAU_NGU = os.path.exists(os.path.join(GOC, 'data', 'bai', 'khau-ngu-6-10.json'))

D = json.load(open(os.path.join(GOC, 'data', 'bai', 'on-tap-6-10.json'), encoding='utf-8'))
TU = json.load(open(os.path.join(GOC, 'data', 'bai', 'on-tap-6-10-tu.json'), encoding='utf-8'))
SO_TU = len(TU['tu'])
DI = D['dich']
SO_DICH = len(DI['cau'])

CHUNG = [
    ('on-tap-1-5.json?v=20261114a', f'on-tap-6-10.json?v={V}'),
    ('on-tap-1-5-tu.json?v=20261114a', f'on-tap-6-10-tu.json?v={V}'),
    ("ma: 'on-tap-1-5-tu-vung'", "ma: 'on-tap-6-10-tu-vung'"),
    ("QM_LD.tatCa('on-tap-1-5/')", "QM_LD.tatCa('on-tap-6-10/')"),
    ('e.khoa.slice(11)', 'e.khoa.slice(12)'),             # bỏ tiền tố "on-tap-6-10/" (12 ký tự)
    ('Ôn tập tổng hợp Bài 1–5', 'Ôn tập tổng hợp Bài 6–10'),
]
RIENG = {
    'ngu-am.html': [
        ('Ôn tập ngữ âm Bài 1–5 HSK 1', 'Ôn tập ngữ âm Bài 6–10 (ôn cả Bài 1–5) HSK 1'),
        ('Thanh mẫu, vận mẫu dễ nhầm, thanh điệu, biến điệu 不 · 一 · hai thanh 3, thanh nhẹ, 儿 hóa, quy tắc viết pinyin.',
         'Thanh mẫu, vận mẫu dễ nhầm, thanh điệu, biến điệu 不 · 一 · hai thanh 3, cách đọc số điện thoại, thanh nhẹ, 儿 hóa, quy tắc viết pinyin — chữ và từ của Bài 6–10, ôn lại Bài 1–5.'),
    ],
    'chu-han.html': [
        ('Ôn tập chữ Hán Bài 1–5 HSK 1', 'Ôn tập chữ Hán Bài 6–10 (ôn cả Bài 1–5) HSK 1'),
        ('chữ của 5 bài và phần Chữ Hán ở Nhập môn.', 'chữ của Bài 6–10 là chính, ôn lại chữ Bài 1–5 và phần Chữ Hán ở Nhập môn.'),
    ],
    'ngu-phap.html': [
        ('Ôn tập ngữ pháp Bài 1–5 HSK 1', 'Ôn tập ngữ pháp Bài 6–10 (ôn cả Bài 2–5) HSK 1'),
        ('Mỗi điểm ngữ pháp Bài 2–5 một câu, cộng các câu tổng hợp so sánh giữa các bài (不 / 没, 几 / 多少, 二 / 两, 吗 / 呢, 太 / 真…).',
         'Mọi điểm ngữ pháp Bài 6–10, ôn lại Bài 2–5, cộng các câu tổng hợp so sánh giữa các bài (不 / 没, 怎么 / 怎么样, lượng từ, 在, 给 / 和…).'),
        ('rải đều các điểm ngữ pháp Bài 2–5', 'rải đều các điểm ngữ pháp Bài 6–10, ôn lại Bài 2–5'),
    ],
    'doc-hieu.html': [
        ('Đọc hiểu Bài 1–5 HSK 1', 'Đọc hiểu Bài 6–10 HSK 1'),
        ('chỉ dùng từ và ngữ pháp của 5 bài.', 'chỉ dùng từ và ngữ pháp của 10 bài đã học.'),
    ],
    'nghe.html': [
        ('Luyện nghe Bài 1–5 HSK 1: số, ngày tháng, thứ, hội thoại ngắn.', 'Luyện nghe Bài 6–10 HSK 1: số điện thoại, giờ, giá tiền, hội thoại ngắn.'),
    ],
    'tong-hop.html': [
        ('Ôn tập trộn tổng hợp Bài 1–5 HSK 1', 'Ôn tập trộn tổng hợp Bài 6–10 HSK 1'),
    ],
    'dich.html': [
        ('Bài dịch Việt – Trung Bài 1–5 HSK 1', 'Bài dịch Việt – Trung Bài 6–10 (ôn cả Bài 1–5) HSK 1'),
        ('chỉ dùng từ vựng, ngữ pháp của 5 bài.', 'chỉ dùng từ vựng, ngữ pháp của 10 bài đã học.'),
    ],
    'tu-vung.html': [
        ('Ôn tập từ vựng Bài 1–5 HSK 1: 161 từ', f'Ôn tập từ vựng Bài 6–10 HSK 1: {SO_TU} từ'),
        ('luyện tổng hợp 161 từ của 5 bài', f'luyện tổng hợp {SO_TU} từ (toàn bộ từ Bài 6–10 và từ chính Bài 1–5)'),
        ('// Kho từ của cả 5 bài (gộp)', '// Kho từ Bài 6–10 + từ chính Bài 1–5 (gộp)'),
        ("QM_TEN_CAP = { BAI: 'Bài 1–5' }", "QM_TEN_CAP = { BAI: 'Bài 6–10' }"),
        ("tenLuot: 'Bài 1–5'", "tenLuot: 'Bài 6–10'"),
    ],
    'khau-ngu.html': [
        ('Luyện khẩu ngữ Bài 1–5 HSK 1', 'Luyện khẩu ngữ Bài 6–10 HSK 1'),
        ("<script src=\"../../../assets/js/khau-ngu.js", "<script>window.QM_KN_TEP = '../../../data/bai/khau-ngu-6-10.json?v=" + V + "';</script>\n<script src=\"../../../assets/js/khau-ngu.js"),
    ],
    'index.html': [
        ('Ôn tập tổng hợp Bài 6–10 HSK 1 (HSK 3.0): ngữ âm', 'Ôn tập tổng hợp Bài 6–10 HSK 1 (HSK 3.0), ôn cả Bài 1–5: ngữ âm'),
        ('复习 · 第一课 — 第五课', '复习 · 第六课 — 第十课'),
        ('Ôn lại toàn bộ 5 bài đầu theo từng kỹ năng.', 'Ôn lại Bài 6–10 theo từng kỹ năng, xen kẽ kiến thức Bài 1–5 (khoảng 3 phần 10 số câu).'),
        ('Thanh mẫu, vận mẫu, thanh điệu, biến điệu 不 · 一, thanh nhẹ, 儿 hóa, quy tắc viết pinyin. 20 câu mỗi lượt.',
         'Thanh mẫu, vận mẫu, thanh điệu, biến điệu 不 · 一, số điện thoại, thanh nhẹ, 儿 hóa, quy tắc viết pinyin.'),
        ('Đếm nét, nét cơ bản, loại hình chữ, kết cấu, thuận bút, bộ thủ, ghép chữ. 20 câu mỗi lượt.',
         'Đếm nét, nét cơ bản, loại hình chữ, kết cấu, thuận bút, bộ thủ, ghép chữ.'),
        ('161 từ của 5 bài: chọn chữ, nghe, pinyin, ghép cặp, điền từ, xếp câu; phân loại từ.',
         f'{SO_TU} từ (Bài 6–10 và từ chính Bài 1–5): chọn chữ, nghe, pinyin, ghép cặp, điền từ, xếp câu; phân loại từ.'),
        ('Mọi điểm ngữ pháp Bài 2–5 và câu tổng hợp so sánh giữa các bài.', 'Mọi điểm ngữ pháp Bài 6–10, ôn lại Bài 2–5, và câu tổng hợp so sánh giữa các bài.'),
        ('Nghe số, ngày tháng, thứ, hội thoại ngắn. 15 câu mỗi lượt.', 'Nghe số điện thoại, giờ, giá tiền, hội thoại ngắn.'),
        ('150 câu, 5 hội thoại, 3 đoạn văn.', f'{SO_DICH} câu, {len(DI["hoiThoai"])} hội thoại, {len(DI["doanVan"])} đoạn văn.'),
        ('trộn lẫn trong một lượt 30 câu, kèm một bài đọc.', 'trộn lẫn trong một lượt, kèm một bài đọc.'),
    ],
}
KHAU_NGU_SAP_CO = ('      <a class="card ot-the" href="khau-ngu.html"><div class="ico-big">🗣️</div><h3>7. Khẩu ngữ</h3>\n'
                   '        <p>10 gói luyện nói có đồng hồ, quay chia gói cho cả lớp, gói tổng hợp gọi tên từng câu.</p><span class="go">Vào luyện →</span></a>',
                   '      <div class="card ot-the sap-co"><div class="ico-big">🗣️</div><h3>7. Khẩu ngữ</h3>\n'
                   '        <p>10 gói luyện nói có đồng hồ cho Bài 6–10: cô đang soạn.</p><span class="go">Sắp có</span></div>')

os.makedirs(THU, exist_ok=True)
for ten in sorted(os.listdir(NGUON)):
    if not ten.endswith('.html'): continue
    if ten == 'khau-ngu.html' and not KHAU_NGU: continue
    s = open(os.path.join(NGUON, ten), encoding='utf-8').read()
    for a, b in RIENG.get(ten, []) if ten != 'index.html' else []:
        assert a in s, (ten, a[:50]); s = s.replace(a, b)
    for a, b in CHUNG: s = s.replace(a, b)
    if ten == 'index.html':
        for a, b in RIENG['index.html']:
            assert a in s, (ten, a[:50]); s = s.replace(a, b)
        if not KHAU_NGU:
            assert KHAU_NGU_SAP_CO[0] in s; s = s.replace(*KHAU_NGU_SAP_CO)
    con = [m for m in re.findall(r'1–5|1-5', s) if m]
    if ten == 'index.html': con = [x for x in re.findall(r'.{0,30}(?:1–5|1-5).{0,10}', s) if 'Bài 1–5 (khoảng' not in x and 'chính Bài 1–5' not in x and 'ôn cả Bài 1–5' not in x]
    open(os.path.join(THU, ten), 'w', encoding='utf-8').write(s)
    print(ten, 'còn "1–5":', len(con))
print('đã dựng', sorted(os.listdir(THU)))
