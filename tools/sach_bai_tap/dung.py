# -*- coding: utf-8 -*-
"""Dựng dữ liệu mục "Luyện theo dạng sách bài tập" (HSK 3.0, HSK 1).
   Câu soạn mới theo dạng bài của sách bài tập HSK 1 (3.0), không chép đề sách.
   python3 tools/sach_bai_tap/dung.py kiem   -> kiểm tra file âm, ảnh, phạm vi
   python3 tools/sach_bai_tap/dung.py ghi    -> ghi data/bai/sach-bai-tap/bai-N.json
"""
import json, os, sys, unicodedata, hashlib
GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from noi_dung import BAI
import re
BAN_DO = json.load(open(os.path.join(GOC, 'assets/am/ban-do.json'), encoding='utf-8'))
def chuan(t): return re.sub(r'\s+', '', t).replace('！', '。')

DAU = {'a': 'āáǎà', 'o': 'ōóǒò', 'e': 'ēéěè', 'i': 'īíǐì', 'u': 'ūúǔù', 'ü': 'ǖǘǚǜ'}

def danh_dau(van, t):
    """Đặt dấu thanh t (1–4) lên vần viết (không số)."""
    if t == 5 or t == 0:
        return van
    v = van
    for k in 'ae':
        if k in v:
            i = v.index(k); return v[:i] + DAU[k][t-1] + v[i+1:]
    if 'ou' in v:
        i = v.index('o'); return v[:i] + DAU['o'][t-1] + v[i+1:]
    for i in range(len(v)-1, -1, -1):
        if v[i] in 'oiuü':
            return v[:i] + DAU[v[i]][t-1] + v[i+1:]
    return v

THANH_MAU = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w']

def tach(am):
    """'xue2' -> ('x', 'ue', 2)  (viết theo chính tả: j q x + ü viết u)"""
    t = int(am[-1]); s = am[:-1].replace('v', 'ü')
    for tm in THANH_MAU:
        if s.startswith(tm) and len(s) > len(tm):
            return tm, s[len(tm):], t
    return '', s, t

def py(am):
    tm, van, t = tach(am)
    return tm + danh_dau(van, t)

def file_am(am):
    return 'assets/am/py/' + am + '.mp3'

def dung_cau_am(loai, bai, k, am, nhieu):
    tm, van, t = tach(am)
    c = {'ma': '%s-%s' % (loai, am), 'loa': file_am(am), 'py': py(am)}
    if loai == 'tm':
        c.update(hien='＿' + danh_dau(van, t), dap=tm, nhieu=nhieu)
    elif loai == 'vm':
        c.update(hien=tm + '＿', dap=danh_dau(van, t), nhieu=[danh_dau(n, t) for n in nhieu])
    elif loai == 'at':   # chọn cả âm tiết
        c.update(hien='', dap=py(am), nhieu=[py(n) for n in nhieu])
    else:  # tđ
        c.update(hien=tm + van, dap=py(am), nhieu=[tm + danh_dau(van, x) for x in (1, 2, 3, 4) if x != t])
    return c

def vd_du(v):
    for a in v.get('anh', []) + ([v['chen']] if v.get('chen', {}).get('src') else []):
        if not os.path.exists(os.path.join(GOC, a['src'])): return False
    gs = v.get('giong') or ['nu1'] * len(v.get('loi', []))
    for l, g in zip(v.get('loi', []), gs):
        k = chuan(l['han']); h = hashlib.md5(k.encode()).hexdigest()[:10]
        f = (BAN_DO.get(k) or 'assets/am/cau/%s.mp3' % h) if g == 'nu1' else 'assets/am/%s/%s.mp3' % (g, h)
        if not os.path.exists(os.path.join(GOC, f)): return False
    return True

def dung(bai):
    out = {'bai': bai['bai'], 'ten': bai['ten'], 'tenViet': bai['tenViet'], 'phienBan': bai['phienBan'], 'phan': []}
    for p in bai['phan']:
        q = {k: v for k, v in p.items() if k != 'cau'}
        if p.get('vd'):
            q['vd'] = dict(p['vd'])
            ch = q['vd'].pop('chen', None)
            if ch:   # như sách: phương án của câu ví dụ là A của bộ chung, các phương án khác lùi một chữ cái
                key = 'anh' if p.get('anh') else 'luaChon'
                doi = {a['k']: chr(ord(a['k']) + 1) for a in p[key]}
                q[key] = [dict(ch, k='A')] + [dict(a, k=doi[a['k']]) for a in p[key]]
                q['_doi'] = doi
        if q.get('vd') and not vd_du(q['vd']):          # câu ví dụ chưa đủ ảnh / giọng thì tạm ẩn
            print('  … tạm ẩn câu ví dụ (thiếu ảnh/giọng):', p['ten']); del q['vd']
        if p['loai'] in ('tm', 'vm', 'td', 'at'):
            q['cau'] = [dung_cau_am(p['loai'], bai['bai'], i, c[0], c[1] if len(c) > 1 else []) for i, c in enumerate(p['cau'])]
            q['loai'] = 'am'; q['kieu'] = p['loai']
        else:
            q['cau'] = [dict(c) for c in p['cau']]
            doi = q.pop('_doi', None)
            if doi:
                for c in q['cau']: c['dap'] = doi[c['dap']]
            for c in [c for c in q['cau'] + ([q['vd']] if q.get('vd') else []) if 'loi' in c]:
                for a in c.get('anh', []): pass   # hội thoại: lời nào cũng đã có file giọng Gemini thì phát lần lượt (A|B)
                # hai giọng theo quy chuẩn 14 §4b: nu1 = Sulafat (bảng tra / cau/), giọng khác ở assets/am/<giọng>/
                gs = c.pop('giong', None) or ['nu1'] * len(c['loi'])
                fs = []
                for v, g in zip(c['loi'], gs):
                    k = chuan(v['han']); h = hashlib.md5(k.encode()).hexdigest()[:10]
                    f = (BAN_DO.get(k) or 'assets/am/cau/%s.mp3' % h) if g == 'nu1' else 'assets/am/%s/%s.mp3' % (g, h)
                    fs.append(f if os.path.exists(os.path.join(GOC, f)) else None)
                if 'doc' not in c and all(fs): c['doc'] = '|'.join(fs)
                elif not all(fs): print('  ⚠ thiếu file giọng:', c['ma'], [v['han'] for v, f in zip(c['loi'], fs) if not f])
        # như sách: không có phương án thừa — bỏ tranh / câu / từ không phải đáp án của câu nào, đánh lại chữ cái A, B, C…
        key = 'anh' if q.get('anh') else ('luaChon' if q.get('luaChon') else None)
        if key:
            dung_ = {c['dap'] for c in q['cau']} | ({q['vd']['dap']} if q.get('vd') else set())
            giu = [a for a in q[key] if a['k'] in dung_]
            doi = {a['k']: chr(65 + i) for i, a in enumerate(giu)}
            q[key] = [dict(a, k=doi[a['k']]) for a in giu]
            for c in q['cau'] + ([q['vd']] if q.get('vd') else []): c['dap'] = doi[c['dap']]
        import re as _re
        q['hd'] = _re.sub(r'\s*Có một (tranh|câu|từ) thừa\.', '', q['hd']).replace(', có một từ thừa.', '.')
        out['phan'].append(q)
    return out

def kiem(bai, d):
    loi = []
    for p in d['phan']:
        for c in p['cau']:
            if p['loai'] == 'am':
                if not os.path.exists(os.path.join(GOC, c['loa'])):
                    loi.append('thiếu âm ' + c['loa'])
                pa = [c['dap']] + c['nhieu']
                if len(set(pa)) != len(pa): loi.append('trùng phương án ' + c['ma'])
            if p['loai'] != 'am':
                ks = [a['k'] for a in (c.get('pa') or c.get('anh') or p.get('anh') or p.get('luaChon') or [])]
                if c['dap'] not in ks: loi.append('đáp án lạ ' + c['ma'])
        if p['loai'] in ('doc-ghep', 'doc-dien', 'doc-tranh'):
            dung_ = [c['dap'] for c in p['cau']]
            if len(set(dung_)) != len(dung_): loi.append('hai câu trùng đáp án ở ' + p['ten'])
        for a in p.get('anh', []) + [x for c in p['cau'] + ([p['vd']] if p.get('vd') else []) for x in c.get('anh', [])] + ([p['vd']['chen']] if p.get('vd', {}).get('chen', {}).get('src') else []):
            if not os.path.exists(os.path.join(GOC, a['src'])): loi.append('thiếu ảnh ' + a['src'])
    return loi

def duong_am(han, g):
    """File giọng của MỘT lời (có thể chưa thu: trang thi thử tự đọc bằng giọng máy khi chưa có file)."""
    k = chuan(han); h = hashlib.md5(k.encode()).hexdigest()[:10]
    return (BAN_DO.get(k) or 'assets/am/cau/%s.mp3' % h) if g == 'nu1' else 'assets/am/%s/%s.mp3' % (g, h)

def dung_thi(bai, d):
    """Đề "Thi thử trên máy" 40 câu = 8 phần của sách bài tập (bỏ ngữ âm) + câu bổ sung trong noi_dung_thi.py."""
    from noi_dung_thi import THEM, an
    them = THEM[bai['bai']]
    goc = [p for p in bai['phan'] if p['loai'] not in ('tm', 'vm', 'td', 'at')]
    phan = json.loads(json.dumps([p for p in d['phan'] if p['loai'] != 'am'], ensure_ascii=False))
    assert len(phan) == 8, 'Bài %d phải có 8 phần nghe + đọc' % bai['bai']
    for i, khoa in ((0, 'n1'), (1, 'n2'), (2, 'n3'), (3, 'n4'), (7, 'd4')):
        phan[i]['cau'] += json.loads(json.dumps(them[khoa], ensure_ascii=False))
    phan[2]['anh'] += [an(t, 'EF'[i]) for i, t in enumerate(them['anh3'])]
    for i in range(4):                                        # phần nghe: gắn đường dẫn file giọng cho từng lời
        raw = {c['ma']: c.get('giong') for c in ([goc[i]['vd']] if goc[i].get('vd') else []) + goc[i]['cau'] + them['n%d' % (i + 1)] if 'ma' in c}
        gvd = (goc[i].get('vd') or {}).get('giong')
        for c in ([phan[i]['vd']] if phan[i].get('vd') else []) + phan[i]['cau']:
            gs = (gvd if c.get('ma') == 'vd' else raw.get(c['ma'])) or ['nu1'] * len(c['loi'])
            cu = [x for x in c.pop('doc', '').split('|') if x]
            c.pop('giong', None)
            c['am'] = cu if len(cu) == len(c['loi']) else [duong_am(v['han'], g) for v, g in zip(c['loi'], gs)]
    return {'bai': bai['bai'], 'ten': bai['ten'], 'tenViet': bai['tenViet'], 'phienBan': '2026-11-25a', 'phan': phan}

def kiem_thi(e):
    loi = []
    for i, p in enumerate(e['phan']):
        if len(p['cau']) != 5: loi.append('thi: phần %d có %d câu' % (i + 1, len(p['cau'])))
        for c in p['cau'] + ([p['vd']] if p.get('vd') else []):
            ks = [a['k'] for a in (c.get('pa') or c.get('anh') or p.get('anh') or p.get('luaChon'))]
            if c['dap'] not in ks or len(set(ks)) != len(ks): loi.append('thi: đáp án lạ %s phần %d' % (c.get('ma'), i + 1))
            for a in c.get('anh', []) + p.get('anh', []):
                if not os.path.exists(os.path.join(GOC, a['src'])): loi.append('thi: thiếu ảnh ' + a['src'])
        if p['loai'] in ('tranh', 'doc-tranh', 'doc-ghep', 'doc-dien'):
            ds = [c['dap'] for c in p['cau']] + ([p['vd']['dap']] if p.get('vd') else [])
            if len(set(ds)) != len(ds): loi.append('thi: hai câu trùng đáp án phần %d' % (i + 1))
        if len({c['ma'] for c in p['cau']}) != len(p['cau']): loi.append('thi: trùng mã phần %d' % (i + 1))
    for p in e['phan'][:4]:
        for c in ([p['vd']] if p.get('vd') else []) + p['cau']:
            if len(c['am']) != len(c['loi']) or not all(c['am']): loi.append('thiếu đường dẫn giọng ' + str(c.get('ma')))
    return loi

if __name__ == '__main__':
    lenh = sys.argv[1] if len(sys.argv) > 1 else 'kiem'
    tong = []
    for b in BAI:
        d = dung(b); l = kiem(b, d); tong += l
        print('Bài %d: %s' % (b['bai'], ', '.join('%s %d câu' % (p['ten'], len(p['cau'])) for p in d['phan'])))
        if 4 <= b['bai'] <= 10:
            e = dung_thi(b, d); le = kiem_thi(e); tong += le; l = l + le
            if lenh == 'ghi':
                with open(os.path.join(GOC, 'data/bai/sach-bai-tap/thi-%d.json' % b['bai']), 'w', encoding='utf-8') as f:
                    json.dump(e, f, ensure_ascii=False, indent=1)
            thieu = sorted({u for p in e['phan'][:4] for c in p['cau'] for u in c['am'] if not os.path.exists(os.path.join(GOC, u))})
            print('  thi thử: %d câu · %d file giọng chưa thu' % (sum(len(p['cau']) for p in e['phan']), len(thieu)))
        for x in l: print('  ⚠', x)
        if lenh == 'ghi':
            os.makedirs(os.path.join(GOC, 'data/bai/sach-bai-tap'), exist_ok=True)
            with open(os.path.join(GOC, 'data/bai/sach-bai-tap/bai-%d.json' % b['bai']), 'w', encoding='utf-8') as f:
                json.dump(d, f, ensure_ascii=False, indent=1)
    print('Lỗi:', len(tong))
