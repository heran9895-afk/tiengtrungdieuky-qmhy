"""Gắn từ vựng chủ đề vào bài Luyện nghe (data/luyen-nghe.json → trường tu) và bổ sung từ chưa có vào kho Mở rộng (cap-MR.json).
Chạy trong thư mục repo:  python3 tools/luyen_nghe/gan_tu.py
- Từ có trong kho 9 cấp: chỉ ghi {han, py, vi, cap, ma}; thẻ chi tiết lấy từ kho.
- Từ chưa có: thêm MR-xxxx (pinyin, Hán Việt, nghĩa, Câu 1 = câu trong bài có từ đó, Đọc câu 1 = đoạn cắt từ file bài nghe).
- Giọng từ: lấy theo assets/am/ban-do.json (từ nào chưa có file thì để trống, thẻ hiện "đang cập nhật").
"""
import json, glob, re, sys, os, hashlib, subprocess
sys.path.insert(0, os.path.dirname(__file__))
from tieu_dung import TU
from tu_hskk import T
from tu_hskk2 import T2
T = dict(T); T['tieu-dung'] = TU; T.update(T2)
HV_SUA = {'喧嚣': 'HUYÊN HIÊU', '逻辑思维': 'LA TẬP TƯ DUY', '喂食': 'ÚY THỰC'}
PY_SUA = {'逻辑思维': 'luó·jí sīwéi', '节假日': 'jiéjiàrì'}
R = 'data/'
K = {}; import collections; hvc = collections.defaultdict(collections.Counter)
for f in sorted(glob.glob(R + 'tu-vung/cap-*.json')):
    cap = re.search(r'cap-([\dMR-]+)\.json$', f).group(1)
    for r in json.load(open(f, encoding='utf-8')):
        h = r.get('Chữ Hán')
        if not h: continue
        K.setdefault(h, (cap, r['Mã'], r.get('Pinyin', '')))
        hv = (r.get('Âm Hán Việt') or '').split(); hz = [c for c in h if '\u4e00' <= c <= '\u9fff']
        if len(hv) == len(hz):
            for c, v in zip(hz, hv): hvc[c][v] += 1
bd = json.load(open('assets/am/ban-do.json', encoding='utf-8'))
MR = json.load(open(R + 'tu-vung/cap-MR.json', encoding='utf-8'))
so = max(int(r['Mã'][3:]) for r in MR)
L = json.load(open(R + 'luyen-nghe.json', encoding='utf-8'))
def cat_cau(bid, c):
    path = 'assets/am/cau/' + hashlib.md5(c['han'].encode()).hexdigest()[:10] + '.mp3'
    if not os.path.exists(path):
        subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-ss', str(max(0, c['a'] - 0.05)), '-t', str(c['b'] - c['a'] + 0.15), '-i', 'assets/am/luyen-nghe/%s.mp3' % bid, '-ac', '1', '-b:a', '48k', path], check=True)
    bd.setdefault(c['han'], path); return path
for b in L:
    if b['id'] not in T: continue
    ds = []
    for h, p, v in T[b['id']]:
        p = PY_SUA.get(h, p)
        if h in K:
            cap, ma, pk = K[h]
        else:
            cau = next(c for c in b['cau'] if h in c['han'])
            so += 1; ma = 'MR-%04d' % so; cap = 'MR'
            hz = [c for c in h if '\u4e00' <= c <= '\u9fff']
            hv = HV_SUA.get(h) or ' '.join(hvc[c].most_common(1)[0][0] for c in hz)
            r = {'Mã': ma, 'Chữ Hán': h, 'Pinyin': p, 'Âm Hán Việt': hv, 'Nghĩa tiếng Việt': v, 'Cấp HSK': 'MR',
                 'Câu 1': cau['han'], 'Pinyin câu 1': cau['py'], 'Nghĩa câu 1': cau['vi'], 'Đọc câu 1': cat_cau(b['id'], cau)}
            if bd.get(h): r['Đọc từ'] = bd[h]
            MR.append(r); K[h] = (cap, ma, p); pk = p
        ds.append({'han': h, 'py': pk or p, 'vi': v, 'cap': cap, 'ma': ma})
    b['tu'] = ds
json.dump(L, open(R + 'luyen-nghe.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(MR, open(R + 'tu-vung/cap-MR.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(bd, open('assets/am/ban-do.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('MR moi den', so)
