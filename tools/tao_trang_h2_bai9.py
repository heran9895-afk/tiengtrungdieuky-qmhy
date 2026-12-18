#!/usr/bin/env python3
"""Tạo chuong-trinh-hsk-2/hsk1/bai-9/ (trang bài HSK 2.0) từ khuôn Bài 8. Chạy: python3 tools/tao_trang_h2_bai9.py"""
import os, re
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
H2 = os.path.join(GOC, 'chuong-trinh-hsk-2/hsk1'); V = '20261219a'
T = ['index', 'tu-vung', 'ngu-phap', 'on-tap-1', 'on-tap-2', 'on-tap-3', 'bai-tap', 'test-dau-gio', 'bang-xep-hang', 'sach-bai-tap']
C1, C2, C3 = 'Ở đâu?', 'Đồ vật, vị trí', 'Gia đình, công việc'
DS1 = '小、猫、狗、哪儿、那儿、这儿'; DS2 = '在、椅子、桌子、下面'; DS3 = '工作、爸爸、儿子、孩子、医院、医生'
B8 = "'../../../data/hsk2/bai-8.json?v=20261209a'"
os.makedirs(os.path.join(H2, 'bai-9'), exist_ok=True)
for t in T:
    s = open(os.path.join(H2, 'bai-8', t + '.html'), encoding='utf-8').read()
    if t == 'test-dau-gio':                          # Bài 9 kiểm tra Bài 8
        s = s.replace('Bài 8', '@@9').replace('Bài 7', 'Bài 8').replace('@@9', 'Bài 9').replace('bai7', 'bai8').replace('第七课', '第八课')
        s = s.replace("'../../../data/hsk2/bai-7.json?v=20261209a', TRUOC: [", B8 + ", TRUOC: [")
        s = re.sub(r"TRUOC: \[([^\]]*)\]", lambda m: "TRUOC: [" + m.group(1) + ", '../../../data/hsk2/bai-7.json?v=20261209a']", s)
    else:
        s = s.replace('第八课：我想喝茶。', '第九课：你儿子在哪儿工作？').replace('第八课', '第九课').replace('Bài 8: Tôi muốn uống trà.', 'Bài 9: Con trai anh làm việc ở đâu?')
        s = s.replace('Dì bā kè: Wǒ xiǎng hē chá.', 'Dì jiǔ kè: Nǐ érzi zài nǎr gōngzuò?').replace('Bài 8', 'Bài 9').replace('bai8', 'bai9')
        s = s.replace('theo bài 8', 'theo bài 9').replace('Test đầu giờ · Bài 9', 'Test đầu giờ · Bài 8').replace('Test đầu giờ · Bài 7', 'Test đầu giờ · Bài 8')
        s = re.sub(r"(data/hsk2/bai-)8(\.json\?v=)[0-9a-z]+", r"\g<1>9\g<2>" + V, s)
        s = re.sub(r"(data/hsk2/sach-bai-tap/bai-)8(\.json\?v=)[0-9a-z]+", r"\g<1>9\g<2>" + V, s)
        s = re.sub(r"TRUOC: \[([^\]]*)\]", lambda m: "TRUOC: [" + m.group(1) + ", " + B8 + "]", s)
    for so, cu, moi, ds in ((1, 'Ăn uống', C1, DS1), (2, 'Đi mua đồ', C2, DS2), (3, 'Hỏi giá', C3, DS3)):
        s = s.replace(cu, moi)
        if t == 'on-tap-%d' % so: s = re.sub(r'(Các từ <span class="hanzi">)[^<]*', r'\g<1>' + ds, s)
    if t == 'index':
        s = s.replace('15 từ trong bảng 生词 và 5 từ mở rộng', '13 từ trong bảng 生词 và 3 từ mở rộng')
        s = re.sub(r'<p>4 điểm: .*?, có cụm từ, câu ví dụ\.</p>', '<p>4 điểm: tính từ làm định ngữ (<span class="hanzi">小猫 · 好看的小猫</span>) · hai cách dùng <span class="hanzi">在</span> · phương vị từ (<span class="hanzi">上 / 下 / 里 / 外 / 前 / 后</span>) · <span class="hanzi">呢</span> hỏi vị trí, có cụm từ, câu ví dụ.</p>', s, flags=re.S)
    open(os.path.join(H2, 'bai-9', t + '.html'), 'w', encoding='utf-8').write(s)
# thẻ Bài 9 ở trang HSK 1 (HSK 2.0)
ip = os.path.join(H2, 'index.html'); h = open(ip, encoding='utf-8').read()
if 'href="bai-9/"' not in h:
    the = '''      <a class="card" href="bai-9/">
        <div class="meta"><span class="tag red">Bài 9</span></div>
        <h3><span class="hanzi">第九课：你儿子在哪儿工作？</span></h3>
        <p>Bài 9: Con trai anh làm việc ở đâu? · 16 từ vựng, test đầu giờ, ngữ pháp, ôn tập, bài tập, luyện theo dạng sách bài tập.</p>
        <span class="go">Vào học →</span>
      </a>
'''
    h = h.replace('      <a class="card" href="tro-choi/">', the + '      <a class="card" href="tro-choi/">', 1); open(ip, 'w', encoding='utf-8').write(h)
print('ok')
