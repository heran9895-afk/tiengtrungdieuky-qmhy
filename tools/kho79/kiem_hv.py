#!/usr/bin/env python3
"""Đối chiếu Âm Hán Việt (sau khi áp hv= của đợt) với Hán Việt tự điển Thiều Chửu.
  python3 tools/kho79/kiem_hv.py dot-i [đường dẫn thieuchuu.txt]
Báo: chữ có âm không nằm trong các âm Thiều Chửu ghi cho chữ đó (âm thuần Việt / Nôm / nhầm),
ô thiếu âm. Chữ đa âm có trong Thiều Chửu thì vẫn cần xem theo nghĩa (in danh sách để rà)."""
import json, os, re, sys, unicodedata
GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TC = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/thieuchuu.txt'
TM = '̣̀́̃̉'


def chuan(s):
    """bỏ khác biệt kiểu dấu HÓA/HOÁ, Y/I"""
    d = unicodedata.normalize('NFD', s.upper())
    dau = ''.join(c for c in d if c in TM)
    goc = unicodedata.normalize('NFC', ''.join(c for c in d if c not in TM)).replace('Y', 'I')
    return goc + dau


am = {}
for l in open(TC, encoding='utf-8-sig'):
    m = re.match(r'^(.)=([^\[]+)\[', l)
    if not m: continue
    ch, a = m.group(1), m.group(2)
    am.setdefault(ch, set()).update(chuan(x.strip()) for x in re.split(r'[,;/]', a) if x.strip())
    # âm phụ trong phần giải nghĩa: "Một âm là X"
    for x in re.findall(r'[Mm]ột âm là ([^\s.,;:]+)', l):
        am[ch].add(chuan(x))

try:
    from opencc import OpenCC
    _s2t = OpenCC('s2t')
except Exception:
    _s2t = None


def am_cua(c):
    ds = set(am.get(c, set()))
    if _s2t:
        for t in set(_s2t.convert(c)) | {_s2t.convert(c)}:
            ds |= am.get(t, set())
    return ds


ten = sys.argv[1]
src = [json.loads(l) for l in open(os.path.join(GOC, 'tools/kho79', ten + '.jsonl'), encoding='utf-8')]
d = {x['Mã']: x for x in json.load(open(os.path.join(GOC, 'data/tu-vung/cap-7-9.json'), encoding='utf-8'))}
loi = da = 0
for e in src:
    x = d[e['m']]; han = x['Chữ Hán']; hv = e.get('hv') or x.get('Âm Hán Việt') or ''
    chu = re.findall(r'[㐀-鿿]', han)
    t = hv.replace('-', ' ').split()
    if len(t) != len(chu) or '_' in hv:
        print('THIẾU', e['m'], han, '|', hv); loi += 1; continue
    for c, a in zip(chu, t):
        ds = am_cua(c)
        if not ds: print('KHÔNG CÓ TRONG TC', e['m'], han, c, a); continue
        if chuan(a) not in ds:
            print('LỆCH', e['m'], han, '|', hv, '|', c, a, '→ TC:', '/'.join(sorted(ds))); loi += 1
        elif len(ds) > 1:
            da += 1
print('— lệch/thiếu:', loi, '· mục có chữ đa âm (cần xem theo nghĩa):', da)
