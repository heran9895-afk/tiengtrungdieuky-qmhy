#!/usr/bin/env python3
"""Chém chữ Hán — luật "từ lồng nhau" (cô chốt 13/12/2026): từ ngắn nằm trong từ dài (杯 ⊂ 杯子, 常 ⊂ 常常, 进 ⊂ 进来)
mà một cụm nghĩa của từ này nằm trọn trong nghĩa của từ kia thì hai từ KHÔNG BAO GIỜ làm quả nhiễu cho nhau (một đề hai quả đúng).
Áp lên mọi bài trong cùng chương trình (để chơi Tổng hợp nhiều bài vẫn đúng).
  long_nhau(a, ma, b, mb) — dùng trong tools/chem_kho.py và tools/tro_choi_du_lieu.py
  python3 tools/chem_long_nhau.py      → vá TRANH + CONF của data/bai/tro-choi/*.json (3.0) và data/hsk2/tro-choi/*.json (2.0)
"""
import glob, json, os, re, unicodedata

BO = {'cái', 'con', 'chiếc', 'một', 'của', 'các', 'những'}
def _tok(s): return set(re.findall(r'\w+', unicodedata.normalize('NFC', re.sub(r'\([^)]*\)', ' ', (s or '').lower())))) - BO
def _cum(s): return [t for t in (_tok(x) for x in re.split(r'[,;，；/]', re.sub(r'\([^)]*\)', ' ', s or ''))) if t]
def long_nhau(a, ma, b, mb):
    """a, b: chữ Hán; ma, mb: nghĩa (chuỗi vi)."""
    if a == b: return False
    if len(a) > len(b): a, ma, b, mb = b, mb, a, ma
    if a not in b: return False
    ta, tb = _tok(ma), _tok(mb)
    return any(c <= tb for c in _cum(ma)) or any(c <= ta for c in _cum(mb))

if __name__ == '__main__':
    GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
    for thu_muc in ['data/bai/tro-choi', 'data/hsk2/tro-choi']:
        tep = sorted(glob.glob(os.path.join(GOC, thu_muc, '*.json')))
        D = {f: json.load(open(f, encoding='utf-8')) for f in tep}
        NGHIA = {}
        for d in D.values():
            for k, m in d['chem']['MEAN'].items(): NGHIA.setdefault(k, m['vi'])
        moi = 0
        for f, d in D.items():
            c = d['chem']
            for k in c['P']:
                them = [x for x in NGHIA if long_nhau(k, NGHIA[k], x, NGHIA[x]) and x not in c['TRANH'].get(k, [])]
                if them:
                    c['TRANH'][k] = sorted(set(c['TRANH'].get(k, []) + them)); moi += len(them)
                    print('  %s %s: chặn %s' % (os.path.basename(f), k, ' '.join(them)))
                c['CONF'][k] = [x for x in c['CONF'][k] if x not in c['TRANH'].get(k, [])]
            json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        print(thu_muc, '+%d cặp chặn' % moi)
