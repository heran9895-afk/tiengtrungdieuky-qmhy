#!/usr/bin/env python3
"""Từ điển từ 2 chữ của cả Kho từ vựng 9 cấp → data/tu-vung/tu-2-chu.json { 学生: [pinyin, nghĩa ngắn, cấp] }.
Dùng cho Pikachu chữ Hán (kiểu Ghép chữ thành từ, 13/12/2026): nhận ra từ đúng nằm ngoài chặng (không tính sai)
và tránh đặt chung bàn những chữ ghép chéo được thành từ khác. Chạy lại khi kho thay đổi:  python3 tools/tu_2_chu.py"""
import json, os, re
GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def ngan(s):
    t = re.split(r'[②③④⑤⑥]', (s or '').split('\n')[0])[0].replace('①', '')
    t = re.split(r'[;；]', t)[0]
    return re.sub(r'\s+', ' ', re.sub(r'\s*[（(][^）)]*[）)]\s*', ' ', t)).strip()
kq = {}
for cap in ['1', '2', '3', '4', '5', '6', '7-9', 'MR']:
    for w in json.load(open(os.path.join(GOC, 'data/tu-vung/cap-%s.json' % cap), encoding='utf-8')):
        k = (w.get('Chữ Hán') or '').strip()
        if re.fullmatch(r'[㐀-鿿]{2}', k) and k not in kq:
            kq[k] = [w.get('Pinyin', ''), ngan(w.get('Nghĩa tiếng Việt')), cap]
json.dump(kq, open(os.path.join(GOC, 'data/tu-vung/tu-2-chu.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(kq), 'từ 2 chữ')
