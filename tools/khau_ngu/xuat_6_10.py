"""Xuất dữ liệu Khẩu ngữ (Ôn tập tổng hợp Bài 6–10) ra data/bai/khau-ngu-6-10.json.
Chạy: python3 tools/khau_ngu/kiem_6_10.py && python3 tools/khau_ngu/xuat_6_10.py"""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from goi_6_10 import G, ANH, ANH_GOI
GOC = os.path.join(D, '..', '..')
GP = {'by': 'CC BY', 'by-sa': 'CC BY-SA', 'cc0': 'CC0', 'sach': ''}
anh = {}
for k, (i, tg, gp, ng) in ANH.items():
    anh[k] = {'src': f'assets/img/khau-ngu/{k}.jpg',
              'nguon': 'Ảnh: 新HSK教程 1 · 热身' if gp == 'sach' else 'Ảnh: ' + ' · '.join(x for x in [tg, 'Flickr' if ng == 'flickr' else 'rawpixel', GP[gp]] if x)}
anh['lich_tuan'] = {'src': 'assets/img/khau-ngu/lich-tuan.svg', 'nguon': ''}
anh['lich_ngay'] = {'src': 'assets/img/khau-ngu/lich-ngay.svg', 'nguon': ''}
goi = []
for g, d in G.items():
    at, ah = ANH_GOI[g]; C = []
    C += [dict(d='nghe', h=x[0], p=x[1], v=x[2]) for x in d['nghe']]
    C += [dict(d='tu', tu=x[0], tp=x[1], h=x[2], p=x[3], v=x[4]) for x in d['tu']]
    C += [dict(d='hinhTu', tu=x[0], tp=x[1], a=at[k], h=x[3], p=x[4], v=x[5]) for k, x in enumerate(d['hinhTu'])]
    C += [dict(d='hinh', a=ah, q=x[0], qp=x[1], h=x[2], p=x[3], v=x[4]) for x in d['hinh'][1]]
    C += [dict(d='thuc', q=x[0], qp=x[1], h=x[2], p=x[3], v=x[4]) for x in d['thuc']]
    o = d['doan']
    C.append(dict(d='doan', de=o['de'], hoi=o['hoi'], tuGoi=o['tuGoi'], khung=o['khung'], h=o['mau'][0], p=o['mau'][1], v=o['mau'][2]))
    goi.append({'so': g, 'cau': C})
out = os.path.join(GOC, 'data', 'bai', 'khau-ngu-6-10.json')
json.dump({'goi': goi, 'anh': anh}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('Đã ghi', out, sum(len(x['cau']) for x in goi), 'mục')
