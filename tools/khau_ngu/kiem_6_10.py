import sys,re,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ngu_phap_luyen import CHU, strip, han
from pypinyin import lazy_pinyin
from goi_6_10 import G
VON=set(''.join(CHU[k] for k in CHU if k<=10))|set('李文白家月陈天中安妮王一飞雪刘明杨同乐小胡')
loi=[]; allc=[]
def ck(g,s,py,nh):
    s2=re.sub(r'（theo hình）','',s).replace('T恤','恤')
    if py: py=py.replace('T xù','xù')
    ng=[c for c in han(s2) if c not in VON]
    if ng: loi.append(f'G{g} {nh}: ngoài vốn {ng} :: {s}')
    if py is None: return
    if '……' in s2: return
    a=strip(''.join('r' if c=='儿' and i>0 else lazy_pinyin(c)[0] for i,c in enumerate(han(s2.replace('便宜','偏宜')))))
    a2=strip(''.join(lazy_pinyin(c)[0] for c in han(s2.replace('便宜','偏宜'))))
    a3=strip(''.join('yao' if c=='一' else 'ling' if c=='〇' else lazy_pinyin(c)[0] for c in han(s2)))   # số điện thoại: 1 = yāo
    if strip(py) not in (a,a2,a3): loi.append(f'G{g} {nh}: pinyin lệch :: {s} | {py} | {a2}')
for g,d in G.items():
    for x in d['nghe']: ck(g,x[0],x[1],'nghe')
    for x in d['tu']: ck(g,x[0],x[1],'tu'); ck(g,x[2],x[3],'tu-mau')
    for x in d['hinhTu']: ck(g,x[0],x[1],'hinhTu'); ck(g,x[3],x[4],'hinhTu-mau')
    for x in d['hinh'][1]: ck(g,x[0],x[1],'hinh-q'); ck(g,x[2],x[3],'hinh-a')
    for x in d['thuc']: ck(g,x[0],x[1],'thuc-q'); ck(g,x[2],x[3],'thuc-a')
    D=d['doan']
    for x in D['hoi']: ck(g,x[0],x[1] if '/' not in x[0] and '（' not in x[0] else None,'doan-hoi')
    ck(g,D['khung'],None,'khung'); ck(g,D['mau'][0],D['mau'][1],'doan-mau')
    for t in D['tuGoi']: ck(g,t,None,'tuGoi')
    n=[len(han(x[0])) for x in d['nghe']]; print(g,'nghe độ dài',n)
for l in loi: print(l)
print('Lỗi',len(loi))
