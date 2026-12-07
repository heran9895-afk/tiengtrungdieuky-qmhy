#!/usr/bin/env python3
"""Sinh dot-<x>.jsonl từ bản soạn gọn dot-<x>.src (chỉ chữ Hán + nghĩa; pinyin tự sinh).

Định dạng .src (mỗi từ một khối):
  @79-1121 | nghia=... | hv=... | gc=...     (nghia / hv / gc tuỳ chọn)
  cum: 分泌物; 分泌胃液                         (bỏ dòng này nếu từ không làm cụm)
  c: câu thứ nhất。 || nghĩa tiếng Việt
  c: câu thứ hai。 || nghĩa tiếng Việt
Pinyin viết tay (khi máy đoán sai chữ đa âm): thêm sau nghĩa '|| pinyin'.
Cột Đọc để trống (giọng Sulafat thu sau, cô chốt 08/12/2026).

  python3 tools/kho79/sinh.py dot-h          # ghi tools/kho79/dot-h.jsonl
  python3 tools/kho79/sinh.py dot-h --da-am  # in câu có chữ đa âm để rà
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from pypinyin import pinyin, Style, load_phrases_dict
import jieba
jieba.setLogLevel(60)

THU = os.path.dirname(os.path.abspath(__file__))
GOC = os.path.dirname(os.path.dirname(THU))
HAN = re.compile(r'[㐀-鿿]')
DAU = {'，': ',', '。': '.', '！': '!', '？': '?', '、': ',', '；': ';', '：': ':', '“': '"', '”': '"', '…': '…', '—': '—', '（': '(', '）': ')', '《': '«', '》': '»'}
DA_AM = set('还得长重行着地为乐好便发只数调相省种将和系教看干处假背当倒中差冲传空难少应露曾藏薄模参降奇朝结扎的了划曲转更尽缝场觉卷片磨切铺')
# cụm pinyin hay bị máy đoán sai -> sửa
SUA = {
    '一个': 'yí ge', '这个': 'zhège', '那个': 'nàge', '哪个': 'nǎge', 
    '还是': 'háishi', '觉得': 'juéde', '东西': 'dōngxi', '朋友': 'péngyou', '时候': 'shíhou',
    '地方': 'dìfang', '事情': 'shìqing', '休息': 'xiūxi', '认识': 'rènshi', '喜欢': 'xǐhuan',
    '知道': 'zhīdào', '明白': 'míngbai', '清楚': 'qīngchu', '漂亮': 'piàoliang', '衣服': 'yīfu',
    '舒服': 'shūfu', '告诉': 'gàosu', '意思': 'yìsi', '先生': 'xiānsheng', '学生': 'xuésheng',
    '孩子': 'háizi', '已经': 'yǐjīng', '什么': 'shénme', '怎么': 'zěnme', '为了': 'wèile',
    '因为': 'yīnwèi', '为什么': 'wèi shénme', '成为': 'chéngwéi', '作为': 'zuòwéi', '认为': 'rènwéi',
    '妈妈': 'māma', '爸爸': 'bàba', '奶奶': 'nǎinai', '爷爷': 'yéye', '哥哥': 'gēge', '姐姐': 'jiějie',
    '弟弟': 'dìdi', '妹妹': 'mèimei', '姥姥': 'lǎolao', '叔叔': 'shūshu', '阿姨': 'āyí', '宝宝': 'bǎobao',
    '风筝': 'fēngzheng', '点心': 'diǎnxin', '都会': 'dōu huì', '的话': 'de huà', '地': 'de', '得': 'de',
    '月亮': 'yuèliang', '太阳': 'tàiyáng', '眼睛': 'yǎnjing', '耳朵': 'ěrduo', '头发': 'tóufa',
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


def sinh(s):
    toks = cat(s)
    words = []  # list of (han, [syllables]) or (punct,)
    for t in toks:
        if not t.strip(): continue
        if HAN.search(t):
            if t in SUA:
                words.append(['w', [SUA[t]]])
                continue
            # …地 (默默地, 认真地) -> tách, 地 = de
            if len(t) >= 2 and t[-1] == '地' and t not in _tu:
                words.append(['w', [x[0] for x in pinyin(t[:-1], style=Style.TONE)], t[:-1]])
                words.append(['w', ['de']])
                continue
            # V得 (摔得, 写得…) -> tách, 得 = de
            if len(t) == 2 and t[1] == '得' and t not in _tu:
                words.append(['w', [x[0] for x in pinyin(t[0], style=Style.TONE)], t[0]])
                words.append(['w', ['de']])
                continue
            if len(t) == 2 and t[0] in '这那哪每几两一各某' and t not in _tu:
                for c in t:
                    words.append(['w', [x[0] for x in pinyin(c, style=Style.TONE)], c])
                continue
            sy = [x[0] for x in pinyin(t, style=Style.TONE)]
            # 个 lượng từ nhẹ
            sy = ['ge' if (c == '个' and p == 'gè' and len(t) == 1) else p for c, p in zip(t, sy)]
            words.append(['w', sy, t])
        else:
            words.append(['p', ''.join(c if c in '“”' else DAU.get(c, c) for c in t)])
    # 个 sau số đếm / chỉ thị -> ge
    prevc = ''
    for w in words:
        if w[0] == 'w' and len(w) == 3:
            for k, c in enumerate(w[2]):
                pc = w[2][k - 1] if k > 0 else prevc
                if c == '个' and pc in SO_DEM and w[1][k] == 'gè':
                    w[1][k] = 'ge'
            prevc = w[2][-1]
        elif w[0] == 'w':
            prevc = ''
        else:
            prevc = ''
    # biến điệu 一 / 不 (theo âm tiết kế tiếp)
    flat = []
    for wi, w in enumerate(words):
        if w[0] == 'w' and len(w) == 3:
            for k, c in enumerate(w[2]): flat.append((wi, k, c))
    def syl(wi, k): return words[wi][1][k]
    for n, (wi, k, c) in enumerate(flat):
        if c not in '一不' or n + 1 >= len(flat): continue
        nwi, nk, _ = flat[n + 1]
        nt = tone_of(syl(nwi, nk))
        cur = syl(wi, k)
        if c == '不' and cur in ('bù',):
            words[wi][1][k] = 'bú' if nt == 4 else 'bù'
        if c == '一' and cur in ('yī',):
            # số đếm thứ tự (第一, 一月, 十一) giữ yī
            prev = flat[n - 1][2] if n > 0 else ''
            if (prev and prev in '第十') or words[wi][2] in ('一一', '统一', '唯一', '万一', '一月', '一号'):
                continue
            words[wi][1][k] = 'yí' if nt == 4 or (nt == 0 and syl(nwi, nk) == 'ge') else 'yì'
    out = ''
    t_open = [0]
    for w in words:
        if w[0] == 'p':
            p = w[1]
            for ch in p:
                if ch in ',.!?;:…':
                    out = out.rstrip() + ch + ' '
                elif ch == '“' or (ch == '"' and t_open[0] == 0):
                    out = (out if out.endswith(' ') or not out else out + ' ') + '"'
                    t_open[0] = 1
                elif ch == '”' or ch == '"':
                    out = out.rstrip() + '"' + ' '
                    t_open[0] = 0
                else:
                    out += ch
        else:
            sy = w[1]
            def noi_am(ds):
                t = ''
                for k, p in enumerate(ds):
                    if k > 0 and p and p[0] in 'aāáǎàeēéěèoōóǒò':
                        t += "'"
                    t += p
                return t
            txt = noi_am(sy)
            if len(w) == 3 and re.fullmatch(r'[㐀-鿿]{4}', w[2]) and w[2] not in _tu_khong_gach() and w[2] not in ('高尔夫球',):
                noi = '-' if w[2] in _tu else ' '
                txt = noi_am(sy[:2]) + noi + noi_am(sy[2:])
            if out and not out.endswith((' ', '(', '«')) and not (out.endswith('"') and t_open[0]):
                out += ' '
            out += txt
    out = re.sub(r'\s+([,.!?;:])', r'\1', out).strip()
    out = re.sub(r'\bge(rén|tǐ)\b', r'ge \1', out)
    # viết hoa đầu câu và sau . ! ?
    out = re.sub(r'(^|[.!?]"?\s+|[:,]\s*"|^")([a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])', lambda m: m.group(1) + m.group(2).upper(), out)
    return out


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
            out.append(cur)
        elif s.startswith('cum:'):
            for h in [x.strip() for x in s[4:].split(';') if x.strip()]:
                if '=' in h:
                    h, p_ = h.split('=', 1)
                    cur['cum'].append([h.strip(), p_.strip()])
                else:
                    cur['cum'].append([h, sinh(h)])
        elif s.startswith('c:'):
            parts = [x.strip() for x in s[2:].split('||')]
            han = parts[0]; nghia = parts[1] if len(parts) > 1 else ''
            py = parts[2] if len(parts) > 2 and parts[2] else sinh(han)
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
