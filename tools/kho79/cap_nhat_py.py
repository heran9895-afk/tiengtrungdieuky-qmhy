#!/usr/bin/env python3
"""Chỉ cập nhật pinyin câu + pinyin cụm từ của các đợt đã gộp (sau khi sửa sinh.py / py_cau.py).
Không đụng chữ Hán, nghĩa, Hán Việt, cột Đọc.

  python3 tools/kho79/sinh.py dot-h && python3 tools/kho79/cap_nhat_py.py dot-h [dot-i ...]
"""
import json, os, sys

THU = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(os.path.dirname(os.path.dirname(THU)), 'data/tu-vung/cap-7-9.json')

rows = json.load(open(P, encoding='utf-8'))
idx = {r['Mã']: r for r in rows}
nc = ncum = 0
for ten in sys.argv[1:]:
    for l in open(os.path.join(THU, ten + '.jsonl'), encoding='utf-8'):
        e = json.loads(l); r = idx[e['m']]
        for k, c in enumerate(e['c'][:2], 1):
            if r.get(f'Câu {k}') == c[0] and r.get(f'Pinyin câu {k}') != c[1]:
                r[f'Pinyin câu {k}'] = c[1]; nc += 1
        if e.get('cum') and r.get('Cụm từ'):
            mp = {a: b for a, b in e['cum']}
            out = []
            for ln in r['Cụm từ'].split('\n'):
                h = ln.split('|')[0].strip()
                out.append(f'{h} | {mp[h]}' if h in mp else ln)
            s = '\n'.join(out)
            if s != r['Cụm từ']: r['Cụm từ'] = s; ncum += 1
open(P, 'w', encoding='utf-8').write(json.dumps(rows, ensure_ascii=False, separators=(',', ':')))
print('đổi pinyin', nc, 'câu,', ncum, 'mục cụm từ')
