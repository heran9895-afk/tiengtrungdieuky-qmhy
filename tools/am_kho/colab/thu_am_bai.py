# -*- coding: utf-8 -*-
"""Thu giọng Gemini cho MỘT BÀI HSK 3.0 (Bài 6, 7…) — mở rộng của thu_am.py (cùng sổ Colab).

  CAP = 'bai6' hoặc 'bai7' (TU = 1, DEN = 9999).
Gom mọi thứ loa của bài đọc (quy chuẩn 14 §2): từ, cụm, câu ví dụ, kho câu luyện, hỏi – đáp, hội thoại, ví dụ ngữ pháp,
Luyện ngữ pháp, chữ lẻ (chữ trong từ của bài, ghép chữ, bộ thủ). Hội thoại hai giọng (§4b):
  A nam Achird · B nữ Sulafat; nhân vật bài khóa theo giọng riêng (李文 Achird, 白家月 Leda, 安妮 Gacrux, 刘明 Charon, 王一雪 Gacrux).
File giọng khác Sulafat không vào bảng tra chung mà ghi thẳng vào ô dữ liệu của bài (xem day_len_bai).
"""
import os, re, json, shutil, sys

# giọng từng lượt thoại của hội thoại bài khóa (bên soạn đọc từ slide; cô Nhiên xác nhận trong file duyệt)
VAI = {
    (6, 'Bài khóa · Hỏi số điện thoại'): ['Achird', 'Leda', 'Achird'],
    (6, 'Bài khóa · Ngày mai đi siêu thị'): ['Achird', 'Leda', 'Achird', 'Leda'],
    (6, 'Bài đọc thêm · Bạn tôi Lý Nguyệt'): ['Sulafat'] * 4,   # HSK 2.0 Bài 6: bài đọc một người kể
    (7, 'Bài đọc thêm · Tiểu Nguyệt'): ['Sulafat'] * 4,   # HSK 2.0 Bài 7: bài đọc một người kể
    (8, 'Bài đọc thêm · Đi mua cốc'): ['Sulafat'] * 4,   # HSK 2.0 Bài 8: bài đọc một người kể
    (7, 'Bài khóa · Hẹn gặp lúc 2 giờ chiều'): ['Leda', 'Gacrux', 'Leda', 'Gacrux'],
    (7, 'Bài khóa · Xem phim hay còn việc'): ['Achird', 'Leda', 'Achird', 'Leda'],
    (7, 'Bài khóa · Đang ở đâu thế'): ['Gacrux', 'Charon', 'Gacrux', 'Gacrux', 'Charon'],
    (10, 'Bài khóa · Mua cốc'): ['Gacrux', 'Leda', 'Gacrux', 'Leda', 'Gacrux'],          # 王一雪 · 售货员 (nữ)
    (10, 'Bài khóa · Mua táo'): ['Gacrux', 'Leda', 'Gacrux', 'Leda', 'Gacrux'],
    (10, 'Bài khóa · Mua quần áo'): ['Charon', 'Gacrux', 'Charon', 'Gacrux', 'Charon', 'Gacrux'],   # 刘明 · 王一雪
    (10, 'Mua chuối ở cửa hàng'): ['Sulafat', 'Achird', 'Sulafat', 'Achird'],   # người bán nữ · khách nam
    (9, 'Bài đọc thêm · Nhà của Tiểu Nguyệt'): ['Sulafat'] * 4,   # HSK 2.0 Bài 9: bài đọc một người kể
    (11, 'Bài khóa · Đi tìm nhà hàng'): ['Leda', 'Achird', 'Leda', 'Achird'],          # 王一飞 · 李文
    (11, 'Bài khóa · Chuyện học đại học'): ['Leda', 'Achird', 'Leda', 'Achird'],       # 王一飞 · 李文
    (11, 'Bài khóa · Em trai vẫn đang ngủ'): ['Charon', 'Leda', 'Charon', 'Leda', 'Charon'],   # 刘明 · 刘小雪
}


DA_AM_THAT = set('行都分车看号差间还没长得着重背为乐种应数传量薄露调'
                 '好会假空教觉率便处调的了')   # chữ đa âm thật hay gặp (pypinyin liệt kê cả âm hiếm nên không dùng được)


def da_that(T, c):
    """Chữ đa âm thật (đọc khác nhau tùy từ): danh sách chọn tay, chữ khác một âm (biến thể thanh nhẹ, âm hiếm) thì không."""
    return c in DA_AM_THAT


def so_bai(cap):   # 'baithisbt' (thi thử trên máy, gom Bài 4–10 một lượt) tính là Bài 4 cho bước đẩy
    if str(cap) == 'baithisbt': return 4
    if str(cap) == 'baikt610': return 10              # đề Kiểm tra Bài 6–10 (bước đẩy không sửa tệp bài)
    if str(cap) == 'baithulai': return 10             # thu lại câu đọc sai chữ (bước đẩy không sửa tệp bài)
    if str(cap) == 'baibu': return 5                  # thu bù: lượt hội thoại còn thiếu nằm ở Bài 5
    if 'ontap' in str(cap): return 10                 # 'baiontap610': Ôn tập tổng hợp Bài 6–10 (bước đẩy không sửa tệp bài)
    return int(re.search(r'bai(\d+)', str(cap)).group(1))


def tep_bai(cap):
    """CAP 'bai6' → data/bai/bai-6.json (HSK 3.0); 'bai6h2' → data/hsk2/bai-6.json (HSK 2.0)."""
    return ('data/hsk2/bai-%d.json' if str(cap).endswith(('h2', 'h2sbt')) else 'data/bai/bai-%d.json') % so_bai(cap)


def gom_thi(T):
    """CAP = 'baithisbt': mọi lời nghe của đề "Thi thử trên máy" HSK 3.0 Bài 4–10 chưa có file giọng.
    Đường dẫn file lấy đúng như đề đang trỏ tới (data/bai/sach-bai-tap/thi-N.json, ô 'am')."""
    R = T.CFG['repo']; out, by = [], {}
    for n in range(4, 12):
        if not os.path.isfile(R + 'data/bai/sach-bai-tap/thi-%d.json' % n): continue
        d = json.load(open(R + 'data/bai/sach-bai-tap/thi-%d.json' % n))
        for p in d['phan'][:4]:
            for c in ([p['vd']] if p.get('vd') else []) + p['cau']:
                for l, f in zip(c['loi'], c['am']):
                    if os.path.isfile(R + f): continue
                    thu, ten = f.split('/')[-2], f.split('/')[-1][:-4]
                    giong = {'nam1': 'Achird'}.get(thu, 'Sulafat'); k = T.chuan(l['han']); id_ = k + '|' + giong
                    if id_ in by: continue
                    it = dict(id=id_, k=k, text=T.gon(l['han']), py=(l.get('py') or '').replace('·', '').strip(), typ='cau', thu=thu,
                              src='Thi thử Bài %d · %s' % (n, p['ten']), ten=ten, o=None, trang='cho', giong=giong, tg=[], co=[], alt='')
                    by[id_] = it; out.append(it)
    return out, []


def gom_kt(T):
    """CAP = 'baikt610': lời nghe của 2 đề Kiểm tra Bài 6–10 (đề thường + đề mô phỏng HSK; đề nằm trên máy chủ, không ở repo) — danh sách
    tools/am_kho/colab/kt-6-10.json: [{han, py, giong, f}], f là đường dẫn file đề đang trỏ tới (assets/am/kt/…)."""
    R = T.CFG['repo']; out, by = [], {}
    for l in json.load(open(R + 'tools/am_kho/colab/kt-6-10.json')):
        f = l['f']
        if os.path.isfile(R + f): continue
        k = T.chuan(l['han']); id_ = k + '|' + l['giong']
        if id_ in by: continue
        it = dict(id=id_, k=k, text=T.gon(l['han']), py=(l.get('py') or '').replace('·', '').strip(), typ='cau', thu='kt',
                  src='Kiểm tra Bài 6–10', ten=f.split('/')[-1][:-4], o=None, trang='cho', giong=l['giong'], tg=[], co=[], alt='')
        by[id_] = it; out.append(it)
    return out, []


GIONG_NV = {'安妮': 'Leda', '白家月': 'Leda', '陈天中': 'Iapetus', '天中': 'Iapetus', '刘明': 'Charon', '杨同乐': 'Charon',
            '王一雪': 'Gacrux', '李文': 'Achird', '王一飞': 'Puck', '售货员': 'Sulafat'}   # như Ôn tập 1–5 (commit 5fac6880)


def tach_doan(han, py=''):
    """Tách đoạn văn thành [(câu, pinyin)] theo 。？！ ; pinyin tách theo . ? ! (lệch số câu thì bỏ pinyin)."""
    cs = [x for x in re.findall(r'[^。？！]+[。？！]?', han or '') if x.strip()]
    ps = [x.strip() for x in re.findall(r'[^.?!]+[.?!]?', py or '') if x.strip()]
    if len(ps) != len(cs): ps = [''] * len(cs)
    return list(zip(cs, ps))


def gom_thu_lai(T):
    """CAP = 'baithulai' (28/12/2026): thu lại câu / cụm Gemini đọc sai chữ, danh sách tools/am_kho/colab/thu-lai.json
    [{ma, o, han, py, f, dot, nghe, gui}]; nghe = 0: máy nghe đúng hết từng âm thì khỏi đưa ra ô 4; gui = chữ gửi Gemini (đồng âm); f = file đang dùng trên web (bản mới ghi đè đúng tên đó). Muốn thu lại một câu lần nữa: tăng `dot`."""
    out = []; T.CFG['chat'] = True   # đợt này máy kiểm chặt: lệch một âm là tự thu lại / đưa ra ô 4
    for l in json.load(open(T.CFG['repo'] + 'tools/am_kho/colab/thu-lai.json')):
        thu, ten = l['f'].split('/')[-2], l['f'].split('/')[-1][:-4]; k = T.chuan(l['han'])
        out.append(dict(id='%s|lai%d' % (k, l.get('dot', 1)), k=k, text=T.gon(T.thay_am(l['han'], l.get('py', ''))), py=(l.get('py') or '').replace('·', '').replace('∥', '').strip(),
                        typ='cau' if thu != 'tu' else 'tu', thu=thu, src='%s %s' % (l['ma'], l['o']), ten=ten, o=None, trang='cho',
                        giong='Sulafat', tg=[], co=['thu lại: nghe kỹ từng chữ'] if l.get('nghe', 1) else [], alt=T.khong_dau((l.get('py') or '').replace('·', '')) if l.get('nghe', 1) else ''))
    return out, []


def gom_ontap(T, cap):
    """CAP = 'baiontap610': mọi câu có loa của Ôn tập tổng hợp Bài 6–10 (data/bai/on-tap-6-10.json) chưa có file:
    loa / câu đúng của các phần trắc nghiệm, cả bài đọc (một giọng), đáp án Bài dịch; bài nghe hội thoại thu từng lượt theo giọng nhân vật."""
    ten_ot = '1-5' if str(cap) == 'baiontap15' else '6-10'      # 'baiontap15' (28/12/2026): chỉ thu phần Dịch (soạn lại 23/12), phần khác đã đủ giọng
    R = T.CFG['repo']; d = json.load(open(R + 'data/bai/on-tap-%s.json' % ten_ot)); B = json.load(open(R + 'assets/am/ban-do.json'))
    out, by = [], {}

    def them(han, py, src, giong='Sulafat'):
        k = T.chuan(han)
        if not k or (giong == 'Sulafat' and k in B): return
        thu = T.GIONG_DIR.get(giong) or 'cau'; ten = T.md10(k)
        if os.path.exists(R + 'assets/am/%s/%s.mp3' % (thu, ten)): return
        id_ = k + '|' + giong
        if id_ in by: return
        ngan = len(k) <= 5 and not re.search(r'[，。？！、：]', k)
        it = dict(id=id_, k=k, text=T.gon(han), py=(py or '').replace('·', '').strip(), typ='tu' if ngan else 'cau', thu=thu,
                  src='Ôn tập %s · ' % ten_ot.replace('-', '–') + src, ten=ten, o=None, trang='cho', giong=giong, tg=[], co=[], alt='')
        by[id_] = it; out.append(it)
    dam = lambda g: (re.findall(r'\*\*(.+?)\*\*', g or '') or [''])[0]
    for ph, p in (d['phan'].items() if ten_ot == '6-10' else []):
        for c in p.get('cau', []):
            if c.get('hienSau'):                              # nghe hội thoại: từng lượt, giọng nhân vật
                for l in c['hienSau']: them(l['han'], l.get('py'), ph, GIONG_NV.get(l['ai'], 'Sulafat'))
            elif c.get('loa'):
                py = c.get('pyDoc') or (c['dap'] if c.get('nhom') == 'A5' else '') or (dam(c.get('giai')) if c.get('nhom') in ('F1', 'F2') else '')
                them(c['loa'], py, ph)
            if c.get('cauDung'): them(c['cauDung'].replace(' — ', ''), (c.get('py') or '').replace(' — ', ' '), ph)
        for b in p.get('bai', []):
            for v in b['van']: them(v['han'], v.get('py'), ph + ' · từng câu bài đọc')   # cả bài = ghép file từng câu (bài dài cắt hay hụt)
            for c in b['cau']: them(c['cauDung'].replace(' — ', ''), (c.get('py') or '').replace(' — ', ' '), ph)
    di = d['dich']
    for c in di['cau']:
        if c.get('ve'):
            for v in c['ve']: them(v['zh'][0], v.get('py'), 'dịch câu')
        them(c['zh'][0], c.get('py'), 'dịch câu')
    for h in di['hoiThoai']:
        for l in h['luot']: them(l['zh'][0], l.get('py'), 'dịch hội thoại')
    for h in di['doanVan']:
        for l in h['cau']: them(l['zh'][0], l.get('py'), 'dịch đoạn văn')
    kn = R + 'data/bai/khau-ngu-6-10.json'                  # Khẩu ngữ 6–10: câu nghe, câu hỏi, câu mẫu, đoạn mẫu
    if ten_ot == '6-10' and os.path.isfile(kn):
        for g in json.load(open(kn))['goi']:
            for c in g['cau']:
                if c.get('q'): them(c['q'], c.get('qp'), 'khẩu ngữ gói %d' % g['so'])
                if c.get('h') and '……' not in c['h']:
                    cs = tach_doan(c['h'], c.get('p'))
                    if len(cs) > 2:                           # đoạn mẫu dài: thu từng câu, nút loa ghép lại (cắt cả đoạn hay hụt)
                        for h_, p_ in cs: them(h_, p_, 'khẩu ngữ gói %d · từng câu đoạn mẫu' % g['so'])
                    else: them(c['h'], c.get('p'), 'khẩu ngữ gói %d' % g['so'])
                for q in c.get('hoi', []) or []: them(q[0], q[1], 'khẩu ngữ gói %d' % g['so'])
    return out, []


def ghep_hoi_thoai_ontap(T):
    """Sau khi đẩy: bài nghe hội thoại của Ôn tập 6–10 → ban-do[câu loa] = 'file lượt 1|file lượt 2' (đủ file mới ghi)."""
    R = T.CFG['repo']; d = json.load(open(R + 'data/bai/on-tap-6-10.json'))
    f = R + 'assets/am/ban-do.json'; B = json.load(open(f)); n = 0
    for c in d['phan']['nghe']['cau']:
        if not c.get('hienSau'): continue
        ds = []
        for l in c['hienSau']:
            g = GIONG_NV.get(l['ai'], 'Sulafat'); k = T.chuan(l['han'])
            p = 'assets/am/%s/%s.mp3' % (T.GIONG_DIR.get(g) or 'cau', T.md10(k))
            if g == 'Sulafat' and k in B: p = B[k]
            ds.append(p if os.path.exists(R + p) else None)
        if all(ds) and B.get(T.chuan(c['loa'])) != '|'.join(ds): B[T.chuan(c['loa'])] = '|'.join(ds); n += 1
    for bd in d['phan']['doc-hieu']['bai']:                  # nút loa "cả bài" của Đọc hiểu: phát lần lượt từng câu
        ds = [B.get(T.chuan(v['han'])) for v in bd['van']]
        k = T.chuan(''.join(v['han'] for v in bd['van']))
        if all(ds) and all(os.path.exists(R + p) for p in ds) and B.get(k) != '|'.join(ds): B[k] = '|'.join(ds); n += 1
    kn = R + 'data/bai/khau-ngu-6-10.json'                  # đoạn mẫu khẩu ngữ: phát lần lượt từng câu
    if os.path.isfile(kn):
        for g in json.load(open(kn))['goi']:
            for c in g['cau']:
                h = c.get('h') or ''
                if '……' in h: continue
                cs = tach_doan(h)
                if len(cs) <= 2: continue
                ds = [B.get(T.chuan(x)) for x, _ in cs]
                k = T.chuan(h)
                if all(ds) and all(os.path.exists(R + p) for p in ds) and B.get(k) != '|'.join(ds): B[k] = '|'.join(ds); n += 1
    json.dump({k: B[k] for k in sorted(B)}, open(f, 'w'), ensure_ascii=False, separators=(',', ':'))
    return n


def gom_bu(T):
    """CAP = 'baibu' (28/12/2026): thu bù mọi mục có loa của CÁC BÀI HỌC (HSK 2.0 + 3.0) mà web còn đọc giọng máy.
    Tự quét lại dữ liệu mỗi lần chạy, nên bài nào thiếu câu sau này cũng dùng lại được; mục đã có file thì không thu lại."""
    import glob
    R = T.CFG['repo']; B = json.load(open(R + 'assets/am/ban-do.json')); out, by = [], {}
    co_file = lambda doc: bool(doc) and '.mp3' in doc and all(os.path.isfile(R + x) for x in doc.split('|'))

    def them(han, py, typ, src, giong='Sulafat', tg=None):
        han = (han or '').strip(); k = T.chuan(han)
        if not re.search('[\u4e00-\u9fff]', han) or k in B or k in ('了', '么'): return
        id_ = k if giong == 'Sulafat' else k + '|' + giong
        if id_ in by: return
        py = (py or '').replace('·', '').replace('∥', '').strip()
        it = dict(id=id_, k=k, text=T.gon(han), py=py, typ=typ, thu=T.GIONG_DIR.get(giong) or ('cau' if typ == 'cau' else 'tu'),
                  src=src, ten=T.md10(id_), o=None, trang='cho', giong=giong, tg=[list(t) for t in (tg or [])], alt='')
        co = []
        dk = T.chu_doc_khac(it['py'] and it['text'])
        if dk: co.append('đa âm ' + ''.join(dk))
        if re.search(r'.儿', it['text']): co.append('儿化')
        if T.ten_rieng(it['py'], it['typ']): co.append('tên riêng')
        it['co'] = co
        by[id_] = it; out.append(it)
    tep = sorted(glob.glob(R + 'data/bai/bai-*.json') + glob.glob(R + 'data/hsk2/bai-*.json'))
    for f in tep:
        d = json.load(open(f, encoding='utf-8')); n = re.search(r'bai-(\d+)', f).group(1)
        ten = ('HSK 2.0' if '/hsk2/' in f else 'HSK 3.0') + ' Bài ' + n + ' · '
        for w in d.get('tu', []):
            if not co_file(w.get('Đọc từ')): them(w['Chữ Hán'], w.get('Pinyin'), 'tu', ten + 'từ')
            for l in (w.get('Cụm từ') or '').split('\n'):
                p = [x.strip() for x in l.split('|')]
                if p[0]: them(p[0], p[1] if len(p) > 1 else '', 'tu', ten + 'cụm từ')
            for i in '12':
                c = w.get('Câu ' + i)
                if c and '\n' not in c and not co_file(w.get('Đọc câu ' + i)): them(c, w.get('Pinyin câu ' + i), 'cau', ten + 'câu ví dụ')
        for c in d.get('cauLuyen', []):
            if not co_file(c.get('doc')): them(c['han'], c.get('py'), 'cau', ten + 'câu luyện')
        for h in d.get('hoiDap', []):
            for a in [h['hoi'], h['dap']] + h.get('nhieu', []):
                if not co_file(a[3] if len(a) > 3 else ''): them(a[0], a[1], 'cau', ten + 'hỏi – đáp')
        for i, h in enumerate(d.get('hoiThoai', [])):
            for j, l in enumerate(h['luot']):
                if co_file(l.get('doc')): continue
                nam = j % 2 == 0 and f.endswith('data/bai/bai-5.json')     # lượt của người A: giọng nam, ghi thẳng vào ô (chỉ ở tệp bước đẩy có sửa)
                them(l['han'], l.get('py'), 'cau', ten + 'hội thoại', 'Achird' if nam else 'Sulafat', [('ht', i, j)] if nam else None)
            for v in (h.get('nhieu') or {}).values():
                for x in v: them(x['han'], x.get('py'), 'cau', ten + 'hội thoại')
        for g in d.get('nguPhap', []):
            for y in g.get('y', []):
                for c in y.get('cum', []): them(c[0], c[1], 'tu', ten + 'cụm ngữ pháp')
                for v in y.get('viDu', []): them(v[0], v[1], 'cau', ten + 'ví dụ ngữ pháp')
        for b in d.get('boThu', []):
            if b.get('docAm'): them(b['docAm'], {'秃宝盖': 'tū bǎogài'}.get(b['docAm'], ''), 'tu', ten + 'bộ thủ')
    return out, []


def ten_sach(k):
    """Tên file giọng của hai bộ sách HSK 7–9: 12 ký tự đầu của SHA-256(chữ đã chuẩn hóa). Web tự tính lại tên này để tìm file (hoc-rieng.js, timSach),
    nên KHÔNG ghi chữ của sách vào bảng tra công khai."""
    import hashlib
    return hashlib.sha256(k.encode()).hexdigest()[:12]


def gom_sach(T, cap):
    """CAP = 'sachbai-dingshi' | 'sachbai-zonghe1..3' (28/12/2026): từ + câu ví dụ của 顶石中文 và 高级中文综合教程 chưa có giọng.
    Danh sách nằm trong Drive của cô (thu_am_kho/sach-79.json: [{d: đợt, t: chữ, p: pinyin, l: tu|chu|cau, s: nguồn}]), không để trên kho công khai."""
    f = T.CFG['work'] + 'sach-79.json'
    if not os.path.isfile(f): raise RuntimeError('Không thấy danh sách %s trong Drive. Cô nhắn bên soạn đưa lại file nhé.' % f)
    R = T.CFG['repo']; B = json.load(open(R + 'assets/am/ban-do.json')); out, by, bo = [], set(), []
    fd = R + 'assets/am/sach/ds.json'; da = set(json.load(open(fd))) if os.path.isfile(fd) else set()
    for o in json.load(open(f, encoding='utf-8')):
        if 'sachbai-' + o['d'] != str(cap): continue
        k = T.chuan(o['t']); ten = ten_sach(k)
        if k in by: continue
        if k in B or ten in da: bo.append((o['s'], 'đã có file')); continue
        by.add(k); py, typ = o['p'], o['l']
        it = dict(id=k, k=k, text=T.gon(T.thay_am(o['t'], py)), py=py.replace('·', '').strip(), typ=typ, thu='sach', src=o['s'], ten=ten, o=None,
                  trang='cho', giong='Sulafat', tg=[])
        co, dk = [], T.chu_doc_khac(it['text'])
        if typ == 'chu':
            c = T.han(it['text']); am = T.cac_am(c); p0 = T.khong_dau(it['py'])
            dk = [c] if p0 != T.khong_dau(am[0]) or it['py'] != am[0] and any(T.khong_dau(x) == p0 and x != it['py'] for x in am) else []
        if dk: co.append('đa âm ' + ''.join(dk))
        if T.ten_rieng(it['py'], typ): co.append('tên riêng')
        lech = typ == 'chu' or ('儿' not in it['text'] and T.khong_dau(it['py']) != ''.join(T.py_asr(it['text'])))
        it['co'] = co; it['alt'] = T.khong_dau(it['py']) if lech else ''
        out.append(it)
    return out, bo


def day_len_sach(T, cap, tu, den, token, ten, email):
    """Đẩy giọng hai bộ sách: file vào assets/am/sach/, tên file vào assets/am/sach/ds.json (chỉ có mã, không có chữ)."""
    R = T.CFG['repo']; D = T.thu_muc(cap, tu, den); ds = T._doc(D + 'ds.json')
    di = [it for it in ds if it.get('file') and not it.get('da_day') and not T.can_nghe(it) and it.get('quyet') != 'thu_lai']
    cho = [it for it in ds if not it.get('da_day') and it not in di]
    if not di: print('Không có mục mới để đẩy. Còn chờ: %d' % len(cho)); return
    url = 'https://x-access-token:%s@github.com/%s.git' % (token, T.CFG['kho'])
    T._git('config', 'user.name', ten); T._git('config', 'user.email', email)
    for lan in range(3):
        T._git('fetch', '--depth', '1', url, 'main', an=token); T._git('reset', '--hard', 'FETCH_HEAD')
        os.makedirs(R + 'assets/am/sach', exist_ok=True); fd = R + 'assets/am/sach/ds.json'
        da = set(json.load(open(fd))) if os.path.isfile(fd) else set(); n0 = len(da); tep = []
        for it in di:
            p = 'assets/am/sach/%s.mp3' % it['ten']; shutil.copy(it['file'], R + p); tep.append(p); da.add(it['ten'])
        json.dump(sorted(da), open(fd, 'w'), separators=(',', ':'))
        nhom = [tep[i:i + 1900] for i in range(0, len(tep), 1900)]
        for i, g in enumerate(nhom, 1):
            T._git('add', *g)
            if i == len(nhom): T._git('add', 'assets/am/sach/ds.json')
            T._git('commit', '-q', '-m', 'Giọng Gemini bộ sách HSK 7–9 (%s): %d file%s' % (str(cap)[8:], len(di), ' (phần %d/%d)' % (i, len(nhom)) if len(nhom) > 1 else ''))
        try: T._git('push', url, 'HEAD:main', an=token); break
        except RuntimeError as e: print('Đẩy chưa được, thử lại…', e)
    else: raise RuntimeError('Đẩy không được sau 3 lần.')
    for it in di: it['da_day'] = True
    T._ghi(D + 'ds.json', ds)
    print('✓ Đã đẩy %d file; giọng bộ sách trên web %d → %d. Còn chờ nghe / thu lại: %d.' % (len(di), n0, len(da), len(cho)))


def gom_bai(T, cap):
    if str(cap).startswith('sachbai'): return gom_sach(T, cap)
    if 'ontap' in str(cap): return gom_ontap(T, cap)
    if str(cap) == 'baithisbt': return gom_thi(T)
    if str(cap) == 'baikt610': return gom_kt(T)
    if str(cap) == 'baibu': return gom_bu(T)
    if str(cap) == 'baithulai': return gom_thu_lai(T)
    if str(cap).endswith('sbt'): return gom_sbt(T, cap)
    n = so_bai(cap); R = T.CFG['repo']
    d = json.load(open(R + tep_bai(cap)))
    B = json.load(open(R + 'assets/am/ban-do.json'))
    out, by, bo = [], {}, []

    def add(text, py, typ, src, giong='Sulafat', tg=None, alt_text=None):
        text = (text or '').strip()
        if not text or text == '-' or text.startswith('assets/'): return None
        k = T.chuan(text)
        if k in ('了', '么', '了。', '么。'): bo.append((src, text + ' (đứng riêng, để giọng máy)')); return None
        py = (py or '').replace('·', '').replace('∥', '').strip()
        rieng = giong != 'Sulafat' or (tg and any(t[0] == 'tu' for t in tg))   # giọng khác, hoặc chữ đa âm ghi thẳng ô
        if not rieng and k in B:
            if tg: bo.append(['san', [list(t) for t in tg], B[k]])
            return None
        id_ = k + '|' + giong + ('|' + T.khong_dau(py) if tg and tg[0][0] == 'tu' else '') if rieng else k
        if id_ in by:
            if tg: by[id_]['tg'] += [list(t) for t in tg]
            return by[id_]
        it = dict(id=id_, k=k, text=T.gon(text), py=py, typ=typ, thu=(T.GIONG_DIR.get(giong) or ('cau' if typ == 'cau' else 'tu')),
                  src=src, ten=T.md10(id_ if rieng else k), o=None, trang='cho', giong=giong, tg=[list(t) for t in (tg or [])])
        by[id_] = it; out.append(it); return it

    thu_tu = {}
    # ---------- 1. Từ, cụm, câu của thẻ từ vựng ----------
    for w in d['tu']:
        ma, han = w['Mã'], w['Chữ Hán']; py = w['Pinyin']
        if len(T.han(han)) == 1 and da_that(T, T.han(han)):
            add(han, py, 'chu', ma + ' từ', tg=[('tu', ma, 'Đọc từ')])
        else:
            add(han, py, 'tu', ma + ' từ')
        for l in (w.get('Cụm từ') or '').split('\n'):
            p = [x.strip() for x in l.split('|')]
            if p[0]: add(p[0], p[1] if len(p) > 1 else '', 'tu', ma + ' cụm')
        for i in (1, 2):
            c = w.get('Câu %d' % i); pc = w.get('Pinyin câu %d' % i) or ''
            if not c: continue
            if '\n' in c:   # hội thoại A / B trong câu ví dụ: mỗi lời một file, A nam, B nữ
                ls = c.split('\n'); ps = pc.split('\n')
                for j, (lh, lp) in enumerate(zip(ls, ps)):
                    vai = lh[:1]; lh2 = re.sub(r'^[AB][：:]', '', lh); lp2 = re.sub(r'^[AB]:\s*', '', lp)
                    gi = 'Achird' if vai == 'A' else 'Sulafat'
                    add(lh2, lp2, 'cau', ma + ' câu%d%s' % (i, vai), giong=gi, tg=[('tuP', ma, 'Đọc câu %d' % i, j)])
            else:
                add(c, pc, 'cau', ma + ' câu%d' % i)
    # ---------- 2. Kho câu luyện ----------
    for c in d.get('cauLuyen', []): add(c['han'], c.get('py'), 'cau', 'cauLuyen')
    # ---------- 3. Hỏi – đáp (hỏi nam Achird, đáp và câu nhiễu nữ Sulafat) ----------
    for i, h in enumerate(d.get('hoiDap', [])):
        add(h['hoi'][0], h['hoi'][1], 'cau', 'hoiDap%d hỏi' % i, giong='Achird', tg=[('hd', i, 'hoi')])
        add(h['dap'][0], h['dap'][1], 'cau', 'hoiDap%d đáp' % i)
        for a in h.get('nhieu', []): add(a[0], a[1], 'cau', 'hoiDap%d nhiễu' % i)
    # ---------- 4. Hội thoại ----------
    for i, h in enumerate(d.get('hoiThoai', [])):
        vai = VAI.get((n, h['ten']))
        for j, l in enumerate(h['luot']):
            gi = vai[j] if vai else ('Achird' if j % 2 == 0 else 'Sulafat')
            add(l['han'], l.get('py'), 'cau', 'hoiThoai%d.%d' % (i, j), giong=gi, tg=[('ht', i, j)] if gi != 'Sulafat' else None)
        for v in (h.get('nhieu') or {}).values():
            for x in v: add(x['han'], x.get('py'), 'cau', 'hoiThoai%d nhiễu' % i)
    # ---------- 5. Ngữ pháp: cụm, ví dụ ----------
    for g in d.get('nguPhap', []):
        for y in g.get('y', []):
            for c in y.get('cum', []): add(c[0], c[1], 'tu', 'NP ' + g['id'] + ' cụm')
            for v in y.get('viDu', []): add(v[0], v[1], 'cau', 'NP ' + g['id'] + ' ví dụ')
    # ---------- 6. Luyện ngữ pháp ----------
    npl = d.get('nguPhapLuyen', {})
    for c in npl.get('cau', []):
        dang = c.get('dang')
        if dang == 'chon' and c.get('kieu') != 'py' and c.get('dap') and '＿' in c.get('cau', ''): add(c['cau'].replace('＿', c['dap']), c.get('py'), 'cau', 'NPL chọn')
        elif dang == 'chon' and c.get('kieu') == 'py': add(c['cau'], c.get('py'), 'cau', 'NPL py')
        elif dang == 'dungSai':
            add(c['cau'], c.get('py'), 'cau', 'NPL đúng/sai')
            if c.get('sua'): add(c['sua'], c.get('pySua'), 'cau', 'NPL sửa')
        elif dang == 'hoi':
            add(c['dap'], c.get('pyDap'), 'cau', 'NPL đáp'); add(c['hoi'], c.get('pyHoi'), 'cau', 'NPL hỏi')
        elif dang == 'xep': add(c['cau'], c.get('py'), 'cau', 'NPL xếp')
    # ---------- 7. Chữ lẻ: chữ trong từ của bài, ghép chữ, bộ thủ ----------
    AM = {'超': 'chāo', '市': 'shì', '晚': 'wǎn', '边': 'biān', '免': 'miǎn', '走': 'zǒu'}
    chu = []
    for w in d['tu']:
        for c in T.han(w['Chữ Hán']):
            if c not in chu: chu.append(c)
    for g in d.get('ghepChu', []):
        if g['chu'] not in chu: chu.append(g['chu'])
    for b in d.get('boThu', []):
        da = b.get('docAm', '')
        if len(T.han(da)) == 1 and da not in chu: chu.append(da)
    for c in chu:
        if c in '了么' or not ('一' <= c <= '鿿'): continue
        card = [w for w in d['tu'] if w['Chữ Hán'] == c]
        py = ''
        bt = [b for b in d.get('boThu', []) if b.get('docAm') == c]
        if card: continue   # chữ đứng riêng đã thu ở thẻ
        if bt: py = bt[0]['pinyin'] if c != '头' else 'tóu'
        elif c in AM: py = AM[c]
        else: py = T.cac_am(c)[0]
        add(c, py, 'chu', 'chữ lẻ')
    # cờ "cô cần nghe" (giống gom): thanh điệu đa âm, 儿化, tên riêng
    for it in out:
        co = []
        dk = T.chu_doc_khac(it['py'] and it['text'])
        lech = it['typ'] == 'chu' or (it['py'] and '儿' not in it['text'] and T.khong_dau(it['py']) != ''.join(T.py_asr(it['text'])))
        if it['typ'] == 'chu' and da_that(T, it['text']): co.append('chữ lẻ đa âm ' + it['text'])
        elif dk: co.append('đa âm ' + ''.join(dk))
        if re.search(r'.儿', it['text']): co.append('儿化')
        if T.ten_rieng(it['py'], it['typ']): co.append('tên riêng')
        if it['giong'] not in ('Sulafat',) and it['typ'] != 'chu': pass
        it['co'] = co
        it['alt'] = T.khong_dau(it['py']) if lech else ''
    if str(cap).endswith('bao'):   # CAP 'bai5bao': chỉ các mục có chữ 包 (bổ sung chữ 包, HSK 3.0 Bài 5)
        out = [it for it in out if '包' in it['text']]
    return out, bo


GIONG_SBT = {'nu1': 'Sulafat', 'nam1': 'Achird', 'nu2': 'Leda', 'nu3': 'Gacrux', 'nam3': 'Charon'}


def gom_sbt(T, cap):
    """CAP = 'bai6sbt' / 'bai7sbt': lời nghe của Sách bài tập (tools/sach_bai_tap/noi_dung.py) chưa có file giọng Gemini."""
    n = so_bai(cap); R = T.CFG['repo']
    sys.path.insert(0, R + 'tools/sach_bai_tap')
    import importlib
    if str(cap).endswith('h2sbt'):      # CAP = 'bai3h2sbt'…'bai7h2sbt': Sách bài tập HSK 2.0 (tools/sach_bai_tap/noi_dung_h2.py)
        import noi_dung_h2 as noi_dung
    else:
        import noi_dung
    importlib.reload(noi_dung)
    B = json.load(open(R + 'assets/am/ban-do.json'))
    out, by = [], {}
    bai = [b for b in noi_dung.BAI if b['bai'] == n][0]
    for p in bai['phan']:
        for c in p['cau']:
            if not isinstance(c, dict) or 'loi' not in c: continue
            gs = c.get('giong') or ['nu1'] * len(c['loi'])
            for l, g in zip(c['loi'], gs):
                giong = GIONG_SBT[g]; k = T.chuan(l['han'])
                if giong == 'Sulafat' and k in B: continue
                thu = T.GIONG_DIR.get(giong) or 'cau'; ten = T.md10(k)
                if os.path.exists(R + 'assets/am/%s/%s.mp3' % (thu, ten)): continue
                id_ = k + '|' + giong
                if id_ in by: continue
                py = (l.get('py') or '').replace('·', '').strip()
                it = dict(id=id_, k=k, text=T.gon(l['han']), py=py, typ='cau', thu=thu, src='Sách bài tập · ' + p['ten'], ten=ten, o=None,
                          trang='cho', giong=giong, tg=[], co=[], alt='')
                by[id_] = it; out.append(it)
    return out, []


def day_len_bai(T, cap, tu, den, token, ten, email):
    """Đẩy mục đã đạt lên nhánh CFG['nhanh'] (Bài mới: nhánh riêng, chưa vào main)."""
    if str(cap).startswith('sachbai'): return day_len_sach(T, cap, tu, den, token, ten, email)
    n = so_bai(cap); R = T.CFG['repo']; nhanh = T.CFG.get('nhanh') or 'main'
    D = T.thu_muc(cap, tu, den); ds = T._doc(D + 'ds.json'); bo = T._doc(D + 'bo.json', []); T.bo_da_nan(ds)
    di = [it for it in ds if it.get('file') and not it.get('da_day') and not T.can_nghe(it) and it.get('quyet') != 'thu_lai']
    cho = [it for it in ds if not it.get('da_day') and it not in di]
    if not di: print('Không có mục mới để đẩy. Còn chờ: %d' % len(cho)); return
    url = 'https://x-access-token:%s@github.com/%s.git' % (token, T.CFG['kho'])
    T._git('config', 'user.name', ten); T._git('config', 'user.email', email)
    for lan in range(3):
        T._git('fetch', '--depth', '1', url, nhanh, an=token); T._git('reset', '--hard', 'FETCH_HEAD')
        them, tep, duong = {}, [], {}
        for it in ds:   # đường dẫn của mọi mục đã có file (cả mục đẩy từ lần trước)
            if it.get('file') and (it in di or it.get('da_day')): duong[it['id']] = 'assets/am/%s/%s.mp3' % (it['thu'], it['ten'])
        for it in di:
            p = duong[it['id']]; os.makedirs(os.path.dirname(R + p), exist_ok=True); shutil.copy(it['file'], R + p); tep.append(p)
            if it['giong'] == 'Sulafat' and not any(t[0] == 'tu' for t in it['tg']): them[it['k']] = p
        f = R + tep_bai(cap); s = open(f, encoding='utf-8').read(); d = json.loads(s)
        vt = {w['Mã']: w for w in d['tu']}
        parts = {}
        for b in bo:
            if b and b[0] == 'san':
                for t in b[1]: parts.setdefault((t[1], t[2]), {})[t[3]] = b[2]
        for it in ds:
            p = duong.get(it['id'])
            if not p: continue
            for t in it['tg']:
                if t[0] == 'tu': vt[t[1]][t[2]] = p
                elif t[0] == 'tuP': parts.setdefault((t[1], t[2]), {})[t[3]] = p
                elif t[0] == 'hd':
                    h = d['hoiDap'][t[1]][t[2]]; h[3:] = [p]
                elif t[0] == 'ht': d['hoiThoai'][t[1]]['luot'][t[2]]['doc'] = p
        for (ma, o), pp in parts.items():
            soLoi = len([l for l in vt[ma]['Câu ' + o[-1]].split('\n')])
            if all(j in pp for j in range(soLoi)): vt[ma][o] = '|'.join(pp[j] for j in range(soLoi))
        open(f, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + ('\n' if s.endswith('\n') else ''))
        sys.path.insert(0, R + 'tools'); import importlib, ban_do_am; importlib.reload(ban_do_am)
        n0 = len(json.load(open(R + 'assets/am/ban-do.json'))); ban_do_am.tao(them)
        if 'ontap' in str(cap): ghep_hoi_thoai_ontap(T)
        n1 = len(json.load(open(R + 'assets/am/ban-do.json')))
        nhom = [tep[i:i + 1900] for i in range(0, len(tep), 1900)]
        for k, g in enumerate(nhom, 1):
            T._git('add', *g)
            if k == len(nhom): T._git('add', 'assets/am/ban-do.json', tep_bai(cap))
            T._git('commit', '-q', '-m', ('Giọng Gemini Ôn tập tổng hợp Bài %s: %d file' % ('1–5' if str(cap) == 'baiontap15' else '6–10', len(di)) if 'ontap' in str(cap) else 'Giọng Gemini Thi thử trên máy Bài 4–10: %d file' % len(di) if str(cap) == 'baithisbt' else 'Giọng Gemini Kiểm tra Bài 6–10: %d file' % len(di) if str(cap) == 'baikt610' else 'Giọng Gemini thu bù các bài học: %d file' % len(di) if str(cap) == 'baibu' else 'Giọng Gemini thu lại câu đọc sai chữ: %d file' % len(di) if str(cap) == 'baithulai' else 'Giọng Gemini Bài %d%s: %d file' % (n, ' (HSK 2.0)' if str(cap).endswith('h2') else '', len(di))) + (' (phần %d/%d)' % (k, len(nhom)) if len(nhom) > 1 else ''))
        try:
            T._git('push', url, 'HEAD:' + nhanh, an=token); break
        except RuntimeError as e:
            print('Đẩy chưa được, thử lại…', e)
    else:
        raise RuntimeError('Đẩy không được sau 3 lần.')
    for it in di: it['da_day'] = True
    T._ghi(D + 'ds.json', ds)
    print('✓ Đã đẩy %d file lên nhánh %s; bảng tra %d → %d mục. Còn chờ nghe / thu lại: %d.' % (len(di), nhanh, n0, n1, len(cho)))
