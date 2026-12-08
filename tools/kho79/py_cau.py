#!/usr/bin/env python3
"""Sinh pinyin câu theo đúng lối tách từ của kho (Hán ngữ bính âm chính từ pháp + quy ước của kho).

Cách làm:
  1. Học "từ điển cụm" từ các câu đã duyệt (HSK 1–6 và HSK 7–9 trước 79-1121): căn từng từ pinyin
     với chữ Hán tương ứng -> biết kho tách / nối thế nào, thanh nhẹ ở đâu, chỗ nào dùng dấu ·.
  2. Bổ sung từ mục của kho (pinyin từ mục, bỏ ∥).
  3. Tách câu mới bằng quy hoạch động (ưu tiên cụm đã gặp nhiều), rồi áp luật:
     了/着/们 nối vào từ trước (了 cuối câu tách riêng), 一/不 biến điệu, 不 thanh nhẹ trong bổ ngữ khả năng.

  from py_cau import sinh_py          # sinh_py('句子。') -> 'Jùzi.'
  python3 tools/kho79/py_cau.py --thu  # đo độ khớp trên 20% câu đã duyệt (không dùng để học)
"""
import json, math, os, re, sys, collections, random
from pypinyin import pinyin, Style
from pypinyin.constants import PHRASES_DICT
import warnings; warnings.filterwarnings('ignore')
import jieba, jieba.posseg as pseg
jieba.setLogLevel(60)

THU = os.path.dirname(os.path.abspath(__file__))
GOC = os.path.dirname(os.path.dirname(THU))
HAN = re.compile(r'[㐀-鿿]')
DAU = {'，': ',', '。': '.', '！': '!', '？': '?', '、': ',', '；': ';', '：': ':', '…': '…', '—': '—',
       '（': '(', '）': ')', '《': '«', '》': '»', '“': '“', '”': '”', '‘': "'", '’': "'"}
MARK = {'a': 'āáǎà', 'e': 'ēéěè', 'i': 'īíǐì', 'o': 'ōóǒò', 'u': 'ūúǔù', 'ü': 'ǖǘǚǜ'}
BO = {c: b for b, cs in MARK.items() for c in cs}
TONE = {c: t for b, cs in MARK.items() for t, c in enumerate(cs, 1)}
HAU_TO = {'了': 'le', '着': 'zhe', '们': 'men'}
BO_NGU = set('懂到了起完见清开动住下上出过来去好够着成通透掉走进回')
CO_DINH = {'简朴': 'jiǎnpǔ', '朴素': 'pǔsù', '纯朴': 'chúnpǔ', '朴实': 'pǔshí', '质朴': 'zhìpǔ', '古朴': 'gǔpǔ',
           '说教': 'shuōjiào', '都会': 'dōu huì', '之一': 'zhī yī', '局长': 'júzhǎng', '校长': 'xiàozhǎng',
           '部长': 'bùzhǎng', '市长': 'shìzhǎng', '省长': 'shěngzhǎng', '县长': 'xiànzhǎng', '班长': 'bānzhǎng',
           '队长': 'duìzhǎng', '家长': 'jiāzhǎng', '院长': 'yuànzhǎng', '厂长': 'chǎngzhǎng', '村长': 'cūnzhǎng',
           '死海': 'Sǐhǎi', '外长': 'wàizhǎng', '他人': 'tārén', '入行': 'rùháng', '往上': 'wǎng shàng', '小明': 'Xiǎo Míng', '江南': 'Jiāngnán', '情人节': 'Qíngrén Jié', '成都': 'Chéngdū', '中秋节': 'Zhōngqiū Jié', '牛顿': 'Niúdùn', '黄河': 'Huáng Hé', '长江': 'Cháng Jiāng', '观音': 'Guānyīn', '卡住': 'qiǎzhù', '心地': 'xīndì', '地处': 'dìchǔ', '中肯': 'zhòngkěn', '颇': 'pō', '颇为': 'pōwéi', '还钱': 'huán qián', '变得': 'biàn de', '随地': 'suídì', '发展中国家': 'fāzhǎnzhōng guójiā', '北京': 'Běijīng', '上海': 'Shànghǎi', '西安': "Xī'ān", '长城': 'Chángchéng',
           '组长': 'zǔzhǎng', '科长': 'kēzhǎng', '处长': 'chùzhǎng', '所长': 'suǒzhǎng', '站长': 'zhànzhǎng'}
# từ 2 chữ kho chưa có (围观, 拱手, 乌龟): lấy từ điển jieba, trừ kiểu định ngữ + danh từ mà kho viết tách
TD_W, TD_F, TD_TAG, TD_LE = 0.3, 50, ('n', 'v', 'a'), 40
TD_TRU = set('小大老新旧好多少各每这那太很最不没回用扫买家一两几上下里外前后中内高低长短')
TN_CHU = set('得胜为相落冲乐')   # chữ đa âm đọc theo thành ngữ (适得其反 dé, 美不胜收 shèng)
TRO = {'吗', '呢', '吧', '啊', '呀', '啦', '嘛'}
KHONG_V = set('我你他她它也都还就才又再很太最更并要会能可想说是这那谁已真也个的地得在把被给对和跟从向')
HAU_TO2 = {'炎': 'yán', '力': 'lì', '期': 'qī', '师': 'shī', '仪': 'yí', '团': 'tuán', '员': 'yuán', '化': 'huà', '性': 'xìng', '者': 'zhě', '率': 'lǜ', '式': 'shì'}
KET_QUA = set('到完见住掉懂错满透')
HET = '79-1121'          # các mã 7–9 từ đây trở đi do máy sinh pinyin -> không dùng để học


def bo_tach(p):
    """bỏ dấu ∥ của từ ly hợp, thêm ' khi âm sau mở đầu bằng a/o/e"""
    p = p.replace('//', '∥')
    return re.sub(r'∥(?=[aāáǎàoōóǒòeēéěè])', "'", p).replace('∥', '')


def khong_dau(s):
    s = s.lower().replace('·', '').replace('-', '').replace("'", '').replace('’', '')
    return ''.join(BO.get(c, c) for c in s).replace('v', 'ü')


def thanh(sy):
    for c in sy:
        if c in TONE: return TONE[c]
    return 0


def doc_chu(c):
    r = {x.replace('v', 'ü') for x in pinyin(c, style=Style.NORMAL, heteronym=True)[0]}
    if c == '儿': r.add('r')
    return r


_cache = {}


def doc(c):
    if c not in _cache: _cache[c] = doc_chu(c)
    return _cache[c]


def can(chars, toks):
    """căn danh sách chữ Hán với danh sách từ pinyin; trả về list số chữ mỗi từ, hoặc None"""
    N, T = len(chars), len(toks)
    keys = [khong_dau(t) for t in toks]
    memo = {}

    def an(ci, s):  # các cách ăn trọn chuỗi s bắt đầu từ chữ ci -> list số chữ
        if not s: return [0]
        if ci >= N: return []
        out = []
        for r in doc(chars[ci]):
            if r and s.startswith(r):
                out += [1 + k for k in an(ci + 1, s[len(r):])]
        return out

    def go(ci, ti):
        if ti == T: return [] if ci == N else None
        key = (ci, ti)
        if key in memo: return memo[key]
        res = None
        for k in sorted(set(an(ci, keys[ti])), reverse=True):
            if k == 0: continue
            nxt = go(ci + k, ti + 1)
            if nxt is not None:
                res = [k] + nxt; break
        memo[key] = res
        return res

    return go(0, 0)


def tach_py(p):
    """từ pinyin của câu -> list (từ, đầu_câu?)"""
    out = []
    dau = True
    for m in re.finditer(r"[A-Za-zÀ-ɏǖǘǚǜüÜ·'’\-]+|[.!?]|[,;:…—()«»\"“”]", p):
        t = m.group(0)
        if t in '.!?':
            dau = True; continue
        if not re.match(r'[A-Za-zÀ-ɏǖǘǚǜüÜ]', t):
            if t in '"“': dau = True if out == [] or dau else dau
            continue
        t = t.strip("-'’")
        if t: out.append((t, dau)); dau = False
    return out


def kho_tu():
    tu = {}
    for f in ['1', '2', '3', '4', '5', '6', '7-9']:
        for x in json.load(open(os.path.join(GOC, f'data/tu-vung/cap-{f}.json'), encoding='utf-8')):
            w = re.split(r'[｜|/（(]', x['Chữ Hán'])[0].strip()
            p = bo_tach((x.get('Pinyin') or '').replace('//', '∥').split('/')[0].strip())
            if w and p and HAN.fullmatch(w[0]) and all(HAN.match(c) for c in w):
                tu.setdefault(w, p)
    return tu


def cau_da_duyet():
    out = []
    for f in ['1', '2', '3', '4', '5', '6', '7-9']:
        for r in json.load(open(os.path.join(GOC, f'data/tu-vung/cap-{f}.json'), encoding='utf-8')):
            if f == '7-9' and r['Mã'] >= HET: continue
            for k in ('1', '2', '3'):
                h, p = r.get('Câu ' + k), r.get('Pinyin câu ' + k)
                if h and p: out.append((h, p))
    return out


def am_tung_chu(word, chars):
    """tách một từ pinyin thành âm tiết ứng với từng chữ (giữ dấu thanh); None nếu không khớp"""
    w = word.replace('·', '').replace('-', '').replace("'", '').replace('’', '')
    k = ''.join(BO.get(c, c) for c in w.lower()).replace('v', 'ü')

    def go(i, pos):
        if i == len(chars): return [] if pos == len(k) else None
        for r in sorted(doc(chars[i]), key=len, reverse=True):
            if r and k.startswith(r, pos):
                rest = go(i + 1, pos + len(r))
                if rest is not None: return [w[pos:pos + len(r)]] + rest
        return None
    return go(0, 0)


def am_cau(han, py):
    """list âm tiết theo từng chữ Hán của câu (theo pinyin py); None nếu không căn được"""
    chars = [c for c in han if HAN.match(c)]
    toks = [t for t, _ in tach_py(py)]
    ks = can(chars, toks)
    if ks is None: return None
    out = []; i = 0
    for t, n in zip(toks, ks):
        a = am_tung_chu(t, chars[i:i + n])
        if a is None: return None
        out += a; i += n
    return out


class Bo:
    def __init__(self, cau=None):
        self.lex = collections.defaultdict(collections.Counter)  # cụm chữ -> Counter(dạng pinyin)
        self.hoa_dem = collections.Counter()                      # cụm giữa câu: +1 viết hoa, -1 viết thường
        self.kho = kho_tu()
        self.tach_dem = collections.Counter()   # chuỗi chữ từng bị kho viết TÁCH qua ranh giới từ
        self._ranh = []
        for h, p in (cau if cau is not None else cau_da_duyet()):
            self.hoc(h, p)
        for chars, ks in self._ranh:
            bien = [0]
            for k in ks: bien.append(bien[-1] + k)
            for a in range(len(bien)):
                for b in range(a + 2, min(a + 5, len(bien))):
                    w = ''.join(chars[bien[a]:bien[b]])
                    if w in self.lex or w in self.kho: self.tach_dem[w] += 1
        del self._ranh
        self.N = sum(sum(c.values()) for c in self.lex.values())
        self.uu = {}   # từ đang soạn (từ mục) -> pinyin từ mục, ưu tiên tuyệt đối
        self.hoa = {w for w, v in self.hoa_dem.items() if v > 0 and len(w) > 1}

    def hoc(self, h, p):
        if re.search(r'[0-9A-Za-z％%]', h): return
        chars = [c for c in h if HAN.match(c)]
        toks = tach_py(p)
        ks = can(chars, [t for t, _ in toks])
        if ks is None: return
        self._ranh.append((chars, ks))
        i = 0
        for (t, dau), k in zip(toks, ks):
            w = ''.join(chars[i:i + k]); i += k
            if not dau:
                self.hoa_dem[w] += 1 if t[0].isupper() else -1
            if t[0].isupper():
                t = t[0].lower() + t[1:]
            # tách hậu tố 了/着/们 dính sau để luật tự nối lại
            if len(w) > 1 and w[-1] in HAU_TO and t.endswith(HAU_TO[w[-1]]) and w not in self.kho:
                self.lex[w[:-1]][t[:-len(HAU_TO[w[-1]])]] += 1
                self.lex[w[-1]][HAU_TO[w[-1]]] += 1
            else:
                self.lex[w][t] += 1

    # ---------- tách câu ----------
    def ung_vien(self, s, i):
        for k in range(min(8, len(s) - i), 0, -1):
            w = s[i:i + k]
            n = sum(self.lex[w].values()) if w in self.lex else 0
            t = self.tach_dem.get(w, 0) if k > 1 else 0
            if w in self.uu:
                yield w, 5000
            elif w in CO_DINH and k > 1:
                yield w, max(n, 5)
            elif n:
                yield w, n * (n / (n + t)) ** 2 if t else n
            elif w in self.kho:
                yield w, 0.6 if not t else 0.6 / (1 + t) ** 2
            elif 2 <= k <= 4 and not t and not (w[0] in '不没一' and k == 2) and self.tu_dien(w):
                yield w, TD_W
            elif k == 1:
                yield w, 0.05

    def tach(self, s):
        """s: chuỗi chữ Hán liền -> list cụm"""
        n = len(s)
        best = [(-1e18, None)] * (n + 1)
        best[0] = (0.0, None)
        tot = self.N + 1
        for i in range(n):
            if best[i][0] < -1e17: continue
            for w, c in self.ung_vien(s, i):
                sc = best[i][0] + math.log(c / tot) - 2.0
                j = i + len(w)
                if sc > best[j][0]: best[j] = (sc, (i, w))
        out = []; j = n
        while j > 0:
            i, w = best[j][1]; out.append(w); j = i
        return out[::-1]

    def dang(self, w):
        if w in self.uu:
            return self.uu[w]
        if len(w) == 1 and w in getattr(self, 'mot', {}):
            return self.mot[w]
        if w in CO_DINH:
            return CO_DINH[w]
        if w in self.lex and self.lex[w]:
            return self.lex[w].most_common(1)[0][0]
        if w in self.uu:
            return self.uu[w]
        if w in self.kho:
            return self.kho[w]
        sy = [x[0] for x in pinyin(w, style=Style.TONE)]
        if len(w) == 4 and pseg.dt.word_tag_tab.get(w, '')[:1] in ('l', 'i'):
            return Bo.ghep(sy[:2]) + '-' + Bo.ghep(sy[2:])
        return Bo.ghep(sy)

    @staticmethod
    def ghep(sy):
        t = sy[0]
        for x in sy[1:]:
            t += ("'" if x[0] in 'aāáǎàeēéěèoōóǒò' else '') + x
        return t

    # ---------- sinh ----------
    def sinh(self, cau, hoa_dau=True):
        # chia đoạn chữ Hán / dấu câu
        doan = re.findall(r'[㐀-鿿]+|[^㐀-鿿]', cau)
        tag = []
        self.jb = set()   # (vị trí, từ) theo cách tách của jieba
        self.jb_tn = {}   # vị trí -> thành ngữ 4 chữ theo jieba
        for w, f in pseg.cut(cau):
            self.jb.add((len(tag), w))
            if len(w) == 4 and f == 'i' and HAN.fullmatch(w[0]) and not all(sum(self.lex[x].values()) > 3 if x in self.lex else x in self.kho for x in (w[:2], w[2:])): self.jb_tn[len(tag)] = w
            tag += [f] * len(w)
        toks = []  # [loai, chu, pinyin, vị trí đầu]
        pos = 0
        for d in doan:
            if HAN.match(d):
                for w in self.tach(d):
                    toks.append(['w', w, self.dang(w), pos]); pos += len(w)
            else:
                if d.strip(): toks.append(['p', d, DAU.get(d, d), pos])
                pos += len(d)
        self.ngu_canh(toks)
        self.thanh_ngu(toks)
        self.tag = lambda t: tag[t[3]] if 0 <= t[3] < len(tag) else ''
        self.tag_cuoi = lambda t: tag[t[3] + len(t[1]) - 1] if t[3] + len(t[1]) - 1 < len(tag) else ''
        self.lay(toks)
        self.luat(toks)
        return self.noi(toks, hoa_dau)

    def luat(self, toks):
        W = lambda k: 0 <= k < len(toks) and toks[k][0] == 'w'
        laV = lambda t: self.tag_cuoi(t).startswith('v') and t[1] not in ('了', '着', '过', '的', '得', '地', '是', '不', '没', '一')
        laDanh = lambda t: self.tag_cuoi(t)[:1] in ('n', 's', 'f')
        for k, t in enumerate(toks):
            if t[0] != 'w': continue
            w = t[1]
            # V + 不C (một token) -> V bu C
            if len(w) == 2 and w[0] == '不' and w[1] in BO_NGU and W(k - 1) and len(toks[k - 1][1]) == 1 and laV(toks[k - 1]):
                t[1] = '不'; t[2] = 'bu'; t.append('khoa')
                toks.insert(k + 1, ['w', w[1], self.dang(w[1]) if w[1] != '了' else 'liǎo', t[3] + 1, 'khoa'])
                continue
            # số + 多X (五千多元) -> 多 | X
            if len(w) == 2 and w[0] == '多' and W(k - 1) and toks[k - 1][1][-1] in '十百千万亿两几' :
                t[1] = '多'; t[2] = 'duō'
                toks.insert(k + 1, ['w', w[1], self.dang(w[1]), t[3] + 1])
                continue
            # 个人 (cá nhân) khi trước nó không phải số / chỉ thị
            if w == '个' and W(k + 1) and toks[k + 1][1] == '人' and not (W(k - 1) and toks[k - 1][1][-1] in '一二三四五六七八九十两几每这那哪各整半百千万多'):
                t[1] = '个人'; t[2] = 'gèrén'; del toks[k + 1]
                continue
            # A不A / A一A
            if w in '不一' and W(k - 1) and W(k + 1) and toks[k - 1][1] == toks[k + 1][1] and len(toks[k - 1][1]) == 1:
                t[2] = 'bu' if w == '不' else 'yi'; t.append('khoa')
            # V不了 -> bu liǎo
            elif w == '了' and W(k - 1) and toks[k - 1][1] == '不' and W(k - 2):
                t[2] = 'liǎo'; toks[k - 1][2] = 'bu'; toks[k - 1].append('khoa'); t.append('khoa')
            elif w == '过' and W(k - 1) and laV(toks[k - 1]) and not (W(k + 1) and toks[k + 1][1][0] in '来去'):
                t[2] = 'guo'; t.append('noi')
            elif w == '上' and W(k - 1):
                a = toks[k - 1]
                if laV(a) and len(a[1]) == 1: t[2] = 'shang'; t.append('noi')
                elif W(k + 1) and toks[k + 1][1][0] in '百千万十几一两二三四五六七八九':
                    t[2] = 'shàng'
                elif (a[1] in KHONG_V or a[1][-1] in '年天要想该去来马了' or self.tag_cuoi(a)[:1] in ('r', 'd', 't')) and W(k + 1) and toks[k + 1][1] not in TRO:
                    t[2] = 'shàng'
                else: t[2] = 'shang'
            elif w == '下' and W(k - 1) and laV(toks[k - 1]) and len(toks[k - 1][1]) == 1:
                t.append('noi')
            elif w == '地':
                a = toks[k - 1] if W(k - 1) else None
                nx = toks[k + 1][1] if W(k + 1) else ''
                if not a or not nx or nx[:1] in '里上下方面区球图点址位' or a[1][-1] in '把在的块片亩这那此从到两各本外当异原满遍随' or a[1] in ('土', '耕', '种'):
                    t[2] = 'dì'
                else:
                    t[2] = 'de'
            elif w == '为' and ((W(k - 1) and toks[k - 1][1][-1] in '成作称认视选改分变化转结纳定列命誉评名以划译聘升颇封') or
                               (any(x[1] == '以' for x in toks[max(0, k - 6):k]) and not (W(k + 1) and toks[k + 1][1] in ('了', '什么'))) or
                               (W(k + 1) and toks[k + 1][1] in ('官', '人', '首', '主', '止'))):
                t[2] = 'wéi'
            elif w == '数' and W(k + 1) and toks[k + 1][1][:1] in '月年日天十百千万':
                t[2] = 'shù'
            elif w == '还' and ((W(k + 1) and toks[k + 1][1][:1] in '钱书款债给清') or (W(k - 1) and toks[k - 1][1] in ('不', '没', '要', '归', '偿') and not W(k + 1))):
                t[2] = 'huán'
            elif w == '长' and ((W(k + 1) and toks[k + 1][1][0] in '得大成出身高胖满着' and not (W(k - 1) and toks[k - 1][1][-1] in '太很最更真多好么')) or (W(k - 1) and toks[k - 1][1][-1] in '局校部市省县科院组班队家处厂所站社团州镇村')):
                t[2] = 'zhǎng'
            elif w == '假' and not ((W(k - 1) and toks[k - 1][1][-1] in '请放休度寒暑病事婚产') or (W(k + 1) and toks[k + 1][1][0] in '期日条')):
                t[2] = 'jiǎ'
            elif w == '数' and W(k - 1) and toks[k - 1][1][-1] in '半多少总人次岁分页字位度参无个倍系函整奇偶':
                t[2] = 'shù'
            elif w == '量':
                nx = toks[k + 1][1] if W(k + 1) else ''
                t[2] = 'liáng' if (nx[:1] in '一体身血尺' or (W(k - 1) and toks[k - 1][1] in KHONG_V)) else 'liàng'
            elif w == '倒' and W(k + 1) and toks[k + 1][1][0] in '在进入出掉满上给水茶酒':
                t[2] = 'dào'
            elif w == '只' and W(k - 1) and toks[k - 1][1][-1] in '一两二三四五六七八九十几每这那哪':
                t[2] = 'zhī'
            elif len(w) == 1 and W(k + 1) and toks[k + 1][1] == w and laV(t) and w not in '一不' and not (W(k + 2) and toks[k + 2][1] in ('不', '一')):
                t.append('lay')   # AA láy động từ
        out = []
        for t in toks:
            if out and out[-1][0] == 'w' and t[0] == 'w' and out[-1][1][-1] not in '了着过的得地' and ('noi' in t or ('lay' in out[-1] and t[1] == out[-1][1])):
                p = t[2] if 'noi' in t else Bo.nhe(t[2])
                out[-1] = ['w', out[-1][1] + t[1], out[-1][2] + p, out[-1][3]]
                continue
            out.append(t)
        toks[:] = out
        n = len(toks)
        def ke(i):  # token chữ kế tiếp (không qua dấu câu)
            return toks[i + 1] if i + 1 < n and toks[i + 1][0] == 'w' else None
        def truoc(i):
            return toks[i - 1] if i > 0 and toks[i - 1][0] == 'w' else None
        for i, t in enumerate(toks):
            if t[0] != 'w': continue
            w = t[1]
            # 不 trong bổ ngữ khả năng: V不C
            if 'khoa' in t: continue
            if w == '不':
                a, b = truoc(i), ke(i)
                if a and b and ((len(a[1]) == 1 and ((a[3], a[1] + '不' + b[1][:1]) in self.jb or (a[3], a[1] + '不' + b[1]) in self.jb)) or (len(a[1]) == 1 and self.tag_cuoi(a)[:1] in ('v', 'a') and (b[1][0] in BO_NGU or b[1] in ('干净', '明白', '清楚')) and len(b[1]) <= 2 and a[1] not in KHONG_V)):
                    t[2] = 'bu'
                elif b:
                    t[2] = 'bú' if thanh(self.am_dau(b[2])) == 4 else 'bù'
                else:
                    t[2] = 'bù'
            elif w == '一':
                a, b = truoc(i), ke(i)
                if not b or (a and a[1][-1] in '第十') or b[1][0] in '月号日':
                    t[2] = 'yī'
                else:
                    tb = thanh(self.am_dau(b[2]))
                    t[2] = 'yí' if tb == 4 or self.am_dau(b[2]) == 'ge' else 'yì'
        # động từ 1 chữ + bổ ngữ kết quả 1 chữ -> viết liền (弄到, 洗完)
        k = 1
        while k < len(toks):
            a, b = toks[k - 1], toks[k]
            if a[0] == b[0] == 'w' and len(a[1]) == 1 and b[1] in KET_QUA and a[1] not in KHONG_V and a[1] not in '不没一' and self.tag_cuoi(a).startswith('v'):
                bp = self.dang(b[1]) if b[1] != '到' else 'dào'
                toks[k - 1:k + 1] = [['w', a[1] + b[1], a[2] + bp, a[3]]]
                continue
            k += 1
        # hậu tố 员/化/性/者/率/式 dính vào từ trước
        k = 1
        while k < len(toks):
            a, b = toks[k - 1], toks[k]
            if a[0] == b[0] == 'w' and b[1] in HAU_TO2 and len(a[1]) >= 2 and a[1] not in self.kho_ngan():
                toks[k - 1:k + 1] = [['w', a[1] + b[1], a[2] + HAU_TO2[b[1]], a[3]]]
                continue
            k += 1
        for k, t in enumerate(toks):
            if t[0] == 'w' and t[1] == '上' and (k == 0 or toks[k - 1][0] == 'p' or toks[k - 1][1] in KHONG_V or toks[k - 1][1][-1] in '年天要想该去来马'):
                if k + 1 < len(toks) and toks[k + 1][0] == 'w' and toks[k + 1][1] not in TRO and toks[k + 1][1] not in ('的', '了'):
                    t[2] = 'shàng'
        n = len(toks)
        # 不 ở giữa từ (不懈, 坚持不懈): bù + thanh 4 -> bú
        for t in toks:
            if t[0] == 'w' and t[1].count('不') == 1 and not t[1].endswith('不') and t[2].lower().count('bù') == 1:
                am = am_tung_chu(t[2], list(t[1]))
                q = t[1].index('不')
                if am and thanh(am[q + 1]) == 4:
                    t[2] = t[2].replace('bù', 'bú').replace('Bù', 'Bú')
        # từ kết thúc bằng 不 (毫不, 从不, 决不…): biến điệu theo âm sau
        for k, t in enumerate(toks):
            if t[0] == 'w' and len(t[1]) > 1 and t[1][-1] == '不' and re.search('b[úù]$', t[2]) and k + 1 < len(toks) and toks[k + 1][0] == 'w':
                t[2] = t[2][:-2] + ('bú' if thanh(self.am_dau(toks[k + 1][2])) == 4 else 'bù')
        # 了/着/们 nối vào từ trước; 了 cuối câu (trước dấu câu / hết câu) tách riêng
        out = []
        for i, t in enumerate(toks):
            if t[0] == 'w' and t[1] in HAU_TO and out and out[-1][0] == 'w' and 'khoa' not in t:
                cuoi = (i + 1 >= n) or toks[i + 1][0] == 'p' or toks[i + 1][1] in TRO
                if t[1] == '了' and cuoi:
                    t[2] = 'le'; out.append(t); continue
                if t[1] == '了' and out[-1][1] in ('了',): out.append(t); continue
                out[-1] = ['w', out[-1][1] + t[1], out[-1][2] + HAU_TO[t[1]], out[-1][3]]
                continue
            out.append(t)
        toks[:] = out

    def thanh_ngu(self, toks):
        """thành ngữ 4 chữ (jieba nhận ra) mà kho chưa có: kho viết TÁCH theo từ, nhưng đọc âm theo cả thành ngữ
        (适得其反 dé, 美不胜收 shèng); token nằm gọn trong thành ngữ được đọc lại theo pypinyin của cả cụm"""
        for t0 in list(toks):
            w = self.jb_tn.get(t0[3]) if t0[0] == 'w' else None
            if not w: continue
            sy = [x[0] for x in pinyin(w, style=Style.TONE)]
            for t in toks:
                if t[0] == 'w' and t0[3] <= t[3] and t[3] + len(t[1]) <= t0[3] + 4 and len(t[1]) == 1 and t[1] in TN_CHU:
                    t[2] = sy[t[3] - t0[3]]

    def lay(self, toks):
        """AA láy không phải động từ (个个, 茫茫, 连连): viết liền, giữ thanh"""
        out = []
        for t in toks:
            if out and t[0] == 'w' and out[-1][0] == 'w' and len(t[1]) == 1 and out[-1][1] == t[1] and t[1] not in '一不了的' \
                    and not self.tag_cuoi(t).startswith('v') and self.tag_cuoi(t)[:1] not in ('n',):
                p_ = pinyin(t[1], style=Style.TONE)[0][0]
                out[-1] = ['w', t[1] * 2, p_ + p_, out[-1][3]]
                continue
            out.append(t)
        toks[:] = out

    def ngu_canh(self, toks):
        """từ kho chưa có nhưng pypinyin biết là từ có chữ đa âm (盐分 fèn, 稀薄 bó, 本末倒置 dào):
        gộp các token liền nhau khớp trọn từ đó và đọc theo từ"""
        i = 0
        while i < len(toks):
            if toks[i][0] != 'w': i += 1; continue
            done = False
            for L in (4, 3, 2):
                # ghép token từ i sao cho tổng đúng L chữ
                j, s_ = i, ''
                while j < len(toks) and toks[j][0] == 'w' and len(s_) < L:
                    s_ += toks[j][1]; j += 1
                if len(s_) != L or j - i < 2 or s_ not in PHRASES_DICT: continue
                if s_[0] in '一不' or set(s_) & set('的了着得地个') or self.tach_dem.get(s_, 0): continue
                if L == 4 and pseg.dt.word_tag_tab.get(s_, '') != 'i' and all((sum(self.lex[x].values()) > 3 if x in self.lex else x in self.kho) for x in (s_[:2], s_[2:])): continue
                if (toks[i][3], s_) not in self.jb: continue
                sy = [x[0] for x in PHRASES_DICT[s_]]
                hien = [am for t in toks[i:j] for am in (am_tung_chu(t[2], list(t[1])) or [''] * len(t[1]))]
                if [khong_dau(x) + str(thanh(x)) for x in sy] == [khong_dau(x) + str(thanh(x)) for x in hien]: continue
                if L < 4 and set(s_) & set('这那哪每各某几两'): continue
                p = Bo.ghep(sy[:2]) + '-' + Bo.ghep(sy[2:]) if L == 4 else Bo.ghep(sy)
                toks[i:j] = [['w', s_, p, toks[i][3]]]
                done = True
                break
            i += 1

    def tu_dien(self, w):
        """từ có trong từ điển jieba (danh từ / thành ngữ), dùng khi kho chưa có"""
        f = jieba.dt.FREQ.get(w, 0)
        tg = pseg.dt.word_tag_tab.get(w, '')
        if len(w) != 2 or w[0] in TD_TRU or f < TD_F or tg[:1] not in TD_TAG: return False
        return not all(c in self.lex and sum(self.lex[c].values()) > TD_LE for c in w)

    @staticmethod
    def nhe(p):
        return ''.join(BO.get(c, c) for c in p)

    def kho_ngan(self):
        return ()

    @staticmethod
    def am_dau(p):
        """âm tiết đầu (để xét biến điệu)"""
        m = re.match(r"[^aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]*[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+", p.lower())
        return m.group(0) if m else p

    def noi(self, toks, hoa_dau):
        out = ''
        mo = False      # đang trong ngoặc kép
        dau_cau = True  # vị trí cần viết hoa
        for t in toks:
            if t[0] == 'p':
                ch = t[2]
                if ch in ',.!?;:…':
                    out = out.rstrip() + ch + ' '
                    if ch in '.!?': dau_cau = True
                elif ch in '“"' and not mo:
                    out = (out if (not out or out.endswith(' ')) else out + ' ') + '"'
                    mo = True
                    if out.rstrip('"').rstrip().endswith((':', ',')) or out == '"': dau_cau = True
                elif ch in '”"':
                    out = out.rstrip() + '" '
                    mo = False
                elif ch in '(«':
                    out = (out if (not out or out.endswith(' ')) else out + ' ') + ch
                elif ch in ')»':
                    out = out.rstrip() + ch + ' '
                elif ch == '—':
                    out = out.rstrip() + '—'
                else:
                    out += ch
                continue
            p = t[2]
            if t[1] in self.hoa or (t[1] not in self.lex and t[1] in self.kho and self.kho[t[1]][:1].isupper()):
                p = p[0].upper() + p[1:]
            if dau_cau and hoa_dau:
                p = p[0].upper() + p[1:]
            dau_cau = False
            if out and not out.endswith((' ', '(', '«', '—')) and not (out.endswith('"') and mo):
                out += ' '
            out += p
        return re.sub(r'\s+', ' ', out).strip().replace('’', "'")


_bo = None


def bo():
    global _bo
    if _bo is None: _bo = Bo()
    return _bo


def sinh_py(cau, hoa_dau=True, tu=None, py_tu=None):
    """tu/py_tu: từ mục đang soạn và pinyin từ mục (được ưu tiên khi tách)"""
    b = bo()
    b.uu = {}
    if tu and py_tu:
        p = bo_tach(py_tu.replace('//', '∥').split('/')[0].strip())
        if len(tu) > 1: b.uu[tu] = p
        else: b.mot = {tu: p}
    else:
        b.mot = {}
    return b.sinh(cau, hoa_dau)


if __name__ == '__main__':
    if '--thu' in sys.argv:
        C = cau_da_duyet()
        random.seed(7); random.shuffle(C)
        k = len(C) // 5
        test, train = C[:k], C[k:]
        b = Bo(train)
        dung = 0; sai = []
        for h, p in test:
            g = b.sinh(h)
            if g == p.strip(): dung += 1
            else: sai.append((h, p, g))
        print(f'khớp trọn câu: {dung}/{len(test)} = {dung / len(test):.1%}')
        for h, p, g in sai[:int(sys.argv[sys.argv.index('--thu') + 1]) if len(sys.argv) > sys.argv.index('--thu') + 1 else 15]:
            print(h); print('  chuẩn:', p); print('  máy  :', g)
    else:
        for s in sys.argv[1:]:
            print(sinh_py(s))


TU_RE = re.compile(r"[A-Za-zÀ-ɏǖǘǚǜüÜ][A-Za-zÀ-ɏǖǘǚǜüÜ·'’\-]*")


def tron(han, may, tay):
    """giữ lối tách từ của máy, nhưng lấy âm do người soạn chọn ở chữ đa âm
    (khác gốc âm hoặc khác thanh; riêng khác biệt thanh nhẹ thì theo quy ước của kho)"""
    a, m = am_cau(han, may), am_cau(han, tay)
    if a is None or m is None or len(a) != len(m): return tay
    chon = []
    for x, y in zip(a, m):
        if x.lower() == y.lower(): chon.append(x)
        elif khong_dau(x) == khong_dau(y) and (thanh(x) == 0 or thanh(y) == 0): chon.append(x)
        else: chon.append(y.lower() if x[:1].islower() else y[:1].upper() + y[1:].lower())
    if chon == a: return may
    toks = [t for t, _ in tach_py(may)]
    chars = [c for c in han if HAN.match(c)]
    ks = can(chars, toks)
    if ks is None: return tay
    ranh = []; i = 0
    for k in ks: ranh.append((i, i + k)); i += k
    it = iter(range(len(ks)))

    def thay(mo):
        t = mo.group(0).strip("-'’")
        j = next(it)
        b, e = ranh[j]
        if chon[b:e] == a[b:e]: return mo.group(0)
        out = ''
        for q, sy in enumerate(chon[b:e]):
            if q and sy[:1].lower() in 'aāáǎàeēéěèoōóǒò': out += "'"
            out += sy
        return out
    return TU_RE.sub(thay, may)
