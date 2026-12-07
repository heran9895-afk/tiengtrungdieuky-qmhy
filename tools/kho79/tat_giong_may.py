#!/usr/bin/env python3
"""Kho HSK 7–9: mục (từ, câu) chưa có file giọng Sulafat -> ghi '-' vào cột Đọc
để web hiện "Phát âm đang cập nhật" thay vì giọng máy (cô chốt 08/12/2026).
Sổ thu âm Colab (thu_am.py) vẫn thu các mục '-' theo chữ Hán gốc và ghi đường dẫn file thẳng vào ô đó.
  python3 tools/kho79/tat_giong_may.py
"""
import json, os, re
GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
KHO = os.path.join(GOC, 'data/tu-vung/cap-7-9.json')
BD = json.load(open(os.path.join(GOC, 'assets/am/ban-do.json'), encoding='utf-8'))


def chuan(t):   # như chuanAm() trong assets/js/tu-vung-chung.js
    t = re.sub(r'\s+', '', str(t or ''))
    t = re.sub(r'(^|[。！？])[A-Z一-鿿]{1,4}[：:]', r'\1', t)
    return re.sub(r'[—–\-“”"]', '', t).replace('！', '。')


def co_file(han, doc):
    if doc and (re.search(r'\.(mp3|m4a|wav|ogg)(\?.*)?$', doc) or '|' in doc and doc.endswith('.mp3')):
        return True
    return (bool(doc) and doc != '-' and chuan(doc) in BD) or chuan(han) in BD


def chay():
    d = json.load(open(KHO, encoding='utf-8'))
    n = 0
    for x in d:
        han = re.split(r'[｜|]', x['Chữ Hán'])[0]
        if not co_file(han, x.get('Đọc từ')) and x.get('Đọc từ') != '-':
            x['Đọc từ'] = '-'; n += 1
        for i in (1, 2):
            c = x.get('Câu %d' % i)
            k = 'Đọc câu %d' % i
            if c and not co_file(c, x.get(k)) and x.get(k) != '-':
                x[k] = '-'; n += 1
    with open(KHO, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, separators=(',', ':'))
    return n


if __name__ == '__main__':
    print('đánh dấu "-":', chay(), 'ô')
