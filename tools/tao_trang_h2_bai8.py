#!/usr/bin/env python3
"""Tạo chuong-trinh-hsk-2/hsk1/bai-8/ (trang bài HSK 2.0) từ khuôn Bài 7. Chạy: python3 tools/tao_trang_h2_bai8.py"""
import os, re
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
H2 = os.path.join(GOC, 'chuong-trinh-hsk-2/hsk1'); V = '20261209a'
T = ['index', 'tu-vung', 'ngu-phap', 'on-tap-1', 'on-tap-2', 'on-tap-3', 'bai-tap', 'test-dau-gio', 'bang-xep-hang', 'sach-bai-tap']
C1, C2, C3 = 'Ăn uống', 'Đi mua đồ', 'Hỏi giá'
DS1 = '想、喝、茶、吃、米饭、水'; DS2 = '下午、商店、买、个、杯子、上午、中午、东西、杯'; DS3 = '这、那、多少、钱、块'
B7 = "'../../../data/hsk2/bai-7.json?v=20261209a'"
os.makedirs(os.path.join(H2, 'bai-8'), exist_ok=True)
for t in T:
    s = open(os.path.join(H2, 'bai-7', t + '.html'), encoding='utf-8').read()
    if t == 'test-dau-gio':                          # Bài 8 kiểm tra Bài 7
        s = s.replace('Bài 7', '@@8').replace('Bài 6', 'Bài 7').replace('@@8', 'Bài 8').replace('bai6', 'bai7').replace('第六课', '第七课')
        s = s.replace("'../../../data/hsk2/bai-6.json?v=20261114a', TRUOC: [", B7 + ", TRUOC: [")
        s = re.sub(r"TRUOC: \[([^\]]*)\]", lambda m: "TRUOC: [" + m.group(1) + ", '../../../data/hsk2/bai-6.json?v=20261114a']", s)
    else:
        s = s.replace('第七课：今天几号？', '第八课：我想喝茶。').replace('第七课', '第八课').replace('Bài 7: Hôm nay là ngày mấy?', 'Bài 8: Tôi muốn uống trà.')
        s = s.replace('Dì qī kè: Jīntiān jǐ hào?', 'Dì bā kè: Wǒ xiǎng hē chá.').replace('Bài 7', 'Bài 8').replace('bai7', 'bai8')
        s = s.replace('theo bài 7', 'theo bài 8').replace('Test đầu giờ · Bài 8', 'Test đầu giờ · Bài 7').replace('Test đầu giờ · Bài 6', 'Test đầu giờ · Bài 7')
        s = re.sub(r"(data/hsk2/bai-)7(\.json\?v=)[0-9a-z]+", r"\g<1>8\g<2>" + V, s)
        s = re.sub(r"(data/hsk2/sach-bai-tap/bai-)7(\.json\?v=)[0-9a-z]+", r"\g<1>8\g<2>" + V, s)
        s = re.sub(r"TRUOC: \[([^\]]*)\]", lambda m: "TRUOC: [" + m.group(1) + ", " + B7 + "]", s)
    for so, cu, moi, ds in ((1, 'Ngày tháng', C1, DS1), (2, 'Đi và hỏi', C2, DS2), (3, 'Trường học, sách', C3, DS3)):
        s = s.replace(cu, moi)
        if t == 'on-tap-%d' % so: s = re.sub(r'(Các từ <span class="hanzi">)[^<]*', r'\g<1>' + ds, s)
    if t == 'ngu-phap': s = s.replace('3 cấu trúc cần nhớ', '4 cấu trúc cần nhớ')
    if t == 'index':
        s = s.replace('12 từ trong bảng 生词 và 4 từ mở rộng', '15 từ trong bảng 生词 và 5 từ mở rộng')
        s = re.sub(r'<p>3 điểm: .*?, có cụm từ, câu ví dụ\.</p>', '<p>4 điểm: <span class="hanzi">想</span> + động từ · <span class="hanzi">这 / 那</span> + lượng từ + danh từ · <span class="hanzi">多少</span> (phân biệt <span class="hanzi">几</span>) · cách nói số tiền, có cụm từ, câu ví dụ.</p>', s, flags=re.S)
    open(os.path.join(H2, 'bai-8', t + '.html'), 'w', encoding='utf-8').write(s)
# thẻ Bài 8 ở trang HSK 1 (HSK 2.0)
ip = os.path.join(H2, 'index.html'); h = open(ip, encoding='utf-8').read()
if 'href="bai-8/"' not in h:
    the = '''      <a class="card" href="bai-8/">
        <div class="meta"><span class="tag red">Bài 8</span></div>
        <h3><span class="hanzi">第八课：我想喝茶。</span></h3>
        <p>Bài 8: Tôi muốn uống trà. · 20 từ vựng, test đầu giờ, ngữ pháp, ôn tập, bài tập, luyện theo dạng sách bài tập.</p>
        <span class="go">Vào học →</span>
      </a>
'''
    h = h.replace('      <a class="card" href="tro-choi/">', the + '      <a class="card" href="tro-choi/">', 1); open(ip, 'w', encoding='utf-8').write(h)
print('ok')
