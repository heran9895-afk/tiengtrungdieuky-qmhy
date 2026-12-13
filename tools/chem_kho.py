#!/usr/bin/env python3
"""Dữ liệu Chém chữ Hán cho Kho từ vựng 9 cấp (Thư viện) — 13/12/2026.

Nguồn: data/tu-vung/cap-<cấp>.json (thứ tự kho = thứ tự chặng 20 từ của Luyện tập / Nối chữ).
Kết quả: data/tu-vung/chem/cap-<cấp>/chang-<n>.json = { chem: {P, CONF, MEAN, TRANH} } (cùng định dạng trò Chém chữ của Chương trình)
         data/tu-vung/chem/ds.json + ds.js (window.QM_CHEM_DS) = { cấp: số chặng }
Máy dựng (cô cho lên web luôn, thấy lỗi thì báo):
  MEAN[từ] = {vi: nghĩa đầu (bỏ ①, cắt ở ②), note: phần trong ngoặc}; P[từ] = {py, why: nghĩa đủ + câu ví dụ có nghĩa nếu có}
  TRANH[từ] = từ cùng cấp trùng một cụm nghĩa → không bao giờ làm quả nhiễu (kể cả khi chơi Tổng hợp nhiều chặng)
  CONF[từ] = 4 quả nhiễu trong chặng: ưu tiên chung chữ, cùng từ loại, chung tiếng trong nghĩa; tránh từ gần nghĩa.
Bỏ: từ có hai cách đọc ghi bằng "/", mục không có chữ Hán.
Chạy:  python3 tools/chem_kho.py
"""
import json, os, random, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chem_long_nhau import long_nhau

GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CAP = ['1', '2', '3', '4', '5', '6', '7-9', 'MR']
CHANG = 20
random.seed(1213)

def gon(s): return re.sub(r'\s+', ' ', re.sub(r'[^\w ]', ' ', unicodedata.normalize('NFC', s))).strip()
def cum_nghia(s):
    t = re.sub(r'\([^)]*\)|（[^）]*）|\[[^\]]*\]', ' ', (s or '').lower())
    ds = [gon(x) for x in re.split(r'[,;，；/\n]|[①-⑳]|\bvà\b', t)]
    ds = [x for x in ds if len(x) >= 2]
    return ds or [gon(t)]
def loai_chinh(l):
    l = re.split(r'[/,;(]', l or '')[0].strip().lower()
    return 'danh' if re.match(r'^(đại từ|danh từ)', l) else l
def tach_nghia(n):
    n = re.split(r'[②③④⑤⑥]', n.split('\n')[0])[0].replace('①', '').strip()
    note = []
    m = re.match(r'^\(([^)]*)\)\s*(.*)$', n)
    if m and m.group(2): note.append(m.group(1)); n = m.group(2)
    m = re.match(r'^(.*?)\s*\(([^)]*)\)$', n)
    if m and m.group(1): note.append(m.group(2)); n = m.group(1)
    if re.match(r'^\(([^)]*)\)$', n): n = n[1:-1]
    return re.sub(r'\s+', ' ', n).strip(' ,;.'), '; '.join(note)
def cau_vi_du(w):
    for i in (1, 2):
        c, v = (w.get('Câu %d' % i) or '').strip(), (w.get('Nghĩa câu %d' % i) or '').strip()
        if c and '\n' not in c and v: return c, v
    return None
DUNG = {'của', 'và', 'là', 'chỉ', 'dùng', 'để', 'người', 'một', 'các', 'những', 'cho', 'có', 'không', 'được', 'với', 'làm', 'sự'}

ds_chang = {}
for cap in CAP:
    kho = json.load(open(os.path.join(GOC, 'data/tu-vung/cap-%s.json' % cap), encoding='utf-8'))
    TU = []   # (vị trí trong kho, từ, pinyin, nghĩa đủ, loại, w)
    for i, w in enumerate(kho):
        k, py, ng = (w.get('Chữ Hán') or '').strip(), (w.get('Pinyin') or '').strip(), (w.get('Nghĩa tiếng Việt') or '').strip()
        if not re.search(r'[㐀-鿿]', k) or not py or not ng or '/' in py: continue
        TU.append((i, k, py, ng, w.get('Từ loại') or '', w))
    MEAN, CUM, TOKEN = {}, {}, {}
    for i, k, py, ng, l, w in TU:
        if k in MEAN: continue
        vi, note = tach_nghia(ng)
        MEAN[k] = {'vi': vi or ng, 'note': note}
        CUM[k] = set(cum_nghia(vi)) | set(cum_nghia(ng))
        TOKEN[k] = set(gon(vi.lower()).split()) - DUNG
    # TRANH toàn cấp: chung một cụm nghĩa (tra nhanh bằng chỉ mục cụm → từ)
    chi_muc = {}
    for k, cs in CUM.items():
        for c in cs: chi_muc.setdefault(c, set()).add(k)
    TRANH = {k: sorted(set().union(*[chi_muc[c] for c in CUM[k]]) - {k}) for k in CUM}
    # từ lồng nhau trùng nghĩa (杯 ⊂ 杯子, 常 ⊂ 常常) — tools/chem_long_nhau.py
    for b in MEAN:
        for i in range(len(b)):
            for j in range(i + 1, len(b) + 1):
                a = b[i:j]
                if a != b and a in MEAN and long_nhau(a, MEAN[a]['vi'], b, MEAN[b]['vi']):
                    if b not in TRANH[a]: TRANH[a].append(b)
                    if a not in TRANH[b]: TRANH[b].append(a)
    n_chang = (len(kho) + CHANG - 1) // CHANG
    ds_chang[cap] = n_chang
    thu_muc = os.path.join(GOC, 'data/tu-vung/chem/cap-%s' % cap)
    os.makedirs(thu_muc, exist_ok=True)
    for f in os.listdir(thu_muc): os.remove(os.path.join(thu_muc, f))
    tong = 0
    for n in range(n_chang):
        tu = [t for t in TU if n * CHANG <= t[0] < (n + 1) * CHANG]
        P, M, T, LOAI = {}, {}, {}, {}
        for i, k, py, ng, l, w in tu:
            if k in P: continue
            why = '%s (%s): %s.' % (k, py, ng.replace('\n', ' ').rstrip('.'))
            vd = cau_vi_du(w)
            if vd: why += ' Ví dụ: %s %s' % vd
            P[k] = {'py': py, 'why': why}; M[k] = MEAN[k]; LOAI[k] = l
        for k in P: T[k] = [x for x in TRANH[k] if x in P] + [x for x in TRANH[k] if x not in P][:30]
        CONF = {}
        for k in P:
            ung = []
            for x in P:
                if x == k or x in TRANH[k] or k in TRANH.get(x, []): continue
                d = (2 if set(x) & set(k) else 0) + (1 if LOAI[k] and loai_chinh(LOAI[x]) == loai_chinh(LOAI[k]) else 0) + random.random()
                d += 1.5 if TOKEN[x] & TOKEN[k] else 0
                d += 1 if len(x) == len(k) else 0
                ung.append((d, x))
            ung.sort(reverse=True)
            CONF[k] = [x for _, x in ung[:4]]
        tong += len(P)
        json.dump({'chem': {'P': P, 'CONF': CONF, 'MEAN': M, 'TRANH': T}}, open(os.path.join(thu_muc, 'chang-%d.json' % (n + 1)), 'w', encoding='utf-8'),
                  ensure_ascii=False, separators=(',', ':'))
    print('HSK', cap, len(kho), 'từ →', tong, 'đề ·', n_chang, 'chặng')
json.dump(ds_chang, open(os.path.join(GOC, 'data/tu-vung/chem/ds.json'), 'w'), ensure_ascii=False)
open(os.path.join(GOC, 'data/tu-vung/chem/ds.js'), 'w').write('window.QM_CHEM_DS = %s;\n' % json.dumps(ds_chang))
