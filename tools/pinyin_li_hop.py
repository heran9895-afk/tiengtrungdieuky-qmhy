#!/usr/bin/env python3
"""Phiên âm từ li hợp — quy tắc cô chốt 22/12/2026 (web, HSK 2.0, HSK 3.0):
  - Mục từ mới: giữ ∥ (chī∥fàn). Cụm từ và câu: viết LIỀN (chīfàn, zuòfàn, shàngkè).
  - Bị chen chữ thì tách: chīle fàn, shàngle yì jié kè, diǎnle diǎn tóu.
  - Cụm quen dùng không có mục riêng trong kho, cô chốt viết liền như 吃饭: danh sách LIEN_THEM.
  - Còn lại (打电话, 看电视…): động từ và tân ngữ viết tách.
Danh sách từ li hợp lấy từ trường Pinyin có ∥ trong data/tu-vung/cap-*.json.

  python3 tools/pinyin_li_hop.py kiem   # liệt kê chỗ còn viết tách
  python3 tools/pinyin_li_hop.py sua    # sửa thẳng (chỉ bỏ dấu cách, giữ nguyên định dạng tệp)
Chạy sau mỗi đợt soạn bài / soạn kho. Từ đồng âm (在一, 对他…, 数千名) được loại nhờ kiểm chữ Hán đứng gần."""
import glob, json, os, re, subprocess, sys
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHU = 'a-zA-ZāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüĀÁǍÀĒÉĚÈŌÓǑÒ'
AM = re.compile('[' + CHU + "·'’]+")
BO_QUA = ('tools/am_kho/',)          # nhật ký thu âm: giữ như lúc thu
LIEN_THEM = {'吃药': 'chī yào', '写字': 'xiě zì', '喝茶': 'hē chá', '喝酒': 'hē jiǔ', '洗手': 'xǐ shǒu',
             '坐船': 'zuò chuán', '开门': 'kāi mén', '做事': 'zuò shì'}   # cô chốt 22/12/2026
DUOI = ('.json', '.js', '.html', '.py', '.jsonl')

def li_hop():
    d = {}
    for f in glob.glob(os.path.join(GOC, 'data/tu-vung/cap-*.json')):
        for w in json.load(open(f, encoding='utf-8')):
            if '∥' in w['Pinyin']:
                a, b = w['Pinyin'].split('∥', 1)
                d.setdefault((a.lower(), b.lstrip('·').lower()), set()).add(w['Chữ Hán'])
    for han, py in LIEN_THEM.items(): d.setdefault(tuple(py.split()), set()).add(han)
    return d

def tim(t, LH):
    k = [(m.start(), m.end(), m.group()) for m in AM.finditer(t)]
    for i in range(len(k) - 1):
        x, y = k[i], k[i + 1]
        if t[x[1]:y[0]] != ' ': continue
        tu = LH.get((x[2].lower(), y[2].lstrip('·').lower()))
        if not tu: continue
        if i and t[k[i-1][1]:x[0]] == ' ' and k[i-1][2].lower() in (x[2].lower() + 'le', x[2].lower()): continue   # 点了点头
        if not any(w in t[max(0, x[0] - 350):y[1] + 200] for w in tu): continue                                      # đồng âm
        if re.search(r'Dì \S+ kè[：:][^"\n]*$', t[max(0, x[0] - 80):x[0]]): continue                                          # tên bài chép đúng như sách
        yield x, y

def main():
    sua = sys.argv[1:] == ['sua']; LH = li_hop(); tong = 0
    for f in subprocess.check_output(['git', 'ls-files'], text=True, cwd=GOC).split('\n'):
        if not f.endswith(DUOI) or f.startswith(BO_QUA) or f == 'tools/pinyin_li_hop.py': continue
        p = os.path.join(GOC, f); t = open(p, encoding='utf-8', newline='').read()
        ds = list(tim(t, LH))
        if not ds: continue
        tong += len(ds); print(len(ds), f, sorted({t[x[0]:y[1]].lower() for x, y in ds}))
        if sua:
            for x, y in reversed(ds): t = t[:x[1]] + t[y[0]:]
            open(p, 'w', encoding='utf-8', newline='').write(t)
    print('Đã sửa' if sua else 'Còn viết tách', tong)

if __name__ == '__main__': main()
