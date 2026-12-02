# -*- coding: utf-8 -*-
"""Ôn tập tổng hợp Bài 6–10 (HSK 3.0) — nội dung các phần trắc nghiệm (trừ Bài dịch: xem dich.py).
Phủ kiến thức cả 10 bài: khoảng 30% Bài 1–5 (lướt lại) và 70% Bài 6–10 (trọng tâm) — cô Nhiên chốt 03/12/2026.
Mọi chữ Hán trong đề / đáp án / nhiễu: vốn Bài 1–10 + chữ ở mục Chữ Hán của Nhập môn + bộ thủ đã có thẻ.
Kiểm: python3 tools/on_tap_6_10/kiem.py
"""

# =====================================================================
# A. NGỮ ÂM
# =====================================================================
# A1 · Nghe chữ, chọn thanh mẫu  (chữ, đáp án, [nhiễu])
THANH_MAU = [
    # Bài 6–10
    ('机', 'j', ['q', 'zh']), ('超', 'ch', ['c', 'zh']), ('市', 'sh', ['s', 'x']), ('茶', 'ch', ['c', 'q']),
    ('租', 'z', ['zh', 'j']), ('钱', 'q', ['ch', 'j']), ('穿', 'ch', ['c', 'q']), ('睡', 'sh', ['s', 'x']),
    ('桌', 'zh', ['z', 'j']), ('现', 'x', ['sh', 's']), ('骑', 'q', ['ch', 'j']), ('贵', 'g', ['k', 'h']),
    ('块', 'k', ['g', 'h']), ('换', 'h', ['f', 'k']),
    # Bài 1–5
    ('这', 'zh', ['z', 'j']), ('菜', 'c', ['ch', 'q']), ('认', 'r', ['l', 'zh']), ('谢', 'x', ['sh', 's']),
    ('吃', 'ch', ['c', 'q']), ('朋', 'p', ['b', 'f']),
]
# A2 · Nghe chữ, chọn vận mẫu (âm tiết không dấu, giữ chữ cái đầu)
VAN_MAU = [
    ('晚', 'wan', ['wang', 'wen']), ('边', 'bian', ['bin', 'bing']), ('点', 'dian', ['dan', 'den']),
    ('钟', 'zhong', ['zhang', 'zheng']), ('间', 'jian', ['jiang', 'jin']), ('房', 'fang', ['fan', 'feng']),
    ('漂', 'piao', ['pao', 'pou']), ('亮', 'liang', ['lian', 'lang']), ('能', 'neng', ['nen', 'nang']),
    ('张', 'zhang', ['zhan', 'zheng']), ('歌', 'ge', ['gu', 'gou']), ('块', 'kuai', ['kai', 'kui']),
    ('裙', 'qun', ['qin', 'quan']), ('双', 'shuang', ['shang', 'shuan']), ('鞋', 'xie', ['xue', 'xia']),
    ('新', 'xin', ['xing', 'xian']), ('星', 'xing', ['xin', 'xiong']), ('忙', 'mang', ['man', 'meng']),
    ('女', 'nü', ['nu', 'niu']), ('学', 'xue', ['xie', 'xu']),
]
# A3 · Nghe một chữ, chọn chữ đúng trong nhóm đọc gần giống (khác thanh / khác âm đầu)
NGHE_CHU = [
    ('买', ['卖']), ('卖', ['买']), ('前', ['钱']), ('钱', ['前']), ('机', ['几']), ('几', ['机']),
    ('点', ['电']), ('电', ['点']), ('后', ['号']), ('睡', ['水']), ('水', ['睡']),
    ('号', ['好']), ('十', ['是', '四']), ('哪', ['那']),
]
# A4 · Chọn pinyin đúng của từ (máy đọc từ)
PY_TU = [
    ('手机', 'shǒujī', ['shōujī', 'shǒují']), ('超市', 'chāoshì', ['cháoshì', 'chāoshí']),
    ('便宜', 'piányi', ['biànyí', 'piányí']), ('漂亮', 'piàoliang', ['piāoliang', 'piàoliàng']),
    ('衣服', 'yīfu', ['yífu', 'yīfú']), ('椅子', 'yǐzi', ['yízi', 'yìzi']),
    ('东西', 'dōngxi', ['dòngxi', 'dōngxī']), ('地铁', 'dìtiě', ['dítiě', 'dìtiē']),
    ('电视', 'diànshì', ['diānshì', 'diànshí']), ('房间', 'fángjiān', ['fǎngjiān', 'fángjiàn']),
    ('葡萄', 'pútao', ['pǔtao', 'pùtáo']), ('香蕉', 'xiāngjiāo', ['xiǎngjiāo', 'xiāngjiào']),
    ('售货员', 'shòuhuòyuán', ['shōuhuòyuán', 'shòuhuòyuàn']), ('时间', 'shíjiān', ['shìjiān', 'shíjiàn']),
    ('汉语', 'Hànyǔ', ['Hányǔ', 'Hànyù']), ('喜欢', 'xǐhuan', ['xīhuan', 'xíhuan']),
    ('休息', 'xiūxi', ['xiùxi', 'xiúxi']), ('认识', 'rènshi', ['rénshi', 'rěnshi']),
]
# A5 · Biến điệu 不 · 一: chọn cách ghi pinyin đúng (đúng, sai)
BIEN_DIEU = [
    ('不贵', 'bú guì', 'bù guì'), ('不去', 'bú qù', 'bù qù'), ('不漂亮', 'bú piàoliang', 'bù piàoliang'),
    ('不能', 'bù néng', 'bú néng'), ('不买', 'bù mǎi', 'bú mǎi'), ('不便宜', 'bù piányi', 'bú piányi'),
    ('想不想', 'xiǎng bu xiǎng', 'xiǎng bú xiǎng'), ('贵不贵', 'guì bu guì', 'guì bú guì'),
    ('一件', 'yí jiàn', 'yì jiàn'), ('一辆', 'yí liàng', 'yì liàng'), ('一块', 'yí kuài', 'yì kuài'),
    ('一刻', 'yí kè', 'yì kè'), ('一斤', 'yì jīn', 'yí jīn'), ('一双', 'yì shuāng', 'yí shuāng'),
    ('一本', 'yì běn', 'yí běn'), ('一张', 'yì zhāng', 'yí zhāng'), ('一节', 'yì jié', 'yí jié'),
    ('第一课', 'dì-yī kè', 'dì-yí kè'),
    ('不是', 'bú shì', 'bù shì'), ('不好', 'bù hǎo', 'bú hǎo'), ('一个', 'yí ge', 'yì ge'), ('一些', 'yìxiē', 'yíxiē'),
]
# A6 · Câu hỏi quy tắc (đề, đáp án, [nhiễu], lời giải)
QUY_TAC_AM = [
    ('Trong các cụm sau, 不 đọc thanh 2 ở cụm nào?', '不贵', ['不买', '不忙', '不多'],
     '不 đứng trước chữ mang thanh 4 thì đọc thanh 2: 不贵 bú guì.'),
    ('Trong các cụm sau, 不 đọc thanh 2 ở cụm nào?', '不对', ['不能', '不好', '不吃'],
     '不 đứng trước thanh 4 đọc thanh 2: 不对 bú duì. 不能, 不好, 不吃 giữ thanh 4.'),
    ('Trong các cụm sau, 一 đọc thanh 2 ở cụm nào?', '一件', ['一斤', '一双', '一本'],
     '一 đứng trước thanh 4 đọc thanh 2: yí jiàn. Trước thanh 1, 2, 3 (斤, 双, 本) đọc thanh 4.'),
    ('Trong các cụm sau, 一 đọc thanh 4 ở cụm nào?', '一张', ['一件', '一块', '一辆'],
     '张 zhāng thanh 1 nên 一 đọc thanh 4: yì zhāng. 件, 块, 辆 đều thanh 4 nên 一 đọc thanh 2.'),
    ('Khi nói giờ, 一点 (1 giờ) đọc thế nào?', 'yī diǎn', ['yì diǎn', 'yí diǎn'],
     '一 chỉ số thứ tự, giờ, ngày tháng thì giữ thanh 1: 一点 yī diǎn, 一号 yī hào.'),
    ('Đọc số điện thoại, chữ số 1 đọc là:', 'yāo', ['yī', 'yì'],
     'Số điện thoại đọc từng chữ số; số 1 đọc **yāo** để khỏi nhầm với 7 qī.'),
    ('Đọc số điện thoại, chữ số 0 đọc là:', 'líng', ['yāo', 'shí'], 'Số 0 đọc **líng**.'),
    ('Cụm nào có hiện tượng biến điệu hai thanh 3 khi đọc?', '很晚', ['很贵', '很忙', '很便宜'],
     '很 hěn + 晚 wǎn: hai thanh 3 liền nhau, chữ trước đọc thành thanh 2.'),
    ('Cụm nào có hiện tượng biến điệu hai thanh 3 khi đọc?', '买水果', ['卖水果', '买衣服', '买东西'],
     '买 mǎi + 水 shuǐ: hai thanh 3 liền nhau nên 买 đọc thành thanh 2. 卖 mài thanh 4; 衣 yī, 东 dōng thanh 1.'),
    ('Từ nào có âm tiết đọc thanh nhẹ?', '东西', ['手机', '超市', '地铁'], '东西 dōngxi (đồ vật): 西 đọc nhẹ.'),
    ('Từ nào có âm tiết đọc thanh nhẹ?', '衣服', ['水果', '电视', '商店'], '衣服 yīfu.'),
    ('Từ nào có âm tiết đọc thanh nhẹ?', '漂亮', ['医院', '时间', '房间'], '漂亮 piàoliang.'),
    ('Từ nào có âm tiết đọc thanh nhẹ?', '便宜', ['现在', '下午', '晚饭'], '便宜 piányi.'),
    ('Từ nào có âm tiết đọc thanh nhẹ?', '椅子', ['电影', '早饭', '苹果'], '椅子 yǐzi: 子 làm hậu tố đọc nhẹ.'),
    ('Từ nào có âm tiết đọc thanh nhẹ?', '谢谢', ['老师', '同学', '汉语'], '谢谢 xièxie: chữ thứ hai đọc nhẹ.'),
    ('Từ nào chữ 儿 KHÔNG đọc thành một âm tiết riêng?', '哪儿', ['女儿', '儿子'],
     '哪儿 nǎr: 儿 hóa vận, chỉ thêm r vào âm tiết trước. 女儿 nǚ\'ér, 儿子 érzi: 儿 đọc riêng.'),
    ('Pinyin đúng của 这儿 là:', 'zhèr', ["zhè'ér", 'zhè ér'], '儿 hóa vận ghi r dính vào âm tiết trước: zhèr.'),
    ('Pinyin đúng của 裙 là:', 'qún', ['qǘn', 'qióng'], 'ü đứng sau j, q, x, y thì bỏ hai chấm: qún.'),
    ('Pinyin đúng của 贵 là:', 'guì', ['gùi', 'guèi'], 'uei đứng sau thanh mẫu viết gọn thành ui, dấu thanh đặt trên i: guì.'),
    ('Pinyin đúng của 晚 là:', 'wǎn', ['uǎn', 'wuǎn'], 'Vận mẫu uan đứng một mình viết wan.'),
    ('Pinyin đúng của 椅 là:', 'yǐ', ['iǐ', 'yiǐ'], 'Vận mẫu i đứng một mình viết yi.'),
    ('Pinyin đúng của 女 là:', 'nǚ', ['nǔ', 'niǔ'], 'Sau n, l thì giữ hai chấm của ü: nǚ (khác nǔ).'),
    ('Pinyin đúng của 九 là:', 'jiǔ', ['jíu', 'jioǔ'], 'iou đứng sau thanh mẫu viết gọn thành iu, dấu thanh đặt trên u: jiǔ.'),
    ('Pinyin đúng của 女儿 là:', "nǚ'ér", ['nǚér', 'nǚ-ér'], 'Âm tiết bắt đầu bằng a, o, e đứng sau âm tiết khác thì có dấu cách âm \'.'),
]

# =====================================================================
# B. CHỮ HÁN
# =====================================================================
# B1 · Đếm số nét (số nét kiểm theo hanzi-writer-data + cnchar)
DEM_NET = ['手', '机', '买', '东', '西', '牛', '车', '打', '给', '走', '早', '午', '马', '开', '点', '半', '分', '后', '杯',
           '时', '书', '外', '房', '能', '张', '把', '左', '右', '钱', '块', '果', '斤', '衣', '元', '贵', '双', '皮', '雨',
           '毛', '瓜', '角', '平',
           '九', '几', '儿', '女', '也', '门', '见', '我', '你', '这', '两', '那', '年', '是', '家', '谢']
# B2 · Tìm chữ có (hoặc không có) một nét cơ bản: (nét, có/không, đáp án, [nhiễu])
NET_CO_BAN = {'Chấm': '点', 'Ngang': '横', 'Sổ': '竖', 'Phẩy': '撇', 'Mác': '捺', 'Hất': '提', 'Gập': '折', 'Móc': '钩'}
TIM_NET = [
    ('Chấm', True, '买', ['开', '手', '牛']), ('Chấm', True, '衣', ['元', '午', '左']),
    ('Ngang', False, '八', ['三', '口', '五']), ('Ngang', False, '人', ['大', '十', '天']),
    ('Sổ', False, '分', ['牛', '午', '中']), ('Phẩy', True, '斤', ['口', '三', '日']),
    ('Phẩy', True, '左', ['口', '十', '日']), ('Mác', True, '分', ['口', '中', '日']),
    ('Mác', True, '衣', ['马', '车', '手']), ('Hất', True, '打', ['开', '午', '元']),
    ('Hất', True, '块', ['口', '牛', '日']), ('Gập', True, '马', ['大', '十', '人']),
    ('Gập', True, '日', ['文', '大', '十']), ('Móc', True, '手', ['口', '牛', '午']),
    ('Móc', True, '小', ['口', '八', '天']),
]
# B2b · Nét đầu tiên của chữ (theo quy tắc thuận bút): (chữ, tên nét)
NET_DAU = [('牛', 'Phẩy'), ('东', 'Ngang'), ('西', 'Ngang'), ('点', 'Sổ'), ('半', 'Chấm'), ('分', 'Phẩy'),
           ('外', 'Phẩy'), ('左', 'Ngang'), ('衣', 'Chấm'), ('元', 'Ngang'), ('斤', 'Phẩy'),
           ('毛', 'Phẩy'), ('雨', 'Ngang'), ('早', 'Sổ'),
           ('你', 'Phẩy'), ('国', 'Sổ'), ('这', 'Chấm'), ('大', 'Ngang'), ('门', 'Chấm')]

# B3 · Loại hình chữ Hán (4 loại cô dạy). Lời giải: phân tích theo Thuyết văn giải tự / giáo trình văn tự học phổ thông.
LOAI_HINH = {
    'Tượng hình': dict(dn='Vẽ phác hình dáng sự vật.', chu={
        '牛': 'hình đầu con trâu có hai sừng', '马': 'hình con ngựa có bờm, bốn chân (馬)', '车': 'hình cỗ xe nhìn từ trên xuống (車)',
        '雨': 'hình nước mưa rơi xuống từ mây', '瓜': 'hình quả dưa treo trên dây', '角': 'hình cái sừng thú',
        '毛': 'hình sợi lông', '手': 'hình bàn tay năm ngón', '水': 'hình dòng nước chảy',
        '人': 'hình người đứng nghiêng', '日': 'hình mặt trời', '月': 'hình trăng khuyết', '门': 'hình hai cánh cửa (門)'}),
    'Chỉ sự': dict(dn='Dùng nét, kí hiệu trừu tượng (hoặc thêm kí hiệu vào chữ tượng hình) để chỉ ý.', chu={
        '上': 'nét ngắn ở trên vạch ngang: phía trên', '下': 'nét ngắn ở dưới vạch ngang: phía dưới',
        '本': 'thêm vạch vào gốc chữ 木: gốc cây → gốc, vốn', '一': 'một vạch chỉ số một', '三': 'ba vạch chỉ số ba'}),
    'Hội ý': dict(dn='Ghép hai (hoặc nhiều) chữ để hợp nghĩa thành nghĩa mới; không có phần biểu âm.', chu={
        '双': 'hai chữ 又 (bàn tay) đứng cạnh nhau: một đôi', '坐': 'hai người (从) ngồi trên đất (土): ngồi',
        '早': '日 (mặt trời) mọc trên 十 (biến từ 甲, mũ giáp): buổi sớm', '休': '亻 (người) dựa vào 木 (cây): nghỉ',
        '好': '女 (phụ nữ) + 子 (con): tốt, đẹp', '明': '日 (mặt trời) + 月 (mặt trăng): sáng',
        '男': '田 (ruộng) + 力 (sức): người đàn ông', '看': '手 (tay, viết 龵) che trên 目 (mắt): nhìn'}),
    'Hình thanh': dict(dn='Một phần biểu nghĩa (hình bàng) + một phần biểu âm (thanh bàng). Phần lớn chữ Hán thuộc loại này.', chu={
        '机': '木 (nghĩa) + 几 jǐ (âm)', '码': '石 (nghĩa) + 马 mǎ (âm)', '骑': '马 (nghĩa) + 奇 qí (âm)',
        '晚': '日 (nghĩa) + 免 miǎn (âm)', '椅': '木 (nghĩa) + 奇 qí (âm)', '钟': '钅 (nghĩa) + 中 zhōng (âm)',
        '房': '户 (nghĩa) + 方 fāng (âm)', '裤': '衤 (nghĩa) + 库 kù (âm)', '裙': '衤 (nghĩa) + 君 jūn (âm)',
        '苹': '艹 (nghĩa) + 平 píng (âm)', '蕉': '艹 (nghĩa) + 焦 jiāo (âm)', '唱': '口 (nghĩa) + 昌 chāng (âm)',
        '妈': '女 (nghĩa) + 马 mǎ (âm)', '吗': '口 (nghĩa) + 马 mǎ (âm)', '们': '亻 (nghĩa) + 门 mén (âm)',
        '问': '口 (nghĩa) + 门 mén (âm)', '星': '日 (nghĩa) + 生 shēng (âm)', '饭': '饣 (nghĩa) + 反 fǎn (âm)'}),
}
# B3b · Chữ hình thanh: bộ phận nào biểu âm? (chữ, phần âm, phần nghĩa) — cả hai phần đều đã học
BIEU_AM = [('机', '几', '木'), ('钟', '中', '钅'), ('苹', '平', '艹'), ('妈', '马', '女'), ('吗', '马', '口'),
           ('们', '门', '亻'), ('问', '门', '口'), ('星', '生', '日')]

# B4 · Kết cấu chữ Hán (tên theo mục Kết cấu chữ Hán của Nhập môn)
KET_CAU = {
    'Độc thể': ['手', '东', '西', '牛', '车', '水', '马', '书', '衣', '瓜', '毛', '人', '大', '中'],
    'Trái phải': ['机', '话', '晚', '打', '给', '钱', '块', '时', '杯', '椅', '把', '唱', '鞋', '你', '好', '明'],
    'Trái giữa phải': ['谢', '班', '做'],
    'Trên dưới': ['买', '卖', '早', '茶', '点', '分', '前', '桌', '贵', '穿', '香', '字', '是', '想'],
    'Trên giữa dưới': ['京'],
    'Bao toàn phần': ['国', '四', '回'],
    'Bao trên trái': ['房', '病', '底', '后', '左', '右', '店'],
    'Bao trên phải': ['戴', '包'],
    'Bao trái dưới': ['边', '运', '超', '这', '还'],
    'Bao ba mặt, hở dưới': ['间', '同', '问'],
    'Bao ba mặt, hở trên': ['凶'],
    'Bao ba mặt, hở phải': ['医'],
    'Chữ phẩm': ['品'],
}
# B5 · Quy tắc thuận bút: chữ được viết theo quy tắc nào (tên quy tắc như ở Nhập môn)
THUAN_BUT = [
    ('午', 'Ngang trước, sổ sau'), ('半', 'Ngang trước, sổ sau'), ('分', 'Phẩy trước, mác sau'), ('八', 'Phẩy trước, mác sau'),
    ('三', 'Trên trước, dưới sau'), ('早', 'Trên trước, dưới sau'), ('打', 'Trái trước, phải sau'), ('钱', 'Trái trước, phải sau'),
    ('时', 'Trái trước, phải sau'), ('月', 'Ngoài trước, trong sau'), ('国', 'Vào trước, đóng sau'), ('回', 'Vào trước, đóng sau'),
    ('水', 'Giữa trước, hai bên sau'), ('小', 'Giữa trước, hai bên sau'),
    ('衣', 'Chấm ở trên hoặc trên bên trái: viết chấm trước'), ('六', 'Chấm ở trên hoặc trên bên trái: viết chấm trước'),
    ('我', 'Chấm ở trên bên phải hoặc trong lòng chữ: viết chấm sau'), ('太', 'Chấm ở trên bên phải hoặc trong lòng chữ: viết chấm sau'),
    ('边', 'Khung bao trái và dưới: trong trước, ngoài sau'), ('这', 'Khung bao trái và dưới: trong trước, ngoài sau'),
    ('间', 'Khung bao trái, trên, phải: ngoài trước, trong sau'), ('问', 'Khung bao trái, trên, phải: ngoài trước, trong sau'),
    ('医', 'Khung bao trên, trái, dưới: trên, rồi trong, rồi trái dưới'), ('山', 'Khung bao trái, dưới, phải: trong trước, ngoài sau'),
]
# B6 · Chữ nào có bộ …? (bộ, đáp án, [nhiễu]) — bộ thủ đã có thẻ ở Bài 1–10
TIM_BO = [
    ('木', '杯', ['话', '晚', '钱']), ('木', '椅', ['把', '时', '睡']), ('日', '晚', ['机', '杯', '唱']),
    ('艹', '茶', ['早', '买', '贵']), ('艹', '苹', ['平', '前', '点']), ('讠', '课', ['块', '把', '钱']),
    ('辶', '边', ['房', '间', '后']), ('亻', '件', ['机', '打', '钟']), ('口', '唱', ['晚', '杯', '时']),
    ('马', '骑', ['钱', '晚', '话']), ('氵', '汽', ['话', '机', '时']), ('广', '店', ['房', '后', '左']),
    ('目', '睡', ['晚', '时', '唱']), ('宀', '宜', ['前', '点', '贵']),
    ('走', '超', ['边', '运', '这']), ('又', '双', ['块', '张', '把']), ('巾', '帽', ['钱', '睡', '裙']),
    ('女', '妈', ['吗', '们', '请']), ('忄', '忙', ['想', '您', '还']),
]
# B7 · Ghép bộ thủ: dùng lại ghepChu của Bài 1–10 (đã duyệt) — không soạn mới; xuat_json lấy 4 chữ Bài 6 + 12 chữ Bài 1–5.
GHEP_15 = ['你', '们', '家', '语', '名', '字', '请', '问', '谁', '吗', '想', '菜']

# =====================================================================
# C. TỪ VỰNG
# =====================================================================
# C1 · Dùng lại bộ máy Bài tập (luyen-tap.js) với từ Bài 6–10 + từ chính Bài 1–5 — không soạn mới.
# C2 · Xếp từ vào nhóm. Một từ chỉ thuộc một nhóm.
NHOM_TU = {
    'Phương tiện đi lại': ['出租车', '自行车', '地铁', '公共汽车', '电动车', '公交车'],
    'Đồ ăn, đồ uống': ['米饭', '牛奶', '包子', '茶', '奶茶', '饺子', '面条儿'],
    'Bữa ăn': ['早饭', '午饭', '晚饭'],
    'Hoa quả': ['苹果', '西瓜', '香蕉', '葡萄'],
    'Quần áo, giày, mũ': ['衬衫', 'T恤', '毛衣', '睡衣', '雨衣', '裤子', '裙子', '帽子', '拖鞋', '皮鞋', '运动鞋'],
    'Nơi chốn': ['超市', '饭店', '商店', '电影院', '医院', '学校', '书店', '房间', '大学'],
    'Thời gian trong ngày': ['早上', '上午', '中午', '下午', '晚上', '白天'],
    'Phương vị': ['前边', '后边', '左边', '右边', '里边', '外边', '上面', '下面'],
    'Lượng từ': ['辆', '碗', '节', '部', '只', '张', '所', '本', '把', '首', '斤', '双', '条', '套', '顶'],
    'Đồ vật': ['手机', '电话', '桌子', '椅子', '杯子', '电视', '电脑'],
    'Động từ': ['买', '卖', '打', '骑', '开', '走', '看见', '唱', '玩', '穿', '戴', '换', '脱', '读书'],
    'Tính từ': ['漂亮', '便宜', '贵', '好听', '好吃', '少'],
    'Người trong gia đình': ['爸爸', '妈妈', '哥哥', '姐姐', '弟弟', '妹妹', '儿子', '女儿'],
    'Nghề nghiệp, công việc': ['老师', '学生', '医生', '售货员', '同事'],
    'Quốc gia': ['中国', '法国', '越南', '美国', '日本'],
}
# C3 · Tìm từ khác nhóm (từ đúng, [3 từ cùng nhóm], lời giải)
KHAC_NHOM = [
    ('医院', ['苹果', '香蕉', '西瓜'], '医院 là nơi chốn, ba từ còn lại là hoa quả.'),
    ('贵', ['买', '卖', '穿'], '贵 là tính từ, ba từ còn lại là động từ.'),
    ('辆', ['自行车', '出租车', '地铁'], '辆 là lượng từ, ba từ còn lại là phương tiện.'),
    ('裙子', ['早上', '下午', '晚上'], '裙子 là quần áo, ba từ còn lại chỉ thời gian trong ngày.'),
    ('电视', ['衬衫', '毛衣', '裤子'], '电视 là đồ vật, ba từ còn lại là quần áo.'),
    ('左边', ['手机', '电话', '电脑'], '左边 là từ phương vị, ba từ còn lại là đồ vật.'),
    ('双', ['皮鞋', '拖鞋', '运动鞋'], '双 là lượng từ (đôi), ba từ còn lại là các loại giày dép.'),
    ('便宜', ['超市', '商店', '饭店'], '便宜 là tính từ, ba từ còn lại là nơi chốn.'),
    ('唱', ['漂亮', '好听', '便宜'], '唱 là động từ, ba từ còn lại là tính từ.'),
    ('茶', ['桌子', '椅子', '杯子'], '茶 là đồ uống, ba từ còn lại là đồ vật.'),
    ('医生', ['早饭', '午饭', '晚饭'], '医生 là nghề nghiệp, ba từ còn lại là bữa ăn.'),
    ('老师', ['爸爸', '妈妈', '哥哥'], '老师 là nghề nghiệp, ba từ còn lại là người trong gia đình.'),
    ('中文', ['中国', '法国', '越南'], '中文 là ngôn ngữ, ba từ còn lại là tên nước.'),
    ('喜欢', ['好吃', '好看', '好听'], '喜欢 là động từ, ba từ còn lại là tính từ 好 + ĐT.'),
]

# =====================================================================
# D. NGỮ PHÁP · câu tổng hợp liên bài (ngoài kho Luyện ngữ pháp các bài đã duyệt)
# np = mã nhóm 'bN-id' (N = bài của thẻ ngữ pháp)
# dang: chon (chọn từ điền) · dungSai (câu đúng hay sai; sai thì có câu sửa) · xep (xếp câu; có thể nhiều đáp án)
# =====================================================================
NGU_PHAP = [
    dict(ma='np01', dang='chon', np='b8-mei', de='我昨天＿＿去超市。', dap='没', nhieu=['不', '很'],
         giai='Việc đã qua (昨天) phủ định bằng 没, không dùng 不.'),
    dict(ma='np02', dang='chon', np='b8-mei', de='明天我＿＿去学校。', dap='不', nhieu=['没', '还'],
         giai='Việc chưa xảy ra, ý muốn hoặc thói quen phủ định bằng 不.'),
    dict(ma='np03', dang='chon', np='b8-liangci', de='桌子上有一＿＿小猫。', dap='只', nhieu=['张', '本'],
         giai='Con vật nhỏ (猫, 狗) dùng lượng từ 只.'),
    dict(ma='np04', dang='chon', np='b10-liangci3', de='我想买一＿＿运动鞋。', dap='双', nhieu=['件', '条'],
         giai='Giày dép đi theo đôi: 一双鞋子, 一双运动鞋.'),
    dict(ma='np05', dang='chon', np='b10-liangci3', de='这＿＿衣服很漂亮。', dap='件', nhieu=['条', '双'],
         giai='Áo, quần áo nói chung dùng 件; quần, váy dùng 条.'),
    dict(ma='np06', dang='chon', np='b10-liangci3', de='妈妈给我买了一＿＿裙子。', dap='条', nhieu=['件', '顶'],
         giai='Quần, váy dùng lượng từ 条.'),
    dict(ma='np07', dang='chon', np='b9-liangci2', de='我有三＿＿中文书。', dap='本', nhieu=['把', '首'],
         giai='Sách, vở dùng 本.'),
    dict(ma='np08', dang='chon', np='b9-liangci2', de='这＿＿歌很好听。', dap='首', nhieu=['本', '把'],
         giai='Bài hát dùng 首.'),
    dict(ma='np09', dang='chon', np='b6-luongTu', de='我家有一＿＿自行车。', dap='辆', nhieu=['台', '碗'],
         giai='Xe cộ dùng 辆; 台 cho máy móc (电脑), 碗 cho bát (米饭).'),
    dict(ma='np10', dang='chon', np='b10-wenjia', de='这件衬衫＿＿钱？', dap='多少', nhieu=['几', '什么'],
         giai='Hỏi giá: ……多少钱？'),
    dict(ma='np11', dang='chon', np='b10-liangci3', de='苹果三块五一＿＿。', dap='斤', nhieu=['件', '双'],
         giai='Hoa quả bán theo cân: 一斤 (= 0,5 kg).'),
    dict(ma='np12', dang='chon', np='b6-zenme', de='你＿＿去学校？——我坐地铁去。', dap='怎么', nhieu=['怎么样', '什么'],
         giai='Hỏi cách làm: 怎么 + ĐT. 怎么样 hỏi ý kiến, tình trạng.'),
    dict(ma='np13', dang='chon', np='b10-zenmeyang', de='这件衬衫＿＿？——很漂亮。', dap='怎么样', nhieu=['怎么', '多少'],
         giai='Hỏi ý kiến về sự vật: N + 怎么样？'),
    dict(ma='np14', dang='chon', np='b7-gio', de='现在八点＿＿，我们去吃早饭吧。', dap='半', nhieu=['分', '号'],
         giai='8 giờ rưỡi: 八点半. Không nói 八点分.'),
    dict(ma='np15', dang='chon', np='b7-gio', de='现在差＿＿九点。', dap='一刻', nhieu=['一半', '一号'],
         giai='差 + số phút (一刻 = 15 phút) + giờ: 差一刻九点 = 8 giờ 45.'),
    dict(ma='np16', dang='chon', np='b7-ba', de='我们去看电影＿＿！', dap='吧', nhieu=['吗', '呢'],
         giai='Đề nghị, rủ rê: câu + 吧.'),
    dict(ma='np17', dang='chon', np='b7-ne', de='妈妈在做饭＿＿。', dap='呢', nhieu=['吗', '吧'],
         giai='在 + ĐT + 呢: đang làm gì.'),
    dict(ma='np18', dang='chon', np='b7-zaiGioi', de='我爸爸＿＿医院工作。', dap='在', nhieu=['到', '给'],
         giai='在 + nơi chốn + ĐT: làm việc gì ở đâu.'),
    dict(ma='np19', dang='chon', np='b6-gei', de='晚上我＿＿你打电话。', dap='给', nhieu=['在', '和'],
         giai='给 + người + 打电话: gọi điện cho ai.'),
    dict(ma='np20', dang='chon', np='b9-he', de='我＿＿朋友去超市买东西。', dap='和', nhieu=['给', '在'],
         giai='和 + người + ĐT: làm gì cùng với ai.'),
    dict(ma='np21', dang='chon', np='b8-neng', de='明天我有事，不＿＿去看电影。', dap='能', nhieu=['没', '很'],
         giai='不能 + ĐT: không thể làm (vì có việc).'),
    dict(ma='np22', dang='chon', np='b8-jieguo', de='你看＿＿我的手机了吗？', dap='见', nhieu=['好', '去'],
         giai='Bổ ngữ kết quả: 看见 = nhìn thấy.'),
    dict(ma='np23', dang='chon', np='b9-cunxian', de='学校前边＿＿一家书店。', dap='有', nhieu=['在', '给'],
         giai='Câu tồn hiện: nơi chốn + 有 + người / vật. 在 thì vật đứng trước: 书店在学校前边.'),
    dict(ma='np24', dang='chon', np='b9-di', de='这是我的＿＿本中文书。', dap='第一', nhieu=['一', '两'],
         giai='Số thứ tự: 第 + số + lượng từ + DT.'),
    dict(ma='np25', dang='chon', np='b10-de2', de='这是我妈妈做＿＿菜。', dap='的', nhieu=['是', '在'],
         giai='Định ngữ là cụm chủ – vị (我妈妈做) phải có 的: 我妈妈做的菜.'),
    dict(ma='np26', dang='chon', np='b6-feichang', de='这家饭店的菜＿＿好吃。', dap='非常', nhieu=['多少', '怎么'],
         giai='非常 + tính từ: rất, vô cùng.'),
    dict(ma='np27', dang='chon', np='b6-xiang', de='你＿＿不想喝茶？', dap='想', nhieu=['是', '能'],
         giai='Câu hỏi chính phản: 想不想 + ĐT.'),
    dict(ma='np28', dang='chon', np='b4-you', de='我＿＿有弟弟。', dap='没', nhieu=['不', '很'], giai='Phủ định của 有 là 没(有), không nói 不有.'),
    dict(ma='np29', dang='chon', np='b4-stlt', de='她有＿＿个孩子，一个儿子，一个女儿。', dap='两', nhieu=['二', '第'],
         giai='Số 2 đứng trước lượng từ dùng 两.'),
    dict(ma='np30', dang='chon', np='b3-ma', de='你是中国人＿＿？', dap='吗', nhieu=['呢', '的'], giai='Câu trần thuật + 吗 thành câu hỏi có/không.'),
    # ---- xếp câu ----
    dict(ma='np31', dang='xep', np='b9-zhuangyu', khoi=['我', '明天上午', '在学校', '学习'], dap=['我明天上午在学校学习。', '明天上午我在学校学习。'],
         giai='Thời gian + 在 + nơi chốn + ĐT; từ chỉ thời gian đứng trước hoặc sau chủ ngữ.'),
    dict(ma='np32', dang='xep', np='b6-lienDong', khoi=['我', '坐地铁', '去', '超市'], dap=['我坐地铁去超市。'],
         giai='Câu liên động: 坐 + phương tiện + 去 + nơi chốn.'),
    dict(ma='np33', dang='xep', np='b6-gei', khoi=['我', '给妈妈', '打', '电话'], dap=['我给妈妈打电话。'], giai='给 + người + ĐT.'),
    dict(ma='np34', dang='xep', np='b9-cunxian', khoi=['桌子上', '有', '一本', '书'], dap=['桌子上有一本书。'],
         giai='Câu tồn hiện: nơi chốn + 有 + số + lượng từ + DT.'),
    dict(ma='np35', dang='xep', np='b10-wenjia', khoi=['苹果', '多少钱', '一斤'], dap=['苹果多少钱一斤？'], giai='N + 多少钱 + 一 + LT？'),
    dict(ma='np36', dang='xep', np='b7-gio', khoi=['我', '晚上', '六点半', '下班'], dap=['我晚上六点半下班。', '晚上六点半我下班。'],
         giai='Thời gian đứng trước động từ, đơn vị lớn trước nhỏ sau: 晚上六点半.'),
    dict(ma='np37', dang='xep', np='b10-de2', khoi=['这是', '我', '买', '的', '衣服'], dap=['这是我买的衣服。'],
         giai='Định ngữ (我买) + 的 + DT.'),
    dict(ma='np38', dang='xep', np='b8-mei', khoi=['我', '还没', '吃', '午饭'], dap=['我还没吃午饭。'], giai='还没 + ĐT: vẫn chưa làm.'),
    dict(ma='np39', dang='xep', np='b9-he', khoi=['我', '和朋友', '去', '唱歌'], dap=['我和朋友去唱歌。'], giai='和 + người đứng trước động từ.'),
    dict(ma='np40', dang='xep', np='b5-ngayThang', khoi=['你的', '生日', '是', '几月', '几号'], dap=['你的生日是几月几号？'], giai='Hỏi ngày: 几月几号.'),
    dict(ma='np41', dang='xep', np='b2-ye', khoi=['我', '也', '是', '越南人'], dap=['我也是越南人。'], giai='也 đứng sau chủ ngữ, trước động từ.'),
    # ---- đúng / sai ----
    dict(ma='np42', dang='dungSai', np='b8-mei', cau='我昨天不去超市。', dung=False, sua='我昨天没去超市。', giai='Việc đã qua phủ định bằng 没.'),
    dict(ma='np43', dang='dungSai', np='b10-liangci3', cau='我想买两件鞋子。', dung=False, sua='我想买两双鞋子。', giai='Giày dép dùng 双.'),
    dict(ma='np44', dang='dungSai', np='b10-zhina', cau='这个衣服很贵。', dung=False, sua='这件衣服很贵。', giai='Quần áo dùng lượng từ 件: 这件衣服.'),
    dict(ma='np45', dang='dungSai', np='b9-zhuangyu', cau='我在学校学习明天上午。', dung=False, sua='我明天上午在学校学习。',
         giai='Thời gian và nơi chốn đứng trước động từ, không đặt ở cuối câu.'),
    dict(ma='np46', dang='dungSai', np='b6-lienDong', cau='我坐出租车去超市。', dung=True, giai='坐 + phương tiện + 去 + nơi chốn.'),
    dict(ma='np47', dang='dungSai', np='b7-gio', cau='现在三点十五分。', dung=True, giai='3 giờ 15: 三点十五分 (= 三点一刻).'),
    dict(ma='np48', dang='dungSai', np='b7-gio', cau='现在两点差十分。', dung=False, sua='现在差十分两点。', giai='差 + số phút đứng trước giờ: 差十分两点.'),
    dict(ma='np49', dang='dungSai', np='b9-bian', cau='书在桌子上边。', dung=True, giai='N + 在 + nơi chốn + từ phương vị.'),
    dict(ma='np50', dang='dungSai', np='b8-neng', cau='我今天生病了，不能上班。', dung=True, giai='不能 + ĐT: không thể làm.'),
    dict(ma='np51', dang='dungSai', np='b9-di', cau='这是第二本我的书。', dung=False, sua='这是我的第二本书。', giai='Định ngữ chỉ sở hữu đứng trước: 我的 + 第二本 + 书.'),
    dict(ma='np52', dang='dungSai', np='b6-feichang', cau='这家饭店的菜非常好吃。', dung=True, giai='非常 + tính từ.'),
    dict(ma='np53', dang='dungSai', np='b6-zenme', cau='你怎么样去学校？', dung=False, sua='你怎么去学校？', giai='Hỏi cách đi: 怎么 + ĐT.'),
    dict(ma='np54', dang='dungSai', np='b10-wenjia', cau='苹果多少钱一个斤？', dung=False, sua='苹果多少钱一斤？', giai='斤 tự là lượng từ, không thêm 个.'),
    dict(ma='np55', dang='dungSai', np='b10-qian', cau='这件衬衫九十九块钱。', dung=True, giai='Khi nói dùng 块; có thể thêm 钱 ở cuối.'),
    dict(ma='np56', dang='dungSai', np='b6-xiang', cau='你想不想喝牛奶吗？', dung=False, sua='你想不想喝牛奶？', giai='Đã dùng dạng chính phản (想不想) thì không thêm 吗.'),
    dict(ma='np57', dang='dungSai', np='b10-zhina', cau='这些个苹果很便宜。', dung=False, sua='这些苹果很便宜。', giai='Sau 这些 không thêm lượng từ.'),
    dict(ma='np58', dang='dungSai', np='b4-you', cau='我不有妹妹。', dung=False, sua='我没有妹妹。', giai='Phủ định của 有 là 没有.'),
    dict(ma='np59', dang='dungSai', np='b4-hoiTuoi', cau='他是二十岁。', dung=False, sua='他二十岁。', giai='Nói tuổi không cần 是.'),
    dict(ma='np60', dang='dungSai', np='b5-vnDanhTu', cau='今天不星期日。', dung=False, sua='今天不是星期日。', giai='Phủ định câu vị ngữ danh từ phải có 是.'),
    dict(ma='np61', dang='dungSai', np='b3-ma', cau='你是不是学生吗？', dung=False, sua='你是不是学生？', giai='Đã dùng dạng chính phản thì không thêm 吗.'),
]

# =====================================================================
# E. ĐỌC HIỂU
# =====================================================================
DOC_HIEU = [
    dict(ma='doc1', ten='Đoạn văn · Một ngày của Lý Văn', kieu='doanVan', van=[
        '我叫李文，我在一所大学学习。', '我早上七点半吃早饭，八点坐公共汽车去学校。', '上午我有四节课，十二点下课。',
        '下午我和朋友去书店买书。书店在学校前边，书店里有很多中文书。', '晚上我在家看电视，也给妈妈打电话。'],
     hoi=[
        dict(dang='chon', hoi='李文早上几点吃早饭？', dap='七点半', nhieu=['八点', '七点', '十二点']),
        dict(dang='chon', hoi='李文怎么去学校？', dap='坐公共汽车', nhieu=['坐出租车', '骑自行车', '坐地铁']),
        dict(dang='dungSai', hoi='李文上午有四节课。', dung=True),
        dict(dang='dungSai', hoi='书店在学校后边。', dung=False),
        dict(dang='dungSai', hoi='晚上李文给妈妈打电话。', dung=True),
     ]),
    dict(ma='doc2', ten='Hội thoại · 我们去超市吧！', kieu='hoiThoai', van=[
        '王一雪：小明，你想去哪儿？', '小明：我想去超市买些水果。', '王一雪：超市的水果贵吗？',
        '小明：不贵，苹果五块钱一斤，香蕉三块五一斤，非常便宜。', '王一雪：我也去！我想买两斤葡萄，还想买一件T恤。',
        '小明：好的，我们怎么去？', '王一雪：坐出租车去吧。'],
     hoi=[
        dict(dang='chon', hoi='小明想去超市买什么？', dap='水果', nhieu=['衣服', '手机', '牛奶']),
        dict(dang='chon', hoi='香蕉多少钱一斤？', dap='三块五', nhieu=['五块', '三块', '五块三']),
        dict(dang='dungSai', hoi='超市的水果很贵。', dung=False),
        dict(dang='dungSai', hoi='他们坐出租车去超市。', dung=True),
     ]),
    dict(ma='doc3', ten='Tin nhắn · 白家月', kieu='tinNhan', van=[
        '天中，你好！', '明天是星期六，下午你有时间吗？我们去看电影吧！', '电影院在我家左边，我家在学校前边。',
        '我们两点三刻在电影院前边见，好吗？', '看电影后，我们去饭店吃晚饭。那家饭店的菜非常好吃！', '——白家月'],
     hoi=[
        dict(dang='chon', hoi='白家月想和陈天中去做什么？', dap='看电影', nhieu=['买东西', '吃早饭', '上课']),
        dict(dang='chon', hoi='他们几点见？', dap='两点三刻', nhieu=['三点', '两点半', '三点一刻']),
        dict(dang='dungSai', hoi='电影院在白家月家右边。', dung=False),
        dict(dang='dungSai', hoi='看电影后他们去吃晚饭。', dung=True),
     ]),
]

# =====================================================================
# F. NGHE (giọng Gemini; mục chưa có file thì đọc bằng giọng máy)
# =====================================================================
# F1 · Nghe số (số điện thoại đọc từng chữ số: 1 = yāo, 0 = líng), chọn chữ số — kèm pinyin đọc (cho bộ thu giọng)
NGHE_SO = [('一一〇', '110', ['117', '119'], 'yāo yāo líng'), ('一二〇', '120', ['122', '102'], 'yāo èr líng'),
           ('六六八九一', '66891', ['66819', '68891'], 'liù liù bā jiǔ yāo'), ('九五一七三', '95173', ['95713', '91573'], 'jiǔ wǔ yāo qī sān'),
           ('一三九〇', '1390', ['1309', '1930'], 'yāo sān jiǔ líng'), ('八〇〇六', '8006', ['8060', '8600'], 'bā líng líng liù'),
           ('一百零八', '108', ['180', '118'], None), ('两千', '2000', ['200', '20000'], None), ('九十九', '99', ['19', '90'], None)]
# F2 · Nghe giờ, giá tiền, ngày tháng (đáp án ghi bằng số)
NGHE_NGAY = [('八点半', '8:30', ['8:15', '9:30']), ('七点一刻', '7:15', ['7:45', '7:30']), ('差五分十点', '9:55', ['10:05', '10:55']),
             ('两点三刻', '2:45', ['2:15', '3:45']), ('十二点零五分', '12:05', ['12:50', '2:05']),
             ('三块五', '3,5 tệ', ['5,3 tệ', '3,05 tệ']), ('九十九块', '99 tệ', ['19 tệ', '90 tệ']), ('五毛', '0,5 tệ', ['5 tệ', '0,05 tệ']),
             ('两块八毛', '2,8 tệ', ['8,2 tệ', '2,08 tệ']), ('一百块', '100 tệ', ['1000 tệ', '10 tệ']),
             ('九月八号', '8/9', ['9/8', '8/10']), ('星期三', 'Thứ 4', ['Thứ 3', 'Thứ 5'])]
# F3 · Nghe hội thoại ngắn, chọn câu trả lời (câu hỏi đọc + hiện chữ sau khi trả lời)
NGHE_HT = [
    dict(ma='nht1', luot=['安妮：这件衬衫多少钱？', '售货员：一百二十块。'], hoi='这件衬衫多少钱？', dap='一百二十块', nhieu=['一百块', '二百二十块']),
    dict(ma='nht2', luot=['李文：你明天怎么去学校？', '白家月：我骑自行车去。'], hoi='白家月怎么去学校？', dap='骑自行车', nhieu=['坐地铁', '坐出租车']),
    dict(ma='nht3', luot=['王一雪：现在几点？', '刘明：现在差一刻九点。'], hoi='现在几点？', dap='八点三刻', nhieu=['九点一刻', '九点']),
    dict(ma='nht4', luot=['陈天中：你在哪儿？', '李文：我在书店买书呢。'], hoi='李文在哪儿？', dap='书店', nhieu=['超市', '学校']),
    dict(ma='nht5', luot=['安妮：我的手机呢？你看见了吗？', '王一飞：在椅子上边。'], hoi='安妮的手机在哪儿？', dap='椅子上边', nhieu=['桌子上边', '椅子下边']),
    dict(ma='nht6', luot=['刘明：苹果多少钱一斤？', '售货员：四块五一斤。'], hoi='苹果多少钱一斤？', dap='四块五', nhieu=['五块四', '四块']),
    dict(ma='nht7', luot=['白家月：我们今天晚上去看电影吧！', '陈天中：今天晚上我有事，明天晚上怎么样？'],
         hoi='陈天中今天晚上能去看电影吗？', dap='不能', nhieu=['能', '很想去']),
    dict(ma='nht8', luot=['王一雪：同乐，你家有几个房间？', '杨同乐：三个。我的房间不大，非常漂亮。'],
         hoi='杨同乐的房间怎么样？', dap='不大，非常漂亮', nhieu=['很大，非常漂亮', '很小，不漂亮']),
    dict(ma='nht9', luot=['安妮：天中，你家有几口人？', '陈天中：我家有六口人：爸爸、妈妈、两个哥哥、一个妹妹和我。'],
         hoi='陈天中有几个哥哥？', dap='两个', nhieu=['一个', '六个']),
    dict(ma='nht10', luot=['白家月：李文，你奶奶多大年纪？', '李文：她今年七十九岁。'],
         hoi='李文的奶奶多大年纪？', dap='七十九岁', nhieu=['十九岁', '九十七岁']),
]
