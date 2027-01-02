# -*- coding: utf-8 -*-
"""Thu giọng Gemini (Sulafat) cho kho từ vựng 9 cấp — chạy trọn gói trên Google Colab.

Sổ dùng module này: tools/am_kho/colab/thu_am_kho.ipynb
Quy chuẩn: 14 (giọng đọc Gemini). Kế hoạch: Project claude/ke-hoach-thu-am-colab.md.

Mỗi "đợt" = một cấp + một khoảng mã (vd. HSK2 từ 1 đến 100). Mọi thứ của đợt lưu ở
<thư mục làm việc>/cap-<cấp>_<từ>-<đến>/ (Google Drive của cô), nên Colab ngắt giữa chừng
thì chạy lại ô là làm tiếp: lượt đã có file wav thì không gọi Gemini lại (không mất tiền hai lần).

  ds.json          danh sách mục cần thu (mỗi mục: chữ đọc, pinyin, loại, trạng thái…)
  luot.json        các lượt gửi Gemini (≤ 44 dòng, Style riêng từng lượt)
  wav/<lượt>.wav   âm thanh Gemini trả về (PCM 24 kHz)
  ketqua/<lượt>.json  kết quả cắt + nhận dạng
  mp3/tu|cau/…     file đã cắt, nén (chờ đẩy lên web)
Thư mục làm việc còn có nhat_ky.csv: mỗi lần gọi Gemini một dòng (số giây âm thanh, ước tiền).
"""
import collections, os, re, json, time, wave, base64, hashlib, subprocess, difflib, csv, datetime, shutil, unicodedata, sys

CFG = dict(repo=None, work=None, asr=None, key=None, model=None, voice='Sulafat',
           usd_gio=1.62,        # khóa trả phí từ 1/1/2027: 18 USD / 1 triệu token âm thanh = 1,62 USD / giờ (trước đó 0,81; tra lại trang giá 02/01/2027)
           vnd_usd=26000, tran_kho=100, max_dong=44, max_chu=40, so_lan_thu_lai=2, kho='heran9895-afk/tiengtrungdieuky-qmhy')
SR = 24000
API = 'https://generativelanguage.googleapis.com/v1beta/'


def cai_dat(repo, work, asr, key=None, model=None, **khac):
    """repo: thư mục kho web đã clone; work: thư mục lưu tiến độ (Drive); asr: thư mục model paraformer."""
    CFG.update(repo=repo.rstrip('/') + '/', work=work.rstrip('/') + '/', asr=asr.rstrip('/') + '/', key=key, model=model, **khac)
    os.makedirs(CFG['work'], exist_ok=True)


# ============ Chữ, pinyin ============
# Mục đã lên web nhưng đọc sai, cần thu lại (bác Nhiên báo 12/11/2026: 头发 đọc 发 thanh 4) → gom lại khi chạy HSK2
REDO_HSK2 = {'吹头发', '头发', '她的头发又黑又常。', '她的头发又黑又常，非常漂亮。', '她的头发很常。', '她的头发很短。', '她的头发是黄的。',
             '洗头发', '洗完澡要吹头发。', '短头发', '长头发', '黄头发', '黑头发'}


class _EpChu:
    """Khóa nào CHỨA một trong các chuỗi này thì thu lại dù đã có file (bác Nhiên báo 18/11/2026: 编辑 đọc biānjī, cần biānjí)."""
    def __init__(self, *chu): self.chu = chu
    def __contains__(self, k): return any(c in k for c in self.chu)
REDO_HSK5 = _EpChu('编辑', '那', '挨')
REDO_NA = _EpChu('那')   # cấp 1–4: thu lại mọi từ/cụm/câu có 那 (Gemini đọc nèi, cần nà); dùng DEN mới để sổ gom lại

# Nhiên báo 24/11/2026: các mục có 那 này nghe vẫn đọc nèi → thu lại đúng các mục này và gắn cờ cho cô nghe (ô 4). Khóa theo chuan().
NA_SAI_24 = '门口那辆白色的车是谁的？ 你收到我的那封信了吗？ 我想买那件红色的大衣。 那会儿的事 那会儿我还在上小学。 那会儿我还在上高中。 那时候我们都很年轻。 那时候我还在上高中，不认识他。 那样 那样做 那样的人 你别那样大声说话，大家都在看你。 你刚才提到的那本书在哪儿？ 这件衬衣比那件衬衫便宜。 那个穿红衣服的姑娘是我妹妹。 那边着火了，快报告保安！ 我们和那家公司建立了合作关系。 那位老太太每天都来公园。 那个老头儿是我父亲的朋友。 那个年代的生活很困难。 直到现在，我还记得那一天。 那些年家里很穷，一家人常常挨饿受冻。 半决赛那天，体育馆门口的安检排起了长队。 那家公司经营不好，已经到了破产的边缘。 自从那次失败以后，他便不再相信别人了。 那个时期，本地的经济十分昌盛，人们的生活很幸福。 这把球拍是那位球星用过的，非常有收藏价值。 这篇文章太长了，把开头那段去掉吧。 这篇文章太常了，把开头那段去掉吧。'.split()


def chuan(s):  # giống chuanAm() trong assets/js/tu-vung-chung.js
    s = re.sub(r'\s+', '', str(s or ''))
    s = re.sub(r'(^|[。！？])[A-Z一-鿿]{1,4}[：:]', r'\1', s)
    return re.sub(r'[—–\-“”"]', '', s).replace('！', '。')


def gon(s):
    # bỏ dấu "……" ở đầu (……极了, ……得不得了): Gemini đọc thành tiếng ngập ngừng "嗯" dính vào chữ đầu (khóa chuan(text) giữ nguyên nên bảng tra không đổi)
    return re.sub(r'([。？！，])\1+', r'\1', re.sub(r'^[…⋯.·\s]+', '', str(s).strip()))
def han(s): return ''.join(re.findall(r'[一-鿿]', s or ''))
def md10(s): return hashlib.md5(s.encode()).hexdigest()[:10]


_CHU_PY = 'a-zA-ZāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÜ'


NA_THAY = ('衲', '呐', '捺', '那', '纳')   # chữ gửi Gemini thay 那, xoay vòng mỗi lần thu lại (Gemini đọc nèi tùy câu, chữ nào đúng cũng thay đổi theo câu)


def thay_am(text, py='', na='衲'):   # 24/11/2026: Nhiên thấy 衲 đạt nhiều nhất → dùng 衲 trước, thu lại mới xoay sang 呐 → 捺 → 那 → 纳
    """Thay chữ Gemini hay đọc sai bằng chữ cùng âm mà Gemini đọc chắc (khóa file không đổi).
    那 → 捺 (nà, tránh nèi; cả chữ đứng riêng; Nhiên nghe thử 23/11/2026: 纳 và 钠 đọc sai, 捺 呐 衲 đúng); 挨: theo pinyin của mục, ái (挨打 挨饿 挨骂) → 癌, āi (挨着 挨家挨户) → 哀.
    Mục có cả hai âm thì giữ 挨 (cô nghe)."""
    t = str(text).replace('那', na)
    if '挨' in t:
        p = unicodedata.normalize('NFC', py or '')
        a2 = re.search(r'(?<![%s])ái' % _CHU_PY, p); a1 = re.search(r'(?<![%s])āi' % _CHU_PY, p)
        if a2 and not a1: t = t.replace('挨', '癌')
        elif a1 and not a2: t = t.replace('挨', '哀')
    return t


def khong_dau(p):
    p = unicodedata.normalize('NFD', str(p or '').lower())
    p = ''.join(c for c in p if not unicodedata.combining(c)).replace('ü', 'u').replace('v', 'u')
    return re.sub(r'[^a-z]', '', p)


def py_asr(s):
    from pypinyin import lazy_pinyin
    s = re.sub(r'[呀哇]', '啊', s or '')   # 啊 biến âm (来啊 → lái ya) coi như đúng, cả hai phía
    return [p.replace('v', 'u').replace('ü', 'u') for p in lazy_pinyin(re.sub(r'[^一-鿿]|儿', '', s)) if p]


def cac_am(c):
    from pypinyin import pinyin, Style
    return list(dict.fromkeys(pinyin(c, heteronym=True, style=Style.TONE)[0]))


def da_am(c): return len(cac_am(c)) > 1


def chu_doc_khac(text):
    """Chữ đa âm đọc âm phụ mà âm phụ chỉ khác âm chính ở THANH (vd. 答应 dā/dá, 部分…): máy nhận dạng không phân biệt
    được thanh nên cô phải nghe. Chữ đa âm khác cả phụ âm / vần (重 chóng/zhòng, 便 pián/biàn) thì máy tự kiểm."""
    from pypinyin import pinyin, Style
    h = han(text)
    out = []
    for c, p in zip(h, [x[0] for x in pinyin(h, style=Style.TONE)]):
        if c in '了的地得着么吗呢吧啊个子们一不儿' or c in out: continue   # trợ từ, biến điệu: Style đã ghi luật chung
        if khong_dau(p) == p.replace('ü', 'u').replace('v', 'u'): continue   # thanh nhẹ: đọc nặng nhẹ đều chấp nhận
        rs = cac_am(c)
        if p != pinyin(c)[0][0] and any(khong_dau(r) == khong_dau(p) and r != p for r in rs): out.append(c)
    return out


TEN_QUEN = {'hanyu', 'hanzi', 'zhongguo', 'zhongwen', 'beijing', 'shanghai', 'chunjie', 'meiguo', 'yingguo', 'riben', 'hanguo',
            'faguo', 'deguo', 'yingyu', 'fayu', 'riyu', 'hanyu', 'zhongqiujie', 'yuenan', 'yuenanyu', 'xianggang', 'taiwan', 'changcheng',
            'changjiang', 'huanghe', 'yazhou', 'ouzhou', 'feizhou', 'zhongguoren', 'beijingren'}


def ten_rieng(py, typ):
    toks = re.findall(r"[A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙ·']+|[.!?。！？]", py or '')
    dau = True
    for t in toks:
        if t in '.!?。！？': dau = True; continue
        if t[0].isupper() and (typ != 'cau' or not dau) and khong_dau(t) not in TEN_QUEN: return True
        dau = False
    return False


# ============ 1. Gom danh sách ============
def tep_cap(cap): return CFG['repo'] + 'data/tu-vung/cap-%s.json' % cap


# Ghi chú cách đọc gửi sẵn cho Gemini ngay lần thu đầu (khóa = chuan(chữ thu)). 老头儿 là từ chủ đề của thẻ 3-0431 nên phải giữ 儿 (Nhiên 24/11/2026).
GHI_CHU_SAN = {'那个老头儿是我父亲的朋友。': '老头儿 is lǎotóur: the 儿 only adds an r-colouring to tóu, so say ONE syllable "tóur" (tóu with a retroflex r at the end); never a separate "ér" syllable and never drop the r.'}
NA_SAI_K = {chuan(t) for t in NA_SAI_24}
# Nhiên báo 25/11/2026: 挨 trong câu này nghe ra āi, uốn / ghép file cũ không tự nhiên → thu lại cả câu (chạy cấp 6, TU 2, DEN 2)
AI_SAI_K = chuan('他上课迟到了，癌了老师一顿批评。')
GHI_CHU_SAN[AI_SAI_K] = ('癌 here is ái, a clear RISING second tone (never first tone āi). Say "áile" smoothly as one word: '
                         '了 is a short, light neutral le joined directly to ái, with no pause or break between them.')
REDO_NA24 = NA_SAI_K | {AI_SAI_K}


def gom(cap, tu, den, ep=None):
    CFG['chat'] = False
    if 'bai' in str(cap):
        import importlib, thu_am_bai; importlib.reload(thu_am_bai); return thu_am_bai.gom_bai(sys.modules[__name__], cap)   # nạp lại: ô 2 kéo bản mới
    """Gom mục cần thu của mã thứ tu..den (đếm từ 1, gồm cả hai đầu). Giống gom2.py + thêm pinyin, cờ cần nghe."""
    d = json.load(open(tep_cap(cap)))
    B = json.load(open(CFG['repo'] + 'assets/am/ban-do.json'))
    out, seen, bo = [], set(), []

    def pick(doc, hien):  # chữ có 儿 đọc theo chữ hiển thị (quy chuẩn 14 §3.2)
        if '儿' in (hien or '') and doc != '-': return hien
        return doc or hien

    def add(text, py, typ, src, o=None, o_chu=None):
        """o: ô dữ liệu [Mã, tên ô] cần ghi thẳng đường dẫn file (ô '-'); o_chu: ô dùng nếu đây là chữ đa âm một chữ."""
        text = (text or '').strip()
        if not text or text.startswith('assets/') or text == '-': bo.append((src, text)); return
        k = chuan(text)
        # 了 đứng riêng không còn bị bỏ: Nhiên muốn thử thu (24/11/2026); sổ gắn cờ đa âm để cô nghe
        if k in ('么', '了。', '么。'): bo.append((src, text + ' (đứng riêng, để giọng máy)')); return
        if o_chu and len(han(k)) == 1 and da_am(han(k)): o, typ = o or o_chu, 'chu'   # chữ đa âm một chữ: ghi thẳng ô Đọc (§8)
        id_ = (k + '|' + khong_dau(py)) if o else k
        if not o and k in B and k not in (ep or ()): return
        # chữ đa âm một chữ khác thanh (哄 hōng/hǒng/hòng, 晃 huǎng/huàng): khóa bỏ dấu bị trùng → giữ dấu thanh để thu riêng (23/12/2026)
        if o and id_ in seen: id_ = k + '|' + unicodedata.normalize('NFC', (py or '').replace('·', '').strip().lower())
        if not k or id_ in seen: return
        seen.add(id_)
        text = thay_am(text, py)   # 那 → 捺 (chỉ đọc nà), 挨 → 癌 (ái) / 哀 (āi); khóa file vẫn theo chữ gốc
        it = dict(id=id_, k=k, text=gon(text), py=(py or '').replace('·', '').strip(), typ=typ, thu='cau' if typ == 'cau' else 'tu',
                  src=src, ten=md10(id_ if o else k), o=o, trang='cho')
        out.append(it)

    for w in d[tu - 1:den]:
        ma = w['Mã']; doc = (w.get('Đọc từ') or '').strip()
        if doc.startswith('assets/') and chuan(w['Chữ Hán']) not in (ep or ()): bo.append((ma + ' từ', 'đã có file'))
        elif doc.startswith('assets/'):   # 21/12/2026: từ đã có file nhưng phải thu lại (ep, vd. có 涨) → ghi đè ô Đọc từ
            add(w['Chữ Hán'], w.get('Pinyin'), 'tu', ma + ' từ', [ma, 'Đọc từ'])
        else:
            o = [ma, 'Đọc từ'] if doc == '-' else None
            add(w['Chữ Hán'] if doc == '-' else pick(doc, w['Chữ Hán']), w.get('Pinyin'), 'tu', ma + ' từ', o, [ma, 'Đọc từ'])
        for l in (w.get('Cụm từ') or '').split('\n'):
            p = [x.strip() for x in l.split('|')]
            if p[0]: add(p[0], p[1] if len(p) > 1 else '', 'tu', ma + ' cụm')
    for w in d[tu - 1:den]:
        ma = w['Mã']
        for i in (1, 2):
            c = w.get('Câu %d' % i); doc = (w.get('Đọc câu %d' % i) or '').strip()
            if not c: continue
            if doc.startswith('assets/'):
                if ep is not None and chuan(c) in ep:   # 21/12/2026: câu đã có file nhưng phải thu lại (vd. có 涨) → thu lại, ghi đè ô Đọc câu
                    add(c, w.get('Pinyin câu %d' % i), 'cau', ma + ' câu%d' % i, [ma, 'Đọc câu %d' % i]); continue
                bo.append((ma + ' câu%d' % i, 'đã có file')); continue
            o = [ma, 'Đọc câu %d' % i] if doc == '-' else None
            add(c if doc == '-' else pick(doc, c), w.get('Pinyin câu %d' % i), 'cau', ma + ' câu%d' % i, o)
    # cờ "cô cần nghe" (nhận dạng không kiểm được thanh điệu). 儿化 không còn là cờ (bác Nhiên 22/11/2026: Gemini gần như không đọc sai 儿)
    for it in out:
        co = []
        dk = chu_doc_khac(it['py'] and it['text'])
        if it['typ'] == 'chu':
            c = han(it['text'])
            if khong_dau(it['py']) != khong_dau(cac_am(c)[0]) or it['py'] != cac_am(c)[0] and any(
                    khong_dau(r) == khong_dau(it['py']) and r != it['py'] for r in cac_am(c)): dk = [c]
        lech = it['typ'] == 'chu' or (it['py'] and '儿' not in it['text'] and khong_dau(it['py']) != ''.join(py_asr(it['text'])))
        if dk: co.append('đa âm ' + ''.join(dk))
        if '头发' in it['text']: co.append('头发 tóufa')
        if ten_rieng(it['py'], it['typ']): co.append('tên riêng')
        if it['k'] in NA_SAI_K: co.append('那 cô báo sai: nghe lại')
        if it['k'] == AI_SAI_K: co.append('挨 ái + 了: nghe lại')
        it['co'] = co
        it['alt'] = khong_dau(it['py']) if lech else ''   # pypinyin đọc khác kho → nhận dạng đối chiếu theo pinyin của kho
    return out, bo


# ============ 2. Chia lượt + Style ============
NHIP = {
    'tu': "Read as a warm, smiling female Mandarin teacher for learners: slow, clear, standard Putonghua (Beijing). "
          "Each line is one word or short phrase; read every line exactly once, in order, with a clear pause after each line. "
          "Do not skip, repeat, or add anything. Say each line with a falling statement intonation.",
    'cau': "Read as a warm, slightly smiling female Mandarin teacher for learners: slow, clear, standard Putonghua (Beijing), natural sentence melody. "
           "Each line is one sentence; read every line exactly once, in order, with a clear pause after each line. "
           "Read ONLY the given text: do not add, skip, or repeat any words or sentences. "
           "Intonation: statements fall at the end; questions ending in 吗 rise gently; A不A questions (好不好, 是不是) rise gently; "
           "in questions with 什么, 谁, 哪, 哪儿, 怎么, 几, 多少, 为什么 put light stress on the question word; "
           "make a short natural pause at commas and between a question and its answer.",
    'chu': "Read like flipping flashcards: each line is ONE single Chinese character. Say ONLY that character, once, clearly, "
           "in the exact reading given below, with a clear pause after each line. Do not add any other word.",
}
LUAT = ("Tone sandhi: two third tones -> the first becomes second tone; 一 is yí before a 4th tone and yì before 1st/2nd/3rd tones (第一 dì-yī); "
        "不 is bú before a 4th tone, bù otherwise. "
        "Neutral tones: 的 了 吗 呢 吧 们 子 个(ge) 着(zhe) are light and short; reduplicated kinship words have a neutral second syllable "
        "(妈妈 māma, 哥哥 gēge); also 什么 shénme, 名字 míngzi, 朋友 péngyou, 认识 rènshi, 喜欢 xǐhuan, 休息 xiūxi, 没关系 méi guānxi, "
        "头发 tóufa (发 is a short light neutral tone, NEVER fà); 头 after 里/外/前/后/上/下 is neutral tou; 对不起 duìbuqǐ, 客气 kèqi, 谢谢 xièxie, 东西 dōngxi (thing), 地方 dìfang, 衣服 yīfu, 知道 zhī·dào, 告诉 gàosu. "
        "常常 is chángcháng (both full second tones, never neutral). 多 in 多大 / 多高 / 多长 / 多久 is FIRST tone duō, never duó. "
        "编辑 is biānjí (辑 is a full second tone jí, NEVER jī). 一只 / 一支 with 只 as a measure word is yì zhī (first tone), never zhǐ. "
        "那 (as in 那家, 那个, 那天, 那种, 那样) is always nà (4th tone), NEVER nèi. 广 is guǎng (3rd tone); 强迫 is qiǎngpò (强 is 3rd tone qiǎng, 迫 is pò, never bō).")
ER = ("ERHUA: 儿 written after another character is NOT a separate syllable ér. Merge it into the previous syllable as a retroflex r-ending, "
      "curling the tongue at the end of that syllable, and stop cleanly right after the r, with no added vowel "
      "(哪儿 nǎr, 这儿 zhèr, 一点儿 yìdiǎnr, 玩儿 wánr, 一会儿 yíhuìr). Only 儿子 érzi, 女儿 nǚ'ér, 婴儿, 儿童, 儿科 keep a full ér syllable.")


def dong_py(it):
    """Cách đọc của một dòng: CHỈ pinyin, không chép lại chữ Hán (chép lại thì Gemini dễ đọc to cả danh sách này)."""
    s = it['py'] or '(standard reading)'
    if it['typ'] == 'chu' and it['py'] and khong_dau(it['py']) == it['py'].lower():
        s += ' (NEUTRAL tone: short, light, mid pitch, no rise and no fall)'
    if it['typ'] == 'chu':
        khac = [p for p in cac_am(han(it['text'])) if khong_dau(p) != khong_dau(it['py']) or p != it['py']][:3]
        if khac: s += ' (NOT %s)' % ', '.join(khac)
    return s


def tao_style(ds, typ, ghi_chu='', giong='Sulafat'):
    st = NHIP[typ]
    if GIONG_TA.get(giong, 'female') == 'male': st = st.replace('female Mandarin teacher', 'male Mandarin teacher')
    if typ != 'chu': st += '\n' + LUAT
    if any(re.search(r'.儿', it['text']) for it in ds): st += '\n' + ER
    st += ('\nPronunciation of the lines, in the same order: ' + '; '.join(dong_py(it).rstrip('.') for it in ds) + '.')
    if ghi_chu: st += '\n' + ghi_chu
    gs = [GHI_CHU_SAN[it['k']] for it in ds if it.get('k') in GHI_CHU_SAN]
    if gs: st += '\nTeacher notes (follow exactly): ' + ' '.join(gs)
    return st


def ban_doc(dong): return ' <long pause>\n'.join(gon(l) for l in dong)   # không nghỉ sau dòng cuối (đỡ tiếng "嗯" thừa)


# Cách gửi Style. Model 3.8: cổng `interactions`, Style ở annotations[].speech_metadata.style, ô text chỉ có lời đọc
# (ai.google.dev/gemini-api/docs/speech-generation). 'tuong_tac_gon': chỉ gửi câu đầu của Style (nhịp, sắc thái).
KIEU = ('tuong_tac', 'tuong_tac_gon', 'dao_dien')
PB_KIEU = 'v3'


def than_yeu_cau(style, dong, kieu):
    if kieu.startswith('tuong_tac'):
        if kieu == 'tuong_tac_gon': style = style.split('\n')[0]
        return {'model': CFG['model'].replace('models/', ''),
                'input': [{'type': 'user_input', 'content': [{'type': 'text', 'text': ban_doc(dong),
                                                              'annotations': [{'type': 'speech_metadata', 'style': style}]}]}],
                'response_format': {'type': 'audio'},
                'generation_config': {'speech_config': [{'voice': CFG['voice']}]}}
    ten = {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': CFG['voice']}}}}
    if kieu == 'he_thong':
        return {'systemInstruction': {'parts': [{'text': 'You are a text-to-speech voice. Speak ONLY the user text, never these instructions. ' + style}]},
                'contents': [{'role': 'user', 'parts': [{'text': ban_doc(dong)}]}], 'generationConfig': ten}
    txt = ("# AUDIO PROFILE: a female Mandarin teacher recording vocabulary audio for learners.\n"
           "### DIRECTOR'S NOTES (instructions only — NEVER read these notes aloud)\n" + style +
           "\n#### TRANSCRIPT (speak ONLY the lines below, nothing else)\n" + ban_doc(dong))
    return {'contents': [{'role': 'user', 'parts': [{'text': txt}]}], 'generationConfig': ten}


def chia(L, n):
    if not L: return []
    k = -(-len(L) // n); s = -(-len(L) // k)
    return [L[i:i + s] for i in range(0, len(L), s)]


def chia_luot(ds):
    out = []
    for gi in ['Sulafat'] + sorted({it.get('giong', 'Sulafat') for it in ds} - {'Sulafat'}):
      for typ in ('tu', 'chu', 'cau'):
        L = [it for it in ds if it['typ'] == typ and it.get('giong', 'Sulafat') == gi]
        n = CFG['max_chu'] if typ == 'chu' else CFG['max_dong']
        if typ == 'cau' and L:   # câu dài (HSK 7–9 ~22 chữ/câu): giữ tổng chữ mỗi lượt ~ mức HSK6 (44 × ~17 chữ), đỡ Gemini đọc sót / lệch cuối lượt
            tb = sum(len(han(it['text'])) for it in L) / len(L)
            n = max(20, min(n, int(CFG.get('chu_luot_cau', 780) // max(tb, 1))))
        for b in chia(L, n):
            ten = 'l%02d' % (len(out) + 1)
            out.append(dict(ten=ten, typ=typ, giong=gi, ids=[it['id'] for it in b], dong=[it['text'] for it in b], style=tao_style(b, typ, giong=gi)))
    return out


# ============ 3. Gọi Gemini TTS ============
def _rq():
    import requests
    return requests


def chon_model(in_ra=True):
    r = _rq().get(API + 'models', params={'pageSize': 1000}, headers={'x-goog-api-key': CFG['key']}, timeout=60)
    r.raise_for_status()
    ms = [m['name'] for m in r.json().get('models', []) if 'tts' in m['name'].lower()]

    def diem(n):
        v = re.search(r'gemini-(\d+(?:\.\d+)?)', n)
        return (float(v.group(1)) if v else 0, 'flash' in n and 'lite' not in n, 'preview' not in n, n)
    ms.sort(key=diem, reverse=True)
    if in_ra: print('Các model TTS mã API thấy được:', *ms, sep='\n  ')
    if not CFG['model']: CFG['model'] = next((m for m in ms if 'flash' in m), ms[0] if ms else None)
    if not CFG['model'].startswith('models/'): CFG['model'] = 'models/' + CFG['model']
    print('→ Dùng:', CFG['model'], '· giọng', CFG['voice'])
    return ms


def ghi_nhat_ky(dot, luot, giay, meta):
    f = CFG['work'] + 'nhat_ky.csv'
    moi = not os.path.exists(f)
    with open(f, 'a', newline='') as fh:
        w = csv.writer(fh)
        if moi: w.writerow(['thoi_gian', 'dot', 'luot', 'giay_am', 'tok_vao', 'tok_ra', 'usd_uoc', 'model'])
        w.writerow([datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), dot, luot, round(giay, 1),
                    meta.get('promptTokenCount', ''), meta.get('candidatesTokenCount', ''),
                    round(giay / 3600 * CFG['usd_gio'], 4), CFG['model']])


GIONG_DIR = {'Sulafat': None, 'Achird': 'nam1', 'Iapetus': 'nam2', 'Charon': 'nam3', 'Puck': 'nam4', 'Leda': 'nu2', 'Gacrux': 'nu3', 'Despina': 'nu4'}   # quy chuẩn 14 §4b
GIONG_TA = {'Sulafat': 'female', 'Achird': 'male', 'Iapetus': 'male', 'Charon': 'male', 'Puck': 'male', 'Leda': 'female', 'Gacrux': 'female', 'Despina': 'female'}


# Nhiên báo 27/11/2026 (HSK 7–9): ghi chú cách đọc vẫn không sửa được → gửi chữ cùng âm (chỉ ở khâu đọc, web giữ chữ gốc)
DONG_AM_GUI = [('卑鄙', '卑比'),            # bēibǐ (Gemini đọc bēibī)
               ('殷实', '因实'), ('殷切', '因切'), ('殷红', '烟红'),   # 殷 yīn (Gemini đọc yín, cô báo 29/12/2026) → 因; 殷红 yānhóng → 烟
               ('下载', '下在'),            # 下载 xiàzài (Gemini đọc xiàzǎi, cô báo 29/12/2026) → 在
               ('本分', '本奋'),            # běnfèn: Gemini đọc běnfēn, gửi 本份 vẫn sai → 奋 (chỉ đọc fèn), 27/11/2026
               ('处置', '楚置'), ('处境', '楚境'), ('处方', '楚方'), ('惩处', '惩楚'), ('查处', '查楚'),   # 处 chǔ (Gemini đọc chù)
               ('池塘', '迟塘'),                                                                     # 池 chí (Gemini đọc qí)
               ('盛饭', '成饭'), ('盛汤', '成汤'), ('盛了', '成了'), ('盛不下', '成不下'),               # 盛 chéng (Gemini đọc shèng)
               ('剥橘子', '包橘子'), ('剥花生', '包花生'), ('剥虾', '包虾'), ('剥得', '包得'),   # 剥 bāo (Gemini đọc bō); 剥夺/剥削 giữ bō
               ('好好', '毫好'),
               ('大都', '大督'),   # 大都 đọc dàdū ở mọi chỗ (cô chốt 28/12/2026); Gemini đọc dàdōu hoặc thay bằng 大多
               ('野炊', '野吹'), ('愈来愈', '玉来玉'), ('谅解', '亮解'), ('奏国歌', '揍国歌'), ('一经发现', '一京发现'), ('轻松愉快的气氛', '轻松愉快的气芬'),   # 28/12/2026: Gemini thay bằng từ quen hơn (野餐, 越来越, 了解, 做, 一旦, 氛围)
               ('逮捕', '待补'),
               ('高涨', '高掌'),
               ('单薄', '单博'), ('薄弱', '博弱'), ('淡薄', '淡博'), ('刻薄', '刻博'), ('稀薄', '稀博'), ('浅薄', '浅博'),   # 薄 bó (单薄 Gemini đọc báo, cô báo 23/12/2026) → 博
               ('角逐', '决逐'),   # 角逐 juézhú (Gemini đọc jiǎozhú, cô báo 23/12/2026) → 决 (chỉ đọc jué)
               ('宁愿', '泞愿'), ('宁可', '泞可'), ('宁肯', '泞肯'), ('宁死', '泞死'),   # 宁 nìng (Gemini hay đọc níng, cô báo 24/12/2026) → 泞 (chỉ đọc nìng)
               ('逞', '骋'),   # 逞 chěng (逞强 Gemini đọc chéngqiáng, cô báo 23/12/2026) → 骋 (chỉ đọc chěng)
               ('脸涨', '脸丈'), ('脑涨', '脑丈'), ('涨大', '丈大'), ('涨红', '丈红'),   # 涨 zhàng (phồng, đỏ bừng): gửi 丈
               ('涨', '掌')]   # các chỗ còn lại 涨 zhǎng (giá, nước, nhiệt tình dâng lên): Gemini hay đọc zhàng/zhāng → gửi 掌 (cô hỏi 21/12/2026)   # 涨 zhǎng (Gemini đọc zhàng), cô báo 21/12/2026   # 逮捕 dàibǔ: 代捕 vẫn bị đọc dái (Gemini nhận ra là 逮捕) → 待补 (từ thật, đọc dàibǔ), cô báo 20/12/2026   # 好好 háohǎo (Gemini đọc hǎohāo), cô báo 20/12/2026; cách này đã dùng cho video shadowing
# Mục HSK 7–9 phải thu lại (thu ở ô 5 cùng các mục cô chọn): chữ cuối bị cụt mà cắt lại không cứu được, và các mục có chữ trên
EP_79 = {'非得去', '遏制', '妒忌', '大款', '蠢事', '点子', '赏赐', '感到胆怯', '沉着冷静', '毫不胆怯', '出点子', '好点子',
         '财政赤字', '公司董事', '担任董事', '房间布局', '敦厚老实', '模样标致',
         '激烈角逐', '经过激烈角逐，这位年轻选手最终夺魁'}   # 23/12/2026: thu trước khi có 角逐→决逐, cô nghe sai jiǎo
EP_79_CHUA = ('卑鄙', '本分', '剥橘子', '剥花生', '剥虾')
# lần 2 (27/11/2026 3 giờ): 本分 gửi 本份 vẫn sai; thêm 处 chǔ, 盛 chéng. Mục có các chữ này thu lại thêm một lần.
EP_79_CHUA_2 = ('池塘', '本分', '处置', '处境', '处方', '惩处', '查处', '盛饭', '盛汤', '盛了', '盛不下')


_GUI = {}
_GUI_RIENG = set()


def _chu_gui(t):
    """Đợt baithulai: câu Gemini hay thay bằng từ quen hơn → gửi bản viết bằng chữ đồng âm (ô `gui` trong thu-lai.json)."""
    if not _GUI:
        _GUI[''] = ''
        try:
            for l in json.load(open(CFG['repo'] + 'tools/am_kho/colab/thu-lai.json')):
                if l.get('gui'): _GUI[chuan(l['han'])] = l['gui']
                if l.get('rieng'): _GUI_RIENG.add(chuan(l['han']))
        except Exception: pass
    g = _GUI.get(chuan(t))
    if g and chuan(t) in _GUI_RIENG and not CFG.get('chat'): return t   # 29/12/2026: từ hai âm (地方 dìfāng, 一行 yìxíng…): chỉ đổi chữ trong đợt baithulai
    return g or t


def doc_tts(t):
    """Chữ GỬI cho Gemini (chỉ ở khâu đọc; dữ liệu/hiển thị trên web giữ nguyên).
    - Dãy số điện thoại / số khẩn cấp: 一 đọc yāo -> viết 幺 (Gemini hay đọc 一 thành yī dù Style dặn).
    - 广 đứng một mình (bộ thủ) đọc yǎn -> gửi 眼 (cùng âm yǎn)."""
    t = _chu_gui(str(t))
    if han(t) == '广' and len(t.strip()) <= 2: return '眼'
    if han(t) == '剥' and len(t.strip()) <= 2: return '包'   # 79-0093 剥 bāo
    if han(t) == '盛' and len(t.strip()) <= 2: return '成'   # 79-0464 盛 chéng
    for a, b in DONG_AM_GUI: t = t.replace(a, b)
    def doi(m):
        g = m.group(0)
        if g == '一一': return '衣衣'                   # 一一 (lần lượt từng…) đọc yīyī, không phải số điện thoại (28/12/2026: bị đổi thành 幺幺 yāoyāo)
        return g.replace('一', '幺') if ('〇' in g or '零' in g or '一一' in g) else g
    return re.sub(r'[〇零一二三四五六七八九]{2,}', doi, t)


def luot_hom_nay():
    """Số lần đã gọi Gemini từ lúc hạn mức đặt lại gần nhất (0 giờ giờ Mỹ Thái Bình Dương ≈ 14–15 giờ VN), mọi đợt cộng lại."""
    import zoneinfo
    f = CFG['work'] + 'nhat_ky.csv'
    if not os.path.exists(f): return 0
    pt = datetime.datetime.now(zoneinfo.ZoneInfo('America/Los_Angeles'))
    moc = pt.replace(hour=0, minute=0, second=0, microsecond=0).astimezone(datetime.timezone.utc).replace(tzinfo=None)
    n = 0
    for r in csv.DictReader(open(f)):
        try:
            if datetime.datetime.strptime(r['thoi_gian'], '%Y-%m-%d %H:%M:%S') >= moc: n += 1
        except ValueError: pass
    return n


def goi_tts(style, dong, wav, dot, luot, kieu=None, giong=None):
    """giong: giọng khác Sulafat (hội thoại hai giọng, quy chuẩn 14 §4b)."""
    if re.match(r'cap-[0-9]', dot) and CFG.get('tran_kho'):   # kho 9 cấp: chừa lượt cho bài học (bác Nhiên 12/11/2026)
        n = luot_hom_nay()
        if n >= CFG['tran_kho']:
            raise HetHanMuc('Hôm nay đã gọi %d lần; kho từ vựng dừng ở %d để chừa %d lần cho bài học' % (n, CFG['tran_kho'], 100 - CFG['tran_kho']))
    dong = [doc_tts(l) for l in dong]
    v0, k0, g0 = CFG['voice'], CFG['key'], CFG['usd_gio']
    if giong: CFG['voice'] = giong
    if dot.startswith(DOT_MIEN_PHI): CFG['key'], CFG['usd_gio'] = khoa_mien_phi(), 0
    try: return _goi_tts(style, dong, wav, dot, luot, kieu)
    finally: CFG['voice'], CFG['key'], CFG['usd_gio'] = v0, k0, g0


# Cô chốt 02/01/2027: phần còn thiếu của 顶石中文 thu bằng khóa MIỄN PHÍ (10 lượt/ngày). Thiếu khóa thì dừng, không tự quay về khóa trả phí.
DOT_MIEN_PHI = ('cap-sachbai-dingshi_',)


def khoa_mien_phi():
    k = None
    try:
        from google.colab import userdata
        k = (userdata.get('GEMINI_KEY_MIEN_PHI') or '').strip()
    except Exception as e: print('   (%s)' % type(e).__name__)
    if not k: raise RuntimeError('Đợt này thu bằng khóa MIỄN PHÍ nhưng chưa thấy khóa. Cô mở hình chìa khóa bên trái Colab, thêm mục tên GEMINI_KEY_MIEN_PHI, '
                                 'dán khóa của dự án miễn phí, bật "Notebook access" rồi chạy lại ô 3. Sổ chưa gọi Gemini, chưa tốn tiền.')
    if k == CFG['key']: raise RuntimeError('GEMINI_KEY_MIEN_PHI đang trùng với khóa trả phí GEMINI_API_KEY. Cô dán lại khóa của dự án miễn phí nhé. Sổ chưa gọi Gemini, chưa tốn tiền.')
    return k


class BiChan(RuntimeError):
    """Google chặn lời gửi (400 prohibited_content: từ nhạy cảm như ma túy, cờ bạc, súng…). Lượt sẽ được chia đôi để tìm đúng mục bị chặn."""


class HetHanMuc(RuntimeError):
    """Hết hạn mức số lần gọi Gemini trong ngày (Tier 1: 100 lần/ngày/model; đặt lại lúc 0 giờ giờ Mỹ Thái Bình Dương ≈ 15 giờ VN)."""


def _goi_tts(style, dong, wav, dot, luot, kieu=None):
    """Gọi Gemini một lần, ghi wav (PCM 16-bit mono). Thử lại khi lỗi mạng / 429 / 5xx. Trả về số giây âm thanh."""
    rq = _rq()
    kieu = kieu or CFG.get('kieu') or KIEU[0]
    body = than_yeu_cau(style, dong, kieu)
    url = API + ('interactions' if kieu.startswith('tuong_tac') else CFG['model'] + ':generateContent')
    loi_cuoi = ''
    for lan in range(7):
        if lan: time.sleep(min(20 * 2 ** (lan - 1), 300))
        try:
            r = rq.post(url, headers={'x-goog-api-key': CFG['key'], 'Content-Type': 'application/json'}, json=body, timeout=900)
        except rq.RequestException as e:
            loi_cuoi = 'mạng: %s' % e; print('   ⚠', loi_cuoi, '→ thử lại'); continue
        if r.status_code == 429 and re.search(r'per day|PerDay|requests_per_day|RPD', r.text):
            m = re.search(r'retry in ([\dhms.]+)', r.text)
            raise HetHanMuc('Hết hạn mức gọi Gemini hôm nay (%s)%s.' % ('khóa miễn phí, khoảng 10 lượt/ngày' if dot.startswith(DOT_MIEN_PHI) else '100 lần/ngày', ', mở lại sau ' + m.group(1) if m else ''))
        if r.status_code in (429, 500, 502, 503, 504):
            loi_cuoi = '%d %s' % (r.status_code, r.text[:200]); print('   ⚠', loi_cuoi, '→ thử lại')
            ra = r.headers.get('Retry-After')
            if ra and ra.isdigit(): time.sleep(min(int(ra), 300))
            continue
        if r.status_code == 400 and re.search(r'prohibited_content|Input blocked|PROHIBITED', r.text):
            raise BiChan(r.text[:300])
        if r.status_code != 200:
            raise RuntimeError('Gemini báo lỗi %d: %s' % (r.status_code, r.text[:800]))
        j = r.json()
        if 'steps' in j:   # cổng interactions: wav có sẵn header
            aud = [c for st in j['steps'] if st.get('type') == 'model_output' for c in st.get('content') or [] if c.get('type') == 'audio']
            if not aud:
                loi_cuoi = 'không có âm thanh (%s)' % str(j)[:200]; print('   ⚠', loi_cuoi, '→ thử lại'); continue
            os.makedirs(os.path.dirname(wav), exist_ok=True)
            open(wav + '.tmp', 'wb').write(base64.b64decode(aud[-1]['data']))
            with wave.open(wav + '.tmp') as w: giay = w.getnframes() / w.getframerate()
            os.replace(wav + '.tmp', wav)
            u = j.get('usage') or j.get('usageMetadata') or {}
            ghi_nhat_ky(dot, luot, giay, {'promptTokenCount': u.get('total_input_tokens', u.get('promptTokenCount', '')),
                                          'candidatesTokenCount': u.get('total_output_tokens', u.get('candidatesTokenCount', ''))})
            return giay
        parts = ((j.get('candidates') or [{}])[0].get('content') or {}).get('parts') or []
        aud = [p['inlineData'] for p in parts if 'inlineData' in p]
        if not aud:
            loi_cuoi = 'không có âm thanh (finishReason=%s)' % ((j.get('candidates') or [{}])[0].get('finishReason'))
            print('   ⚠', loi_cuoi, '→ thử lại'); continue
        pcm = b''.join(base64.b64decode(a['data']) for a in aud)
        m = re.search(r'rate=(\d+)', aud[0].get('mimeType', ''))
        rate = int(m.group(1)) if m else SR
        os.makedirs(os.path.dirname(wav), exist_ok=True)
        with wave.open(wav + '.tmp', 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm)
        os.replace(wav + '.tmp', wav)
        giay = len(pcm) / 2 / rate
        ghi_nhat_ky(dot, luot, giay, j.get('usageMetadata') or {})
        return giay
    raise RuntimeError('Gọi Gemini không được sau nhiều lần: ' + loi_cuoi)


# ============ 4. Cắt + kiểm (theo cat.py, quet2.py) ============
_REC = None


def rec():
    global _REC
    if _REC is None:
        import sherpa_onnx
        M = CFG['asr']
        _REC = sherpa_onnx.OfflineRecognizer.from_paraformer(paraformer=M + 'model.int8.onnx', tokens=M + 'tokens.txt', num_threads=4)
    return _REC


def asr_py(txt):
    """pinyin không dấu từ chữ máy nhận dạng (máy có lúc trả chữ La-tinh rời, vd. 上 → "s a n g")."""
    out = []
    txt = re.sub(r'啦$|啦(?=[，。？！])', '了', txt or '')   # 了 cuối câu máy hay nghe thành 啦
    for m in re.finditer(r'[一-鿿]+|[A-Za-z]+(?:\s[A-Za-z]+)*', txt):
        g = m.group(0)
        out += py_asr(g) if re.match(r'[一-鿿]', g) else [g.replace(' ', '').lower()]
    return out


def long(p): return re.sub(r'([zcs])h', r'\1', p)   # máy hay nhầm z/zh, c/ch, s/sh


def _nhan(x, sr=16000):
    import numpy as np
    s = rec().create_stream()
    s.accept_waveform(sr, np.concatenate([np.zeros(int(sr / 15), np.float32), x, np.zeros(int(sr / 7.5), np.float32)]))
    rec().decode_stream(s)
    return s.result.text


def _khop_het(a, b):
    """Đúng từng âm (không tính thanh, z/zh, 儿 và 地/得 đọc de máy hay chép thành 的)."""
    f = lambda s: [long(p) for p in asr_py(re.sub('[地得]', '的', re.sub('[衲呐捺纳]', '那', s or '')))]
    return f(a) == f(b)


def _ratio(a, b): return difflib.SequenceMatcher(None, a, b).ratio() if a or b else 1.0


def _so_doan(l):
    """29/12/2026: câu liệt kê (六口人：爷爷、奶奶、爸爸、妈妈和…) nghỉ 5–6 đoạn; trước đây tối đa 4 đoạn nên luôn rớt đầu hoặc đuôi câu."""
    return max(4, len(re.findall('[，、：；。！？,;:!?…]+', l.rstrip('。！？!?…”’'))) + 2)


def _xep(n, m, vung, r_dong, toi_da=None):
    """Ghép n dòng vào m vùng (quy hoạch động). Bỏ vùng thừa phải RẺ hơn ghép nhầm: Gemini có lúc đọc lặp lại
    cả đoạn cuối lượt (HSK3 l62, 13/11/2026) — nếu bỏ vùng đắt, máy dồn nhiều câu vào một dòng (âm thanh lệch chữ)."""
    NEG = -1e9
    dp = [[NEG] * (m + 1) for _ in range(n + 1)]; bk = [[None] * (m + 1) for _ in range(n + 1)]
    dp[0][0] = 0
    for i in range(n + 1):
        for j in range(m + 1):
            c = dp[i][j]
            if c == NEG: continue
            if j < m:   # bỏ vùng thừa: vùng ngắn / có 嗯 (tiếng thở, "ừm") bỏ rẻ hơn ghép vào dòng
                bo = 0.05 if '嗯' in vung[j][2] else 0.12
                if c - bo > dp[i][j + 1]: dp[i][j + 1], bk[i][j + 1] = c - bo, ('bovung', i, j)
            if i < n and c - 0.8 > dp[i + 1][j]: dp[i + 1][j], bk[i + 1][j] = c - 0.8, ('bodong', i, j)
            if i < n:
                for k in range(1, (toi_da[i] if toi_da else 4) + 1):
                    if j + k > m: break
                    txt = ''.join(v[2] for v in vung[j:j + k])
                    r = r_dong(i, txt)
                    sc = c + r - 0.05 * min(k - 1, 3) - 0.02 * max(0, k - 4)
                    if sc > dp[i + 1][j + k]: dp[i + 1][j + k], bk[i + 1][j + k] = sc, ('ghep', i, j, k, r, txt)
    i, j, kq = n, m, {}
    while i or j:
        b = bk[i][j]
        if b[0] == 'ghep': kq[b[1]] = (b[2], b[3], b[4], b[5])
        i, j = b[1], b[2]
    return kq


def _vet_nhieu(x):
    """x: float mono 24 kHz. Trả về vị trí (mẫu) bắt đầu vệt nhiễu trắng ở cuối, hoặc None.
    24/12/2026: nhiễu nằm sát chữ cuối thì _bo_nhieu_cuoi cũ không tách được (排斥, 铅, 79-0655 câu 1…, 18/2262 file đợt 2751–3250)."""
    import numpy as np
    n,h=240,120
    k=(len(x)-n)//h
    if k<20: return None
    F=np.abs(np.fft.rfft(np.stack([x[i*h:i*h+n] for i in range(k)])*np.hanning(n),axis=1))**2+1e-12   # 100 Hz / vạch
    e=F.sum(1); den=np.maximum(F[:,1:80].mean(1),1e-12)
    ph=np.exp(np.log(F[:,1:80]).mean(1))/den                 # độ phẳng 0,1–8 kHz: nhiễu trắng ~0,56; tiếng nói < 0,2
    tho=ph; ph=np.convolve(np.pad(ph,2,'edge'),np.ones(5)/5,'valid')
    to=e>e.max()*1e-3; w=to&(ph>.34)
    act=np.where(to)[0]
    if not len(act): return None
    het=act[-1]; i=het; dau=None; dem=0; noi=0
    while i>max(0,het-84):                                   # lùi tối đa 0,42 s
        if w[i]: dau=i; dem+=1; noi=0
        elif to[i]:
            noi+=1
            if noi>=11: break                                # 55 ms tiếng nói liền: hết vùng nhiễu
        i-=1
    if dem<6 or dau is None: return None
    if e[dau:het+1].max()<.16*e.max(): return None         # nhỏ hơn tiếng nói > 8 dB: là chữ cuối đọc nhẹ (舒服, 豆腐), không phải nhiễu
    for j in range(dau,max(0,dau-7),-1):                     # mép nhiễu còn sót trước chỗ vừa tìm (24/12/2026)
        if to[j] and tho[j]>.36 and e[j]>.02*e.max(): dau=j
    return max(0,(dau-1)*h)


def _bo_nhieu_cuoi(x, a, b):
    """Gemini hay thêm một vệt nhiễu dải rộng (~0,15 s, nghe như rè/đứt đột ngột) ngay sau câu, cách giọng chỉ 30–80 ms nên
    silencedetect (d=0.2) gộp luôn vào vùng tiếng nói. Tìm vệt đó ở cuối đoạn [a, b] giây của x và kéo b về trước nó."""
    import numpy as np
    seg = x[int(a * SR):int(b * SR)]
    n = int(0.01 * SR); k = len(seg) // n
    if k < 20: return b
    db = 20 * np.log10(np.sqrt((seg[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-9)
    on = db > db.max() - 32
    rs, i = [], 0
    while i < k:
        if on[i]:
            j = i
            while j < k and on[j]: j += 1
            rs.append([i * 0.01, j * 0.01]); i = j
        else: i += 1
    m = []
    for r in rs:
        if m and r[0] - m[-1][1] < 0.03: m[-1][1] = r[1]
        else: m.append(r)
    moi = b
    while len(m) > 1 and m[-1][1] - m[-1][0] < 0.30:
        s0 = seg[int(m[-1][0] * SR):int(m[-1][1] * SR)]
        sp = np.abs(np.fft.rfft(s0 * np.hanning(len(s0)))) ** 2; fr = np.fft.rfftfreq(len(s0), 1 / SR)
        if sp[fr > 4000].sum() / (sp.sum() + 1e-12) <= 0.2: break
        moi = a + max(m[-2][1] + 0.02, m[-1][0] - 0.02); m.pop()
    v = _vet_nhieu(np.asarray(x[int(a * SR):int(moi * SR)], float))
    if v is not None: moi = min(moi, a + v / SR)
    return moi


def cat_luot(wav, dong, ids, alt, ra_dir, ten_tep):
    """Cắt wav của một lượt thành từng dòng. dong: chữ; ids: khóa từng dòng; alt: pinyin kho (không dấu) hoặc '';
    ten_tep: tên file mp3 từng dòng. Trả về {id: {...}} + thông tin vùng."""
    import numpy as np
    os.makedirs(ra_dir, exist_ok=True)
    pcm = '/tmp/_cat_pcm.wav'   # 14/12/2026: làm ở ổ máy Colab, không ghi tạm lên Drive (lỗi I/O mã 251)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ignore_length', '1', '-i', wav, '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_s16le', pcm], check=True)
    with wave.open(pcm) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    x16 = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', pcm, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'],
                                       capture_output=True, check=True).stdout, np.int16).astype(np.float32) / 32768
    seg16 = lambda a, b: x16[int(a * 16000):int(b * 16000)]
    dur = len(x) / SR
    out = subprocess.run(['ffmpeg', '-v', 'info', '-i', pcm, '-af', 'silencedetect=n=-40dB:d=0.2', '-f', 'null', '-'], capture_output=True, text=True).stderr
    st = [float(v) for v in re.findall(r'silence_start: ([\d.]+)', out)]
    en = [float(v) for v in re.findall(r'silence_end: ([\d.]+)', out)]
    sil = list(zip(st, en + [dur] * (len(st) - len(en))))
    vung, t = [], 0.0
    for a, b in sil:
        if a - t > 0.08: vung.append([t, a])
        t = b
    if dur - t > 0.08: vung.append([t, dur])
    for v in vung: v.append(_nhan(seg16(v[0], v[1])))
    # bỏ vùng chỉ là tiếng thở / "嗯", "呃" ngắn (Gemini hay thêm ở cuối file)
    vung = [v for v in vung if not (v[1] - v[0] < 0.8 and v[2].strip() and re.fullmatch(r'[嗯呃额唔，。\s]*', v[2]))]
    n, m = len(dong), len(vung)
    P = [[long(p) for p in py_asr(l)] for l in dong]
    alt = [long(a) for a in alt]

    def r_dong(i, txt):
        p = [long(q) for q in asr_py(txt)]
        return _ratio(alt[i], ''.join(p)) if alt[i] else _ratio(P[i], p)
    kq = _xep(n, m, vung, r_dong, [_so_doan(l) for l in dong])
    res = {}
    for i, l in enumerate(dong):
        if i not in kq:
            res[ids[i]] = dict(r=0, asr='', loi=['thiếu (không tìm thấy trong file)']); continue
        j, k, r, txt = kq[i]
        a = max(0, vung[j][0] - 0.12); b = min(dur, vung[j + k - 1][1] + 0.15)
        if i + 1 in kq: b = min(b, vung[kq[i + 1][0]][0] - 0.02)
        if i - 1 in kq: a = max(a, vung[kq[i - 1][0] + kq[i - 1][1] - 1][1] + 0.02)
        # 27/11/2026: chữ cuối đọc nhỏ dần (公司董事, 妒忌, 点子…) rơi dưới ngưỡng -40 dB nên bị coi là lặng → cụt chữ cuối.
        # Tìm phần đuôi còn tiếng (ngưỡng thấp hơn) trước dòng sau; máy nghe đoạn nối dài khớp hơn thì lấy.
        lim = min(dur, b + 0.7, (vung[kq[i + 1][0]][0] - 0.05) if i + 1 in kq else dur)
        if lim > b + 0.05:
            ww = int(0.01 * SR); seg = x[int(a * SR):int(lim * SR)]; kk = len(seg) // ww
            if kk > 5:
                db = 20 * np.log10(np.sqrt((seg[:kk * ww].reshape(kk, ww) ** 2).mean(1)) + 1e-9)
                tre = db.max() - 55; f0 = int((b - a) / 0.01); het = f0; lang = 0
                for f in range(max(0, f0 - 15), kk):
                    if db[f] > tre: het, lang = f + 1, 0
                    elif f >= f0:
                        lang += 1
                        if lang > 15: break
                b_dai = min(lim, a + het * 0.01 + 0.08)
                if b_dai > b + 0.05:
                    t2 = _nhan(seg16(a, b_dai)); r2 = r_dong(i, t2)
                    if r2 > r + 0.02: b, r, txt = b_dai, r2, t2
        b0, b = b, _bo_nhieu_cuoi(x, a, b)   # bỏ vệt nhiễu rè Gemini thêm cuối câu
        nc = max(1, len(han(re.sub(r'(?<=.)儿', '', l))))
        if b < b0 - 0.01:
            # 27/11/2026: âm xì của q/j/x/s/c… (不景气 qì) giống vệt nhiễu → bị cắt mất cuối từ. Cắt xong mà quá ngắn
            # hoặc máy nghe đoạn đã cắt kém hơn đoạn đủ thì giữ nguyên đoạn đủ.
            if _vet_nhieu(np.asarray(x[int(a * SR):int(b0 * SR)], float)) is None and ((b - a) / nc < 0.2 or r_dong(i, _nhan(seg16(a, b))) < r - 0.05): b = b0
            # 28/12/2026: câu dài mất 1 chữ cuối thì độ khớp chỉ tụt ~0,03 nên lọt điều kiện trên (大量物资 mất 资, ~150 file):
            # máy nghe đoạn đã cắt ít chữ hơn đoạn đủ → trả lại đoạn đủ.
            if b < b0 - 0.01:
                t3 = _nhan(seg16(a, b))
                if len(han(t3)) < len(han(txt)) and r_dong(i, t3) < r - 0.002: b = b0
        d = b - a
        # 14/12/2026: ffmpeg ghi thẳng vào Google Drive đôi khi lỗi I/O (mã 251) → làm ở ổ máy Colab rồi chép sang Drive, thử lại vài lần
        tmp = '/tmp/_cat_c.wav'
        dich = ra_dir + ten_tep[i] + '.mp3'
        dich_tam = '/tmp/_cat_' + ten_tep[i] + '.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '%.3f' % a, '-t', '%.3f' % d, '-i', pcm,
                        '-af', 'afade=t=in:d=0.04,afade=t=out:st=%.3f:d=0.08,apad=pad_dur=0.3,loudnorm=I=-16:TP=-1.5:LRA=11' % max(0, d - 0.08),
                        '-ar', str(SR), tmp], check=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'atrim=end=%.3f' % (d + 0.05), '-ac', '1', '-ar', str(SR), '-b:a', '48k', dich_tam], check=True)
        for _lan in range(5):
            try:
                os.makedirs(ra_dir, exist_ok=True); shutil.copyfile(dich_tam, dich); break
            except OSError:
                if _lan == 4: raise
                time.sleep(2 + 3 * _lan)
        os.remove(dich_tam)
        loi = []
        if nc == 1:   # chữ lẻ: lặp đoạn 3 lần cho máy nghe (quet2.py); đạt một trong hai cách kiểm là được
            seg = seg16(a, b); g = np.zeros(int(0.17 * 16000), np.float32)
            t3 = _nhan(np.concatenate([seg, g, seg, g, seg]))
            ref = alt[i] or ''.join(P[i])
            if ref and ref in long(''.join(asr_py(t3))): r = max(r, 1.0)
            elif r < 0.9: loi.append('chữ lẻ nghe khác (máy nghe: %s)' % t3)
            if d > 1.4: loi.append('âm tiết dài %.1f s' % d)
        else:
            if r < 0.9: loi.append('khớp thấp %.2f' % r)
            elif CFG.get('chat') and not _khop_het(l, txt): loi.append('còn âm nghe khác (máy nghe: %s)' % txt)
            elif P[i] and txt and P[i][-1] not in long(''.join(asr_py(txt)))[-(len(P[i][-1]) + 4):]:
                loi.append('có thể mất chữ cuối (máy nghe: %s)' % txt)
            nt = len(han(re.sub(r'(?<=.)儿', '', txt)))   # 28/12/2026: lặp / thừa / thiếu một chữ trong câu dài vẫn khớp > 0,9 nên trước đây lọt
            if nc >= 6 and nt != nc and not any('mất chữ cuối' in l for l in loi) and not re.search('[0-9A-Za-z…]', l): loi.append('lệch số chữ %d/%d (máy nghe: %s)' % (nt, nc, txt))
            if d / nc > 0.75: loi.append('dài bất thường %.1f s' % d)
            elif d / nc < 0.17: loi.append('ngắn bất thường %.1f s' % d)
        res[ids[i]] = dict(r=round(r, 3), asr=txt, dai=round(d, 2), tam=dich, loi=loi)
    os.remove(pcm)
    return res, dict(vung=m, dong=n, thua=max(0, m - sum(kq[i][1] for i in kq)),
                     ds_vung=[[round(a, 2), round(b, 2), t] for a, b, t in vung])


# ============ 5. Đợt: chạy, thu lại, nghe, đẩy ============
def thu_muc(cap, tu, den): return CFG['work'] + 'cap-%s_%04d-%04d/' % (cap, tu, den)


# Phiên âm của kho sửa SAU khi đợt đã gom vào Drive (ds.json còn bản cũ): mở đợt ra là tự thay, để Thu lại không gửi Gemini cách đọc sai nữa
SUA_PY = {
    '应付了事': 'yìngfu liǎoshì',   # 28/12/2026 cô phát hiện: 了事 đọc liǎoshì, không phải le
    '做作业要认真，不能只是应付了事，要循序渐进地学习。': 'Zuò zuòyè yào rènzhēn, bù néng zhǐshì yìngfu liǎoshì, yào xúnxù-jiànjìn de xuéxí.',
    '妈妈轻轻地推着摇篮，哼着小曲哄孩子睡觉。': 'Māma qīngqīng de tuīzhe yáolán, hēngzhe xiǎoqǔ hǒng háizi shuì jiào.',
    '孩子摔倒以后一个劲儿地哭，妈妈怎么哄也没用。': 'Háizi shuāidǎo yǐhòu yígejìnr de kū, māma zěnme hǒng yě méi yòng.',
    '他把杯子倒得太满，咖啡都溢了出来，弄湿了桌子。': 'Tā bǎ bēizi dào de tài mǎn, kāfēi dōu yìle chū·lái, nòng shīle zhuōzi.',
}


_SACH = {}


def _sach_moi(it):
    """29/12/2026: giọng hai bộ sách – danh sách sach-79.json trong Drive sửa phiên âm sau khi đợt đã gom → thay vào đợt, gắn cờ nghe lại."""
    f = CFG['work'] + 'sach-79.json'
    if not os.path.isfile(f): return
    t = os.path.getmtime(f)
    if _SACH.get('t') != t:
        m = {}
        for o in json.load(open(f, encoding='utf-8')): m.setdefault(chuan(o['t']), o)   # trùng chữ: lấy mục đầu, giống lúc gom
        _SACH.update(t=t, m=m)
    o = _SACH['m'].get(it.get('k'))
    p = o and o['p'].replace('·', '').strip()
    if not p or p == it.get('py'): return
    it['py'] = p; it['text'] = gon(thay_am(o['t'], p))
    lech = it['typ'] == 'chu' or ('儿' not in it['text'] and khong_dau(p) != ''.join(py_asr(it['text'])))
    it['alt'] = khong_dau(p) if lech else ''
    if it.get('quyet') != 'dat': it['co'] = [c for c in it.get('co') or [] if 'phiên âm' not in c] + ['vừa sửa phiên âm, nghe lại']


def _doc(f, mac=None):
    o = json.load(open(f)) if os.path.exists(f) else mac
    if f.endswith('ds.json') and isinstance(o, list):
        for it in o:
            p = SUA_PY.get(it.get('k')) if isinstance(it, dict) else None
            if isinstance(it, dict) and it.get('thu') == 'sach': _sach_moi(it)
            if p and it.get('py') != p:
                it['py'] = p; it['alt'] = khong_dau(p)   # cô đã nghe và bấm Đạt thì giữ nguyên giọng, chỉ đổi phiên âm
                if it.get('quyet') != 'dat': it['co'] = [c for c in it.get('co') or [] if 'phiên âm' not in c] + ['vừa sửa phiên âm, nghe lại']
    return o


def _ghi(f, o):
    json.dump(o, open(f + '.tmp', 'w'), ensure_ascii=False, indent=0); os.replace(f + '.tmp', f)


def chon_kieu(ds, D, dot):
    """Thử các cách gói Style trên 8 dòng (vài giây âm thanh), chọn cách Gemini chỉ đọc đúng danh sách. Lưu vào Drive."""
    f = CFG['work'] + 'kieu.json'
    k = _doc(f, {})
    khoa = str(CFG['model']) + '|' + PB_KIEU
    if k.get(khoa): CFG['kieu'] = k[khoa]; return
    mau = [it for it in ds if it['typ'] == 'tu'][:6] + [it for it in ds if it['typ'] == 'cau'][:2]
    print('🔎 Thử cách gửi Style cho %s (%d dòng mẫu)…' % (CFG['model'], len(mau)))
    for kieu in KIEU:
        for typ in ('tu', 'cau'):
            m = [it for it in mau if it['typ'] == typ]
            if not m: continue
            wav = D + 'wav/_thu_%s_%s.wav' % (kieu, typ)
            try:
                if not os.path.exists(wav): goi_tts(tao_style(m, typ), [it['text'] for it in m], wav, dot, '_thu_' + kieu, kieu)
            except RuntimeError as e:
                print('   %s: không dùng được (%s)' % (kieu, str(e)[:160])); break
            res, meta = cat_luot(wav, [it['text'] for it in m], [it['id'] for it in m], [it['alt'] for it in m],
                                 D + 'tam/_thu_%s_%s/' % (kieu, typ), [it['ten'] for it in m])
            dat = sum(1 for r in res.values() if not r['loi'])
            print('   %s · %s: %d vùng / %d dòng · đạt %d · máy nghe: %s' % (kieu, typ, meta['vung'], len(m), dat,
                  ' | '.join(v[2] for v in meta['ds_vung'][:10])))
            for it in m:
                r = res[it['id']]
                if r['loi']: print('      ✗ %s → máy nghe "%s" · %s' % (it['text'], r.get('asr', ''), ', '.join(r['loi'])))
            if dat < len(m) - (1 if typ == 'tu' else 0) or meta['vung'] > len(m) + (1 if typ == 'tu' else 2): break
        else:
            CFG['kieu'] = k[khoa] = kieu; _ghi(f, k)
            print('→ Chọn cách:', kieu); return
    raise RuntimeError('Chưa cách gửi nào làm Gemini chỉ đọc đúng danh sách. Cô chụp màn hình phần trên gửi bên soạn.')


def bo_sung_moi(cap, tu, den, D, ds, ep=None):
    """Bài đã thu rồi mà dữ liệu bài có thêm chữ / câu mới: gom lại, chỉ THÊM mục chưa có vào ds và thêm lượt mới (không thu lại mục cũ).
    ep: khóa đã có file nhưng phải thu lại (REDO_HSK2)."""
    ds2, bo2 = gom(cap, tu, den, ep)
    co = {it['id'] for it in ds}
    o_co = {(tuple(it['o']), it['k']) for it in ds if it.get('o')}   # phiên âm vừa sửa làm id đổi: vẫn là mục cũ, không thêm lần nữa
    moi = [it for it in ds2 if it['id'] not in co and not (it.get('o') and (tuple(it['o']), it['k']) in o_co)]
    if not moi: return
    L = _doc(D + 'luot.json')
    Lm = chia_luot(moi)
    if L is None: return   # chưa chia lượt: chay_dot sẽ chia từ ds đã có thêm mục mới
    for i, b in enumerate(Lm): b['ten'] = 'l%02d' % (len(L) + i + 1)
    ds.extend(moi); L.extend(Lm)
    _ghi(D + 'ds.json', ds); _ghi(D + 'luot.json', L); _ghi(D + 'bo.json', bo2)
    print('Bổ sung %d mục mới vào bài đã thu: %s' % (len(moi), ' '.join(it['text'] for it in moi[:12])))


def tach_hai_am(ds):
    """Chữ lẻ có hai cách đọc trong kho (谁 shéi/shuí, 熟 shú/shóu): thu MỖI cách đọc một file, web phát lần lượt cả hai
    (Đọc từ = 'a.mp3|b.mp3'). Mục cũ giữ cách đọc đầu; thêm một mục mới cho cách đọc thứ hai. Trả về danh sách mục mới."""
    moi = []
    for it in list(ds):
        if it.get('typ') != 'chu' or not it.get('o') or '/' not in (it.get('py') or '') or it.get('nhom'): continue
        ps = [x.strip() for x in it['py'].split('/') if x.strip()]
        if len(ps) != 2: continue
        it['nhom'] = it['o'][0] + '|' + it['o'][1]; it['nhom_n'] = 2; it['bien'] = 0; it['py'] = ps[0]
        n = {k: it[k] for k in ('k', 'text', 'typ', 'thu', 'src', 'o', 'co', 'nhom', 'nhom_n') if k in it}
        n.update(id=it['id'] + '|2', ten=md10(it['id'] + '|2'), py=ps[1], bien=1, trang='cho', alt='')
        ds.append(n); moi.append(n)
    return moi


def chay_dot(cap, tu, den, gioi_han_luot=None):
    """Gom → chia lượt → gọi Gemini → cắt, kiểm → tự thu lại mục lỗi. Chạy lại được bất cứ lúc nào."""
    D = thu_muc(cap, tu, den); os.makedirs(D + 'ketqua', exist_ok=True)
    t0 = time.time()
    ds = _doc(D + 'ds.json')
    if ds is None:
        ds, bo = gom(cap, tu, den, REDO_NA24)   # 24/11/2026: chỉ ép thu lại các mục cô báo sai (NA_SAI_24); còn lại chỉ gom mục chưa có file
        _ghi(D + 'ds.json', ds); _ghi(D + 'bo.json', bo)
        print('Gom HSK%s %d → %d: %d từ/cụm, %d chữ đa âm (ghi thẳng ô Đọc), %d câu · bỏ %d mục (了/么 riêng, đã có file)' % (
            cap, tu, den, sum(it['typ'] == 'tu' for it in ds), sum(it['typ'] == 'chu' for it in ds), sum(it['typ'] == 'cau' for it in ds), len(bo)))
    elif 'bai' in str(cap): bo_sung_moi(cap, tu, den, D, ds)
    elif str(cap) == '2': bo_sung_moi(cap, tu, den, D, ds, REDO_HSK2)
    else: bo_sung_moi(cap, tu, den, D, ds, EP_LAI_CHU)   # 21/12/2026: mục có 涨 đã thu ở đợt cũ khác → thêm vào đợt này để thu lại bằng 掌/丈 · 14/12/2026: kho đã thu rồi mà có câu mới (rà soát toàn kho) → thêm vào đợt cũ
    L = _doc(D + 'luot.json')
    moi_am = tach_hai_am(ds)
    if moi_am and L is not None:
        Lm = chia_luot(moi_am)
        for i, bl in enumerate(Lm): bl['ten'] = 'l%02d' % (len(L) + i + 1)
        L.extend(Lm); _ghi(D + 'luot.json', L); _ghi(D + 'ds.json', ds)
        print('Chữ có hai cách đọc: thêm lượt cho cách đọc thứ hai của %s' % ' '.join(it['text'] for it in moi_am))
    if L is None:
        L = chia_luot(ds); _ghi(D + 'luot.json', L)
    print('%d mục · %d lượt: %s' % (len(ds), len(L), ', '.join('%s(%s %s %d)' % (b['ten'], b['typ'], b.get('giong', ''), len(b['dong'])) for b in L)))
    by = {it['id']: it for it in ds}
    dot = 'cap-%s_%04d-%04d' % (cap, tu, den)
    chon_kieu(ds, D, dot)
    for b in L:   # Style luôn tạo lại theo mã mới nhất; lượt thu bằng cách gửi cũ thì thu lại
        b['style'] = tao_style([by[i] for i in b['ids']], b['typ'], giong=b.get('giong', 'Sulafat'))
        kf = D + 'ketqua/%s.json' % b['ten']
        if os.path.exists(kf) and _doc(kf)['meta'].get('kieu') != CFG['kieu']:
            for f in (kf, D + 'wav/%s.wav' % b['ten']):
                if os.path.exists(f): os.remove(f)
            print('   (%s thu lại vì lần trước gửi Style kiểu cũ)' % b['ten'])
    _ghi(D + 'luot.json', L)
    try:
        giay = _chay_cac_luot(cap, tu, den, D, L, by, ds, dot, gioi_han_luot)
    except HetHanMuc as e:
        _ghi(D + 'ds.json', ds); bao_cao(cap, tu, den, giay_chay=time.time() - t0); bao_het_han_muc(e); return
    if giay is None: return
    bao_cao(cap, tu, den, giay_moi=giay, giay_chay=time.time() - t0)


PB_CAT = 5   # 5: nối phần đuôi đọc nhỏ (chữ cuối dưới -40 dB) + báo 'mất chữ cuối' (27/11/2026) · 4: 4: cắt lại mọi lượt, mục nào bản mới dài hơn (không còn cụt chữ cuối) thì thay + đẩy lại (27/11/2026) · 3: không để bước bỏ nhiễu cuối cắt mất âm xì cuối từ (27/11/2026) · 2: 2: bỏ vùng thừa rẻ (sửa lỗi dồn nhiều câu vào một dòng, 13/11/2026)


def cat_lai(D, b, by, ds, kf, wav):
    """Lượt cắt bằng bản cũ mà còn mục lỗi (chưa đẩy, bác chưa chọn Đạt): cắt lại từ file wav đã có — không gọi Gemini."""
    kq = _doc(kf)
    if kq['meta'].get('pb', 1) >= PB_CAT or not os.path.exists(wav): return
    its = [by[i] for i in b['ids'] if i in by]
    loi = [it for it in its if it.get('loi') and not it.get('da_day') and it.get('quyet') != 'dat']
    if kq['meta'].get('pb', 1) < 5:
        # 27/11/2026: bản cắt cũ cắt cụt âm xì cuối từ (妒忌, 点子, 公司董事…) mà máy vẫn chấm đạt → cắt lại cả lượt;
        # mục có bản mới dài hơn rõ, máy nghe không kém hơn thì thay file (kể cả đã đẩy: đánh dấu đẩy lại ở ô 6)
        res, meta = cat_luot(wav, b['dong'], b['ids'], [by[i]['alt'] for i in b['ids']], D + 'tam/%s/' % b['ten'], [by[i]['ten'] for i in b['ids']])
        thay = []
        for it in its:
            r = res.get(it['id']) or {}
            if not r.get('tam') or it.get('dai') is None: continue
            if r['dai'] > it['dai'] + 0.06 and r.get('r', 0) >= it.get('r', 0) - 0.02 and len(r['loi']) <= len(it.get('loi') or []):
                da_nghe = it.get('quyet') == 'dat' and it.get('co')
                _nhan_ket_qua(D, it, r); it['lan'] = 0
                if da_nghe or it.get('quyet') == 'thu_lai': it['quyet'] = None   # file đổi: mục cô cần nghe thì nghe lại
                thay.append(it['text'])
            elif any('mất chữ cuối' in l for l in r['loi']) and it.get('quyet') != 'dat':
                it['loi'] = r['loi']; it['trang'] = 'loi'; it['lan'] = 0   # cắt lại vẫn cụt → để ô 3 tự thu lại (tốn ít lượt)
                thay.append(it['text'] + ' (thu lại)')
        if thay: print('   ✂ cắt lại %s (không tốn lượt): %d mục hết cụt — %s' % (b['ten'], len(thay), '、'.join(thay[:8]) + ('…' if len(thay) > 8 else '')))
        loi = []
    if loi:
        res, meta = cat_luot(wav, b['dong'], b['ids'], [by[i]['alt'] for i in b['ids']], D + 'tam/%s/' % b['ten'], [by[i]['ten'] for i in b['ids']])
        sua = 0
        for it in loi:
            r = res[it['id']]
            if r.get('tam') and len(r['loi']) < len(it['loi']):
                _nhan_ket_qua(D, it, r); it['lan'] = 0; it['quyet'] = None; sua += 1
        kq = dict(meta=meta, res=res)
        print('   ✂ cắt lại %s (không tốn lượt): sửa được %d/%d mục lỗi' % (b['ten'], sua, len(loi)))
    kq['meta']['pb'] = PB_CAT
    _ghi(kf, kq); _ghi(D + 'ds.json', ds)


def _chay_cac_luot(cap, tu, den, D, L, by, ds, dot, gioi_han_luot):
    giay = 0
    # 27/11/2026: cắt lại các lượt đã có file TRƯỚC khi gọi Gemini (trước đây gặp lượt chưa thu → hết hạn mức → dừng, chưa kịp cắt lại)
    cu = [b for b in L if os.path.exists(D + 'wav/%s.wav' % b['ten']) and os.path.exists(D + 'ketqua/%s.json' % b['ten'])
          and _doc(D + 'ketqua/%s.json' % b['ten'])['meta'].get('pb', 1) < PB_CAT]
    if cu: print('Cắt lại %d lượt đã thu bằng cách cắt mới (không gọi Gemini, không tốn tiền)…' % len(cu))
    for b in cu: cat_lai(D, b, by, ds, D + 'ketqua/%s.json' % b['ten'], D + 'wav/%s.wav' % b['ten'])
    k = 0
    while k < len(L) and (gioi_han_luot is None or k < gioi_han_luot):
        b = L[k]; k += 1
        wav = D + 'wav/%s.wav' % b['ten']
        if not os.path.exists(wav):
            print('▶ %s: gọi Gemini (%d dòng)…' % (b['ten'], len(b['dong'])), end=' ', flush=True)
            t1 = time.time()
            try: g = goi_tts(b['style'], b['dong'], wav, dot, b['ten'], giong=b.get('giong'))
            except BiChan:
                # 26/11/2026 (HSK 7–9): Google chặn cả lượt vì một từ nhạy cảm → chia đôi lượt, tới khi còn đúng mục bị chặn thì bỏ mục đó
                k -= 1; L.pop(k)
                if len(b['ids']) == 1:
                    it = by[b['ids'][0]]; it['trang'] = 'chan'
                    print('⛔ Google chặn mục này (từ nhạy cảm) → bỏ qua, web giữ giọng máy: %s' % it['text'])
                else:
                    h = len(b['ids']) // 2
                    for j, (ids, dong) in enumerate(((b['ids'][:h], b['dong'][:h]), (b['ids'][h:], b['dong'][h:]))):
                        L.insert(k + j, dict(b, ten=b['ten'] + 'ab'[j], ids=ids, dong=dong,
                                             style=tao_style([by[i] for i in ids], b['typ'], giong=b.get('giong', 'Sulafat'))))
                    print('⛔ Google chặn lượt (có từ nhạy cảm) → chia đôi thành %sa, %sb' % (b['ten'], b['ten']))
                _ghi(D + 'luot.json', L); _ghi(D + 'ds.json', ds); continue
            giay += g
            print('%.0f s âm thanh, %.0f s chờ' % (g, time.time() - t1))
        kf = D + 'ketqua/%s.json' % b['ten']
        if os.path.exists(kf):
            cat_lai(D, b, by, ds, kf, wav); continue
        its = [by[i] for i in b['ids']]
        res, meta = cat_luot(wav, b['dong'], b['ids'], [it['alt'] for it in its], D + 'tam/%s/' % b['ten'], [it['ten'] for it in its])
        for it in its: _nhan_ket_qua(D, it, res[it['id']])
        meta['kieu'] = CFG['kieu']; meta['pb'] = PB_CAT
        _ghi(kf, dict(meta=meta, res=res)); _ghi(D + 'ds.json', ds)
        nl = sum(1 for it in its if it['loi'])
        print('   ✂ %s: %d vùng / %d dòng%s · đạt %d · lỗi %d' % (b['ten'], meta['vung'], meta['dong'],
              ' (thừa %d vùng)' % meta['thua'] if meta['thua'] else '', len(its) - nl, nl))
        if len(its) >= 8 and nl > 0.4 * len(its):   # chốt an toàn: Gemini đọc bất thường (đọc cả Style, bỏ dòng…) → dừng, khỏi tốn tiền (lượt nhỏ < 8 dòng: 1 lỗi không phải bất thường, để tự thu lại)
            print('\n⛔ Lượt %s lỗi %d/%d dòng — Gemini đọc bất thường. Dừng lại để khỏi tốn tiền.\n'
                  '   Bác gửi bên soạn đoạn chữ này + file %s để xem.' % (b['ten'], nl, len(its), wav))
            print('   Máy nghe được ở các vùng đầu:', [v[2] for v in meta['ds_vung'][:6]])
            return None
    giay += thu_lai_tu_dong(cap, tu, den, ds)
    return giay


def _nhan_ket_qua(D, it, r):
    it['r'], it['asr'], it['loi'] = r.get('r', 0), r.get('asr', ''), r.get('loi', [])
    it['dai'] = r.get('dai')
    if r.get('tam'):
        it['da_day'] = False; it['tts2'] = True   # file mới: lần "Đẩy lên web" sau phải đẩy lại
        dich = D + 'mp3/%s/%s.mp3' % (it['thu'], it['ten'])
        os.makedirs(os.path.dirname(dich), exist_ok=True); shutil.copy(r['tam'], dich)
        it['file'] = dich
    it['trang'] = 'loi' if it['loi'] else 'xong'


TOC_DO_CHUAN, TOC_DO_THAP = 4.3, 3.7   # chữ/giây của câu: trung vị HSK3 ≈ 4,7, phân vị 25% ≈ 4,3; chậm hơn 3,7 (≈ 80% trung vị) thì tăng tốc


def _chuan_toc_do(mp3, text):
    """Bản thu lại (Style riêng + ghi chú của cô + đọc 2 vòng) hay bị Gemini đọc chậm hơn hẳn các câu khác ("như tua chậm").
    Câu từ 8 chữ trở lên đọc dưới TOC_DO_THAP chữ/giây → tăng tốc bằng atempo (giữ nguyên cao độ, tối đa ×1,5), ghi đè mp3.
    Trả về (tốc độ cũ, hệ số) nếu có chỉnh, không thì None."""
    if len(han(text)) < 8: return None
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3],
                               capture_output=True, text=True).stdout.strip() or 0)
    if _so_doan(text) > 4:   # 29/12/2026: câu liệt kê nghỉ nhiều chỗ, không tính chỗ nghỉ là đọc chậm (六口人：爷爷、奶奶… từng bị tua ×1,5)
        o = subprocess.run(['ffmpeg', '-v', 'info', '-i', mp3, '-af', 'silencedetect=n=-40dB:d=0.2', '-f', 'null', '-'], capture_output=True, text=True).stderr
        dur -= sum(max(0, float(v) - 0.1) for v in re.findall(r'silence_duration: ([\d.]+)', o))
    toc = len(han(text)) / max(0.3, dur - 0.35)
    if toc >= TOC_DO_THAP: return None
    he = min(1.5, TOC_DO_CHUAN / toc)
    tmp = mp3 + '.t.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-af', 'atempo=%.3f' % he, '-ac', '1', '-ar', str(SR), '-b:a', '48k', tmp], check=True)
    os.replace(tmp, mp3)
    return round(toc, 2), round(he, 2)


# Câu có hai chỗ đọc khó "cãi nhau" trong cùng một lượt (sửa chỗ này thì hỏng chỗ kia): tách thành các đoạn,
# thu riêng từng đoạn (mỗi đoạn kèm ghi chú riêng) rồi ghép lại, nghỉ ngắn giữa các đoạn. Khóa = chữ gốc của câu.
# Mỗi đoạn: (chữ, pinyin, ghi chú cho Gemini). Chữ 那 trong đoạn tự đổi thành 捺 (chỉ đọc nà).
TACH = {
    '端午节那天，街头到处都是出行的人。': [
        ('端午节那天，', 'Duānwǔ Jié nà tiān,', '捺天 = nà tiān (4th tone nà, NOT nèi tiān)'),
        ('街头到处都是出行的人。', 'jiētóu dàochù dōu shì chūxíng de rén.', '街头 = jiētóu (first tone jiē, 头 light; NOT jiétóu)'),
    ],
}
TACH_K = {chuan(k): v for k, v in TACH.items()}
GAP_TACH = 0.16   # giây nghỉ giữa các đoạn khi ghép
GAP_RIENG = {}
CAT_LANG = ''


def thu_lai_tach(D, it, dot):
    """Thu lại một câu theo từng đoạn (TACH), ghép thành một file mp3. Trả về số giây Gemini."""
    parts = TACH_K[it['k']]
    pit = [dict(text=p[0].replace('那', '捺'), py=p[1], typ='cau') for p in parts]
    st = tao_style(pit, 'cau', giong=it.get('giong', 'Sulafat')).replace(
        'Pronunciation of the lines, in the same order:', 'The list is read twice (two rounds). Pronunciation of the lines of each round, in order:')
    st += '\nEach line is one piece of the same sentence; read each piece on its own, exactly as written.'
    gc = [(q['text'], p[2]) for q, p in zip(pit, parts) if p[2]]
    if gc: st += '\nTeacher notes (follow exactly): ' + '; '.join('%s: %s' % x for x in gc)
    lan = it.get('lan', 0) + 1
    ten = 'r-%s-%d-t' % (it['ten'], lan)
    wav = D + 'wav/%s.wav' % ten
    dong = [q['text'] for q in pit] * 2
    g = 0
    if not os.path.exists(wav): g = goi_tts(st, dong, wav, dot, ten, giong=it.get('giong'))
    it['lan'] = lan
    n = len(pit)
    ids = ['%s#%d_%d' % (it['id'], v, j) for v in range(2) for j in range(n)]
    tep = ['%s_%d_%d' % (it['ten'], v, j) for v in range(2) for j in range(n)]
    res, meta = cat_luot(wav, dong, ids, [''] * len(dong), D + 'tam/%s/' % ten, tep)
    chon = []
    for j in range(n):
        ung = [res[ids[v * n + j]] for v in range(2) if res.get(ids[v * n + j], {}).get('tam')]
        if not ung: break
        chon.append(sorted(ung, key=lambda r: (len(r['loi']), -r['r']))[0])
    if len(chon) < n:
        it['loi'] = ['thiếu đoạn khi thu theo từng đoạn']; it['trang'] = 'loi'
        return g
    ra = D + 'tam/%s/%s_ghep.mp3' % (ten, it['ten'])
    cmd = ['ffmpeg', '-v', 'error', '-y']
    for c in chon[:1]: cmd += ['-i', c['tam']]
    gap = GAP_RIENG.get(it['k'], GAP_TACH); cat = it['k'] in GAP_RIENG
    for c in chon[1:]: cmd += ['-f', 'lavfi', '-t', str(gap), '-i', 'anullsrc=r=%d:cl=mono' % SR, '-i', c['tam']]
    k = sum(1 for a in cmd if a == '-i')
    # khi cat: chỉ cắt lặng ở các đoạn tiếng (đầu vào chẵn: 0, 2, 4…), không đụng đoạn lặng giả
    fc = ''.join('[%d:a]%saformat=sample_rates=%d:channel_layouts=mono[a%d];' % (i, (CAT_LANG + ',') if (cat and i % 2 == 0) else '', SR, i) for i in range(k))
    fc += ''.join('[a%d]' % i for i in range(k)) + 'concat=n=%d:v=0:a=1' % k
    cmd += ['-filter_complex', fc, '-ac', '1', '-ar', str(SR), '-b:a', '48k', ra]
    subprocess.run(cmd, check=True)
    t = _chuan_toc_do(ra, it['text'])
    if t: print('   ⏩ %s: đọc chậm (%.1f chữ/giây) → tăng tốc ×%.2f' % (it['text'], t[0], t[1]))
    _nhan_ket_qua(D, it, dict(r=min(c['r'] for c in chon), asr=' + '.join(c['asr'] for c in chon),
                              loi=[l for c in chon for l in c['loi']], dai=sum(c['dai'] for c in chon), tam=ra))
    return g


def thu_lai_nhom(D, its, dot, ep=False):
    """Thu lại NHIỀU mục trong MỘT lần gọi (đỡ tốn hạn mức 100 lần/ngày): mỗi mục đọc 2 lần (danh sách lặp 2 vòng),
    Style chỉ nói về các mục đó (+ ghi chú của cô). Mỗi mục chọn bản tốt hơn. its: cùng loại, cùng giọng, ≤ 12 mục."""
    for it in its: it['text'] = gon(it['text'])   # mục đã gom từ trước vẫn còn "……" ở đầu
    for it in its:   # câu / từ có 那: mỗi lần thu lại đổi sang chữ thay khác (捺 → 呐 → 衲 → 那 → 纳), vì chữ đúng ở câu này có thể sai ở câu khác
        if '那' in it.get('k', ''):
            it.setdefault('goc', re.sub('[衲呐捺纳]', '那', it['text']))
            c = '衲' if it.get('k') in GHI_CHU_SAN else NA_THAY[(it.get('lan', 0) + 1) % len(NA_THAY)]   # 老头儿: 衲 đã đúng nà, chỉ thu lại phần 儿 (không xoay chữ)
            it['text'] = gon(thay_am(it['goc'], it.get('py', ''), c)); it['na'] = c
    tach = [it for it in its if it.get('k') in TACH_K]
    if tach:
        g0 = sum(thu_lai_tach(D, it, dot) for it in tach)   # giây Gemini của các câu tách
        its = [it for it in its if it.get('k') not in TACH_K]
        if not its: return g0
    it0 = its[0]; typ = 'chu' if it0['typ'] == 'chu' else it0['typ']; giong = it0.get('giong', 'Sulafat')
    st = tao_style(its, typ, giong=giong).replace('Pronunciation of the lines, in the same order:',
                                                    'The list is read twice (two rounds). Pronunciation of the lines of each round, in order:')
    dk = sorted({c for it in its for c in chu_doc_khac(doc_tts(it['text']))})   # 20/12/2026: Style cũng dùng chữ GỬI (doc_tts), không lộ chữ gốc 逮/好好
    if dk: st += '\nPay attention to: ' + ', '.join(dk) + ' (read as in the pinyin above).'
    gc = [(doc_tts(it['text']), doc_tts(it.get('ghi_chu', '').strip())) for it in its if it.get('ghi_chu', '').strip()]
    if gc: st += '\nTeacher notes (follow exactly): ' + '; '.join('%s: %s' % x for x in gc)
    # mục có "……" ở giữa (像……似的): Gemini hay nuốt chữ đầu hoặc đọc chữ đầu quá ngắn, sổ lại tưởng là tiếng thở rồi bỏ
    ell = [it['text'] for it in its if '……' in it['text'].strip('…')]
    if ell: st += '\nLines with "……": ' + '; '.join(ell) + ' — say every written syllable before and after "……" clearly, including the very first word, with a short pause of about half a second at "……"; never add 嗯.'
    ngan = [it for it in its if len(han(it['text'])) <= 4]
    if ngan: st += '\nShort lines: say exactly the written syllables, never repeat a syllable.'
    lan = max(it.get('lan', 0) for it in its) + 1
    ten = 'r-%s-%d-n%d' % (it0['ten'], lan, len(its))
    wav = D + 'wav/%s.wav' % ten
    dong = [it['text'] for it in its] * 2
    g = g0 if tach else 0
    if not os.path.exists(wav): g += goi_tts(st, dong, wav, dot, ten, giong=it0.get('giong'))
    for it in its: it['lan'] = it.get('lan', 0) + 1
    ids = ['%s#%d' % (it['id'], v) for v in range(2) for it in its]
    res, meta = cat_luot(wav, dong, ids, [it['alt'] for it in its] * 2, D + 'tam/%s/' % ten,
                         ['%s_%d' % (it['ten'], v) for v in range(2) for it in its])
    for it in its:
        tot = sorted((r for k, r in res.items() if k.rsplit('#', 1)[0] == it['id'] and r.get('tam')), key=lambda r: (len(r['loi']), -r['r']))
        cu = dict(r=it.get('r', 0), loi=it.get('loi', []))
        # ep=True (cô bấm Thu lại): luôn nhận bản mới, vì máy nghe không phân biệt được yāo/yī, dā/dá… nên điểm không nói bản nào đúng hơn
        if tot and (ep or (len(tot[0]['loi']), -tot[0]['r']) <= (len(cu['loi']) if it.get('file') else 99, -cu['r'])):
            if typ == 'cau':
                t = _chuan_toc_do(tot[0]['tam'], it['text'])
                if t: print('   ⏩ %s: đọc chậm (%.1f chữ/giây) → tăng tốc ×%.2f' % (it['text'], t[0], t[1]))
            _nhan_ket_qua(D, it, tot[0])
    return g


def _nhom(its, n=12):
    out = {}
    for it in its: out.setdefault((it['typ'], it.get('giong', 'Sulafat')), []).append(it)
    return [g[i:i + n] for g in out.values() for i in range(0, len(g), n)]


def thu_lai_muc(D, it, dot, ghi_chu='', ep=False):
    if ghi_chu: it['ghi_chu'] = it.get('ghi_chu') or ghi_chu
    return thu_lai_nhom(D, [it], dot, ep)


def thu_lai_tu_dong(cap, tu, den, ds=None):
    CFG['chat'] = str(cap) == 'baithulai'
    D = thu_muc(cap, tu, den); ds = ds or _doc(D + 'ds.json'); dot = 'cap-%s_%04d-%04d' % (cap, tu, den)
    g = 0
    for vong in range(CFG['so_lan_thu_lai']):
        can = [it for it in ds if it.get('loi') and it.get('lan', 0) < CFG['so_lan_thu_lai'] and it.get('quyet') != 'dat']   # bác đã nghe, chọn Đạt thì giữ
        if not can: break
        nh = _nhom(can)
        print('↻ Tự thu lại %d mục lỗi, gộp %d lần gọi (vòng %d)…' % (len(can), len(nh), vong + 1))
        for its in nh:
            try: g += thu_lai_nhom(D, its, dot)
            except BiChan:   # nhóm thu lại có từ nhạy cảm: thôi thu lại các mục này (để cô nghe ở ô 4)
                for it in its: it['lan'] = CFG['so_lan_thu_lai']
                print('   ⛔ Google chặn nhóm thu lại (từ nhạy cảm): %s' % '、'.join(it['text'] for it in its))
            _ghi(D + 'ds.json', ds)
            for it in its: print('   %s %s · %s' % ('✓' if not it['loi'] else '✗', it['text'], ', '.join(it['loi']) or 'đạt'))
    return g


def bao_het_han_muc(e):
    print('\n⏸ %s\n   Phần đã thu vẫn lưu trong Drive. Sau khoảng 15 giờ chiều (giờ VN) chạy lại ô 2 → ô 3: sổ làm tiếp, không thu lại phần đã có.\n'
          '   Trong lúc chờ có thể chạy ô 4 (nghe) và ô 6 (đẩy phần đạt lên web).\n'
          '   Mục máy thấy lỗi mà chưa kịp tự thu lại nằm ở nhóm riêng trong ô 4: đừng nghe vội, chạy lại ô 3 cho máy thu lại trước.' % e)


# 24/12/2026: bên soạn đã ghép / nắn tay và đẩy thẳng lên web (卡 qiǎ: Gemini luôn đọc kǎ, thu lại không được; 宁愿; 受尽 shòujìn).
# Bản trong Drive của các mục này là bản SAI → coi như đã Đạt + đã đẩy, không thu lại, không đẩy đè.
DA_NAN = {'9f326fb4cb', '644585de07', '627ac7ab55ab', 'b52afcef03', '9e5f8fa77a', 'd7070c8ee1', '24c51ca73f', 'c57862f4a2', '55adb0f24c', '5b0014d818', '32a6bb95ce', '70b62e7d01', '10728d90fe', '8d2ca6de5a', 'b76d31e642', '4bd3939f1d', '53e8b86bf0', 'acbe61e4e1', '3c55064c77', '315d78c37a', '320b99ed7e', 'fea2799b81', '746ecc9c42', 'f41731e5c0', '1251a88b00', '425dd975ee', '93c5843bc6', '61a2d7e59c', 'a8450d6d90', '5cabca4be6', '3e6b9134ad', 'a0eadf76bf', '7716888b5b', 'c58b89191c', '47d2c6b956', '76fb108639', '300b1fd791', '25193165b7', '78f487c7d8', '4611ad0ba1', '2c4d9f1680', '7a89e71142', '6a88cbabed', 'fcdfd5de98', '4ce539431d', 'f875b8db60', '655bc90cc4', 'fc94550327', '7eb0ecdd80', 'e91f9e9b02', 'e5337b16d1', 'ecba1fb625', '6aa1d0fa20', 'a691678465', '46b7ed3850', 'db10d0c127', '774133ba3a', '064889f17e', 'a95e4e5806', '8a2c303739', '8ccd82711d', '730ae59a59', '3602e21bdd', '8938f82fe9', '5e0590bbc3', 'b2378942a5', 'e52428161a', 'f506c6e829', '00697f76a1', '898e1f768b', '4083117086', '6f13fd5e78', '5129295fc5', '9079f3d22d', 'd7bf3e9c10', '235f0abe07', '1571539d6f', '9c541203c3', '6a1a36a006', '49d32b4cb4', '646ab3cd01', '5d015cd285', '4a6a609a16', '293d2343ed', '3d594a29a2', '8406993cbd', '0cc81309ed', 'a01ba353f4', 'de22f180d4', '5b53a7ea57', '2ba8e184ec', 'a8afcea3e8', 'ee38e8b140', 'cabe26210d', 'f05e29d66a', 'c8aa7f8be7', '0c2745fb1f', '56c79e9a17', '0ad7f1a6a4', '9ba5dc0237', 'eb9bda9ad2', 'c0172089b5', '77ddd03c1d', '66a5b950d7', '9c9aa5af6f', '991a007c74'}


def bo_da_nan(ds):
    for it in ds:
        if it.get('ten') in DA_NAN and it.get('typ') != 'chu':
            it['quyet'] = 'dat'; it['da_day'] = True; it['ghi_chu'] = ''; it['nan_tay'] = True


def can_nghe(it): return (it.get('co') or it.get('loi')) and it.get('quyet') != 'dat'


def bao_cao(cap, tu, den, giay_moi=0, giay_chay=0):
    D = thu_muc(cap, tu, den); ds = _doc(D + 'ds.json')
    nk = []
    if os.path.exists(CFG['work'] + 'nhat_ky.csv'):
        nk = [r for r in csv.DictReader(open(CFG['work'] + 'nhat_ky.csv')) if r['dot'] == 'cap-%s_%04d-%04d' % (cap, tu, den)]
    g = sum(float(r['giay_am']) for r in nk)
    usd = sum(float(r.get('usd_uoc') or 0) for r in nk)
    xong = sum(1 for it in ds if it['trang'] == 'xong')
    nghe = [it for it in ds if can_nghe(it)]
    bc = dict(muc=len(ds), dat_tu_dong=sum(1 for it in ds if it['trang'] == 'xong' and not it.get('co')),
              can_co_nghe=len(nghe), con_loi=sum(1 for it in ds if it.get('loi')), luot_goi=len(nk),
              giay_am=round(g), usd=round(usd, 3), vnd=round(usd * CFG['vnd_usd']), giay_chay_lan_nay=round(giay_chay))
    _ghi(D + 'bao_cao.json', bc)
    print('\n══ Báo cáo đợt HSK%s %d → %d ══' % (cap, tu, den))
    print('Mục: %d · cắt đạt: %d · máy tự kiểm đạt, không cần nghe: %d · bác cần nghe: %d (còn lỗi sau thu lại: %d)' % (
        len(ds), xong, bc['dat_tu_dong'], len(nghe), bc['con_loi']))
    print('Gemini: %d lần gọi · %.1f phút âm thanh · ước %.3f USD ≈ %s đ' % (len(nk), g / 60, usd, format(bc['vnd'], ',').replace(',', '.')))
    chan = [it['text'] for it in ds if it.get('trang') == 'chan']
    if chan: print('Google chặn %d mục (từ nhạy cảm, web giữ giọng máy): %s' % (len(chan), '、'.join(chan)))
    if giay_chay: print('Thời gian chạy lần này: %.1f phút' % (giay_chay / 60))


def bang_nghe(cap, tu, den, tat_ca=False):
    """Bảng nghe trong Colab: chỉ các mục cần cô nghe. Tick Đạt / Thu lại (lưu ngay vào Drive)."""
    import ipywidgets as W
    from IPython.display import display, Audio, HTML
    D = thu_muc(cap, tu, den); ds = _doc(D + 'ds.json'); bo_da_nan(ds)
    co_file = [it for it in ds if it.get('file')]
    # 27/11/2026: chia nhóm cố định để danh sách không "mọc thêm" giữa chừng (Nhiên thấy khó chịu)
    moi_nhat = max((it.get('dot_thu', '') for it in co_file), default='')
    NHOM = collections.OrderedDict()
    NHOM['vua'] = ('Bản mới vừa thu lại (ô 5 lần gần nhất)', [it for it in co_file if moi_nhat and it.get('dot_thu') == moi_nhat and can_nghe(it) and it.get('quyet') != 'thu_lai'])
    vua = {id(it) for it in NHOM['vua'][1]}
    # 22/12/2026: hết hạn mức trước bước "tự thu lại" (đợt 1501–2250) thì mục máy thấy lỗi CHƯA được máy thu lại lần nào → để riêng, cô chưa cần nghe
    cho_may = [it for it in co_file if it.get('loi') and not it.get('lan') and not it.get('quyet') and id(it) not in vua]
    ch = {id(it) for it in cho_may}
    chua = [it for it in co_file if can_nghe(it) and it.get('quyet') != 'thu_lai' and id(it) not in vua and id(it) not in ch]
    chua.sort(key=lambda it: 0 if it.get('loi') else 1)   # mục máy thấy lỗi (khớp thấp, cụt…) lên trước; chỉ "đa âm" để sau
    NHOM['chua'] = ('Chưa nghe lần nào (lỗi trước, đa âm sau)', chua)
    if cho_may: NHOM['may'] = ('Máy thấy lỗi, chờ máy tự thu lại (chạy ô 3 khi còn hạn mức) — CHƯA cần nghe', cho_may)
    NHOM['cho'] = ('Đã chọn Thu lại, chờ chạy ô 5', [it for it in co_file if it.get('quyet') == 'thu_lai'])
    # 15/12/2026: nhóm "Lần nghe gần nhất" — đúng những mục cô vừa nghe & chọn ở lần chạy ô 4 trước (sửa nhanh chỗ bấm nhầm).
    # Mục chọn trước khi có mốc giờ: lấy các mục đã chọn có file thu trong vòng 12 giờ quanh file mới nhất.
    da_chon = [it for it in co_file if (it.get('co') or it.get('loi')) and it.get('quyet') in ('dat', 'thu_lai')]
    moc = max((it.get('quyet_luc', '') for it in da_chon), default='')
    if moc:
        gan = [it for it in da_chon if it.get('quyet_luc') == moc]
    else:
        tg = {id(it): os.path.getmtime(it['file']) for it in da_chon if os.path.exists(it['file'])}
        moi = max(tg.values(), default=0)
        gan = [it for it in da_chon if tg.get(id(it), 0) >= moi - 12 * 3600]
    NHOM['gan'] = ('Lần nghe gần nhất — sửa nhanh chỗ bấm nhầm', gan)
    # 15/12/2026: bấm nhầm Đạt thì vào nhóm này nghe lại, đổi sang Thu lại (kể cả mục đã đẩy lên web: thu xong ô 6 đẩy đè file cũ)
    NHOM['dat'] = ('Đã chọn Đạt (bấm nhầm thì sửa ở đây)', [it for it in co_file if (it.get('co') or it.get('loi')) and it.get('quyet') == 'dat'])
    if tat_ca: NHOM['het'] = ('Tất cả mục có file', co_file)
    thieu = [it for it in ds if not it.get('file') and it.get('trang') != 'chan']
    display(HTML('Bấm ▶ nghe, rồi chọn <b>Đạt</b> hoặc <b>Thu lại</b> (có thể ghi cách đọc đúng vào ô ghi chú). Lựa chọn tự lưu. '
                 'Danh sách mỗi nhóm <b>giữ nguyên</b> tới khi chạy lại ô này; mục mới (do ô 3 / ô 5 vừa thu) chỉ hiện ở lần chạy sau, trong nhóm riêng.%s' % (
                     '<br><span style="color:#888">Còn %d mục chưa thu (ô 3 sẽ thu tiếp).</span>' % len(thieu) if thieu else '')))
    chon = W.Dropdown(options=[('%s: %d mục' % (ten, len(L)), k) for k, (ten, L) in NHOM.items()],
                      value='vua' if NHOM['vua'][1] else 'chua' if NHOM['chua'][1] else 'gan', description='Xem', layout=W.Layout(width='520px'))
    phien = time.strftime('%Y%m%d-%H%M%S')   # mốc lần nghe này: mọi lựa chọn ghi kèm để lần sau gom lại nhóm "Lần nghe gần nhất"
    hien = NHOM[chon.value][1]

    def luu(): _ghi(D + 'ds.json', ds)

    def the(n, it):
        ly_do = ', '.join((it.get('co') or []) + (it.get('loi') or []))
        nh = W.HTML('<div style="font-size:15px;line-height:1.5"><b>%d.</b> <span style="font-size:22px">%s</span> &nbsp; <i>%s</i><br>'
                    '<span style="color:#b45309">%s</span> <span style="color:#888">· máy nghe: %s · khớp %.2f</span></div>' % (
                        n, it['text'], it['py'], ly_do or '—', it.get('asr', ''), it.get('r', 0)))
        au = W.Output()
        with au: display(Audio(it['file']))
        tb = W.ToggleButtons(options=[('Chưa chọn', None), ('Đạt', 'dat'), ('Thu lại', 'thu_lai')], value=it.get('quyet'))
        gc = W.Text(value=it.get('ghi_chu', ''), placeholder='ghi chú cách đọc (khi Thu lại)', layout=W.Layout(width='320px'))

        def doi(ch, it=it): it['quyet'] = ch['new']; it['quyet_luc'] = phien; luu()

        def doi_gc(ch, it=it): it['ghi_chu'] = ch['new']; luu()
        tb.observe(doi, 'value'); gc.observe(doi_gc, 'value')
        nut_trang.append(tb)
        return W.VBox([nh, au, W.HBox([tb, gc])], layout=W.Layout(border='1px solid #ddd', padding='6px', margin='4px 0'))

    # 27/11/2026: Colab chỉ nhúng được một lượng âm thanh có hạn trong một ô; quá ~80 mục thì các nút ▶ sau hiện 0:00, không phát.
    # → chia trang (mỗi trang MOI_TRANG mục), đổi trang thì xóa trang cũ khỏi ô.
    # 27/11/2026: nghe TỪNG MỤC, tự chuyển sang mục sau khi bấm Đạt / Thu lại, tự phát — không phải cuộn, không giới hạn số mục
    st = {'hien': hien, 'i': 0, 'tim': ''}
    vung = W.Output()

    def loc(L):   # 15/12/2026: ô Tìm — gõ chữ Hán (vd. 那) để chỉ hiện các mục có chữ đó
        return [it for it in L if st['tim'] in it['text']] if st['tim'] else L

    def ve():
        L = loc(st['hien']); i = st['i']
        vung.clear_output(wait=True)
        with vung:
            if not L: display(HTML('<b>Nhóm này không có mục nào%s.</b>' % (' có chữ “%s”' % st['tim'] if st['tim'] else ''))); return
            # 15/12/2026: danh sách để nhảy thẳng tới bất kỳ mục nào (kể cả mục đã chọn), không chỉ ◀ Mục trước
            nhan = {'dat': '✓', 'thu_lai': '↻'}
            ds_muc = W.Dropdown(options=[('%d. %s %s%s' % (k + 1, nhan.get(x.get('quyet'), '·'), x['text'][:24], ' (đã đẩy)' if x.get('da_day') else ''), k)
                                         for k, x in enumerate(L)] + [('— hết danh sách —', len(L))],
                                value=min(i, len(L)), description='Đến mục', layout=W.Layout(width='520px'))
            ds_muc.observe(lambda ch: (st.__setitem__('i', ch['new']), ve()), 'value')
            display(ds_muc)
            if i >= len(L):
                b_ve = W.Button(description='◀ Quay lại mục cuối', layout=W.Layout(width='180px'))
                b_ve.on_click(lambda _: (st.__setitem__('i', len(L) - 1), ve()))
                display(HTML('<b>✔ Đã nghe hết %d mục của nhóm này.</b> Chọn nhầm thì bấm “Đến mục” hoặc nút dưới để quay lại sửa. '
                             'Có mục chọn Thu lại thì chạy ô 5; xong thì chạy ô 6 để đẩy lên web.' % len(L)), b_ve); return
            it = L[i]
            ly_do = ', '.join((it.get('co') or []) + (it.get('loi') or []))
            day_ = ' <span style="color:#2563eb">· đã đẩy lên web — chọn Thu lại thì thu xong ô 6 đẩy đè</span>' if it.get('da_day') else ''
            mau = ('<div style="font-size:15px;line-height:1.6"><b>Mục %d / %d</b> &nbsp; <span style="color:#888">(đã chọn: %s)</span>%s<br>'
                   '<span style="font-size:30px">%s</span> &nbsp; <i style="font-size:18px">%s</i><br>'
                   '<span style="color:#b45309">%s</span> <span style="color:#888">· máy nghe: %s · khớp %.2f</span></div>')
            display(HTML(mau % (i + 1, len(L), {'dat': 'Đạt', 'thu_lai': 'Thu lại'}.get(it.get('quyet'), 'chưa'), day_,
                                it['text'], it['py'], ly_do or '—', it.get('asr', ''), it.get('r', 0))))
            display(Audio(it['file'], autoplay=True))
            gc = W.Text(value=it.get('ghi_chu', ''), placeholder='ghi chú cách đọc (khi Thu lại), vd. 池 = chí', layout=W.Layout(width='420px'))
            b_dat = W.Button(description='✓ Đạt → mục sau', button_style='success', layout=W.Layout(width='180px'))
            b_lai = W.Button(description='↻ Thu lại → mục sau', button_style='warning', layout=W.Layout(width='180px'))
            b_truoc = W.Button(description='◀ Mục trước', layout=W.Layout(width='120px'))
            b_bo = W.Button(description='Bỏ qua ▶', layout=W.Layout(width='120px'))

            def chon_(q):
                it['quyet'] = q; it['quyet_luc'] = phien; it['ghi_chu'] = gc.value.strip(); luu(); st['i'] += 1; ve()
            b_dat.on_click(lambda _: chon_('dat'))
            b_lai.on_click(lambda _: chon_('thu_lai'))
            b_bo.on_click(lambda _: (st.__setitem__('i', st['i'] + 1), ve()))
            b_truoc.on_click(lambda _: (st.__setitem__('i', max(0, st['i'] - 1)), ve()))
            display(W.HBox([b_dat, b_lai, gc]), W.HBox([b_truoc, b_bo]))

    def doi_nhom(ch):
        st['hien'] = NHOM[ch['new']][1]; st['i'] = 0; ve()
    chon.observe(doi_nhom, 'value')
    tim = W.Text(placeholder='Tìm mục có chữ… (vd. 那), để trống = tất cả', description='Tìm', layout=W.Layout(width='520px'))

    def doi_tim(ch):
        st['tim'] = ch['new'].strip(); st['i'] = 0; ve()
    tim.observe(doi_tim, 'value')
    display(chon, tim, W.HTML('<i>Mỗi lần hiện một mục, tự phát tiếng. Bấm <b>Đạt</b> hoặc <b>Thu lại</b> là sang mục sau. '
                              'Bấm nhầm: dùng <b>◀ Mục trước</b> hoặc ô <b>Đến mục</b>; đã chạy lại ô này thì vào nhóm <b>Đã chọn Đạt</b>.</i>'), vung)
    ve()


THU_LAI_CHU = {'涨'}   # 涨 → 掌 / 丈 (21/12/2026)


class _EpLaiChu(_EpChu):
    def __contains__(self, k): return k not in ('涨', chuan('为了迎接国庆，公司组织了歌咏活动，员工们的热情空前高涨。')) and _EpChu.__contains__(self, k)   # 5-0976 涨 và 79-1312 câu 2: bên soạn đã ghép âm zhǎng, cô duyệt 21/12


EP_LAI_CHU = _EpLaiChu(*THU_LAI_CHU)


def thu_lai_da_chon(cap, tu, den):
    CFG['chat'] = str(cap) == 'baithulai'
    D = thu_muc(cap, tu, den); ds = _doc(D + 'ds.json'); dot = 'cap-%s_%04d-%04d' % (cap, tu, den)
    # Mục có dãy số (一→幺) hoặc 广 thu từ trước khi có cách gửi mới mà máy cho qua: tự thu lại một lần
    DA_SUA = {'一三八〇', '一一〇', '一一九', '一二〇', '一一〇是什么电话？', '广'}
    for it in ds:
        if it.get('file') and not it.get('tts2') and it.get('text') not in DA_SUA and doc_tts(it['text']) != it['text'] and it.get('quyet') != 'thu_lai':
            it['quyet'] = 'thu_lai'; it['ghi_chu'] = it.get('ghi_chu') or ''
    # 21/12/2026: thu lại MỘT lần mọi mục có chữ trong THU_LAI_CHU (đã có file từ trước khi có quy tắc gửi chữ mới), dù đã đẩy
    for it in ds:
        if it.get('file') and it['k'] in EP_LAI_CHU and not it.get('lai_chu') and it.get('quyet') != 'thu_lai':
            it['lai_chu'] = True; it['quyet'] = 'thu_lai'; it['ghi_chu'] = ''
            if 'cô báo sai / cụt: nghe lại' not in (it.get('co') or []): it['co'] = (it.get('co') or []) + ['cô báo sai / cụt: nghe lại']
    if str(cap) == 'sachbai-dingshi':   # 29/12/2026: 殷实, 下载 thu trước khi có chữ đồng âm → tự thu lại một lần cả các mục cô chưa nghe
        for it in ds:
            if it.get('file') and re.search('殷实|下载', it['k']) and not it.get('lai_da'):
                it['lai_da'] = True; it['quyet'] = 'thu_lai'; it['ghi_chu'] = ''; it['da_day'] = False
                if 'cô báo sai / cụt: nghe lại' not in (it.get('co') or []): it['co'] = (it.get('co') or []) + ['cô báo sai / cụt: nghe lại']
    if str(cap) == '7-9':
        for it in ds:
            if not it.get('file'): continue
            lan1 = it['k'].rstrip('。') in EP_79 or any(c in it['k'] for c in EP_79_CHUA) or it['k'] == '剥'
            lan2 = any(c in it['k'] for c in EP_79_CHUA_2) or it['k'] == '盛'
            can_v = 2 if lan2 else 1 if lan1 else 0
            if it.get('ep79', 0) >= can_v: continue
            it['ep79'] = can_v; it['quyet'] = 'thu_lai'; it['ghi_chu'] = ''   # ghi chú cũ không có tác dụng; chữ cùng âm đã đổi ở khâu gửi
            if 'cô báo sai / cụt: nghe lại' not in (it.get('co') or []): it['co'] = (it.get('co') or []) + ['cô báo sai / cụt: nghe lại']
    bo_da_nan(ds)
    can = [it for it in ds if it.get('quyet') == 'thu_lai' and not it.get('nan_tay')]
    lan_thu = time.strftime('%Y-%m-%d %H:%M:%S')
    for it in can: it['dot_thu'] = lan_thu   # ô 4 gom các mục của lần thu lại này vào nhóm "Bản mới vừa thu lại"
    nh = _nhom(can, 8)
    print('Thu lại %d mục bác chọn, gộp %d lần gọi…' % (len(can), len(nh)))
    try:
        for its in nh:
            thu_lai_nhom(D, its, dot, ep=True)
            for it in its:
                it['quyet'] = None; it['lan_co'] = it.get('lan_co', 0) + 1
                print('   ', it['text'], '→ bản mới, khớp %.2f' % it.get('r', 0), '· ' + ', '.join(it['loi']) if it['loi'] else '')
            _ghi(D + 'ds.json', ds)
    except HetHanMuc as e:
        _ghi(D + 'ds.json', ds); bao_het_han_muc(e); return
    print('Xong. Chạy lại ô "Nghe" để nghe bản mới.')


def _git(*a, an=None):
    r = subprocess.run(['git', '-C', CFG['repo']] + list(a), capture_output=True, text=True)
    out = (r.stdout + r.stderr)
    if an: out = out.replace(an, '***')
    if r.returncode: raise RuntimeError('git %s: %s' % (a[0], out[-800:]))
    return out


def day_len(cap, tu, den, token, ten='Nhiên (Colab)', email='heran9895@gmail.com'):
    """Đẩy mục đã đạt (máy tự kiểm đạt + cô tick Đạt) lên main. Mục còn chờ nghe / thu lại để lần sau."""
    if 'bai' in str(cap):
        import importlib, thu_am_bai; importlib.reload(thu_am_bai); return thu_am_bai.day_len_bai(sys.modules[__name__], cap, tu, den, token, ten, email)
    D = thu_muc(cap, tu, den); ds = _doc(D + 'ds.json')
    R = CFG['repo']; bo_da_nan(ds)
    di = [it for it in ds if it.get('file') and not it.get('da_day') and not can_nghe(it) and it.get('quyet') != 'thu_lai']
    cho = [it for it in ds if not it.get('da_day') and it not in di]
    dem = collections.Counter(it['nhom'] for it in di if it.get('nhom'))
    di = [it for it in di if not it.get('nhom') or dem[it['nhom']] >= it['nhom_n']]   # chữ hai âm: đủ cả hai file mới đẩy
    cho = [it for it in ds if not it.get('da_day') and it not in di]
    if not di: print('Không có mục mới để đẩy. Còn chờ: %d' % len(cho)); return
    url = 'https://x-access-token:%s@github.com/%s.git' % (token, CFG['kho'])
    _git('config', 'user.name', ten); _git('config', 'user.email', email)
    for lan in range(3):
        _git('fetch', '--depth', '1', url, 'main', an=token); _git('reset', '--hard', 'FETCH_HEAD')
        them, o_cap, tep = {}, [], []
        for it in di:
            p = 'assets/am/%s/%s.mp3' % (it['thu'], it['ten'])
            shutil.copy(it['file'], R + p); tep.append(p)
            if it.get('o'): o_cap.append((it['o'], p, it.get('bien', 0)))
            else: them[it['k']] = p
        if o_cap:
            f = tep_cap(cap); s = open(f).read(); d = json.loads(s)
            vt = {w['Mã']: w for w in d}
            gom_o = {}
            for (ma, o), p, bi in sorted(o_cap, key=lambda x: x[2]): gom_o.setdefault((ma, o), []).append(p)
            for (ma, o), ps in gom_o.items(): vt[ma][o] = '|'.join(ps)   # hai cách đọc: 'a.mp3|b.mp3' (web phát lần lượt)
            out = json.dumps(d, ensure_ascii=False, indent=1) if s.startswith('[\n') else json.dumps(d, ensure_ascii=False, separators=(',', ':'))
            open(f, 'w').write(out + ('\n' if s.endswith('\n') else ''))
        sys.path.insert(0, R + 'tools'); import importlib, ban_do_am; importlib.reload(ban_do_am)
        n0 = len(json.load(open(R + 'assets/am/ban-do.json'))); ban_do_am.tao(them)
        n1 = len(json.load(open(R + 'assets/am/ban-do.json')))
        nhom = [tep[i:i + 1900] for i in range(0, len(tep), 1900)]
        for k, g in enumerate(nhom, 1):
            _git('add', *g)
            if k == len(nhom): _git('add', 'assets/am/ban-do.json', 'data/tu-vung/')
            _git('commit', '-q', '-m', 'Giọng Gemini kho HSK%s %d→%d: %d từ/cụm + %d câu%s' % (
                cap, tu, den, sum(it['thu'] == 'tu' for it in di), sum(it['thu'] == 'cau' for it in di),
                ' (phần %d/%d)' % (k, len(nhom)) if len(nhom) > 1 else ''))
        try:
            _git('push', url, 'HEAD:main', an=token); break
        except RuntimeError as e:
            print('Đẩy chưa được (có thể main vừa đổi), thử lại…', e)
    else:
        raise RuntimeError('Đẩy không được sau 3 lần.')
    for it in di: it['da_day'] = True
    _ghi(D + 'ds.json', ds)
    print('✓ Đã đẩy %d file (%d từ/cụm, %d câu); bảng tra %d → %d mục. Còn chờ nghe / thu lại: %d.' % (
        len(di), sum(it['thu'] == 'tu' for it in di), sum(it['thu'] == 'cau' for it in di), n0, n1, len(cho)))
    print('Web cập nhật sau vài phút: https://github.com/%s/actions' % CFG['kho'])


def tong_tien():
    f = CFG['work'] + 'nhat_ky.csv'
    if not os.path.exists(f): print('Chưa gọi Gemini lần nào.'); return
    nk = list(csv.DictReader(open(f)))
    g = sum(float(r['giay_am']) for r in nk); usd = g / 3600 * CFG['usd_gio']
    print('Tổng: %d lần gọi · %.1f giờ âm thanh · ước %.2f USD ≈ %s đ (giá %.2f USD/giờ)' % (
        len(nk), g / 3600, usd, format(round(usd * CFG['vnd_usd']), ',').replace(',', '.'), CFG['usd_gio']))


# ============ Thử nghiệm: chữ thay 那 nào Gemini đọc đúng nà? ============
def thu_nghiem_na(cac=('那', '纳', '呐', '钠', '捺', '衲', 'nà')):
    """Gọi Gemini MỘT lượt: hai câu có 那, mỗi câu thay 那 bằng từng chữ trong `cac`. Cô nghe rồi báo chữ nào đọc đúng nà.
    Dùng ở Colab: ô mới chứa T.thu_nghiem_na() (sau khi chạy ô 2). Không đụng kho, không tính vào trần 80 của kho."""
    from IPython.display import Audio, display
    D = CFG['work'] + 'thu_nghiem_na/'; os.makedirs(D, exist_ok=True)
    mau = [('端午节%s天，街头到处都是出行的人。', 'Duānwǔ Jié nà tiān, jiētóu dàochù dōu shì chūxíng de rén.'),
           ('我们去的%s天刚好赶上端午节，大街上很热闹。', 'Wǒmen qù de nà tiān gānghǎo gǎnshàng Duānwǔ Jié, dàjiē shang hěn rènao.')]
    pit, nhan = [], []
    for x in cac:
        for m, py in mau:
            pit.append(dict(text=m % x, py=py, typ='cau')); nhan.append(x)
    dong = [it['text'] for it in pit]
    wav = D + 'thu.wav'
    if not os.path.exists(wav): goi_tts(tao_style(pit, 'cau'), dong, wav, 'thunghiem', 'na')
    ids = ['t%02d' % i for i in range(len(dong))]
    try:
        res, _ = cat_luot(wav, dong, ids, [''] * len(dong), D + 'cat/', ids)
        ok = all(res.get(i, {}).get('tam') for i in ids)
    except Exception as e:
        print('Không cắt được từng câu (%s), phát nguyên lượt bên dưới.' % e); ok = False
    if ok:
        for i, it, x in zip(ids, pit, nhan):
            print('%s · chữ thay: %s · %s' % (i, x, it['text'])); display(Audio(res[i]['tam']))
    else:
        for k, (x, it) in enumerate(zip(nhan, pit)): print('Dòng %d · chữ thay: %s · %s' % (k + 1, x, it['text']))
        display(Audio(wav))
    print('Nghe xong bác báo chữ nào đọc đúng nà (4th tone), tui đổi quy tắc rồi thu lại các mục có 那.')


# ============ 6. Cắt lại chữ cuối bị mất, từ bản thu gốc trong Drive (28/12/2026) ============
def _tim_goc(x, w):
    """Tìm đoạn w (file web, 24 kHz) trong bản thu gốc x bằng tương quan chéo. Trả về (độ giống, vị trí mẫu bắt đầu của w)."""
    import numpy as np
    n0 = int(min(0.3, len(w) / SR * 0.2) * SR); m = w[n0:n0 + int(min(1.5, max(0.35, len(w) / SR - 0.6)) * SR)]
    if len(m) < 0.25 * SR or len(x) < len(m): return 0.0, 0
    n = 1
    while n < len(x) + len(m): n *= 2
    c = np.fft.irfft(np.fft.rfft(x, n) * np.conj(np.fft.rfft(m, n)), n)[:len(x) - len(m) + 1]
    cs = np.concatenate([[0.0], np.cumsum(x.astype(np.float64) ** 2)]); e = np.sqrt(np.maximum(cs[len(m):] - cs[:-len(m)], 1e-9))[:len(c)]
    c = c / (e * np.sqrt((m.astype(np.float64) ** 2).sum()) + 1e-9); i = int(c.argmax())
    return float(c[i]), i - n0


def _doc_24k(f):
    import numpy as np
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ignore_length', '1', '-i', f, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'] if f.endswith('.wav') else
                                        ['ffmpeg', '-v', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768


def _nhan24(x):
    import numpy as np
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-f', 's16le', '-ar', '16000', '-'],
                       input=(np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes(), capture_output=True).stdout
    return _nhan(np.frombuffer(r, np.int16).astype(np.float32) / 32768)


def _noi_duoi(x, w, i, text):
    """x: bản gốc, i: chỗ w bắt đầu trong x. Lấy lại câu với đuôi đủ chữ: thử lần lượt các chỗ lặng sau đuôi cũ, máy nghe đủ chữ cuối thì nhận."""
    import numpy as np
    ph = asr_py(text); dung = [long(p) for p in ph]
    act = np.where(np.abs(w) > 0.01)[0]; a = max(0, i); het = i + int(act[-1]) if len(act) else i + len(w)
    if not 0 <= a < het <= len(x): return None
    vung = x[a:min(len(x), het + int(1.0 * SR))]; ww = int(0.01 * SR); k = len(vung) // ww
    db = 20 * np.log10(np.sqrt((vung[:k * ww].reshape(k, ww) ** 2).mean(1)) + 1e-9); lang = db < db.max() - 42
    f0 = (het - a) // ww; ket = []; f = f0
    while f < k:                                          # các chỗ lặng ≥ 60 ms (hoặc hết 1 giây) sau đuôi cũ
        if lang[f:f + 6].all() and f > f0 + 5: ket.append(f + 3); f += 12; continue
        f += 1
    ket.append(k)
    g = np.sqrt((w[act[0]:act[-1]] ** 2).mean() / max(1e-9, (x[i + act[0]:i + act[-1]] ** 2).mean())) if len(act) else 1.0
    for e in ket[:4]:
        y = vung[:e * ww] * g; nghe = _nhan24(y); q = [long(p) for p in asr_py(nghe)]
        if q[-1:] == dung[-1:] and len(q) == len(dung):
            y = y.copy(); n = int(0.05 * SR); y[-n:] *= np.linspace(1, 0, n); n = int(0.02 * SR); y[:n] *= np.linspace(0, 1, n)
            y = np.concatenate([y, np.zeros(int(0.25 * SR), np.float32)]); m = np.abs(y).max()
            return (y * (0.97 / m) if m > 0.97 else y), nghe
    return None


def cat_lai_duoi(token=None, ten='Nhiên (Colab)', email='heran9895@gmail.com', tep='tools/am_kho/nghi-giong-28-12-2026.json'):
    """Ô 8: các file web bị khâu cắt cắt mất chữ cuối → tìm bản thu gốc (wav) trong Drive, cắt lại đủ chữ, đẩy lên web. KHÔNG gọi Gemini, không tốn lượt."""
    import glob, wave as _w
    import numpy as np
    R = CFG['repo']; L = json.load(open(R + tep))['mat_duoi']; W = CFG['work'] + 'cat-lai-duoi/'; os.makedirs(W, exist_ok=True)
    so = _doc(W + 'so.json', {}); con = [l for l in L if l['f'] not in so]
    noi = {}                                              # tên file → các thư mục đợt có mục đó
    print('Đọc sổ các đợt trong Drive…')
    for D in sorted(glob.glob(CFG['work'] + 'cap-*/')):
        try: ds = json.load(open(D + 'ds.json')); lt = json.load(open(D + 'luot.json'))
        except Exception: continue
        o = {i: b['ten'] for b in lt for i in b['ids']}
        for it in ds:
            if it.get('file'): noi.setdefault(it.get('thu', '') + '/' + it['ten'], []).append((D, o.get(it['id']), it['ten']))
    viec = {}                                             # gom theo file wav để mỗi wav chỉ đọc một lần
    for l in con:
        for D, lu, t in noi.get('/'.join(l['f'].split('/')[-2:])[:-4], []):
            if lu and os.path.exists(D + 'wav/%s.wav' % lu): viec.setdefault(D + 'wav/%s.wav' % lu, []).append(l)
    print('%d file cần cắt lại · %d đã làm trước đó · mở %d bản thu gốc' % (len(L), len(L) - len(con), len(viec)))
    dem = 0

    def thu(wav, ls):
        nonlocal dem
        ls = [l for l in ls if l['f'] not in so]
        if not ls: return
        x = _doc_24k(wav)
        for l in ls:
            w = _doc_24k(R + l['f']); c, i = _tim_goc(x, w)
            if c < 0.8: continue
            kq = _noi_duoi(x, w, i, l['han'])
            if not kq: l['_vi'] = 'thấy bản gốc nhưng đuôi vẫn không đủ chữ'; continue
            y, nghe = kq; f = W + l['f'].split('/')[-1]; tam = '/tmp/_duoi.wav'
            with _w.open(tam, 'wb') as o_: o_.setnchannels(1); o_.setsampwidth(2); o_.setframerate(SR); o_.writeframes((y * 32767).astype(np.int16).tobytes())
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tam, '-ac', '1', '-b:a', '48k', '/tmp/_duoi.mp3'], check=True); shutil.copy('/tmp/_duoi.mp3', f)
            so[l['f']] = dict(ma=l['ma'], o=l['o'], han=l['han'], nghe=nghe, mp3=f); _ghi(W + 'so.json', so); dem += 1
            print('   ✓ %s %s' % (l['ma'], l['han']))
    for wav, ls in sorted(viec.items()): thu(wav, ls)
    con = [l for l in con if l['f'] not in so]             # mục lấy từ bản thu lại (r-…wav)
    dirs = {}
    for l in con:
        for D, lu, t in noi.get('/'.join(l['f'].split('/')[-2:])[:-4], []): dirs.setdefault(D, []).append(l)
    for D, ls in dirs.items():
        rs = sorted(glob.glob(D + 'wav/r-*.wav')); print('Tìm %d mục còn lại trong %d bản thu lại của %s' % (len(ls), len(rs), D.split('/')[-2]))
        for wav in rs: thu(wav, ls)
    con = [l for l in con if l['f'] not in so]
    print('Cắt lại được %d file (lần này %d). Không lấy lại được %d (sẽ đưa vào đợt thu lại):' % (len(so), dem, len(con)))
    for l in con: print('   ✗ %s %s · %s' % (l['ma'], l['han'], l.get('_vi', 'không thấy bản thu gốc')))
    if not token or not so: return so, con
    url = 'https://x-access-token:%s@github.com/%s.git' % (token, CFG['kho'])
    _git('config', 'user.name', ten); _git('config', 'user.email', email)
    for lan in range(3):
        _git('fetch', '--depth', '1', url, 'main', an=token); _git('reset', '--hard', 'FETCH_HEAD')
        for f, v in so.items(): shutil.copy(v['mp3'], R + f)
        b = 'tools/am_kho/ket-qua-cat-lai-duoi.json'
        json.dump(dict(xong={f: v['nghe'] for f, v in so.items()}, chua=[dict(ma=l['ma'], o=l['o'], han=l['han'], f=l['f'], vi=l.get('_vi', 'không thấy bản thu gốc')) for l in con]),
                  open(R + b, 'w'), ensure_ascii=False, indent=0)
        _git('add', b, *so)
        if not _git('status', '--porcelain').strip(): print('Web đã có đủ, không cần đẩy.'); break
        _git('commit', '-q', '-m', 'Giọng: cắt lại %d file mất chữ cuối từ bản thu gốc' % len(so))
        try: _git('push', url, 'HEAD:main', an=token); print('✓ Đã đẩy %d file lên web.' % len(so)); break
        except RuntimeError as e: print('Đẩy chưa được, thử lại…', e)
    else: raise RuntimeError('Đẩy không được sau 3 lần.')
    return None
