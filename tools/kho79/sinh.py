#!/usr/bin/env python3
"""Sinh dot-<x>.jsonl từ bản soạn gọn dot-<x>.src (chỉ chữ Hán + nghĩa; pinyin tự sinh).

Pinyin: py_cau.py (học lối tách từ từ các câu đã duyệt; đo: python3 tools/kho79/py_cau.py --thu).

Định dạng .src (mỗi từ một khối):
  @79-1121 | nghia=... | hv=... | py=... | tl=...   (tuỳ chọn; py/tl chỉ ghi khi sửa pinyin/từ loại từ mục)
  cum: 分泌物; 分泌胃液                         (bỏ dòng này nếu từ không làm cụm)
  c: câu thứ nhất。 || nghĩa tiếng Việt
  c: câu thứ hai。 || nghĩa tiếng Việt
Pinyin viết tay (khi máy đoán sai chữ đa âm): thêm sau nghĩa '|| pinyin' (máy giữ âm, tự tách từ);
'|| !pinyin' = giữ nguyên toàn bộ (cả tách từ, viết hoa). Cụm: 'cum: 中秋=!Zhōngqiū'.
Cột Đọc để trống (giọng Sulafat thu sau, cô chốt 08/12/2026).

  python3 tools/kho79/sinh.py dot-h          # ghi tools/kho79/dot-h.jsonl
  python3 tools/kho79/sinh.py dot-h --da-am  # in câu có chữ đa âm để rà
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from pypinyin import pinyin, Style, load_phrases_dict
import jieba
jieba.setLogLevel(60)

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
THU = os.path.dirname(os.path.abspath(__file__))
GOC = os.path.dirname(os.path.dirname(THU))
HAN = re.compile(r'[㐀-鿿]')
DAU = {'，': ',', '。': '.', '！': '!', '？': '?', '、': ',', '；': ';', '：': ':', '“': '"', '”': '"', '…': '…', '—': '—', '（': '(', '）': ')', '《': '«', '》': '»'}
DA_AM = set('还得长重行着地为乐好便发只数调相省种将和系教看干处假背当倒中差冲传空难少应露曾藏薄模参降奇朝结扎的了划曲转更尽缝场觉卷片磨切铺')
# cụm pinyin hay bị máy đoán sai -> sửa
SUA = {
    '一个': 'yí ge', '这个': 'zhè ge', '那个': 'nà ge', '哪个': 'nǎ ge', 
    '还是': 'háishi', '觉得': 'juéde', '东西': 'dōngxi', '朋友': 'péngyou', '时候': 'shíhou',
    '地方': 'dìfang', '事情': 'shìqing', '休息': 'xiūxi', '认识': 'rènshi', '喜欢': 'xǐhuan',
    '知道': 'zhī·dào', '明白': 'míngbai', '清楚': 'qīngchu', '漂亮': 'piàoliang', '衣服': 'yīfu',
    '舒服': 'shūfu', '告诉': 'gàosu', '意思': 'yìsi', '先生': 'xiānsheng', '学生': 'xué·shēng',
    '孩子': 'háizi', '已经': 'yǐjīng', '什么': 'shénme', '怎么': 'zěnme', '为了': 'wèile',
    '因为': 'yīn·wèi', '为什么': 'wèi shénme', '成为': 'chéngwéi', '作为': 'zuòwéi', '认为': 'rènwéi',
    '妈妈': 'māma', '爸爸': 'bàba', '奶奶': 'nǎinai', '爷爷': 'yéye', '哥哥': 'gēge', '姐姐': 'jiějie',
    '弟弟': 'dìdi', '妹妹': 'mèimei', '姥姥': 'lǎolao', '叔叔': 'shūshu', '阿姨': 'āyí', '宝宝': 'bǎobao',
    '风筝': 'fēngzheng', '点心': 'diǎnxin', '都会': 'dōu huì', '的话': 'de huà', '地': 'de', '得': 'de',
    '月亮': 'yuèliang', '太阳': 'tài·yáng', '眼睛': 'yǎnjing', '耳朵': 'ěrduo', '头发': 'tóufa',
    '简朴': 'jiǎnpǔ', '朴素': 'pǔsù', '纯朴': 'chúnpǔ', '朴实': 'pǔshí', '质朴': 'zhìpǔ',
    '一步一个脚印': 'yí bù yí ge jiǎoyìn', '你好': 'nǐ hǎo', '中国': 'Zhōngguó', '中华民族': 'Zhōnghuá Mínzú',
    '北京': 'Běijīng', '西安': "Xī'ān", '死海': 'Sǐhǎi', '上海': 'Shànghǎi', '长城': 'Chángchéng',
    '时间': 'shíjiān', '名字': 'míngzi', '桌子': 'zhuōzi', '椅子': 'yǐzi', '房子': 'fángzi',
}
SO_DEM = set('一二两三四五六七八九十几这那哪每各某整半')


def kho_tu():
    tu = set()
    for f in ['1', '2', '3', '4', '5', '6', '7-9']:
        for x in json.load(open(os.path.join(GOC, f'data/tu-vung/cap-{f}.json'), encoding='utf-8')):
            w = re.split(r'[｜|/（(]', x['Chữ Hán'])[0].strip()
            if w: tu.add(w)
    return tu


_tu = None


def cat(s):
    global _tu
    if _tu is None:
        _tu = kho_tu()
        for w in _tu: jieba.add_word(w, freq=100000)
    return list(jieba.cut(s))


TONE = {c: t for b, cs in {'a': 'āáǎà', 'e': 'ēéěè', 'i': 'īíǐì', 'o': 'ōóǒò', 'u': 'ūúǔù', 'ü': 'ǖǘǚǜ'}.items() for t, c in enumerate(cs, 1)}


def tone_of(sy):
    for ch in sy:
        if ch in TONE: return TONE[ch]
    return 0


def mark(sy, t):
    """đặt dấu thanh t vào âm tiết không dấu"""
    base = sy
    if t == 0: return base
    for v in ('a', 'e'):
        if v in base:
            i = base.index(v); break
    else:
        if 'ou' in base: i = base.index('o')
        else:
            idx = [k for k, c in enumerate(base) if c in 'aeiouü']
            i = idx[-1]
    marks = {'a': 'āáǎà', 'e': 'ēéěè', 'i': 'īíǐì', 'o': 'ōóǒò', 'u': 'ūúǔù', 'ü': 'ǖǘǚǜ'}
    return base[:i] + marks[base[i]][t - 1] + base[i + 1:]


def strip(sy):
    out = ''
    for ch in sy:
        if ch in TONE:
            b = [k for k, v in {'a': 'āáǎà', 'e': 'ēéěè', 'i': 'īíǐì', 'o': 'ōóǒò', 'u': 'ūúǔù', 'ü': 'ǖǘǚǜ'}.items() if ch in v][0]
            out += b
        else:
            out += ch
    return out


def py_tu(w):
    if w in SUA: return SUA[w].split(' ') if ' ' in SUA[w] and w not in ('一个', '为什么') else [SUA[w]]
    r = [x[0] for x in pinyin(w, style=Style.TONE)]
    return r


_muc = None


def muc(m):
    global _muc
    if _muc is None:
        _muc = {x['Mã']: x for x in json.load(open(os.path.join(GOC, 'data/tu-vung/cap-7-9.json'), encoding='utf-8'))}
    return _muc.get(m, {})


PY_SUA = {}   # mã -> pinyin từ mục đã sửa trong .src (py=...)


def sinh(s, hoa_dau=True, m=None):
    """pinyin câu theo lối tách từ của kho (xem py_cau.py); m = mã từ mục đang soạn"""
    from py_cau import sinh_py
    x = muc(m) if m else {}
    return sinh_py(s, hoa_dau, x.get('Chữ Hán'), PY_SUA.get(m) or x.get('Pinyin'))


def _tu_khong_gach():
    return {'中华民族', '社会主义', '人民群众', '服务中心'}


def doc_src(ten):
    p = os.path.join(THU, ten + '.src')
    L = [l.rstrip('\n') for l in open(p, encoding='utf-8')]
    out = []; cur = None
    for l in L:
        s = l.strip()
        if not s or s.startswith('//'): continue
        if s.startswith('@'):
            parts = [x.strip() for x in s[1:].split('|')]
            cur = {'m': parts[0]}
            for kv in parts[1:]:
                k, v = kv.split('=', 1); cur[k.strip()] = v.strip()
            cur['cum'] = []; cur['c'] = []
            if cur.get('py'): PY_SUA[cur['m']] = cur['py']
            out.append(cur)
        elif s.startswith('cum:'):
            for h in [x.strip() for x in s[4:].split(';') if x.strip()]:
                if '=' in h:
                    h, p_ = h.split('=', 1)
                    from py_cau import tron
                    h = h.strip()
                    if p_.strip().startswith('!'):
                        cur['cum'].append([h, p_.strip()[1:].strip()]); continue
                    may = sinh(h, hoa_dau=False, m=cur['m'])
                    p_ = tron(h, may, p_.strip())
                    if may[:1].islower() and p_[:1].isupper(): p_ = p_[:1].lower() + p_[1:]
                    cur['cum'].append([h, p_])
                else:
                    cur['cum'].append([h, sinh(h, hoa_dau=False, m=cur['m'])])
        elif s.startswith('c:'):
            parts = [x.strip() for x in s[2:].split('||')]
            han = parts[0]; nghia = parts[1] if len(parts) > 1 else ''
            py = sinh(han, m=cur['m'])
            if len(parts) > 2 and parts[2].startswith('!'):
                py = parts[2][1:].strip()        # '!' = giữ nguyên pinyin viết tay (cả cách tách từ)
            elif len(parts) > 2 and parts[2]:
                from py_cau import tron
                py = tron(han, py, parts[2])   # giữ âm người soạn chọn, tách từ theo máy
            cur['c'].append([han, py, nghia, ''])
    for e in out:
        if not e['cum']: e.pop('cum')
    return out


if __name__ == '__main__':
    ten = sys.argv[1]
    D = doc_src(ten)
    if '--da-am' in sys.argv:
        for e in D:
            for h, p, *_ in e['c'] + [[a, b] for a, b in e.get('cum', [])]:
                if set(h) & DA_AM:
                    print(e['m'], h, '|', p)
        sys.exit()
    with open(os.path.join(THU, ten + '.jsonl'), 'w', encoding='utf-8') as f:
        for e in D:
            f.write(json.dumps(e, ensure_ascii=False) + '\n')
    print('ghi', len(D), 'từ')
