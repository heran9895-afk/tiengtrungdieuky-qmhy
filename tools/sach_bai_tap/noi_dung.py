# -*- coding: utf-8 -*-
# Nội dung "Luyện theo dạng sách bài tập" — câu soạn mới (không chép đề sách), theo dạng bài và phạm vi ngữ âm của từng bài.
# Âm tiết: 'da4' (ü viết v). Phương án nhiễu: thanh mẫu / vận mẫu (không dấu, tự đặt dấu theo thanh của đáp án).
P_TM = {'ten': 'Nghe, chọn thanh mẫu', 'zh': '听录音，选出听到的声母', 'hd': 'Bấm loa nghe âm tiết, chọn thanh mẫu còn thiếu.'}
P_VM = {'ten': 'Nghe, chọn vận mẫu', 'zh': '听录音，选出听到的韵母', 'hd': 'Bấm loa nghe âm tiết, chọn vận mẫu còn thiếu (đã có dấu thanh).'}
P_TD = {'ten': 'Nghe, chọn thanh điệu', 'zh': '听录音，选出听到的声调', 'hd': 'Bấm loa nghe âm tiết, chọn cách viết có thanh điệu đúng.'}
P_TR = {'ten': 'Nghe hội thoại, chọn tranh', 'zh': '听对话，选择正确的图片', 'hd': 'Bấm loa nghe hội thoại, chọn tranh phù hợp.'}

def phan(mau, loai, cau, **k):
    d = dict(mau); d['loai'] = loai; d['cau'] = cau; d.update(k); return d

A = 'assets/img/sach-bai-tap/'
BAI = [
 {'bai': 1, 'ten': 'AI小语，你好！', 'tenViet': 'Xin chào AI Tiểu Ngữ!', 'phienBan': '2026-11-05a', 'phan': [
  phan(P_TM, 'tm', [('bu4', ['p', 'm']), ('pa4', ['b', 'f']), ('mao1', ['n', 'b']), ('fan4', ['h', 'p']), ('da4', ['t', 'n']), ('ta1', ['d', 'l']),
                    ('ni3', ['l', 'm']), ('lao3', ['n', 'd']), ('gou3', ['k', 'h']), ('ke4', ['g', 'h']), ('hao3', ['f', 'k']), ('hen3', ['f', 'k'])]),
  phan(P_VM, 'vm', [('he1', ['a', 'ou']), ('di4', ['e', 'u']), ('bu4', ['o', 'ao']), ('lai2', ['ei', 'ao']), ('mei2', ['ai', 'ou']), ('mao1', ['ou', 'a']),
                    ('gou3', ['ao', 'e']), ('fan4', ['ang', 'en']), ('hen3', ['eng', 'an']), ('mang2', ['an', 'eng']), ('peng2', ['en', 'ang']), ('dong1', ['ou', 'ang'])]),
  phan(P_TD, 'td', [('hao3',), ('mao1',), ('gou3',), ('da4',), ('ni3',), ('ta1',), ('lai2',), ('mei2',), ('ke4',), ('he1',), ('fan4',), ('bu4',)]),
  phan(P_TR, 'tranh', [
    {'ma': 'tr1', 'giong': ['nam1', 'nu1'], 'dap': 'C', 'loi': [{'ai': 'A', 'han': '同学们好！', 'py': 'Tóngxuémen hǎo!'}, {'ai': 'B', 'han': '老师好！', 'py': 'Lǎoshī hǎo!'}], 'vi': 'A: Chào các em! — B: Chào thầy ạ!'},
    {'ma': 'tr2', 'giong': ['nam1', 'nu1'], 'dap': 'B', 'loi': [{'ai': 'A', 'han': '你们好！', 'py': 'Nǐmen hǎo!'}, {'ai': 'B', 'han': '你好！', 'py': 'Nǐ hǎo!'}], 'vi': 'A: Chào các bạn! — B: Chào bạn!'},
    {'ma': 'tr3', 'giong': ['nam1', 'nu1'], 'dap': 'A', 'loi': [{'ai': 'A', 'han': '谢谢您！', 'py': 'Xièxie nín!'}, {'ai': 'B', 'han': '不客气！', 'py': 'Bú kèqi!'}], 'vi': 'A: Cảm ơn anh! — B: Không có gì!'}],
    anh=[{'k': 'A', 'src': A + 'b1-qua.webp', 'alt': 'Một người đưa hộp quà'}, {'k': 'B', 'src': A + 'b1-chao.webp', 'alt': 'Hai bạn vẫy tay chào qua máy tính bảng'},
         {'k': 'C', 'src': A + 'b1-lop.webp', 'alt': 'Thầy giáo đứng trước lớp, học sinh giơ tay'}])]},
 {'bai': 2, 'ten': '我叫李文', 'tenViet': 'Mình tên là Lý Văn', 'phienBan': '2026-11-05a', 'phan': [
  phan(P_TM, 'tm', [('jia1', ['q', 'x']), ('qing3', ['j', 'x']), ('xie4', ['j', 'q']), ('jiao4', ['q', 'x']), ('qu4', ['j', 'x']), ('xue2', ['j', 'q']),
                    ('ji3', ['q', 'x']), ('qian2', ['j', 'x']), ('xin1', ['j', 'q']), ('jiu3', ['q', 'x']), ('qi1', ['j', 'x']), ('xiao3', ['j', 'q'])]),
  phan(P_VM, 'vm', [('jia1', ['ie', 'iao']), ('xie4', ['ia', 'ue']), ('jiao4', ['iu', 'ia']), ('jiu3', ['iao', 'ie']), ('xin1', ['ing', 'ian']), ('qing3', ['in', 'iang']),
                    ('jian4', ['iang', 'uan']), ('xiang3', ['ian', 'iong']), ('xiong2', ['iang', 'ing']), ('xue2', ['ie', 'uan']), ('quan2', ['ian', 'un']), ('qun2', ['in', 'uan'])]),
  phan(P_TD, 'td', [('xue2',), ('jiao4',), ('qun2',), ('jiu3',), ('xin1',), ('qing3',), ('xia4',), ('jia1',), ('qu4',), ('ji1',), ('xiao3',), ('jie3',)]),
  phan(P_TR, 'tranh', [
    {'ma': 'tr1', 'giong': ['nam1', 'nu1'], 'dap': 'C', 'loi': [{'ai': 'A', 'han': '对不起！', 'py': 'Duìbuqǐ!'}, {'ai': 'B', 'han': '没关系。', 'py': 'Méi guānxi.'}], 'vi': 'A: Xin lỗi! — B: Không sao.'},
    {'ma': 'tr2', 'giong': ['nam1', 'nu2'], 'dap': 'D', 'loi': [{'ai': 'A', 'han': '请问，你叫什么名字？', 'py': 'Qǐngwèn, nǐ jiào shénme míngzi?'}, {'ai': 'B', 'han': '我叫白家月。', 'py': 'Wǒ jiào Bái Jiāyuè.'}], 'vi': 'A: Xin hỏi, bạn tên là gì? — B: Mình tên là Bạch Gia Nguyệt.'},
    {'ma': 'tr3', 'giong': ['nam1', 'nu1'], 'dap': 'A', 'loi': [{'ai': 'A', 'han': '认识你很高兴！', 'py': 'Rènshi nǐ hěn gāoxìng!'}, {'ai': 'B', 'han': '我也很高兴。', 'py': 'Wǒ yě hěn gāoxìng.'}], 'vi': 'A: Rất vui được quen anh! — B: Tôi cũng rất vui.'},
    {'ma': 'tr4', 'giong': ['nu1', 'nam1'], 'dap': 'B', 'loi': [{'ai': 'A', 'han': '李文，再见！', 'py': 'Lǐ Wén, zàijiàn!'}, {'ai': 'B', 'han': '再见！', 'py': 'Zàijiàn!'}], 'vi': 'A: Lý Văn, tạm biệt! — B: Tạm biệt!'}],
    anh=[{'k': 'A', 'src': A + 'b2-bat-tay.webp', 'alt': 'Hai người bắt tay'}, {'k': 'B', 'src': A + 'b2-tambiet.webp', 'alt': 'Một bạn nữ vẫy tay'},
         {'k': 'C', 'src': A + 'b2-xinloi.webp', 'alt': 'Cốc cà phê bị đổ'}, {'k': 'D', 'src': A + 'b2-gioithieu.webp', 'alt': 'Một bạn nữ đứng nói với các bạn'}])]},
 {'bai': 3, 'ten': '我是中国人', 'tenViet': 'Mình là người Trung Quốc', 'phienBan': '2026-11-05a', 'phan': [
  phan(P_TM, 'tm', [('zhong1', ['z', 'j']), ('chi1', ['c', 'q']), ('shi4', ['s', 'x']), ('ren2', ['l', 'sh']), ('zai4', ['zh', 'j']), ('cai4', ['ch', 'q']),
                    ('san1', ['sh', 'x']), ('zou3', ['zh', 'j']), ('shui3', ['s', 'x']), ('chang4', ['c', 'q']), ('zi4', ['zh', 'j']), ('ri4', ['l', 'sh'])]),
  phan(P_VM, 'vm', [('zhi1', ['e', 'u']), ('zi4', ['u', 'e']), ('shuo1', ['ou', 'a']), ('hua1', ['uo', 'a']), ('kuai4', ['ai', 'ui']), ('shui3', ['ei', 'uo']),
                    ('chuan1', ['an', 'uang']), ('cun1', ['en', 'ong']), ('zhuang4', ['uan', 'ang']), ('shei2', ['ou', 'ai']), ('zhong1', ['ang', 'eng']), ('re4', ['i', 'u'])]),
  phan(P_TD, 'td', [('che1',), ('ren2',), ('chang4',), ('zao3',), ('shou3',), ('shui3',), ('zuo4',), ('chuang2',), ('shu1',), ('si4',), ('zhong1',), ('cai4',)]),
  phan(P_TR, 'tranh', [
    {'ma': 'tr1', 'giong': ['nu1', 'nam1'], 'dap': 'C', 'loi': [{'ai': 'A', 'han': '喂，你工作忙吗？', 'py': 'Wèi, nǐ gōngzuò máng ma?'}, {'ai': 'B', 'han': '太忙了！', 'py': 'Tài máng le!'}], 'vi': 'A: A lô, công việc của bạn có bận không? — B: Bận quá!'},
    {'ma': 'tr2', 'giong': ['nu1', 'nam1'], 'dap': 'D', 'loi': [{'ai': 'A', 'han': '她是谁？', 'py': 'Tā shì shéi?'}, {'ai': 'B', 'han': '她是我女朋友。', 'py': 'Tā shì wǒ nǚpéngyou.'}], 'vi': 'A: Cô ấy là ai? — B: Cô ấy là bạn gái mình.'},
    {'ma': 'tr3', 'giong': ['nam1', 'nu1'], 'dap': 'B', 'loi': [{'ai': 'A', 'han': '这是中文吗？', 'py': 'Zhè shì Zhōngwén ma?'}, {'ai': 'B', 'han': '对，这是中文。', 'py': 'Duì, zhè shì Zhōngwén.'}], 'vi': 'A: Đây là tiếng Trung à? — B: Đúng, đây là tiếng Trung.'},
    {'ma': 'tr4', 'giong': ['nam1', 'nu1'], 'dap': 'A', 'loi': [{'ai': 'A', 'han': '你想去中国吗？', 'py': 'Nǐ xiǎng qù Zhōngguó ma?'}, {'ai': 'B', 'han': '想！我很想去中国。', 'py': 'Xiǎng! Wǒ hěn xiǎng qù Zhōngguó.'}], 'vi': 'A: Bạn có muốn đi Trung Quốc không? — B: Muốn! Mình rất muốn đi Trung Quốc.'}],
    anh=[{'k': 'A', 'src': A + 'b3-truongthanh.webp', 'alt': 'Vạn Lý Trường Thành'}, {'k': 'B', 'src': A + 'b3-bang-chu.webp', 'alt': 'Bảng đen viết chữ Hán'},
         {'k': 'C', 'src': A + 'b3-dienthoai.webp', 'alt': 'Người đàn ông vừa nghe điện thoại vừa ghi chép'}, {'k': 'D', 'src': A + 'b3-bangai.webp', 'alt': 'Một đôi nam nữ gặp một người bạn'}])]},
]

# ---------------- Bài 4–5 ----------------
P_AT = {'ten': 'Nghe, chọn âm tiết', 'zh': '听录音，选择听到的音节', 'hd': 'Bấm loa nghe âm tiết, chọn âm tiết vừa nghe.'}
P_D1 = {'ten': 'Đọc câu, chọn tranh', 'zh': '阅读 · 第一部分：选择与句子最匹配的图片', 'hd': 'Đọc câu, chọn tranh phù hợp nhất. Có một tranh thừa.'}
P_D2 = {'ten': 'Nối câu hỏi với câu trả lời', 'zh': '阅读 · 第二部分：匹配句子', 'hd': 'Đọc câu hỏi, chọn câu trả lời phù hợp trong khung. Có một câu thừa.'}
P_D3 = {'ten': 'Chọn từ điền vào chỗ trống', 'zh': '阅读 · 第三部分：选词填空', 'hd': 'Chọn từ trong khung điền vào chỗ trống. Mỗi từ dùng một lần, có một từ thừa.'}
P_D4 = {'ten': 'Đọc câu, chọn đáp án đúng', 'zh': '阅读 · 第四部分：选择正确答案', 'hd': 'Đọc câu và câu hỏi ★, chọn đáp án đúng.'}

def L(k, han, py): return {'k': k, 'han': han, 'py': py}
def C(ma, han, py, dap, vi, **k):
    d = {'ma': ma, 'han': han, 'py': py, 'dap': dap, 'vi': vi}; d.update(k); return d

BAI += [
 {'bai': 4, 'ten': '我有两个孩子', 'tenViet': 'Chị có hai con', 'phienBan': '2026-11-05a', 'phan': [
  phan(P_AT, 'at', [('liang3', ['lian3', 'jiang3', 'liang4']), ('kou3', ['gou3', 'kou4', 'ke3']), ('sui4', ['shui4', 'cui4', 'sui2']), ('er2', ['e2', 'er4', 'ai2']),
                    ('qian1', ['qiang1', 'jian1', 'qian2']), ('wan4', ['wang4', 'wan3', 'huan4']), ('ling2', ['lin2', 'ning2', 'ling3']), ('bai3', ['pai3', 'bei3', 'bai2']),
                    ('nian2', ['niang2', 'lian2', 'nian4']), ('zhang4', ['chang4', 'zang4', 'zhang3'])]),
  phan(P_D1, 'doc-tranh', [
    C('d1-1', '我家有三口人：爸爸、妈妈和我。', 'Wǒ jiā yǒu sān kǒu rén: bàba, māma hé wǒ.', 'A', 'Nhà tôi có ba người: bố, mẹ và tôi.'),
    C('d1-2', '我女儿今年五岁。', 'Wǒ nǚ\'ér jīnnián wǔ suì.', 'B', 'Con gái tôi năm nay năm tuổi.'),
    C('d1-3', '他是我同事。', 'Tā shì wǒ tóngshì.', 'C', 'Anh ấy là đồng nghiệp của tôi.'),
    C('d1-4', '这是我老公，我们很好。', 'Zhè shì wǒ lǎogōng, wǒmen hěn hǎo.', 'D', 'Đây là chồng tôi, chúng tôi rất tốt.'),
    C('d1-5', '他有两个孩子。', 'Tā yǒu liǎng ge háizi.', 'E', 'Anh ấy có hai đứa con.')],
    anh=[{'k': 'A', 'src': A + 'b4-ba-nguoi.webp', 'alt': 'Bố, mẹ và con gái ngồi ăn'}, {'k': 'B', 'src': A + 'b4-be-gai.webp', 'alt': 'Một bé gái đang cười'},
         {'k': 'C', 'src': A + 'b4-dong-nghiep.webp', 'alt': 'Hai người làm việc cạnh nhau ở văn phòng'}, {'k': 'D', 'src': A + 'b4-vo-chong.webp', 'alt': 'Một đôi vợ chồng'},
         {'k': 'E', 'src': A + 'b4-bo-hai-con.webp', 'alt': 'Một người bố với hai đứa con'}, {'k': 'F', 'src': A + 'b4-ong-ba.webp', 'alt': 'Hai ông bà'}]),
  phan(P_D2, 'doc-ghep', [
    C('d2-1', '你家有几口人？', 'Nǐ jiā yǒu jǐ kǒu rén?', 'C', 'Nhà bạn có mấy người?'),
    C('d2-2', '你今年多大？', 'Nǐ jīnnián duō dà?', 'A', 'Năm nay bạn bao nhiêu tuổi?'),
    C('d2-3', '你有哥哥吗？', 'Nǐ yǒu gēge ma?', 'E', 'Bạn có anh trai không?'),
    C('d2-4', '你有几个孩子？', 'Nǐ yǒu jǐ ge háizi?', 'B', 'Bạn có mấy đứa con?'),
    C('d2-5', '他是谁？', 'Tā shì shéi?', 'F', 'Anh ấy là ai?')],
    luaChon=[L('A', '我今年二十岁。', 'Wǒ jīnnián èrshí suì.'), L('B', '我有一个儿子。', 'Wǒ yǒu yí ge érzi.'), L('C', '我家有五口人。', 'Wǒ jiā yǒu wǔ kǒu rén.'),
             L('D', '我爷爷今年八十岁。', 'Wǒ yéye jīnnián bāshí suì.'), L('E', '没有，我有两个妹妹。', 'Méi·yǒu, wǒ yǒu liǎng ge mèimei.'), L('F', '他是我同事。', 'Tā shì wǒ tóngshì.')]),
  phan(P_D3, 'doc-dien', [
    C('d3-1', '我有（　）个哥哥。', 'Wǒ yǒu (　) ge gēge.', 'A', 'Tôi có hai anh trai.'),
    C('d3-2', '中国有（　）人？', 'Zhōngguó yǒu (　) rén?', 'B', 'Trung Quốc có bao nhiêu người?'),
    C('d3-3', '我儿子今年五（　）。', 'Wǒ érzi jīnnián wǔ (　).', 'C', 'Con trai tôi năm nay năm tuổi.'),
    C('d3-4', '我很好，你（　）？', 'Wǒ hěn hǎo, nǐ (　)?', 'D', 'Tôi rất khỏe, còn bạn?'),
    C('d3-5', '我有一（　）妹妹。', 'Wǒ yǒu yí (　) mèimei.', 'E', 'Tôi có một em gái.')],
    luaChon=[L('A', '两', 'liǎng'), L('B', '多少', 'duōshao'), L('C', '岁', 'suì'), L('D', '呢', 'ne'), L('E', '个', 'gè'), L('F', '口', 'kǒu')]),
  phan(P_D4, 'doc-hoi', [
    C('d4-1', '安妮家有爸爸、妈妈、姐姐和她。', 'Ānnī jiā yǒu bàba, māma, jiějie hé tā.', 'B', 'Nhà Annie có bố, mẹ, chị gái và cô ấy.',
      hoi={'han': '安妮家有：', 'py': 'Ānnī jiā yǒu:'}, pa=[L('A', '三口人', 'sān kǒu rén'), L('B', '四口人', 'sì kǒu rén'), L('C', '五口人', 'wǔ kǒu rén')]),
    C('d4-2', '我是王一雪，刘明是我丈夫。', 'Wǒ shì Wáng Yīxuě, Liú Míng shì wǒ zhàngfu.', 'B', 'Tôi là Vương Nhất Tuyết, Lưu Minh là chồng tôi.',
      hoi={'han': '刘明是王一雪的：', 'py': 'Liú Míng shì Wáng Yīxuě de:'}, pa=[L('A', '哥哥', 'gēge'), L('B', '老公', 'lǎogōng'), L('C', '儿子', 'érzi')]),
    C('d4-3', '杨同乐没有哥哥，他有一个妹妹。', 'Yáng Tónglè méi·yǒu gēge, tā yǒu yí ge mèimei.', 'C', 'Dương Đồng Lạc không có anh trai, anh ấy có một em gái.',
      hoi={'han': '杨同乐有：', 'py': 'Yáng Tónglè yǒu:'}, pa=[L('A', '哥哥', 'gēge'), L('B', '姐姐', 'jiějie'), L('C', '妹妹', 'mèimei')]),
    C('d4-4', '小明今年五岁，他姐姐十二岁。', 'Xiǎo Míng jīnnián wǔ suì, tā jiějie shí\'èr suì.', 'C', 'Tiểu Minh năm nay năm tuổi, chị gái cậu ấy mười hai tuổi.',
      hoi={'han': '小明的姐姐今年：', 'py': 'Xiǎo Míng de jiějie jīnnián:'}, pa=[L('A', '五岁', 'wǔ suì'), L('B', '十岁', 'shí suì'), L('C', '十二岁', 'shí\'èr suì')])])]},
 {'bai': 5, 'ten': '今天我休息', 'tenViet': 'Hôm nay anh được nghỉ', 'phienBan': '2026-11-05a', 'phan': [
  phan(P_AT, 'at', [('tian1', ['dian1', 'tiao1', 'tian2']), ('hao4', ['hou4', 'gao4', 'hao3']), ('yue4', ['ye4', 'yu4', 'yue2']), ('xiu1', ['xiao1', 'shou1', 'xiu3']),
                    ('jiao3', ['qiao3', 'zhao3', 'jiu3']), ('cai4', ['chai4', 'zai4', 'cai3']), ('nao3', ['lao3', 'nao4', 'niao3']), ('zhen1', ['zheng1', 'zen1', 'zhen3']),
                    ('xi3', ['shi3', 'qi3', 'xu3']), ('bao1', ['pao1', 'bo1', 'bao3'])]),
  phan(P_D1, 'doc-tranh', [
    C('d1-1', '今天是我的生日。', 'Jīntiān shì wǒ de shēngrì.', 'A', 'Hôm nay là sinh nhật tôi.'),
    C('d1-2', '我妈妈会做饺子。', 'Wǒ māma huì zuò jiǎozi.', 'B', 'Mẹ tôi biết làm sủi cảo.'),
    C('d1-3', '我有一台新电脑。', 'Wǒ yǒu yì tái xīn diànnǎo.', 'C', 'Tôi có một chiếc máy tính mới.'),
    C('d1-4', '今天她休息，不上班。', 'Jīntiān tā xiūxi, bú shàng bān.', 'D', 'Hôm nay cô ấy nghỉ, không đi làm.'),
    C('d1-5', '我很喜欢吃面条儿。', 'Wǒ hěn xǐhuan chī miàntiáor.', 'E', 'Tôi rất thích ăn mì.')],
    anh=[{'k': 'A', 'src': A + 'b5-sinh-nhat.webp', 'alt': 'Bánh sinh nhật có nến'}, {'k': 'B', 'src': A + 'b5-goi-sui-cao.webp', 'alt': 'Tay đang gói sủi cảo'},
         {'k': 'C', 'src': A + 'b5-may-tinh.webp', 'alt': 'Máy tính xách tay trên bàn'}, {'k': 'D', 'src': A + 'b5-nghi-ngoi.webp', 'alt': 'Một người nằm nghỉ trên ghế sofa'},
         {'k': 'E', 'src': A + 'b5-mi.webp', 'alt': 'Một bát mì'}, {'k': 'F', 'src': A + 'b5-banh-bao.webp', 'alt': 'Bánh bao'}]),
  phan(P_D2, 'doc-ghep', [
    C('d2-1', '今天几月几号？', 'Jīntiān jǐ yuè jǐ hào?', 'B', 'Hôm nay là ngày mấy tháng mấy?'),
    C('d2-2', '明天星期几？', 'Míngtiān xīngqī jǐ?', 'D', 'Ngày mai là thứ mấy?'),
    C('d2-3', '你会做饭吗？', 'Nǐ huì zuò fàn ma?', 'A', 'Bạn có biết nấu cơm không?'),
    C('d2-4', '这些包子好吃吗？', 'Zhèxiē bāozi hǎochī ma?', 'F', 'Mấy cái bánh bao này có ngon không?'),
    C('d2-5', '你哪天上班？', 'Nǐ nǎ tiān shàng bān?', 'C', 'Bạn đi làm vào hôm nào?')],
    luaChon=[L('A', '会，我会做面条儿。', 'Huì, wǒ huì zuò miàntiáor.'), L('B', '今天十一月五号。', 'Jīntiān shíyī yuè wǔ hào.'), L('C', '我星期一上班。', 'Wǒ Xīngqīyī shàng bān.'),
             L('D', '明天星期六。', 'Míngtiān Xīngqīliù.'), L('E', '我昨天休息。', 'Wǒ zuótiān xiūxi.'), L('F', '真好吃！', 'Zhēn hǎochī!')]),
  phan(P_D3, 'doc-dien', [
    C('d3-1', '这（　）饺子是我妈妈做的。', 'Zhè (　) jiǎozi shì wǒ māma zuò de.', 'C', 'Mấy cái sủi cảo này là mẹ tôi làm.'),
    C('d3-2', '我有一（　）新电脑。', 'Wǒ yǒu yì (　) xīn diànnǎo.', 'E', 'Tôi có một chiếc máy tính mới.'),
    C('d3-3', '今天十月一（　）。', 'Jīntiān shí yuè yī (　).', 'D', 'Hôm nay là ngày mùng một tháng mười.'),
    C('d3-4', '你（　）做饭吗？', 'Nǐ (　) zuò fàn ma?', 'A', 'Bạn có biết nấu cơm không?'),
    C('d3-5', '这个面包（　）好吃！', 'Zhè ge miànbāo (　) hǎochī!', 'B', 'Cái bánh mì này ngon thật!')],
    luaChon=[L('A', '会', 'huì'), L('B', '真', 'zhēn'), L('C', '些', 'xiē'), L('D', '号', 'hào'), L('E', '台', 'tái'), L('F', '天', 'tiān')]),
  phan(P_D4, 'doc-hoi', [
    C('d4-1', '今天星期六，我休息，明天也休息。', 'Jīntiān Xīngqīliù, wǒ xiūxi, míngtiān yě xiūxi.', 'B', 'Hôm nay thứ bảy, tôi nghỉ, ngày mai cũng nghỉ.',
      hoi={'han': '他明天：', 'py': 'Tā míngtiān:'}, pa=[L('A', '上班', 'shàng bān'), L('B', '休息', 'xiūxi'), L('C', '做饭', 'zuò fàn')]),
    C('d4-2', '我的生日是五月二十号。', 'Wǒ de shēngrì shì wǔ yuè èrshí hào.', 'B', 'Sinh nhật tôi là ngày 20 tháng 5.',
      hoi={'han': '他的生日是：', 'py': 'Tā de shēngrì shì:'}, pa=[L('A', '五月十二号', 'wǔ yuè shí\'èr hào'), L('B', '五月二十号', 'wǔ yuè èrshí hào'), L('C', '十二月五号', 'shí\'èr yuè wǔ hào')]),
    C('d4-3', '白家月很喜欢吃包子，不太喜欢吃面条儿。', 'Bái Jiāyuè hěn xǐhuan chī bāozi, bú tài xǐhuan chī miàntiáor.', 'B', 'Bạch Gia Nguyệt rất thích ăn bánh bao, không thích ăn mì lắm.',
      hoi={'han': '白家月喜欢吃：', 'py': 'Bái Jiāyuè xǐhuan chī:'}, pa=[L('A', '面条儿', 'miàntiáor'), L('B', '包子', 'bāozi'), L('C', '饺子', 'jiǎozi')]),
    C('d4-4', '这台电脑是新的，那台是旧的。我喜欢新电脑。', 'Zhè tái diànnǎo shì xīn de, nà tái shì jiù de. Wǒ xǐhuan xīn diànnǎo.', 'A', 'Chiếc máy tính này mới, chiếc kia cũ. Tôi thích máy tính mới.',
      hoi={'han': '他喜欢：', 'py': 'Tā xǐhuan:'}, pa=[L('A', '新电脑', 'xīn diànnǎo'), L('B', '旧电脑', 'jiù diànnǎo'), L('C', '新面包', 'xīn miànbāo')])])]},
]

# ---------------- Bài 4–5: Nghe (模拟测练 · 听力) ----------------
P_N1 = {'ten': 'Nghe, chọn tranh đúng', 'zh': '听力 · 第一部分：听短语，选择图片', 'hd': 'Bấm loa nghe cụm từ, chọn tranh đúng trong ba tranh.'}
P_N2 = {'ten': 'Nghe câu hỏi, chọn câu trả lời', 'zh': '听力 · 第二部分：听问题，选择正确回答', 'hd': 'Bấm loa nghe câu hỏi, chọn câu trả lời đúng.'}
P_N3 = {'ten': 'Nghe hội thoại, chọn tranh', 'zh': '听力 · 第三部分：听对话，选择最匹配的图片', 'hd': 'Bấm loa nghe hội thoại, chọn tranh phù hợp. Có một tranh thừa.'}
P_N4 = {'ten': 'Nghe câu và câu hỏi, chọn đáp án', 'zh': '听力 · 第四部分：听句子和问题，选择正确答案', 'hd': 'Bấm loa nghe một câu và câu hỏi, chọn đáp án đúng.'}

def T(k, ten, alt): return {'k': k, 'src': A + ten + '.webp', 'alt': alt}
def N1(ma, han, py, anh, dap, vi): return {'ma': ma, 'giong': ['nu1'], 'loi': [{'ai': '', 'han': han, 'py': py}], 'anh': anh, 'dap': dap, 'vi': vi}
def N2(ma, han, py, pa, dap, vi): return {'ma': ma, 'giong': ['nu1'], 'loi': [{'ai': '', 'han': han, 'py': py}], 'pa': pa, 'dap': dap, 'vi': vi}
def N3(ma, a, b, dap, vi, giong=('nam1', 'nu1')):
    return {'ma': ma, 'giong': list(giong), 'loi': [{'ai': 'A', 'han': a[0], 'py': a[1]}, {'ai': 'B', 'han': b[0], 'py': b[1]}], 'dap': dap, 'vi': vi}
def N4(ma, cau, hoi, pa, dap, vi):
    return {'ma': ma, 'giong': ['nam1', 'nu1'], 'loi': [{'ai': '', 'han': cau[0], 'py': cau[1]}, {'ai': '问', 'han': hoi[0], 'py': hoi[1]}], 'pa': pa, 'dap': dap, 'vi': vi}

NGHE = {
 4: [
  phan(P_N1, 'nghe', [
    N1('n1-1', '两个孩子', 'liǎng ge háizi', [T('A', 'b4-em-be', 'Một em bé'), T('B', 'b4-hai-be', 'Hai đứa trẻ'), T('C', 'b4-ong-ba', 'Hai ông bà')], 'B', 'hai đứa trẻ'),
    N1('n1-2', '我女儿', 'wǒ nǚ\'ér', [T('A', 'b4-be-trai', 'Một bé trai'), T('B', 'b4-dong-nghiep', 'Hai người ở văn phòng'), T('C', 'b4-be-gai', 'Một bé gái')], 'C', 'con gái tôi'),
    N1('n1-3', '三口人', 'sān kǒu rén', [T('A', 'b4-ba-nguoi', 'Bố, mẹ và con gái'), T('B', 'b4-hai-be', 'Hai đứa trẻ'), T('C', 'b4-em-be', 'Một em bé')], 'A', 'ba người')]),
  phan(P_N2, 'nghe', [
    N2('n2-1', '你家有几口人？', 'Nǐ jiā yǒu jǐ kǒu rén?', [L('A', '五岁', 'wǔ suì'), L('B', '四口人', 'sì kǒu rén'), L('C', '两个', 'liǎng ge')], 'B', 'Nhà bạn có mấy người?'),
    N2('n2-2', '你女儿今年多大？', 'Nǐ nǚ\'ér jīnnián duō dà?', [L('A', '八岁', 'bā suì'), L('B', '三个', 'sān ge'), L('C', '一百', 'yìbǎi')], 'A', 'Con gái bạn năm nay bao nhiêu tuổi?'),
    N2('n2-3', '你有没有妹妹？', 'Nǐ yǒu méi·yǒu mèimei?', [L('A', '有，我有一个妹妹。', 'Yǒu, wǒ yǒu yí ge mèimei.'), L('B', '他是我哥哥。', 'Tā shì wǒ gēge.'), L('C', '我今年二十岁。', 'Wǒ jīnnián èrshí suì.')], 'A', 'Bạn có em gái không?')]),
  phan(P_N3, 'tranh', [
    N3('n3-1', ('这是你女儿吗？', 'Zhè shì nǐ nǚ\'ér ma?'), ('对，她今年六岁。', 'Duì, tā jīnnián liù suì.'), 'B', 'A: Đây là con gái chị à? — B: Đúng, năm nay cháu sáu tuổi.'),
    N3('n3-2', ('你老公做什么工作？', 'Nǐ lǎogōng zuò shénme gōngzuò?'), ('他是老师。', 'Tā shì lǎoshī.'), 'D', 'A: Chồng chị làm nghề gì? — B: Anh ấy là giáo viên.'),
    N3('n3-3', ('他们是谁？', 'Tāmen shì shéi?'), ('他们是我爷爷、奶奶。', 'Tāmen shì wǒ yéye, nǎinai.'), 'A', 'A: Họ là ai? — B: Họ là ông bà nội của tôi.')],
    anh=[T('A', 'b4-ong-ba', 'Hai ông bà'), T('B', 'b4-be-gai', 'Một bé gái'), T('C', 'b4-dong-nghiep', 'Hai người ở văn phòng'), T('D', 'b4-thay-giao', 'Một thầy giáo đứng trên lớp')]),
  phan(P_N4, 'nghe', [
    N4('n4-1', ('我有两个哥哥，没有姐姐。', 'Wǒ yǒu liǎng ge gēge, méi·yǒu jiějie.'), ('他有几个哥哥？', 'Tā yǒu jǐ ge gēge?'),
       [L('A', '一个', 'yí ge'), L('B', '两个', 'liǎng ge'), L('C', '三个', 'sān ge')], 'B', 'Tôi có hai anh trai, không có chị gái. — Hỏi: Anh ấy có mấy anh trai?'),
    N4('n4-2', ('我有一个儿子和一个女儿。', 'Wǒ yǒu yí ge érzi hé yí ge nǚ\'ér.'), ('他有几个孩子？', 'Tā yǒu jǐ ge háizi?'),
       [L('A', '一个', 'yí ge'), L('B', '两个', 'liǎng ge'), L('C', '三个', 'sān ge')], 'B', 'Tôi có một con trai và một con gái. — Hỏi: Anh ấy có mấy đứa con?'),
    N4('n4-3', ('我爷爷今年八十岁，奶奶七十八岁。', 'Wǒ yéye jīnnián bāshí suì, nǎinai qīshíbā suì.'), ('他奶奶今年多大年纪？', 'Tā nǎinai jīnnián duō dà niánjì?'),
       [L('A', '七十八岁', 'qīshíbā suì'), L('B', '八十岁', 'bāshí suì'), L('C', '十八岁', 'shíbā suì')], 'A', 'Ông tôi năm nay 80 tuổi, bà 78 tuổi. — Hỏi: Bà anh ấy năm nay bao nhiêu tuổi?')])],
 5: [
  phan(P_N1, 'nghe', [
    N1('n1-1', '面包', 'miànbāo', [T('A', 'b5-mi', 'Một bát mì'), T('B', 'b5-banh-mi', 'Bánh mì'), T('C', 'b5-goi-sui-cao', 'Gói sủi cảo')], 'B', 'bánh mì'),
    N1('n1-2', '新电脑', 'xīn diànnǎo', [T('A', 'b5-sinh-nhat', 'Bánh sinh nhật'), T('B', 'b5-banh-bao', 'Bánh bao'), T('C', 'b5-may-tinh', 'Máy tính xách tay')], 'C', 'máy tính mới'),
    N1('n1-3', '做饭', 'zuò fàn', [T('A', 'b5-nau-an', 'Nấu ăn trong bếp'), T('B', 'b5-nghi-ngoi', 'Nằm nghỉ trên sofa'), T('C', 'b4-dong-nghiep', 'Làm việc ở văn phòng')], 'A', 'nấu cơm')]),
  phan(P_N2, 'nghe', [
    N2('n2-1', '今天几号？', 'Jīntiān jǐ hào?', [L('A', '星期三', 'Xīngqīsān'), L('B', '十五号', 'shíwǔ hào'), L('C', '三个', 'sān ge')], 'B', 'Hôm nay ngày mấy?'),
    N2('n2-2', '你会做饭吗？', 'Nǐ huì zuò fàn ma?', [L('A', '会，我会做饺子。', 'Huì, wǒ huì zuò jiǎozi.'), L('B', '我很喜欢。', 'Wǒ hěn xǐhuan.'), L('C', '今天是我的生日。', 'Jīntiān shì wǒ de shēngrì.')], 'A', 'Bạn có biết nấu cơm không?'),
    N2('n2-3', '明天星期几？', 'Míngtiān xīngqī jǐ?', [L('A', '星期五', 'Xīngqīwǔ'), L('B', '五月', 'wǔ yuè'), L('C', '五个', 'wǔ ge')], 'A', 'Ngày mai thứ mấy?')]),
  phan(P_N3, 'tranh', [
    N3('n3-1', ('这是你的新电脑吗？', 'Zhè shì nǐ de xīn diànnǎo ma?'), ('对，是新的。', 'Duì, shì xīn de.'), 'C', 'A: Đây là máy tính mới của bạn à? — B: Đúng, máy mới.'),
    N3('n3-2', ('今天你上班吗？', 'Jīntiān nǐ shàng bān ma?'), ('不上班，我今天休息。', 'Bú shàng bān, wǒ jīntiān xiūxi.'), 'A', 'A: Hôm nay bạn có đi làm không? — B: Không, hôm nay tôi nghỉ.'),
    N3('n3-3', ('这些包子真好吃！', 'Zhèxiē bāozi zhēn hǎochī!'), ('是我做的。', 'Shì wǒ zuò de.'), 'D', 'A: Mấy cái bánh bao này ngon thật! — B: Tôi làm đấy.')],
    anh=[T('A', 'b5-nghi-ngoi', 'Nằm nghỉ trên sofa'), T('B', 'b5-sinh-nhat', 'Bánh sinh nhật'), T('C', 'b5-may-tinh', 'Máy tính xách tay'), T('D', 'b5-banh-bao', 'Bánh bao')]),
  phan(P_N4, 'nghe', [
    N4('n4-1', ('今天是十月一号，星期三。', 'Jīntiān shì shí yuè yī hào, Xīngqīsān.'), ('今天星期几？', 'Jīntiān xīngqī jǐ?'),
       [L('A', '星期一', 'Xīngqīyī'), L('B', '星期三', 'Xīngqīsān'), L('C', '星期天', 'Xīngqītiān')], 'B', 'Hôm nay là ngày 1 tháng 10, thứ Tư. — Hỏi: Hôm nay thứ mấy?'),
    N4('n4-2', ('我妈妈会做面条儿，不会做饺子。', 'Wǒ māma huì zuò miàntiáor, bú huì zuò jiǎozi.'), ('他妈妈会做什么？', 'Tā māma huì zuò shénme?'),
       [L('A', '饺子', 'jiǎozi'), L('B', '面包', 'miànbāo'), L('C', '面条儿', 'miàntiáor')], 'C', 'Mẹ tôi biết làm mì, không biết làm sủi cảo. — Hỏi: Mẹ anh ấy biết làm gì?'),
    N4('n4-3', ('昨天是我的生日，我很高兴。', 'Zuótiān shì wǒ de shēngrì, wǒ hěn gāoxìng.'), ('他的生日是哪天？', 'Tā de shēngrì shì nǎ tiān?'),
       [L('A', '今天', 'jīntiān'), L('B', '昨天', 'zuótiān'), L('C', '明天', 'míngtiān')], 'B', 'Hôm qua là sinh nhật tôi, tôi rất vui. — Hỏi: Sinh nhật anh ấy là hôm nào?')])]}
# ---------------- Bài 6–7: soạn 11/11/2026 (chỉ làm Sách bài tập; chờ ảnh Unsplash + thu giọng) ----------------
BAI += [
 {'bai': 6, 'ten': '你的手机号是多少？', 'tenViet': 'Số điện thoại di động của bạn là bao nhiêu?', 'phienBan': '2026-11-11a', 'phan': [
  phan(P_AT, 'at', [('shou3', ['shou4', 'sou3', 'zhou3']), ('ji1', ['qi1', 'ji2', 'xi1']), ('hao4', ['hou4', 'gao4', 'hao3']), ('mai3', ['mei3', 'man3', 'mai4']),
                    ('wan3', ['wang3', 'wen3', 'wan4']), ('che1', ['zhe1', 'che2', 'ce1']), ('zou3', ['zhou3', 'zuo3', 'zou4']), ('qi2', ['ji2', 'qi4', 'xi2']),
                    ('chao1', ['zhao1', 'cao1', 'chao2']), ('xiang3', ['xiang4', 'jiang3', 'xiong3'])]),
  phan(P_D1, 'doc-tranh', [
    C('d1-1', '他骑自行车去上班。', 'Tā qí zìxíngchē qù shàng bān.', 'A', ''),
    C('d1-2', '我给妈妈打电话。', 'Wǒ gěi māma dǎ diànhuà.', 'B', ''),
    C('d1-3', '我很想喝奶茶。', 'Wǒ hěn xiǎng hē nǎichá.', 'C', ''),
    C('d1-4', '他们坐出租车去饭店。', 'Tāmen zuò chūzūchē qù fàndiàn.', 'D', ''),
    C('d1-5', '我想去超市买东西。', 'Wǒ xiǎng qù chāoshì mǎi dōngxi.', 'E', '')],
    anh=[{'k': 'A', 'src': A + 'b6-xe-dap.webp', 'alt': 'Xe đạp'}, {'k': 'B', 'src': A + 'b6-dien-thoai.webp', 'alt': 'Người đang gọi điện thoại'},
         {'k': 'C', 'src': A + 'b6-tra-sua.webp', 'alt': 'Ly trà sữa'}, {'k': 'D', 'src': A + 'b6-taxi.webp', 'alt': 'Xe taxi'},
         {'k': 'E', 'src': A + 'b6-sieu-thi.webp', 'alt': 'Người đẩy xe trong siêu thị'}, {'k': 'F', 'src': A + 'b5-banh-bao.webp', 'alt': 'Bánh bao'}]),
  phan(P_D2, 'doc-ghep', [
    C('d2-1', '你的手机号码是多少？', 'Nǐ de shǒujī hàomǎ shì duōshao?', 'A', ''),
    C('d2-2', '你想吃什么？', 'Nǐ xiǎng chī shénme?', 'B', ''),
    C('d2-3', '你怎么去超市？', 'Nǐ zěnme qù chāoshì?', 'C', ''),
    C('d2-4', '你给谁打电话？', 'Nǐ gěi shéi dǎ diànhuà?', 'D', ''),
    C('d2-5', '这家饭店的米饭好吃吗？', 'Zhè jiā fàndiàn de mǐfàn hǎochī ma?', 'F', '')],
    luaChon=[L('A', '我的手机号码是一三八〇五九六四二三八。', 'Wǒ de shǒujī hàomǎ shì yāo sān bā líng wǔ jiǔ liù sì èr sān bā.'), L('B', '我想吃包子。', 'Wǒ xiǎng chī bāozi.'),
             L('C', '我坐公共汽车去。', 'Wǒ zuò gōnggòng qìchē qù.'), L('D', '我给妈妈打电话。', 'Wǒ gěi māma dǎ diànhuà.'),
             L('E', '我明天去商店。', 'Wǒ míngtiān qù shāngdiàn.'), L('F', '非常好吃！', 'Fēicháng hǎochī!')]),
  phan(P_D3, 'doc-dien', [
    C('d3-1', '我（　）去超市买东西。', 'Wǒ (　) qù chāoshì mǎi dōngxi.', 'A', ''),
    C('d3-2', '他（　）我打电话。', 'Tā (　) wǒ dǎ diànhuà.', 'B', ''),
    C('d3-3', '我有一（　）自行车。', 'Wǒ yǒu yí (　) zìxíngchē.', 'C', ''),
    C('d3-4', '这个包子（　）好吃！', 'Zhè ge bāozi (　) hǎochī!', 'D', ''),
    C('d3-5', '你想买哪（　）东西？', 'Nǐ xiǎng mǎi nǎ (　) dōngxi?', 'E', '')],
    luaChon=[L('A', '想', 'xiǎng'), L('B', '给', 'gěi'), L('C', '辆', 'liàng'), L('D', '非常', 'fēicháng'), L('E', '些', 'xiē'), L('F', '碗', 'wǎn')]),
  phan(P_D4, 'doc-hoi', [
    C('d4-1', '我早饭吃包子，午饭吃米饭，晚饭吃面条儿。', 'Wǒ zǎofàn chī bāozi, wǔfàn chī mǐfàn, wǎnfàn chī miàntiáor.', 'C', '',
      hoi={'han': '他晚饭吃：', 'py': 'Tā wǎnfàn chī:'}, pa=[L('A', '包子', 'bāozi'), L('B', '米饭', 'mǐfàn'), L('C', '面条儿', 'miàntiáor')]),
    C('d4-2', '我不坐出租车，我骑自行车去商店。', 'Wǒ bú zuò chūzūchē, wǒ qí zìxíngchē qù shāngdiàn.', 'B', '',
      hoi={'han': '他怎么去商店？', 'py': 'Tā zěnme qù shāngdiàn?'}, pa=[L('A', '坐出租车', 'zuò chūzūchē'), L('B', '骑自行车', 'qí zìxíngchē'), L('C', '坐地铁', 'zuò dìtiě')]),
    C('d4-3', '我没有妈妈的手机号，我给爸爸打电话。', 'Wǒ méi·yǒu māma de shǒujī hào, wǒ gěi bàba dǎ diànhuà.', 'B', '',
      hoi={'han': '他给谁打电话？', 'py': 'Tā gěi shéi dǎ diànhuà?'}, pa=[L('A', '妈妈', 'māma'), L('B', '爸爸', 'bàba'), L('C', '哥哥', 'gēge')]),
    C('d4-4', '这家商店卖牛奶、茶和米饭，不卖包子。', 'Zhè jiā shāngdiàn mài niúnǎi, chá hé mǐfàn, bú mài bāozi.', 'C', '',
      hoi={'han': '这家商店不卖：', 'py': 'Zhè jiā shāngdiàn bú mài:'}, pa=[L('A', '牛奶', 'niúnǎi'), L('B', '茶', 'chá'), L('C', '包子', 'bāozi')])])]},
 {'bai': 7, 'ten': '我晚上六点半下班', 'tenViet': 'Em tan làm lúc 6 rưỡi tối', 'phienBan': '2026-11-11a', 'phan': [
  phan(P_AT, 'at', [('dian3', ['dian4', 'tian3', 'diao3']), ('ban4', ['pan4', 'bang4', 'ban3']), ('yuan4', ['yuan2', 'yun4', 'yan4']), ('hou4', ['hou3', 'gou4', 'huo4']),
                    ('bei1', ['pei1', 'bi1', 'bei3']), ('jian1', ['qian1', 'jin1', 'jian3']), ('ke4', ['ge4', 'ke3', 'he4']), ('cha4', ['chai4', 'zha4', 'cha2']),
                    ('qian2', ['jian2', 'qin2', 'qian3']), ('xiao4', ['xiao3', 'qiao4', 'xue4'])]),
  phan(P_D1, 'doc-tranh', [
    C('d1-1', '我在医院看病。', 'Wǒ zài yīyuàn kàn bìng.', 'A', ''),
    C('d1-2', '现在是十二点半。', 'Xiànzài shì shí\'èr diǎn bàn.', 'B', ''),
    C('d1-3', '我们今天晚上去看电影。', 'Wǒmen jīntiān wǎnshang qù kàn diànyǐng.', 'C', ''),
    C('d1-4', '我在家看书。', 'Wǒ zài jiā kàn shū.', 'D', ''),
    C('d1-5', '我想喝一杯茶。', 'Wǒ xiǎng hē yì bēi chá.', 'E', '')],
    anh=[{'k': 'A', 'src': A + 'b7-benh-vien.webp', 'alt': 'Bệnh viện'}, {'k': 'B', 'src': A + 'b7-dong-ho.webp', 'alt': 'Đồng hồ'},
         {'k': 'C', 'src': A + 'b7-xem-phim.webp', 'alt': 'Xem phim ở rạp'}, {'k': 'D', 'src': A + 'b7-sach.webp', 'alt': 'Sách'},
         {'k': 'E', 'src': A + 'b7-ly-tra.webp', 'alt': 'Một tách trà'}, {'k': 'F', 'src': A + 'b7-truong.webp', 'alt': 'Trường học'}]),
  phan(P_D2, 'doc-ghep', [
    C('d2-1', '现在几点？', 'Xiànzài jǐ diǎn?', 'A', ''),
    C('d2-2', '你几点上课？', 'Nǐ jǐ diǎn shàng kè?', 'B', ''),
    C('d2-3', '你在哪儿看书？', 'Nǐ zài nǎr kàn shū?', 'C', ''),
    C('d2-4', '你想看电影吗？', 'Nǐ xiǎng kàn diànyǐng ma?', 'D', ''),
    C('d2-5', '你在哪儿工作？', 'Nǐ zài nǎr gōngzuò?', 'E', '')],
    luaChon=[L('A', '现在九点一刻。', 'Xiànzài jiǔ diǎn yí kè.'), L('B', '我八点上课。', 'Wǒ bā diǎn shàng kè.'), L('C', '我在家看书。', 'Wǒ zài jiā kàn shū.'),
             L('D', '好，我们下午去吧。', 'Hǎo, wǒmen xiàwǔ qù ba.'), L('E', '我在医院工作。', 'Wǒ zài yīyuàn gōngzuò.'), L('F', '差十分十点。', 'Chà shí fēn shí diǎn.')]),
  phan(P_D3, 'doc-dien', [
    C('d3-1', '现在八（　）。', 'Xiànzài bā (　).', 'A', ''),
    C('d3-2', '我们去看电影（　）！', 'Wǒmen qù kàn diànyǐng (　)!', 'B', ''),
    C('d3-3', '他（　）学校学习。', 'Tā (　) xuéxiào xuéxí.', 'C', ''),
    C('d3-4', '我想喝一（　）茶。', 'Wǒ xiǎng hē yì (　) chá.', 'D', ''),
    C('d3-5', '现在六点（　），我们去吃饭吧。', 'Xiànzài liù diǎn (　), wǒmen qù chī fàn ba.', 'E', '')],
    luaChon=[L('A', '点', 'diǎn'), L('B', '吧', 'ba'), L('C', '在', 'zài'), L('D', '杯', 'bēi'), L('E', '半', 'bàn'), L('F', '差', 'chà')]),
  phan(P_D4, 'doc-hoi', [
    C('d4-1', '现在是下午三点，我四点下课。', 'Xiànzài shì xiàwǔ sān diǎn, wǒ sì diǎn xià kè.', 'B', '',
      hoi={'han': '他几点下课？', 'py': 'Tā jǐ diǎn xià kè?'}, pa=[L('A', '三点', 'sān diǎn'), L('B', '四点', 'sì diǎn'), L('C', '五点', 'wǔ diǎn')]),
    C('d4-2', '我在家学习，晚上看电影。', 'Wǒ zài jiā xuéxí, wǎnshang kàn diànyǐng.', 'C', '',
      hoi={'han': '他在哪儿学习？', 'py': 'Tā zài nǎr xuéxí?'}, pa=[L('A', '学校', 'xuéxiào'), L('B', '医院', 'yīyuàn'), L('C', '家', 'jiā')]),
    C('d4-3', '我上午有课，下午去医院看病。', 'Wǒ shàngwǔ yǒu kè, xiàwǔ qù yīyuàn kàn bìng.', 'B', '',
      hoi={'han': '他下午做什么？', 'py': 'Tā xiàwǔ zuò shénme?'}, pa=[L('A', '上课', 'shàng kè'), L('B', '看病', 'kàn bìng'), L('C', '看电影', 'kàn diànyǐng')]),
    C('d4-4', '我们晚上七点看电影，六点半在电影院见。', 'Wǒmen wǎnshang qī diǎn kàn diànyǐng, liù diǎn bàn zài diànyǐngyuàn jiàn.', 'B', '',
      hoi={'han': '他们几点在电影院见？', 'py': 'Tāmen jǐ diǎn zài diànyǐngyuàn jiàn?'}, pa=[L('A', '六点', 'liù diǎn'), L('B', '六点半', 'liù diǎn bàn'), L('C', '七点', 'qī diǎn')])])]},
]

NGHE[6] = [
  phan(P_N1, 'nghe', [
    N1('n1-1', '出租车', 'chūzūchē', [T('A', 'b6-taxi', 'Xe taxi'), T('B', 'b6-xe-dap', 'Xe đạp'), T('C', 'b6-tau-dien', 'Tàu điện ngầm')], 'A', ''),
    N1('n1-2', '一碗米饭', 'yì wǎn mǐfàn', [T('A', 'b6-com', 'Một bát cơm'), T('B', 'b6-tra-sua', 'Ly trà sữa'), T('C', 'b6-sieu-thi', 'Siêu thị')], 'A', ''),
    N1('n1-3', '奶茶', 'nǎichá', [T('A', 'b6-com', 'Một bát cơm'), T('B', 'b6-tra-sua', 'Ly trà sữa'), T('C', 'b6-dien-thoai', 'Điện thoại')], 'B', '')]),
  phan(P_N2, 'nghe', [
    N2('n2-1', '你怎么去超市？', 'Nǐ zěnme qù chāoshì?', [L('A', '我想买牛奶。', 'Wǒ xiǎng mǎi niúnǎi.'), L('B', '我坐地铁去。', 'Wǒ zuò dìtiě qù.'), L('C', '这家超市很大。', 'Zhè jiā chāoshì hěn dà.')], 'B', ''),
    N2('n2-2', '你想买什么？', 'Nǐ xiǎng mǎi shénme?', [L('A', '我想买牛奶。', 'Wǒ xiǎng mǎi niúnǎi.'), L('B', '我坐出租车去。', 'Wǒ zuò chūzūchē qù.'), L('C', '这家商店很大。', 'Zhè jiā shāngdiàn hěn dà.')], 'A', ''),
    N2('n2-3', '你给谁打电话？', 'Nǐ gěi shéi dǎ diànhuà?', [L('A', '我的手机很新。', 'Wǒ de shǒujī hěn xīn.'), L('B', '明天去商店。', 'Míngtiān qù shāngdiàn.'), L('C', '我给妈妈打电话。', 'Wǒ gěi māma dǎ diànhuà.')], 'C', '')]),
  phan(P_N3, 'tranh', [
    N3('n3-1', ('你想吃米饭吗？', 'Nǐ xiǎng chī mǐfàn ma?'), ('不想，我想吃包子。', 'Bù xiǎng, wǒ xiǎng chī bāozi.'), 'B', ''),
    N3('n3-2', ('你怎么去上班？', 'Nǐ zěnme qù shàng bān?'), ('我骑自行车去。', 'Wǒ qí zìxíngchē qù.'), 'A', ''),
    N3('n3-3', ('你喝茶吗？', 'Nǐ hē chá ma?'), ('我想喝奶茶。', 'Wǒ xiǎng hē nǎichá.'), 'C', '')],
    anh=[T('A', 'b6-xe-dap', 'Xe đạp'), T('B', 'b5-banh-bao', 'Bánh bao'), T('C', 'b6-tra-sua', 'Ly trà sữa'), T('D', 'b6-dien-thoai', 'Điện thoại')]),
  phan(P_N4, 'nghe', [
    N4('n4-1', ('我明天去超市买东西，我想买牛奶。', 'Wǒ míngtiān qù chāoshì mǎi dōngxi, wǒ xiǎng mǎi niúnǎi.'), ('他明天去哪儿？', 'Tā míngtiān qù nǎr?'),
       [L('A', '超市', 'chāoshì'), L('B', '饭店', 'fàndiàn'), L('C', '商店', 'shāngdiàn')], 'A', ''),
    N4('n4-2', ('我坐公共汽车去，不坐出租车。', 'Wǒ zuò gōnggòng qìchē qù, bú zuò chūzūchē.'), ('他怎么去？', 'Tā zěnme qù?'),
       [L('A', '坐公共汽车', 'zuò gōnggòng qìchē'), L('B', '坐出租车', 'zuò chūzūchē'), L('C', '骑自行车', 'qí zìxíngchē')], 'A', ''),
    N4('n4-3', ('我早饭吃包子，午饭吃米饭。', 'Wǒ zǎofàn chī bāozi, wǔfàn chī mǐfàn.'), ('他午饭吃什么？', 'Tā wǔfàn chī shénme?'),
       [L('A', '包子', 'bāozi'), L('B', '米饭', 'mǐfàn'), L('C', '面条儿', 'miàntiáor')], 'B', '')])]
NGHE[7] = [
  phan(P_N1, 'nghe', [
    N1('n1-1', '看电影', 'kàn diànyǐng', [T('A', 'b7-xem-phim', 'Xem phim ở rạp'), T('B', 'b7-benh-vien', 'Bệnh viện'), T('C', 'b7-dong-ho', 'Đồng hồ')], 'A', ''),
    N1('n1-2', '一杯茶', 'yì bēi chá', [T('A', 'b7-ly-tra', 'Một tách trà'), T('B', 'b7-sach', 'Sách'), T('C', 'b7-truong', 'Trường học')], 'A', ''),
    N1('n1-3', '去医院', 'qù yīyuàn', [T('A', 'b7-xem-phim', 'Xem phim ở rạp'), T('B', 'b7-benh-vien', 'Bệnh viện'), T('C', 'b7-truong', 'Trường học')], 'B', '')]),
  phan(P_N2, 'nghe', [
    N2('n2-1', '现在几点？', 'Xiànzài jǐ diǎn?', [L('A', '明天下午。', 'Míngtiān xiàwǔ.'), L('B', '现在八点半。', 'Xiànzài bā diǎn bàn.'), L('C', '我在家。', 'Wǒ zài jiā.')], 'B', ''),
    N2('n2-2', '你几点下班？', 'Nǐ jǐ diǎn xià bān?', [L('A', '我六点下班。', 'Wǒ liù diǎn xià bān.'), L('B', '我在医院。', 'Wǒ zài yīyuàn.'), L('C', '我想看电影。', 'Wǒ xiǎng kàn diànyǐng.')], 'A', ''),
    N2('n2-3', '你在哪儿学习？', 'Nǐ zài nǎr xuéxí?', [L('A', '我学习汉语。', 'Wǒ xuéxí Hànyǔ.'), L('B', '我八点上课。', 'Wǒ bā diǎn shàng kè.'), L('C', '我在学校学习。', 'Wǒ zài xuéxiào xuéxí.')], 'C', '')]),
  phan(P_N3, 'tranh', [
    N3('n3-1', ('你看书吗？', 'Nǐ kàn shū ma?'), ('对，我很喜欢看书。', 'Duì, wǒ hěn xǐhuan kàn shū.'), 'A', ''),
    N3('n3-2', ('你去哪儿？', 'Nǐ qù nǎr?'), ('我去医院看病。', 'Wǒ qù yīyuàn kàn bìng.'), 'B', ''),
    N3('n3-3', ('现在几点了？', 'Xiànzài jǐ diǎn le?'), ('差五分八点。', 'Chà wǔ fēn bā diǎn.'), 'C', '')],
    anh=[T('A', 'b7-sach', 'Sách'), T('B', 'b7-benh-vien', 'Bệnh viện'), T('C', 'b7-dong-ho', 'Đồng hồ'), T('D', 'b7-xem-phim', 'Xem phim ở rạp')]),
  phan(P_N4, 'nghe', [
    N4('n4-1', ('我早上七点半上班，晚上六点下班。', 'Wǒ zǎoshang qī diǎn bàn shàng bān, wǎnshang liù diǎn xià bān.'), ('他几点上班？', 'Tā jǐ diǎn shàng bān?'),
       [L('A', '七点半', 'qī diǎn bàn'), L('B', '六点半', 'liù diǎn bàn'), L('C', '八点', 'bā diǎn')], 'A', ''),
    N4('n4-2', ('今天下午我有两节课，晚上我去看电影。', 'Jīntiān xiàwǔ wǒ yǒu liǎng jié kè, wǎnshang wǒ qù kàn diànyǐng.'), ('他晚上做什么？', 'Tā wǎnshang zuò shénme?'),
       [L('A', '上课', 'shàng kè'), L('B', '看电影', 'kàn diànyǐng'), L('C', '看书', 'kàn shū')], 'B', ''),
    N4('n4-3', ('我明天上午在医院，下午在家。', 'Wǒ míngtiān shàngwǔ zài yīyuàn, xiàwǔ zài jiā.'), ('他下午在哪儿？', 'Tā xiàwǔ zài nǎr?'),
       [L('A', '医院', 'yīyuàn'), L('B', '学校', 'xuéxiào'), L('C', '家', 'jiā')], 'C', '')])]

# ---------------- Bài 8–9: soạn 24/11/2026 (đoạn đọc thêm 小明 / 小南 dùng làm dạng Đọc câu, chọn đáp án) ----------------
BAI += [
 {'bai': 8, 'ten': '我爸爸也在医院工作', 'tenViet': 'Bố em cũng làm việc ở bệnh viện', 'phienBan': '2026-11-24a', 'phan': [
  phan(P_AT, 'at', [('fang2', ['fang1', 'fan2', 'fang3']), ('zhuo1', ['zhuo2', 'zhou1', 'zhuo4']), ('piao4', ['piao2', 'pian4', 'biao4']), ('ban4', ['ban1', 'ban3', 'pan4']),
                    ('neng2', ['neng3', 'nen2', 'leng2']), ('zhang1', ['zhang3', 'zhan1', 'chang1']), ('suo3', ['suo1', 'shuo3', 'sou3']), ('dao4', ['dao3', 'tao4', 'dou4']),
                    ('mao1', ['mao2', 'miao1', 'mou1']), ('zhi1', ['zhi2', 'zi1', 'chi1'])]),
  phan(P_D1, 'doc-tranh', [
    C('d1-1', '我家有一只小猫。', 'Wǒ jiā yǒu yì zhī xiǎo māo.', 'A', ''),
    C('d1-2', '房间里有一张桌子。', 'Fángjiān li yǒu yì zhāng zhuōzi.', 'B', ''),
    C('d1-3', '我爸爸是医生。', 'Wǒ bàba shì yīshēng.', 'C', ''),
    C('d1-4', '他在大医院工作。', 'Tā zài dà yīyuàn gōngzuò.', 'D', ''),
    C('d1-5', '我午饭吃米饭。', 'Wǒ wǔfàn chī mǐfàn.', 'E', '')],
    anh=[{'k': 'A', 'src': A + 'b8-meo.webp', 'alt': 'Một con mèo nhỏ'}, {'k': 'B', 'src': A + 'b8-ban.webp', 'alt': 'Một cái bàn'},
         {'k': 'C', 'src': A + 'b8-bac-si.webp', 'alt': 'Bác sĩ với ống nghe'}, {'k': 'D', 'src': A + 'b7-benh-vien.webp', 'alt': 'Bệnh viện'},
         {'k': 'E', 'src': A + 'b6-com.webp', 'alt': 'Một bát cơm'}, {'k': 'F', 'src': A + 'b8-hieu-sach.webp', 'alt': 'Hiệu sách'}]),
  phan(P_D2, 'doc-ghep', [
    C('d2-1', '你的手机在哪儿？', 'Nǐ de shǒujī zài nǎr?', 'A', ''),
    C('d2-2', '你爸爸在哪儿工作？', 'Nǐ bàba zài nǎr gōngzuò?', 'B', ''),
    C('d2-3', '你下午能到学校吗？', 'Nǐ xiàwǔ néng dào xuéxiào ma?', 'C', ''),
    C('d2-4', '你看见我的小猫了吗？', 'Nǐ kànjiàn wǒ de xiǎo māo le ma?', 'D', ''),
    C('d2-5', '你们的房间漂亮吗？', 'Nǐmen de fángjiān piàoliang ma?', 'E', '')],
    luaChon=[L('A', '在桌子上。', 'Zài zhuōzi shang.'), L('B', '他在医院工作。', 'Tā zài yīyuàn gōngzuò.'), L('C', '能，两点到。', 'Néng, liǎng diǎn dào.'),
             L('D', '没看见。', 'Méi kànjiàn.'), L('E', '很漂亮！', 'Hěn piàoliang!'), L('F', '我们在书店前见吧。', 'Wǒmen zài shūdiàn qián jiàn ba.')]),
  phan(P_D3, 'doc-dien', [
    C('d3-1', '我家有一（　）小猫。', 'Wǒ jiā yǒu yì (　) xiǎo māo.', 'A', ''),
    C('d3-2', '房间里有一（　）桌子。', 'Fángjiān li yǒu yì (　) zhuōzi.', 'B', ''),
    C('d3-3', '现在六点，爸爸还（　）下班呢。', 'Xiànzài liù diǎn, bàba hái (　) xià bān ne.', 'C', ''),
    C('d3-4', '明天上午我（　）去学校。', 'Míngtiān shàngwǔ wǒ (　) qù xuéxiào.', 'D', ''),
    C('d3-5', '他在大医院（　）。', 'Tā zài dà yīyuàn (　).', 'E', '')],
    luaChon=[L('A', '只', 'zhī'), L('B', '张', 'zhāng'), L('C', '没', 'méi'), L('D', '能', 'néng'), L('E', '工作', 'gōngzuò'), L('F', '所', 'suǒ')]),
  phan(P_D4, 'doc-hoi', [
    C('d4-1', '我的房间不大，很漂亮。房间里有一张桌子，桌子下是我家的小猫。', 'Wǒ de fángjiān bú dà, hěn piàoliang. Fángjiān li yǒu yì zhāng zhuōzi, zhuōzi xià shì wǒ jiā de xiǎo māo.', 'B', '',
      hoi={'han': '小猫在哪儿？', 'py': 'Xiǎo māo zài nǎr?'}, pa=[L('A', '桌子上', 'zhuōzi shang'), L('B', '桌子下', 'zhuōzi xià'), L('C', '房间外', 'fángjiān wài')]),
    C('d4-2', '我爸爸是医生，在大医院工作。病人很多，今天他没休息。', 'Wǒ bàba shì yīshēng, zài dà yīyuàn gōngzuò. Bìngrén hěn duō, jīntiān tā méi xiūxi.', 'B', '',
      hoi={'han': '爸爸今天：', 'py': 'Bàba jīntiān:'}, pa=[L('A', '休息', 'xiūxi'), L('B', '工作', 'gōngzuò'), L('C', '在家', 'zài jiā')]),
    C('d4-3', '我妈妈在学校工作，她是老师。我在学校吃午饭。', 'Wǒ māma zài xuéxiào gōngzuò, tā shì lǎoshī. Wǒ zài xuéxiào chī wǔfàn.', 'A', '',
      hoi={'han': '妈妈在哪儿工作？', 'py': 'Māma zài nǎr gōngzuò?'}, pa=[L('A', '学校', 'xuéxiào'), L('B', '医院', 'yīyuàn'), L('C', '书店', 'shūdiàn')]),
    C('d4-4', '我们家晚上在家吃饭，我和爸爸妈妈一起吃。', 'Wǒmen jiā wǎnshang zài jiā chī fàn, wǒ hé bàba māma yìqǐ chī.', 'B', '',
      hoi={'han': '他晚上在哪儿吃饭？', 'py': 'Tā wǎnshang zài nǎr chī fàn?'}, pa=[L('A', '学校', 'xuéxiào'), L('B', '家', 'jiā'), L('C', '饭店', 'fàndiàn')])])]},
 {'bai': 9, 'ten': '我明天上午在学校学习', 'tenViet': 'Sáng mai mình học ở trường', 'phienBan': '2026-11-24a', 'phan': [
  phan(P_AT, 'at', [('yi3', ['yi4', 'yu3', 'ye3']), ('chang4', ['chang2', 'zhang4', 'cang4']), ('ge1', ['ge2', 'ke1', 'he1']), ('wan2', ['wan3', 'wang2', 'wen2']),
                    ('zuo3', ['zuo4', 'zu3', 'zuo2']), ('you4', ['you3', 'yu4', 'yao4']), ('shou3', ['shou4', 'sou3', 'zhou3']), ('ba3', ['ba4', 'pa3', 'bo3']),
                    ('ben3', ['ben4', 'pen3', 'beng3']), ('du2', ['du3', 'tu2', 'dou2'])]),
  phan(P_D1, 'doc-tranh', [
    C('d1-1', '这把椅子很新。', 'Zhè bǎ yǐzi hěn xīn.', 'A', ''),
    C('d1-2', '他在家看电视。', 'Tā zài jiā kàn diànshì.', 'B', ''),
    C('d1-3', '我家有一只小狗。', 'Wǒ jiā yǒu yì zhī xiǎo gǒu.', 'C', ''),
    C('d1-4', '我们去外边唱歌。', 'Wǒmen qù wàibian chàng gē.', 'D', ''),
    C('d1-5', '我喜欢在家读书。', 'Wǒ xǐhuan zài jiā dú shū.', 'E', '')],
    anh=[{'k': 'A', 'src': A + 'b9-ghe.webp', 'alt': 'Một cái ghế'}, {'k': 'B', 'src': A + 'b9-tv.webp', 'alt': 'Cái ti vi'},
         {'k': 'C', 'src': A + 'b9-cho.webp', 'alt': 'Một chú chó con'}, {'k': 'D', 'src': A + 'b9-hat.webp', 'alt': 'Micro hát'},
         {'k': 'E', 'src': A + 'b7-sach.webp', 'alt': 'Sách'}, {'k': 'F', 'src': A + 'b8-hieu-sach.webp', 'alt': 'Hiệu sách'}]),
  phan(P_D2, 'doc-ghep', [
    C('d2-1', '学校后边是什么？', 'Xuéxiào hòubian shì shénme?', 'A', ''),
    C('d2-2', '你喜欢哪本书？', 'Nǐ xǐhuan nǎ běn shū?', 'B', ''),
    C('d2-3', '你和谁去外边玩？', 'Nǐ hé shéi qù wàibian wán?', 'C', ''),
    C('d2-4', '你明天上午在哪儿学习？', 'Nǐ míngtiān shàngwǔ zài nǎr xuéxí?', 'D', ''),
    C('d2-5', '她唱歌好听吗？', 'Tā chàng gē hǎotīng ma?', 'E', '')],
    luaChon=[L('A', '是医院。', 'Shì yīyuàn.'), L('B', '我喜欢这本。', 'Wǒ xǐhuan zhè běn.'), L('C', '我和朋友去。', 'Wǒ hé péngyou qù.'),
             L('D', '我在学校学习。', 'Wǒ zài xuéxiào xuéxí.'), L('E', '非常好听！', 'Fēicháng hǎotīng!'), L('F', '我家在那边。', 'Wǒ jiā zài nàbian.')]),
  phan(P_D3, 'doc-dien', [
    C('d3-1', '学校前边有一（　）超市。', 'Xuéxiào qiánbian yǒu yì (　) chāoshì.', 'A', ''),
    C('d3-2', '我有两（　）中文书。', 'Wǒ yǒu liǎng (　) Zhōngwén shū.', 'B', ''),
    C('d3-3', '房间里有一（　）椅子。', 'Fángjiān li yǒu yì (　) yǐzi.', 'C', ''),
    C('d3-4', '这（　）歌很好听。', 'Zhè (　) gē hěn hǎotīng.', 'D', ''),
    C('d3-5', '我（　）朋友去外边玩。', 'Wǒ (　) péngyou qù wàibian wán.', 'E', '')],
    luaChon=[L('A', '家', 'jiā'), L('B', '本', 'běn'), L('C', '把', 'bǎ'), L('D', '首', 'shǒu'), L('E', '和', 'hé'), L('F', '第', 'dì')]),
  phan(P_D4, 'doc-hoi', [
    C('d4-1', '我家前边有一家超市，后边是学校。', 'Wǒ jiā qiánbian yǒu yì jiā chāoshì, hòubian shì xuéxiào.', 'B', '',
      hoi={'han': '学校在他家的：', 'py': 'Xuéxiào zài tā jiā de:'}, pa=[L('A', '前边', 'qiánbian'), L('B', '后边', 'hòubian'), L('C', '左边', 'zuǒbian')]),
    C('d4-2', '我有两本中文书，第二本很好看，我很喜欢。', 'Wǒ yǒu liǎng běn Zhōngwén shū, dì-èr běn hěn hǎokàn, wǒ hěn xǐhuan.', 'B', '',
      hoi={'han': '哪本书很好看？', 'py': 'Nǎ běn shū hěn hǎokàn?'}, pa=[L('A', '第一本', 'dì-yī běn'), L('B', '第二本', 'dì-èr běn'), L('C', '第三本', 'dì-sān běn')]),
    C('d4-3', '晚上我和朋友们去外边唱歌，他们说我唱歌很好听。', 'Wǎnshang wǒ hé péngyoumen qù wàibian chàng gē, tāmen shuō wǒ chàng gē hěn hǎotīng.', 'C', '',
      hoi={'han': '他晚上做什么？', 'py': 'Tā wǎnshang zuò shénme?'}, pa=[L('A', '看电视', 'kàn diànshì'), L('B', '学习', 'xuéxí'), L('C', '唱歌', 'chàng gē')]),
    C('d4-4', '明天上午我在学校学习，下午在家看电视，和小狗玩。', 'Míngtiān shàngwǔ wǒ zài xuéxiào xuéxí, xiàwǔ zài jiā kàn diànshì, hé xiǎo gǒu wán.', 'B', '',
      hoi={'han': '他明天下午在哪儿？', 'py': 'Tā míngtiān xiàwǔ zài nǎr?'}, pa=[L('A', '学校', 'xuéxiào'), L('B', '家', 'jiā'), L('C', '外边', 'wàibian')])])]},
]
NGHE[8] = [
  phan(P_N1, 'nghe', [
    N1('n1-1', '一只小猫', 'yì zhī xiǎo māo', [T('A', 'b8-meo', 'Một con mèo nhỏ'), T('B', 'b8-ban', 'Một cái bàn'), T('C', 'b8-bac-si', 'Bác sĩ với ống nghe')], 'A', ''),
    N1('n1-2', '一张桌子', 'yì zhāng zhuōzi', [T('A', 'b8-bac-si', 'Bác sĩ với ống nghe'), T('B', 'b8-ban', 'Một cái bàn'), T('C', 'b8-hieu-sach', 'Hiệu sách')], 'B', ''),
    N1('n1-3', '医生', 'yīshēng', [T('A', 'b7-benh-vien', 'Bệnh viện'), T('B', 'b8-bac-si', 'Bác sĩ với ống nghe'), T('C', 'b6-com', 'Một bát cơm')], 'B', '')]),
  phan(P_N2, 'nghe', [
    N2('n2-1', '你的手机在哪儿？', 'Nǐ de shǒujī zài nǎr?', [L('A', '在桌子上。', 'Zài zhuōzi shang.'), L('B', '我很忙。', 'Wǒ hěn máng.'), L('C', '它很漂亮。', 'Tā hěn piàoliang.')], 'A', ''),
    N2('n2-2', '你爸爸在哪儿工作？', 'Nǐ bàba zài nǎr gōngzuò?', [L('A', '我在家吃饭。', 'Wǒ zài jiā chī fàn.'), L('B', '他在医院工作。', 'Tā zài yīyuàn gōngzuò.'), L('C', '我有两只猫。', 'Wǒ yǒu liǎng zhī māo.')], 'B', ''),
    N2('n2-3', '你家有几个房间？', 'Nǐ jiā yǒu jǐ ge fángjiān?', [L('A', '我家有三个房间。', 'Wǒ jiā yǒu sān ge fángjiān.'), L('B', '我家在学校前面。', 'Wǒ jiā zài xuéxiào qiánmiàn.'), L('C', '我没看见。', 'Wǒ méi kànjiàn.')], 'A', '')]),
  phan(P_N3, 'tranh', [
    N3('n3-1', ('你的小猫漂亮吗？', 'Nǐ de xiǎo māo piàoliang ma?'), ('很漂亮，我很爱它。', 'Hěn piàoliang, wǒ hěn ài tā.'), 'A', ''),
    N3('n3-2', ('你爸爸做什么工作？', 'Nǐ bàba zuò shénme gōngzuò?'), ('他是医生，在大医院工作。', 'Tā shì yīshēng, zài dà yīyuàn gōngzuò.'), 'C', ''),
    N3('n3-3', ('你下午去哪儿？', 'Nǐ xiàwǔ qù nǎr?'), ('我去书店买书。', 'Wǒ qù shūdiàn mǎi shū.'), 'D', '')],
    anh=[T('A', 'b8-meo', 'Một con mèo nhỏ'), T('B', 'b8-ban', 'Một cái bàn'), T('C', 'b8-bac-si', 'Bác sĩ với ống nghe'), T('D', 'b8-hieu-sach', 'Hiệu sách')]),
  phan(P_N4, 'nghe', [
    N4('n4-1', ('我的房间不大，房间里有一张桌子。', 'Wǒ de fángjiān bú dà, fángjiān li yǒu yì zhāng zhuōzi.'), ('房间里有什么？', 'Fángjiān li yǒu shénme?'),
       [L('A', '一张桌子', 'yì zhāng zhuōzi'), L('B', '一只小猫', 'yì zhī xiǎo māo'), L('C', '一本书', 'yì běn shū')], 'A', ''),
    N4('n4-2', ('我爸爸是医生，他在大医院工作。', 'Wǒ bàba shì yīshēng, tā zài dà yīyuàn gōngzuò.'), ('他爸爸在哪儿工作？', 'Tā bàba zài nǎr gōngzuò?'),
       [L('A', '学校', 'xuéxiào'), L('B', '大医院', 'dà yīyuàn'), L('C', '书店', 'shūdiàn')], 'B', ''),
    N4('n4-3', ('我下午两点能到学校，不能去书店。', 'Wǒ xiàwǔ liǎng diǎn néng dào xuéxiào, bù néng qù shūdiàn.'), ('他下午能去哪儿？', 'Tā xiàwǔ néng qù nǎr?'),
       [L('A', '书店', 'shūdiàn'), L('B', '医院', 'yīyuàn'), L('C', '学校', 'xuéxiào')], 'C', '')])]
NGHE[9] = [
  phan(P_N1, 'nghe', [
    N1('n1-1', '一把椅子', 'yì bǎ yǐzi', [T('A', 'b9-ghe', 'Một cái ghế'), T('B', 'b9-tv', 'Cái ti vi'), T('C', 'b9-cho', 'Một chú chó con')], 'A', ''),
    N1('n1-2', '看电视', 'kàn diànshì', [T('A', 'b9-hat', 'Micro hát'), T('B', 'b9-tv', 'Cái ti vi'), T('C', 'b7-sach', 'Sách')], 'B', ''),
    N1('n1-3', '小狗', 'xiǎo gǒu', [T('A', 'b9-cho', 'Một chú chó con'), T('B', 'b9-ghe', 'Một cái ghế'), T('C', 'b9-hat', 'Micro hát')], 'A', '')]),
  phan(P_N2, 'nghe', [
    N2('n2-1', '你家前边有什么？', 'Nǐ jiā qiánbian yǒu shénme?', [L('A', '有一家超市。', 'Yǒu yì jiā chāoshì.'), L('B', '我家在学校。', 'Wǒ jiā zài xuéxiào.'), L('C', '我在家看电视。', 'Wǒ zài jiā kàn diànshì.')], 'A', ''),
    N2('n2-2', '你明天上午在哪儿学习？', 'Nǐ míngtiān shàngwǔ zài nǎr xuéxí?', [L('A', '我在学校学习。', 'Wǒ zài xuéxiào xuéxí.'), L('B', '我明天很忙。', 'Wǒ míngtiān hěn máng.'), L('C', '我喜欢唱歌。', 'Wǒ xǐhuan chàng gē.')], 'A', ''),
    N2('n2-3', '你喜欢唱歌吗？', 'Nǐ xǐhuan chàng gē ma?', [L('A', '喜欢，我喜欢唱中文歌。', 'Xǐhuan, wǒ xǐhuan chàng Zhōngwén gē.'), L('B', '我家有一只狗。', 'Wǒ jiā yǒu yì zhī gǒu.'), L('C', '书在桌子上。', 'Shū zài zhuōzi shang.')], 'A', '')]),
  phan(P_N3, 'tranh', [
    N3('n3-1', ('你晚上做什么？', 'Nǐ wǎnshang zuò shénme?'), ('我在家看电视。', 'Wǒ zài jiā kàn diànshì.'), 'C', ''),
    N3('n3-2', ('你家有狗吗？', 'Nǐ jiā yǒu gǒu ma?'), ('有，我有一只小狗。', 'Yǒu, wǒ yǒu yì zhī xiǎo gǒu.'), 'B', ''),
    N3('n3-3', ('你们晚上去哪儿？', 'Nǐmen wǎnshang qù nǎr?'), ('我们去外边唱歌。', 'Wǒmen qù wàibian chàng gē.'), 'A', '')],
    anh=[T('A', 'b9-hat', 'Micro hát'), T('B', 'b9-cho', 'Một chú chó con'), T('C', 'b9-tv', 'Cái ti vi'), T('D', 'b9-ghe', 'Một cái ghế')]),
  phan(P_N4, 'nghe', [
    N4('n4-1', ('学校前边有一家书店，后边是医院。', 'Xuéxiào qiánbian yǒu yì jiā shūdiàn, hòubian shì yīyuàn.'), ('医院在学校的哪边？', 'Yīyuàn zài xuéxiào de nǎ bian?'),
       [L('A', '前边', 'qiánbian'), L('B', '后边', 'hòubian'), L('C', '左边', 'zuǒbian')], 'B', ''),
    N4('n4-2', ('我的朋友唱歌很好听，我也想唱。', 'Wǒ de péngyou chàng gē hěn hǎotīng, wǒ yě xiǎng chàng.'), ('谁唱歌很好听？', 'Shéi chàng gē hěn hǎotīng?'),
       [L('A', '我', 'wǒ'), L('B', '我的朋友', 'wǒ de péngyou'), L('C', '老师', 'lǎoshī')], 'B', ''),
    N4('n4-3', ('我在外边唱歌，朋友在家看电视。', 'Wǒ zài wàibian chàng gē, péngyou zài jiā kàn diànshì.'), ('谁在外边？', 'Shéi zài wàibian?'),
       [L('A', '我', 'wǒ'), L('B', '朋友', 'péngyou'), L('C', '小狗', 'xiǎo gǒu')], 'A', '')])]

# ---------------- Bài 10 (soạn 02/12/2026) — tranh b10-*.webp lấy ảnh Unsplash thật (chờ tải về), giọng phần Nghe chờ thu Gemini ----------------
BAI += [
 {'bai': 10, 'ten': '这儿的苹果真便宜！', 'tenViet': 'Táo ở đây rẻ thật!', 'phienBan': '2026-12-02a', 'phan': [
  phan(P_AT, 'at', [('bei1', ['bei4', 'pei1', 'bai1']), ('qian2', ['qian3', 'xian2', 'qiang2']), ('kuai4', ['kuai3', 'guai4', 'hui4']), ('guo3', ['guo2', 'gou3', 'huo3']),
                    ('jin1', ['jing1', 'qin1', 'jin3']), ('shao3', ['shao4', 'sao3', 'zhao3']), ('pian2', ['pin2', 'pian4', 'tian2']), ('gui4', ['kui4', 'gu4', 'hui4']),
                    ('chuan1', ['chuang1', 'zhuan1', 'chuan2']), ('nan2', ['lan2', 'nang2', 'nan3'])]),
  phan(P_D1, 'doc-tranh', [
    C('d1-1', '这个杯子很漂亮。', 'Zhè ge bēizi hěn piàoliang.', 'A', ''),
    C('d1-2', '我想买两斤苹果。', 'Wǒ xiǎng mǎi liǎng jīn píngguǒ.', 'B', ''),
    C('d1-3', '这双鞋子是新的。', 'Zhè shuāng xiézi shì xīn de.', 'C', ''),
    C('d1-4', '这件衣服很好看，也不贵。', 'Zhè jiàn yīfu hěn hǎokàn, yě bú guì.', 'D', ''),
    C('d1-5', '学校前边有一家小商店。', 'Xuéxiào qiánbian yǒu yì jiā xiǎo shāngdiàn.', 'E', '')],
    anh=[{'k': 'A', 'src': A + 'b10-coc.webp', 'alt': 'Một cái cốc'}, {'k': 'B', 'src': A + 'vd-tao.webp', 'alt': 'Những quả táo'},
         {'k': 'C', 'src': A + 'b10-giay.webp', 'alt': 'Một đôi giày'}, {'k': 'D', 'src': A + 'b10-ao.webp', 'alt': 'Quần áo treo trên giá'},
         {'k': 'E', 'src': A + 'b10-cua-hang.webp', 'alt': 'Một cửa hàng nhỏ'}, {'k': 'F', 'src': A + 'b10-chuoi.webp', 'alt': 'Một nải chuối'}]),
  phan(P_D2, 'doc-ghep', [
    C('d2-1', '这个杯子多少钱？', 'Zhè ge bēizi duōshao qián?', 'A', ''),
    C('d2-2', '苹果多少钱一斤？', 'Píngguǒ duōshao qián yì jīn?', 'B', ''),
    C('d2-3', '这件衣服怎么样？', 'Zhè jiàn yīfu zěnmeyàng?', 'C', ''),
    C('d2-4', '售货员在哪儿？', 'Shòuhuòyuán zài nǎr?', 'D', ''),
    C('d2-5', '你想买什么水果？', 'Nǐ xiǎng mǎi shénme shuǐguǒ?', 'E', '')],
    luaChon=[L('A', '五块钱。', 'Wǔ kuài qián.'), L('B', '三块五一斤。', 'Sān kuài wǔ yì jīn.'), L('C', '很好看，也不贵。', 'Hěn hǎokàn, yě bú guì.'),
             L('D', '在那边。', 'Zài nàbiān.'), L('E', '我想买一些香蕉。', 'Wǒ xiǎng mǎi yìxiē xiāngjiāo.'), L('F', '我穿新衣服。', 'Wǒ chuān xīn yīfu.')]),
  phan(P_D3, 'doc-dien', [
    C('d3-1', '这些苹果三块五一（　）。', 'Zhèxiē píngguǒ sān kuài wǔ yì (　).', 'A', ''),
    C('d3-2', '这（　）衣服一百元。', 'Zhè (　) yīfu yìbǎi yuán.', 'B', ''),
    C('d3-3', '我想买一（　）运动鞋。', 'Wǒ xiǎng mǎi yì (　) yùndòngxié.', 'C', ''),
    C('d3-4', '这个杯子（　）钱？', 'Zhè ge bēizi (　) qián?', 'D', ''),
    C('d3-5', '这家商店的东西真（　）！', 'Zhè jiā shāngdiàn de dōngxi zhēn (　)!', 'E', '')],
    luaChon=[L('A', '斤', 'jīn'), L('B', '件', 'jiàn'), L('C', '双', 'shuāng'), L('D', '多少', 'duōshao'), L('E', '便宜', 'piányi'), L('F', '怎么样', 'zěnmeyàng')]),
  phan(P_D4, 'doc-hoi', [
    C('d4-1', '今天星期六，我和妈妈去商店买东西。这儿的东西真不少，也不贵。', 'Jīntiān Xīngqīliù, wǒ hé māma qù shāngdiàn mǎi dōngxi. Zhèr de dōngxi zhēn bù shǎo, yě bú guì.', 'A', '',
      hoi={'han': '他们今天去哪儿？', 'py': 'Tāmen jīntiān qù nǎr?'}, pa=[L('A', '商店', 'shāngdiàn'), L('B', '学校', 'xuéxiào'), L('C', '医院', 'yīyuàn')]),
    C('d4-2', '这些杯子五块钱一个，那些十块钱一个，我买两个五块钱的。', 'Zhèxiē bēizi wǔ kuài qián yí ge, nàxiē shí kuài qián yí ge, wǒ mǎi liǎng ge wǔ kuài qián de.', 'A', '',
      hoi={'han': '他买的杯子多少钱一个？', 'py': 'Tā mǎi de bēizi duōshao qián yí ge?'}, pa=[L('A', '五块', 'wǔ kuài'), L('B', '十块', 'shí kuài'), L('C', '两块', 'liǎng kuài')]),
    C('d4-3', '苹果三块五一斤，妈妈买三斤。', 'Píngguǒ sān kuài wǔ yì jīn, māma mǎi sān jīn.', 'B', '',
      hoi={'han': '妈妈买几斤苹果？', 'py': 'Māma mǎi jǐ jīn píngguǒ?'}, pa=[L('A', '两斤', 'liǎng jīn'), L('B', '三斤', 'sān jīn'), L('C', '五斤', 'wǔ jīn')]),
    C('d4-4', '那件衣服一百元，很好看。妈妈说：“小白能穿，买一件吧！”', 'Nà jiàn yīfu yìbǎi yuán, hěn hǎokàn. Māma shuō: “Xiǎo Bái néng chuān, mǎi yí jiàn ba!”', 'B', '',
      hoi={'han': '谁能穿那件衣服？', 'py': 'Shéi néng chuān nà jiàn yīfu?'}, pa=[L('A', '妈妈', 'māma'), L('B', '小白', 'Xiǎo Bái'), L('C', '小明', 'Xiǎo Míng')])])]},
]
NGHE[10] = [
  phan(P_N1, 'nghe', [
    N1('n1-1', '一个杯子', 'yí ge bēizi', [T('A', 'b10-coc', 'Một cái cốc'), T('B', 'b10-ao', 'Quần áo treo trên giá'), T('C', 'b10-giay', 'Một đôi giày')], 'A', 'một cái cốc'),
    N1('n1-2', '买衣服', 'mǎi yīfu', [T('A', 'b10-chuoi', 'Một nải chuối'), T('B', 'b10-ao', 'Quần áo treo trên giá'), T('C', 'b10-cua-hang', 'Một cửa hàng nhỏ')], 'B', 'mua quần áo'),
    N1('n1-3', '一双鞋', 'yì shuāng xié', [T('A', 'b10-mu', 'Một chiếc mũ'), T('B', 'b10-coc', 'Một cái cốc'), T('C', 'b10-giay', 'Một đôi giày')], 'C', 'một đôi giày')]),
  phan(P_N2, 'nghe', [
    N2('n2-1', '这个杯子多少钱？', 'Zhè ge bēizi duōshao qián?', [L('A', '五块钱。', 'Wǔ kuài qián.'), L('B', '杯子在这边。', 'Bēizi zài zhèbiān.'), L('C', '我很喜欢。', 'Wǒ hěn xǐhuan.')], 'A', 'Cái cốc này bao nhiêu tiền? — Năm đồng.'),
    N2('n2-2', '苹果多少钱一斤？', 'Píngguǒ duōshao qián yì jīn?', [L('A', '我买两斤。', 'Wǒ mǎi liǎng jīn.'), L('B', '三块五一斤。', 'Sān kuài wǔ yì jīn.'), L('C', '苹果很好吃。', 'Píngguǒ hěn hǎochī.')], 'B', 'Táo bao nhiêu tiền một cân? — Ba đồng rưỡi một cân.'),
    N2('n2-3', '你今天穿什么？', 'Nǐ jīntiān chuān shénme?', [L('A', '我今天很忙。', 'Wǒ jīntiān hěn máng.'), L('B', '衣服在那儿。', 'Yīfu zài nàr.'), L('C', '我穿新衣服。', 'Wǒ chuān xīn yīfu.')], 'C', 'Hôm nay bạn mặc gì? — Tôi mặc quần áo mới.')]),
  phan(P_N3, 'tranh', [
    N3('n3-1', ('你想买什么水果？', 'Nǐ xiǎng mǎi shénme shuǐguǒ?'), ('我想买两斤苹果。', 'Wǒ xiǎng mǎi liǎng jīn píngguǒ.'), 'C', 'Nam: Bạn muốn mua hoa quả gì? — Nữ: Tôi muốn mua hai cân táo.'),
    N3('n3-2', ('这件衣服怎么样？', 'Zhè jiàn yīfu zěnmeyàng?'), ('很好看，也不贵。', 'Hěn hǎokàn, yě bú guì.'), 'B', 'Nam: Chiếc áo này thế nào? — Nữ: Rất đẹp, cũng không đắt.'),
    N3('n3-3', ('请问，有杯子吗？', 'Qǐngwèn, yǒu bēizi ma?'), ('有，杯子在这边。', 'Yǒu, bēizi zài zhèbiān.'), 'A', 'Nam: Xin hỏi, có cốc không? — Nữ: Có, cốc ở bên này.')],
    anh=[T('A', 'b10-coc', 'Một cái cốc'), T('B', 'b10-ao', 'Quần áo treo trên giá'), T('C', 'vd-tao', 'Những quả táo'), T('D', 'b10-giay', 'Một đôi giày')]),
  phan(P_N4, 'nghe', [
    N4('n4-1', ('这儿的苹果真便宜，三块五一斤。', 'Zhèr de píngguǒ zhēn piányi, sān kuài wǔ yì jīn.'), ('苹果多少钱一斤？', 'Píngguǒ duōshao qián yì jīn?'),
       [L('A', '三块', 'sān kuài'), L('B', '三块五', 'sān kuài wǔ'), L('C', '五块', 'wǔ kuài')], 'B', 'Táo ở đây rẻ thật, ba đồng rưỡi một cân. — Hỏi: Táo bao nhiêu tiền một cân? — ba đồng rưỡi'),
    N4('n4-2', ('这件衣服一百元，我女儿能穿。', "Zhè jiàn yīfu yìbǎi yuán, wǒ nǚ'ér néng chuān."), ('这件衣服多少钱？', 'Zhè jiàn yīfu duōshao qián?'),
       [L('A', '一百元', 'yìbǎi yuán'), L('B', '十元', 'shí yuán'), L('C', '一百二十元', 'yìbǎi èrshí yuán')], 'A', 'Chiếc áo này một trăm đồng, con gái tôi mặc được. — Hỏi: Chiếc áo này bao nhiêu tiền? — một trăm đồng'),
    N4('n4-3', ('这些是女孩子穿的衣服，男孩子的衣服在那儿。', 'Zhèxiē shì nǚ háizi chuān de yīfu, nán háizi de yīfu zài nàr.'), ('这些衣服是谁穿的？', 'Zhèxiē yīfu shì shéi chuān de?'),
       [L('A', '男孩子', 'nán háizi'), L('B', '女孩子', 'nǚ háizi'), L('C', '老师', 'lǎoshī')], 'B', 'Đây là quần áo con gái mặc, quần áo con trai ở chỗ kia. — Hỏi: Những quần áo này ai mặc? — con gái')])]


# ---------------- Bài 11 (soạn 19/12/2026; ảnh thật Pexels 720×480) ----------------
BAI += [
 {'bai': 11, 'ten': '我读大学呢', 'tenViet': 'Em đang học đại học', 'phienBan': '2026-12-19a', 'phan': [
  phan(P_AT, 'at', [('zhao3', ['zhao4', 'jiao3', 'zhou3']), ('hou4', ['hou2', 'huo4', 'gou4']), ('zhi1', ['zhi2', 'ji1', 'chi1']), ('zheng4', ['zhen4', 'zheng3', 'cheng4']),
                    ('che1', ['che4', 'ce1', 'zhe1']), ('chuang2', ['chuan2', 'chuang1', 'zhuang2']), ('shui4', ['shui3', 'sui4', 'shuo4']), ('jiao4', ['jiao3', 'qiao4', 'jiu4']),
                    ('yao4', ['yao3', 'you4', 'yue4']), ('wen4', ['wen2', 'wan4', 'weng4'])]),
  phan(P_D1, 'doc-tranh', [
    C('d1-1', '这家饭店的菜很好吃。', 'Zhè jiā fàndiàn de cài hěn hǎochī.', 'A', ''),
    C('d1-2', '她正在开车呢。', 'Tā zhèngzài kāi chē ne.', 'B', ''),
    C('d1-3', '弟弟还在睡觉，没起床。', 'Dìdi hái zài shuì jiào, méi qǐ chuáng.', 'C', ''),
    C('d1-4', '起床后，我洗漱，吃早饭。', 'Qǐ chuáng hòu, wǒ xǐshù, chī zǎofàn.', 'D', ''),
    C('d1-5', '他们是大学生，在学习呢。', 'Tāmen shì dàxuéshēng, zài xuéxí ne.', 'E', '')],
    anh=[{'k': 'A', 'src': A + 'b11-nha-hang.webp', 'alt': 'Một nhà hàng đông khách'}, {'k': 'B', 'src': A + 'b11-lai-xe.webp', 'alt': 'Một cô gái đang lái xe'},
         {'k': 'C', 'src': A + 'b11-ngu.webp', 'alt': 'Một bé trai đang ngủ trên giường'}, {'k': 'D', 'src': A + 'b11-danh-rang.webp', 'alt': 'Một cô gái đang đánh răng'},
         {'k': 'E', 'src': A + 'b11-sinh-vien.webp', 'alt': 'Hai sinh viên đang học bài'}, {'k': 'F', 'src': A + 'b11-mau-giao.webp', 'alt': 'Hai em nhỏ chơi đồ chơi ở trường mẫu giáo'}]),
  phan(P_D2, 'doc-ghep', [
    C('d2-1', '你什么时候下班？', 'Nǐ shénme shíhou xià bān?', 'A', ''),
    C('d2-2', '你在看电视吗？', 'Nǐ zài kàn diànshì ma?', 'B', ''),
    C('d2-3', '弟弟起床没起床？', 'Dìdi qǐ chuáng méi qǐ chuáng?', 'C', ''),
    C('d2-4', '你在大学学什么？', 'Nǐ zài dàxué xué shénme?', 'D', ''),
    C('d2-5', '你知道他的名字吗？', 'Nǐ zhī·dào tā de míngzi ma?', 'E', '')],
    luaChon=[L('A', '晚上六点。', 'Wǎnshang liù diǎn.'), L('B', '没有，我在学习呢。', 'Méi·yǒu, wǒ zài xuéxí ne.'), L('C', '还没起床呢。', 'Hái méi qǐ chuáng ne.'),
             L('D', '我学医。', 'Wǒ xué yī.'), L('E', '不知道，你问老师吧。', 'Bù zhī·dào, nǐ wèn lǎoshī ba.'), L('F', '我开车去。', 'Wǒ kāi chē qù.')]),
  phan(P_D3, 'doc-dien', [
    C('d3-1', '吃饭的（　），我喜欢看电视。', 'Chī fàn de (　), wǒ xǐhuan kàn diànshì.', 'A', ''),
    C('d3-2', '你（　）什么？我找我的手机。', 'Nǐ (　) shénme? Wǒ zhǎo wǒ de shǒujī.', 'B', ''),
    C('d3-3', '妈妈（　）弟弟说：“起床吧！”', 'Māma (　) dìdi shuō: “Qǐ chuáng ba!”', 'C', ''),
    C('d3-4', '这件衣服太贵了，不（　）买！', 'Zhè jiàn yīfu tài guì le, bú (　) mǎi!', 'D', ''),
    C('d3-5', '学校后边有一家饭店，我们去（　）吃饭吧。', 'Xuéxiào hòubian yǒu yì jiā fàndiàn, wǒmen qù (　) chī fàn ba.', 'E', '')],
    luaChon=[L('A', '时候', 'shíhou'), L('B', '找', 'zhǎo'), L('C', '对', 'duì'), L('D', '要', 'yào'), L('E', '那里', 'nà·lǐ'), L('F', '正在', 'zhèngzài')]),
  phan(P_D4, 'doc-hoi', [
    C('d4-1', '早上八点，弟弟还在睡觉呢。妈妈问他：“你今天去不去超市？”', 'Zǎoshang bā diǎn, dìdi hái zài shuì jiào ne. Māma wèn tā: “Nǐ jīntiān qù bu qù chāoshì?”', 'B', '',
      hoi={'han': '早上八点弟弟在做什么？', 'py': 'Zǎoshang bā diǎn dìdi zài zuò shénme?'}, pa=[L('A', '起床', 'qǐ chuáng'), L('B', '睡觉', 'shuì jiào'), L('C', '去超市', 'qù chāoshì')]),
    C('d4-2', '我哥哥在西安读大学，他学医，他们的课非常多。', 'Wǒ gēge zài Xī’ān dú dàxué, tā xué yī, tāmen de kè fēicháng duō.', 'A', '',
      hoi={'han': '哥哥在大学学什么？', 'py': 'Gēge zài dàxué xué shénme?'}, pa=[L('A', '医', 'yī'), L('B', '中文', 'Zhōngwén'), L('C', '开车', 'kāi chē')]),
    C('d4-3', '李文没开车，他坐车呢，他正在找饭店。', 'Lǐ Wén méi kāi chē, tā zuò chē ne, tā zhèngzài zhǎo fàndiàn.', 'C', '',
      hoi={'han': '李文正在做什么？', 'py': 'Lǐ Wén zhèngzài zuò shénme?'}, pa=[L('A', '开车', 'kāi chē'), L('B', '吃饭', 'chī fàn'), L('C', '找饭店', 'zhǎo fàndiàn')]),
    C('d4-4', '弟弟今天不去超市，他要和小朋友玩。', 'Dìdi jīntiān bú qù chāoshì, tā yào hé xiǎopéngyǒu wán.', 'A', '',
      hoi={'han': '弟弟今天要做什么？', 'py': 'Dìdi jīntiān yào zuò shénme?'}, pa=[L('A', '和小朋友玩', 'hé xiǎopéngyǒu wán'), L('B', '去超市', 'qù chāoshì'), L('C', '睡觉', 'shuì jiào')])])]},
]
NGHE[11] = [
  phan(P_N1, 'nghe', [
    N1('n1-1', '开车', 'kāi chē', [T('A', 'b11-lai-xe', 'Một cô gái đang lái xe'), T('B', 'b11-ngu', 'Một bé trai đang ngủ'), T('C', 'b11-nha-hang', 'Một nhà hàng')], 'A', 'lái xe'),
    N1('n1-2', '睡觉', 'shuì jiào', [T('A', 'b11-danh-rang', 'Một cô gái đang đánh răng'), T('B', 'b11-ngu', 'Một bé trai đang ngủ'), T('C', 'b11-sinh-vien', 'Hai sinh viên đang học bài')], 'B', 'ngủ'),
    N1('n1-3', '饭店', 'fàndiàn', [T('A', 'b11-mau-giao', 'Trường mẫu giáo'), T('B', 'b11-lai-xe', 'Một cô gái đang lái xe'), T('C', 'b11-nha-hang', 'Một nhà hàng')], 'C', 'nhà hàng')]),
  phan(P_N2, 'nghe', [
    N2('n2-1', '你找什么？', 'Nǐ zhǎo shénme?', [L('A', '我找我的手机。', 'Wǒ zhǎo wǒ de shǒujī.'), L('B', '我在饭店。', 'Wǒ zài fàndiàn.'), L('C', '我很忙。', 'Wǒ hěn máng.')], 'A', 'Bạn tìm gì? — Tôi tìm điện thoại.'),
    N2('n2-2', '你早上几点起床？', 'Nǐ zǎoshang jǐ diǎn qǐ chuáng?', [L('A', '我在睡觉。', 'Wǒ zài shuì jiào.'), L('B', '六点半。', 'Liù diǎn bàn.'), L('C', '我不起床。', 'Wǒ bù qǐ chuáng.')], 'B', 'Buổi sáng bạn dậy lúc mấy giờ? — Sáu rưỡi.'),
    N2('n2-3', '你是不是大学生？', 'Nǐ shì bu shì dàxuéshēng?', [L('A', '我在读书。', 'Wǒ zài dú shū.'), L('B', '大学很大。', 'Dàxué hěn dà.'), L('C', '不是，我是中学生。', 'Bú shì, wǒ shì zhōngxuéshēng.')], 'C', 'Bạn có phải là sinh viên không? — Không phải, tôi là học sinh trung học.')]),
  phan(P_N3, 'tranh', [
    N3('n3-1', ('你在做什么呢？', 'Nǐ zài zuò shénme ne?'), ('我在洗漱呢。', 'Wǒ zài xǐshù ne.'), 'C', 'Nam: Bạn đang làm gì đấy? — Nữ: Mình đang đánh răng rửa mặt.'),
    N3('n3-2', ('你们在学习吗？', 'Nǐmen zài xuéxí ma?'), ('对，我们正在学习呢。', 'Duì, wǒmen zhèngzài xuéxí ne.'), 'A', 'Nam: Các bạn đang học à? — Nữ: Đúng, chúng mình đang học.'),
    N3('n3-3', ('你弟弟在哪儿？', 'Nǐ dìdi zài nǎr?'), ('他在幼儿园呢。', 'Tā zài yòu’éryuán ne.'), 'B', 'Nam: Em trai bạn đâu? — Nữ: Em ấy đang ở nhà trẻ.')],
    anh=[T('A', 'b11-sinh-vien', 'Hai sinh viên đang học bài'), T('B', 'b11-mau-giao', 'Hai em nhỏ ở trường mẫu giáo'), T('C', 'b11-danh-rang', 'Một cô gái đang đánh răng'), T('D', 'b11-lai-xe', 'Một cô gái đang lái xe')]),
  phan(P_N4, 'nghe', [
    N4('n4-1', ('爸爸开车上班，我骑车去学校。', 'Bàba kāi chē shàng bān, wǒ qí chē qù xuéxiào.'), ('说话人怎么去学校？', 'Shuōhuàrén zěnme qù xuéxiào?'),
       [L('A', '开车', 'kāi chē'), L('B', '骑车', 'qí chē'), L('C', '坐车', 'zuò chē')], 'B', 'Bố lái xe đi làm, tôi đạp xe đến trường. — Hỏi: Người nói đến trường bằng gì? — đạp xe'),
    N4('n4-2', ('我姐姐是医生，大学的时候她学医。', 'Wǒ jiějie shì yīshēng, dàxué de shíhou tā xué yī.'), ('姐姐做什么工作？', 'Jiějie zuò shénme gōngzuò?'),
       [L('A', '老师', 'lǎoshī'), L('B', '大学生', 'dàxuéshēng'), L('C', '医生', 'yīshēng')], 'C', 'Chị tôi là bác sĩ, hồi đại học chị ấy học y. — Hỏi: Chị gái làm nghề gì? — bác sĩ'),
    N4('n4-3', ('昨天晚上我十二点睡觉，今天早上七点起床。', 'Zuótiān wǎnshang wǒ shí’èr diǎn shuì jiào, jīntiān zǎoshang qī diǎn qǐ chuáng.'), ('他今天几点起床？', 'Tā jīntiān jǐ diǎn qǐ chuáng?'),
       [L('A', '七点', 'qī diǎn'), L('B', '十二点', 'shí’èr diǎn'), L('C', '六点', 'liù diǎn')], 'A', 'Tối qua tôi ngủ lúc mười hai giờ, sáng nay bảy giờ dậy. — Hỏi: Hôm nay anh ấy dậy lúc mấy giờ? — bảy giờ')])]


for b in BAI:
    if b['bai'] in NGHE:
        b['phan'] = [b['phan'][0]] + NGHE[b['bai']] + b['phan'][1:]

# ---------------- Câu ví dụ (例如) của 模拟测练 — chữ lấy đúng sách (cô cho dùng 06/11/2026), tranh Unsplash, giọng thu mới ----------------
VD = {
 'P_N1': {'giong': ['nu1'], 'loi': [{'ai': '', 'han': '三个苹果', 'py': 'sān ge píngguǒ'}],
          'anh': [T('A', 'vd-sach', 'Chồng sách'), T('B', 'b5-may-tinh', 'Máy tính xách tay'), T('C', 'vd-tao', 'Ba quả táo')], 'dap': 'C', 'vi': 'ba quả táo'},
 'P_N2': {'giong': ['nu1'], 'loi': [{'ai': '', 'han': '今天天气怎么样？', 'py': 'Jīntiān tiānqì zěnmeyàng?'}],
          'pa': [L('A', '非常热', 'fēicháng rè'), L('B', '很好听', 'hěn hǎotīng'), L('C', '在喝水', 'zài hē shuǐ')], 'dap': 'A', 'vi': 'Hôm nay thời tiết thế nào? — rất nóng'},
 'P_N3': {'giong': ['nu1', 'nam1'], 'loi': [{'ai': '女', 'han': '你好！', 'py': 'Nǐ hǎo!'}, {'ai': '男', 'han': '你好！很高兴认识你。', 'py': 'Nǐ hǎo! Hěn gāoxìng rènshi nǐ.'}],
          'chen': T('A', 'b2-bat-tay', 'Hai người bắt tay'), 'dap': 'A', 'vi': 'Nữ: Xin chào! — Nam: Xin chào! Rất vui được gặp bạn.'},
 'P_N4': {'giong': ['nam1', 'nu1'], 'loi': [{'ai': '', 'han': '下午我去超市，我想买一些水果。', 'py': 'Xiàwǔ wǒ qù chāoshì, wǒ xiǎng mǎi yìxiē shuǐguǒ.'}, {'ai': '问', 'han': '说话人下午去哪里？', 'py': 'Shuōhuàrén xiàwǔ qù nǎ·lǐ?'}],
          'pa': [L('A', '超市', 'chāoshì'), L('B', '医院', 'yīyuàn'), L('C', '学校', 'xuéxiào')], 'dap': 'A', 'vi': 'Buổi chiều tôi đi siêu thị, tôi muốn mua một ít trái cây. — Hỏi: Buổi chiều người nói đi đâu? — siêu thị'},
 'P_D1': {'han': '我很喜欢这本书。', 'py': 'Wǒ hěn xǐhuan zhè běn shū.', 'chen': T('A', 'vd-doc-sach', 'Một cô gái đang đọc sách'), 'dap': 'A', 'vi': 'Tôi rất thích cuốn sách này.'},
 'P_D2': {'han': '你喝水吗？', 'py': 'Nǐ hē shuǐ ma?', 'chen': L('A', '好的，谢谢！', 'Hǎo de, xièxie!'), 'dap': 'A', 'vi': 'Bạn có uống nước không? — Vâng, cảm ơn!'},
 'P_D3': {'han': '你叫什么（　）？', 'py': 'Nǐ jiào shénme (　)?', 'chen': L('A', '名字', 'míngzi'), 'dap': 'A', 'vi': 'Bạn tên là gì?'},
 'P_D4': {'han': '请问现在几点了？', 'py': 'Qǐngwèn xiànzài jǐ diǎn le?', 'hoi': {'han': '说话人想知道什么？', 'py': 'Shuōhuàrén xiǎng zhī·dào shénme?'},
          'pa': [L('A', '时间', 'shíjiān'), L('B', '名字', 'míngzi'), L('C', '房间号', 'fángjiānhào')], 'dap': 'A', 'vi': 'Xin hỏi bây giờ là mấy giờ rồi? — Hỏi: Người nói muốn biết điều gì? — thời gian'},
}
_ZH = {P_N1['zh']: 'P_N1', P_N2['zh']: 'P_N2', P_N3['zh']: 'P_N3', P_N4['zh']: 'P_N4', P_D1['zh']: 'P_D1', P_D2['zh']: 'P_D2', P_D3['zh']: 'P_D3', P_D4['zh']: 'P_D4'}
for b in BAI:
    for p in b['phan']:
        if p['zh'] in _ZH: p['vd'] = dict(VD[_ZH[p['zh']]], ma='vd')
