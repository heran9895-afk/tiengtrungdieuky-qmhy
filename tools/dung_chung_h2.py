#!/usr/bin/env python3
"""Máy dựng data/hsk2/bai-N.json cho bài HSK 2.0 (giáo trình HSK 标准教程), từ Bài 6 trở đi.
Cùng khuôn với tools/dung_chung.py (HSK 3.0) nhưng: đọc các bài trước ở data/hsk2/, mã bài tập tiền tố h2-,
vốn chữ theo sổ tích lũy HSK 2.0 (Project claude/so-tich-luy-hsk2.json), Bài `bai` ghi dạng chuỗi như các bài HSK 2.0 trước.
Mỗi bài có thư mục tools/hsk2_baiN/ gồm noi_dung.py (từ, bộ thủ, ghép chữ), ngu_phap.py, kho_cau.py và dung.py gọi:
    from dung_chung_h2 import chay; chay(6, __file__)
Sau khi ghi: tools/cau_tao_truoc.py → tools/tro_choi_du_lieu.py hsk2 → tools/ban_do_am.py.
  python3 tools/hsk2_baiN/dung.py kiem | ghi"""
import json, os, re, sys, glob, importlib

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(GOC, 'tools'))
from ngu_phap_luyen import strip, han

# Vốn chữ HSK 2.0 theo sổ tích lũy (chuHanMoi từng bài). Bài mới nhớ thêm một dòng.
CHU2 = {'1-2': "你好谢们您再见不客气没关系对起很我也小他她它大错同学老师明天",
        '3': "叫什么名字是吗生人李月中国美个一二三四五六七八九十贵姓阮何然家越南韩乔丹啊英日本卫姚",
        '4': "的汉语谁哪呢朋友文白史蒂夫布斯咦那",
        '5': "女儿今年岁有口几了多男位乡河内奶爷爸妈哥姐弟妹姥少班去纪两高寿出属只狗这张还子",
        '6': "会说菜吃做写怎读喝",
        '7': "请问号星期昨校看书",
        '8': "想茶米饭下午商店买杯钱块水上东西",
        '9': "猫在椅桌面工作孩医院和把里外前后左右边"}   # Bài 9: 和 · 把 (slide 7), phương vị từ 里外前后左右边 (slide 8)
TEN_RIENG2 = '李月小明大卫姚明乔丹阮何然乔布斯史蒂夫李老师张老师'
TRUOC = {6: ['bai-1-2', 'bai-3', 'bai-4', 'bai-5'], 7: ['bai-1-2', 'bai-3', 'bai-4', 'bai-5', 'bai-6'],
         8: ['bai-1-2', 'bai-3', 'bai-4', 'bai-5', 'bai-6', 'bai-7'],
         9: ['bai-1-2', 'bai-3', 'bai-4', 'bai-5', 'bai-6', 'bai-7', 'bai-8']}      # các bài đã có trước bài N (slug trong data/hsk2/)
TEN_CHANG = {1: 'Ôn tập từ vựng 1', 2: 'Ôn tập từ vựng 2', 3: 'Ôn tập từ vựng 3'}


def doc(p): return json.load(open(os.path.join(GOC, p), encoding='utf-8'))
def khong_nhan(s): return ''.join(re.sub(r'^[AB][：:]\s*', '', d) for d in s.split('\n'))


def kho_tra():
    kho = {}
    for f in sorted(glob.glob(os.path.join(GOC, 'data', 'tu-vung', 'cap-*.json'))):
        for x in doc(f):
            kho.setdefault(x['Chữ Hán'], []).append(x)
    return kho


def tim(kho, chu, py):
    ds = kho.get(chu, [])
    hop = [x for x in ds if strip(x['Pinyin']) == strip(py)] or ds
    return hop[0] if hop else None


def von_den(N):
    s = ''.join(v for k, v in CHU2.items() if k != str(N) or True)
    return set(s) | set(TEN_RIENG2)


def dung(N, N_, NP, K):
    kho = kho_tra()
    daCo = set()                                              # chữ đã có Thuận bút ở thẻ các bài trước
    for slug in TRUOC[N]:
        for w in doc(f'data/hsk2/{slug}.json')['tu']: daCo |= set(han(w.get('Thuận bút') or ''))
    tu, loi = [], []
    for (chu, py, loai, nghia, nhom, chang, cum, c1, c2) in N_.TU:
        x = tim(kho, chu, py.replace('∥', '').replace('·', ''))
        ngoai = chu in getattr(N_, 'NGOAI_KHUNG', {})
        if not x and not ngoai: loi.append(f'không có trong kho: {chu}')
        ng = getattr(N_, 'NGOAI_KHUNG', {}).get(chu)
        tb = ''.join(c for c in dict.fromkeys(chu) if c not in daCo); daCo |= set(chu)
        w = {'Mã': x['Mã'] if x else ng['ma'], 'Chữ Hán': chu, 'Pinyin': py,
             'Âm Hán Việt': (x or {}).get('Âm Hán Việt', '') if x else ng['hv'],
             'Từ loại': loai, 'Nghĩa tiếng Việt': nghia, 'Cấp HSK': (x['Mã'].split('-')[0] if x else ng['cap']), 'Thuận bút': tb,
             'Cụm từ': '\n'.join(f'{a} | {b}' for a, b in cum), 'Đọc từ': K.DOC_TU.get(chu, ''), '_nhom': nhom}
        for i, c in ((1, c1), (2, c2)):
            w[f'Câu {i}'], w[f'Pinyin câu {i}'], w[f'Nghĩa câu {i}'] = c[0], c[1], c[2]
            w[f'Đọc câu {i}'] = ''     # câu A/B: Colab ghi 'đường dẫn A|đường dẫn B' sau khi thu
        w['_chang'] = chang
        tu.append(w)
    chang = []
    for so in (1, 2, 3):
        chang.append({'so': str(so), 'ten': N_.TEN_CHANG.get(so, TEN_CHANG[so]), 'tu': [w['Chữ Hán'] for w in tu if w['_chang'] == so],
                      'ghepChu': [g[0] for g in N_.GHEP if g[2] == so]})
    for w in tu: del w['_chang']
    tuBai = [w['Chữ Hán'] for w in tu]

    def tuTrong(s):
        co = [t for t in tuBai if t in s]
        return [t for t in co if not any(t != u and t in u and s.count(t) == s.count(u) for u in co)]

    def changCua(*cau):
        s = ''.join(cau); can = [t for t in tuBai if t in s]; hoc = []
        for c in chang:
            hoc += c['tu']
            if all(t in hoc for t in can): return str(c['so'])
        return '3'
    cl = []
    for c in K.CAU:
        o = {'han': c[0], 'py': c[1], 'viet': c[2], 'tu': tuTrong(c[0])}
        if c[3]: o['np'] = c[3]
        cl.append(o)
    hd = [dict(h, chang=changCua(h['hoi'][0], h['dap'][0])) for h in K.HD]
    ht = []
    for h in K.HT:
        ht.append({'ten': h['ten'], 'luot': [{'han': x[0], 'py': x[1], 'viet': x[2]} for x in h['luot']],
                   'nhieu': {str(k): [{'han': x[0], 'py': x[1]} for x in v] for k, v in h['nhieu'].items()},
                   'chang': changCua(*[x[0] for x in h['luot']])})
    tp = dict(N_.THANH_PHAN); coBo = {b['boThu'] for b in N_.BO_THU}
    truoc = {}
    for slug in TRUOC[N]:
        for b in doc(f'data/hsk2/{slug}.json')['boThu']: truoc.setdefault(b['boThu'], b)
    for n in range(1, 8):                                       # bộ thủ đã duyệt bên HSK 3.0 (tên gọi, đọc âm)
        p = os.path.join(GOC, 'data', 'bai', f'bai-{n}.json')
        if os.path.exists(p):
            for b in doc(f'data/bai/bai-{n}.json')['boThu']: truoc.setdefault(b['boThu'], b)
    for g in N_.GHEP:
        for p in g[1]:
            if p not in coBo and p not in tp:
                if p in truoc: tp[p] = {'pinyin': truoc[p]['pinyin'], 'ten': truoc[p]['ten'], 'nghia': truoc[p]['nghia']}
                else:
                    ct = doc('data/tu-vung/cau-tao.json')['tp'].get(p)
                    if ct: tp[p] = {'pinyin': ct['py'], 'ten': ct['ten'], 'nghia': ct['nghia']}
                    else: loi.append(f'thành phần {p} của {g[0]} chưa có thông tin')
    d = {'bai': str(N), 'chuongTrinh': 'HSK 2.0', 'ten': N_.TEN, 'tenViet': N_.TEN_VIET, 'pinyinTen': N_.PINYIN_TEN, 'tenRieng': N_.TEN_RIENG,
         'maBaiTap': f'h2-bai{N}-bai-tap', 'tu': tu, 'boThu': N_.BO_THU, 'ghepChu': [{'chu': g[0], 'phan': g[1]} for g in N_.GHEP],
         'thanhPhan': tp, 'chang': chang, 'nguPhap': NP.NGU_PHAP, 'hoiDap': hd, 'cauLuyen': cl, 'hoiThoai': ht}
    return d, loi


def kiem(N, d, loi):
    from pypinyin import lazy_pinyin
    von = von_den(N)
    def ck(s, py, nhan):
        s2 = re.sub(r'\b[AB][：:]', '', s); py2 = re.sub(r'\b[AB]:', '', py or '')
        ng = [c for c in han(s2) if c not in von]
        if ng: loi.append(f'{nhan}: chữ ngoài vốn {ng} :: {s}')
        if py is None: return
        def doc_(yao, er):
            return strip(''.join('ling' if c == '〇' else 'yao' if (yao and c == '一') else 'r' if (er and c == '儿') else lazy_pinyin(c)[0] for c in han(s2)))
        if strip(py2) not in {doc_(a, b) for a in (False, True) for b in (False, True)}:
            # 儿 trong cùng câu có thể vừa là er (儿子) vừa là r (哪儿): thử từng chữ 儿 riêng
            import itertools
            cs = han(s2); vt = [i for i, c in enumerate(cs) if c == '儿']
            ok = False
            for chon in itertools.product(('er', 'r'), repeat=min(len(vt), 6)):
                for yao in (False, True):
                    m = dict(zip(vt, chon))
                    if strip(''.join('ling' if c == '〇' else 'yao' if (yao and c == '一') else m[i] if i in m else lazy_pinyin(c)[0] for i, c in enumerate(cs))) == strip(py2): ok = True
            if not ok: loi.append(f'{nhan}: pinyin lệch :: {s} | {py}')
    for w in d['tu']:
        ck(w['Chữ Hán'], w['Pinyin'].replace('·', ''), 'từ')
        for dong in w['Cụm từ'].split('\n'):
            if not dong: continue
            a, b = dong.split(' | '); ck(a, b, f'cụm {w["Chữ Hán"]}')
        for i in (1, 2):
            ck(w[f'Câu {i}'], w[f'Pinyin câu {i}'], f'câu {w["Chữ Hán"]}')
            if w[f'Câu {i}'].count('\n') != w[f'Pinyin câu {i}'].count('\n') or w[f'Câu {i}'].count('\n') != w[f'Nghĩa câu {i}'].count('\n'):
                loi.append(f'số dòng lệch: {w["Chữ Hán"]} câu {i}')
    for g in d['nguPhap']:
        for y in g['y']:
            for k in ('cum', 'viDu'):
                for c in y.get(k, []):
                    ck(c[0], c[1], f'NP {g["id"]}')
                    if ''.join(x[0] for x in c[3]) != c[0]: loi.append(f'NP {g["id"]}: đoạn màu không ghép lại đúng :: {c[0]}')
        ndd = sum(len(y.get('viDu', [])) for y in g['y'])
        if len(g['y']) == 1 and ndd != 2: loi.append(f'NP {g["id"]}: một ý phải có đúng 2 câu ví dụ')
        if len(g['y']) > 1 and any(len(y.get('viDu', [])) != 1 for y in g['y']): loi.append(f'NP {g["id"]}: nhiều ý thì mỗi ý đúng 1 câu')
    for c in d['cauLuyen']: ck(c['han'], c['py'], 'câu luyện')
    for h in d['hoiDap']:
        for x in [h['hoi'], h['dap']] + h['nhieu']: ck(x[0], x[1], 'hỏi đáp')
    for h in d['hoiThoai']:
        for x in h['luot']: ck(x['han'], x['py'], 'hội thoại')
        for k, xs in h['nhieu'].items():
            for x in xs:
                ck(x['han'], x['py'], 'nhiễu HT')
                if x['han'] == h['luot'][int(k)]['han']: loi.append('nhiễu trùng đáp án')
    # quy chuẩn 04: mỗi từ đúng 2 câu hoàn chỉnh; không hai từ dùng chung một câu; mỗi thẻ có cụm
    dung_ = {}
    for w in d['tu']:
        for i in (1, 2):
            c = w[f'Câu {i}']
            if c in dung_: loi.append(f'câu ví dụ dùng cho hai từ: {c} ({dung_[c]}, {w["Chữ Hán"]})')
            dung_[c] = w['Chữ Hán']
    moi = CHU2[str(N)]; trong = set(''.join(w['Chữ Hán'] for w in d['tu']))
    chua = [c for c in moi if c not in trong]
    if chua: print('Chữ mới chưa nằm trong thẻ từ nào (chỉ có trên slide):', ''.join(chua))
    print('Thuận bút:', ' '.join(w['Chữ Hán'] + ':' + w['Thuận bút'] for w in d['tu']))
    print('Chặng:', [(c['so'], len(c['tu']), c['ghepChu']) for c in d['chang']])
    print(f"{len(d['tu'])} thẻ · {len(d['nguPhap'])} NP · {len(d['cauLuyen'])} câu luyện · {len(d['hoiDap'])} hỏi đáp · {len(d['hoiThoai'])} hội thoại")
    for l in loi: print('  ✗', l)
    print('Lỗi:', len(loi)); return loi


def chay(N, tep):
    day = os.path.dirname(os.path.abspath(tep)); sys.path.insert(0, day)
    N_ = importlib.import_module('noi_dung'); NP = importlib.import_module('ngu_phap'); K = importlib.import_module('kho_cau')
    d, loi = dung(N, N_, NP, K)
    if kiem(N, d, loi): sys.exit(1)
    if len(sys.argv) > 1 and sys.argv[1] == 'ghi':
        out = os.path.join(GOC, 'data', 'hsk2', f'bai-{N}.json')
        if os.path.exists(out):                               # giữ phần do công cụ khác ghi (ctTruoc)
            cu = json.load(open(out, encoding='utf-8'))
            if 'ctTruoc' in cu: d['ctTruoc'] = cu['ctTruoc']
        open(out, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
        print('Đã ghi', out)
