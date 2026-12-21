#!/usr/bin/env python3
"""Phiên âm động từ + tân ngữ (V+O) — quy tắc cô chốt 22/12/2026 (web, HSK 2.0, HSK 3.0):
  - Mục từ mới: giữ đúng như chuẩn trong kho (chī∥fàn, shàng∥kè).
  - Trong cụm từ và câu: V+O TÁCH HẾT (chī fàn, zuò fàn, shàng kè, kàn shū, hē chá, dǎ diànhuà).
  - Động từ + bổ ngữ (看见, 打开, 起来…) không phải V+O: viết liền như kho (GIU_LIEN).
Từ có ∥ lấy từ trường Pinyin trong data/tu-vung/cap-*.json; cụm V+O hay gặp ngoài kho: THEM.

  python3 tools/pinyin_li_hop.py kiem   # liệt kê chỗ còn viết liền
  python3 tools/pinyin_li_hop.py sua    # sửa thẳng (chỉ thêm dấu cách, giữ nguyên định dạng tệp)
Chạy sau mỗi đợt soạn bài / soạn kho. Từ đồng âm (登录 – 登陆, 出示 – 出事…) được loại bằng cách khớp với câu chữ Hán."""
import glob, json, os, re, subprocess, sys, unicodedata
from functools import lru_cache
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHU = 'a-zA-ZāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüĀÁǍÀĒÉĚÈŌÓǑÒ'
AM = re.compile(f"[{CHU}·]+(?:['’][{CHU}·]+)*")
HAN = re.compile('[\u3400-\u9fff]')
BO_QUA = ('tools/am_kho/', 'data/tu-vung/chem/')   # nhật ký thu âm; dữ liệu trò chơi lấy từ mục từ
DUOI = ('.json', '.js', '.html', '.py', '.jsonl')
# Có ∥ nhưng không phải V+O: động từ + bổ ngữ / xu hướng, vài từ cấu tạo khác, và 出口 (danh từ: lối ra)
GIU_LIEN = set('''赶上 出来 出去 打开 得到 回来 回去 进来 进去 看见 起来 听见 摆平 打倒 打通 豁出去 看中 推翻 忘掉 越过
  值得 收回 提醒 抓紧 达到 打破 上来 上去 下来 下去 推动 展开 离开 碰见 提高 完成 站住 落后 领先
  心慌 心酸 多心 害怕 会诊 照办 登记
  出口'''.split())
THEM = {'做事': 'zuò shì', '喝茶': 'hē chá', '喝酒': 'hē jiǔ', '吃药': 'chī yào', '写字': 'xiě zì', '洗手': 'xǐ shǒu', '坐船': 'zuò chuán',
        '开门': 'kāi mén', '关门': 'guān mén', '做人': 'zuò rén', '做菜': 'zuò cài', '炒菜': 'chǎo cài', '种菜': 'zhòng cài', '种花': 'zhòng huā',
        '种草': 'zhòng cǎo', '植树': 'zhí shù', '写信': 'xiě xìn', '写诗': 'xiě shī', '画画': 'huà huà', '打字': 'dǎ zì', '打鱼': 'dǎ yú', '捕鱼': 'bǔ yú',
        '扫地': 'sǎo dì', '浇水': 'jiāo shuǐ', '借钱': 'jiè qián', '花钱': 'huā qián', '开店': 'kāi diàn', '教书': 'jiāo shū', '用药': 'yòng yào',
        '用电': 'yòng diàn', '养病': 'yǎng bìng', '养猪': 'yǎng zhū', '养蜂': 'yǎng fēng', '看门': 'kān mén', '送货': 'sòng huò', '卸货': 'xiè huò',
        '救人': 'jiù rén', '献花': 'xiàn huā', '挥手': 'huī shǒu', '拍手': 'pāi shǒu', '进门': 'jìn mén', '进山': 'jìn shān', '上山': 'shàng shān',
        '上岸': "shàng àn", '上路': 'shàng lù', '上坟': 'shàng fén', '返乡': 'fǎn xiāng', '逛街': 'guàng jiē', '饮酒': 'yǐn jiǔ', '赏月': 'shǎng yuè',
        '砍柴': 'kǎn chái', '漏水': 'lòu shuǐ', '晕船': 'yùn chuán', '挨饿': "ái è", '放炮': 'fàng pào', '插话': 'chā huà', '踢球': 'tī qiú',
        '作证': 'zuò zhèng', '聊天': 'liáo tiān', '没事': 'méi shì', '干活': 'gàn huó'}

def tu_vo():
    d = {}
    for f in glob.glob(os.path.join(GOC, 'data/tu-vung/cap-*.json')):
        for w in json.load(open(f, encoding='utf-8')):
            if '∥' in w['Pinyin'] and w['Chữ Hán'] not in GIU_LIEN:
                a, b = w['Pinyin'].lower().split('∥', 1); d.setdefault(a + b, {})[w['Chữ Hán']] = len(a)
    for h, p in THEM.items(): a, b = p.split(); d.setdefault(a + b, {})[h] = len(a)
    return d

def tron(s):   # bỏ thanh, bỏ mọi thứ không phải chữ cái; ü giữ thành v
    s = unicodedata.normalize('NFD', s.lower()).replace('u\u0308', 'v')
    return re.sub('[^a-z]', '', s)
@lru_cache(None)
def am_chu(c):
    from pypinyin import pinyin, Style
    return {tron(x) for x in pinyin(c, style=Style.TONE, heteronym=True)[0]} | ({'r'} if c == '儿' else set()) | ({'yao'} if c == '一' else set())
@lru_cache(200000)
def khop(han, py):   # chuỗi chữ Hán đọc đúng thành chuỗi pinyin? trả về vị trí chữ -> vị trí chữ cái
    L = tron(py); st = {0: ()}
    for c in HAN.findall(han):
        st = {p + len(a): v + (p,) for p, v in st.items() for a in am_chu(c) if L.startswith(a, p)}
        if not st: return None
    return st.get(len(L))

def tim(t, VO, py_file):
    ngan = re.compile(r'\\n|["|\n]' + (r"|(?<![a-zA-Zà-ǿ])'|'(?![a-zA-Zà-ǿ])" if py_file else ''))
    doan, v = [], 0
    for m in ngan.finditer(t): doan.append((v, m.start())); v = m.end()
    doan.append((v, len(t))); gan = []
    for a, b in doan:
        s = t[a:b]
        if HAN.search(s): gan = ([s] + gan)[:4]
        if re.search(r'"Pinyin":\s*"$', t[max(0, a - 14):a]): continue      # mục từ: giữ như chuẩn
        if re.search(r'D[ìi] \S+ kè[：:]', s): continue                       # tên bài: chép đúng như sách
        for m in AM.finditer(s):
            k = re.sub("[·'’]", '', m.group()).lower()
            if k not in VO: continue
            if s[max(0, m.start() - 1):m.start()] in ('-', '∥') or s[m.end():m.end() + 1] in ('-', '∥'): continue     # thành ngữ có gạch nối
            tu = VO[k]; dung = None
            if not HAN.search(s):
                ss, lech = re.sub(r'^\s*[AB][：:]', '', s), 0
                truoc = len(tron(re.sub(r'^\s*[AB][：:]', '', s[:m.start()])))
                for h in gan:
                    h2 = re.sub(r'^\s*[AB][：:]', '', h); pos = khop(h2, ss)
                    if pos is None: continue
                    hs = ''.join(HAN.findall(h2)); i = pos.index(truoc) if truoc in pos else -1
                    dung = next((w for w in tu if i >= 0 and hs.startswith(w, i)), ''); break
            if dung is None:      # không khớp nguyên câu được (ô trống, chữ số, văn giải thích): dò chữ Hán đứng gần
                sat = ''.join(HAN.findall(s[:m.start()]))[-24:]                     # chữ Hán ngay trước, cùng đoạn
                dung = next((w for w in tu if (w in sat if sat else any(w in h for h in gan[:3]) or w in t[a:b + 120])), '')
            if not dung: yield None, m.group(), s, gan[:1]; continue
            n = tu[dung]; g = m.group(); i = c = 0
            while c < n: c += g[i] not in "·'’"; i += 1
            while g[i] in "·'’": i += 1
            yield (a + m.start() + i, g[i - 1] in "'’"), dung, s, gan[:1]

def main():
    sua = sys.argv[1:] == ['sua']; VO = tu_vo(); tong = 0
    for f in subprocess.check_output(['git', 'ls-files'], text=True, cwd=GOC).split('\n'):
        if not f.endswith(DUOI) or f.startswith(BO_QUA) or f == 'tools/pinyin_li_hop.py': continue
        p = os.path.join(GOC, f); t = open(p, encoding='utf-8', newline='').read()
        ds = [x for x in tim(t, VO, f.endswith('.py')) if x[0]]
        if not ds: continue
        tong += len(ds); print(len(ds), f, sorted({x[1] for x in ds})[:12])
        if sua:
            for (i, nhay), *_ in reversed(ds): t = t[:i - nhay] + ' ' + t[i:]
            open(p, 'w', encoding='utf-8', newline='').write(t)
    print('Đã sửa' if sua else 'Còn viết liền', tong)

if __name__ == '__main__': main()
