# Nội dung Bài 9 (HSK 2.0) — 第九课：你儿子在哪儿工作？ · soạn 19/12/2026 từ PPT đã chốt của cô (Bài_9.pptx, 25 slide, giáo trình HSK 标准教程 1)
# Nguồn câu: 'slide' = lấy từ PPT · 'moi' = bên soạn soạn mới (ghi trong file duyệt để cô kiểm trên web)
# Mở rộng: 这儿 (slide 5) · 桌子 (slide 7) · 孩子 (slide 14). Phương vị từ (slide 8) làm thẻ ngữ pháp, không làm thẻ từ.
# Chữ trên slide chưa vào vốn: 盒 超 市 南 新 晚 习 (盒子, 超市的南边, 新椅子, 晚上, 学习) → không dùng trong câu / đề của bài.

TEN = '第九课：你儿子在哪儿工作？'
TEN_VIET = 'Bài 9: Con trai anh làm việc ở đâu?'
PINYIN_TEN = 'Dì jiǔ kè: Nǐ érzi zài nǎr gōngzuò?'
TEN_RIENG = ['小月']
TEN_CHANG = {1: 'Ôn tập từ vựng 1 · Ở đâu?', 2: 'Ôn tập từ vựng 2 · Đồ vật, vị trí', 3: 'Ôn tập từ vựng 3 · Gia đình, công việc'}

NGOAI_KHUNG = {}

# ---------- Từ vựng ----------
# (chữ, pinyin, từ loại, nghĩa, nhóm, chặng, [cụm (chữ, pinyin)], câu 1, câu 2)
TU = [
 # ===== Chặng 1 · Ở đâu? =====
 ('小', 'xiǎo', 'tính từ', 'nhỏ, bé', 'tuVung', 1,
  [('小猫', 'xiǎo māo'), ('小狗', 'xiǎo gǒu'), ('小杯子', 'xiǎo bēizi')],
  ('我家的杯子很小。', 'Wǒ jiā de bēizi hěn xiǎo.', 'Cốc nhà tôi rất nhỏ.', 'moi'),
  ('A：你想买大杯子吗？\nB：不，我想买小杯子。', 'A: Nǐ xiǎng mǎi dà bēizi ma?\nB: Bù, wǒ xiǎng mǎi xiǎo bēizi.', 'A: Bạn muốn mua cốc to à?\nB: Không, mình muốn mua cốc nhỏ.', 'moi')),
 ('猫', 'māo', 'danh từ', 'mèo', 'tuVung', 1,
  [('一只猫', 'yì zhī māo'), ('小猫', 'xiǎo māo'), ('好看的小猫', 'hǎokàn de xiǎo māo')],
  ('老师家有好看的小猫。', 'Lǎoshī jiā yǒu hǎokàn de xiǎo māo.', 'Nhà cô giáo có con mèo rất xinh.', 'slide'),
  ('我家有两只猫。', 'Wǒ jiā yǒu liǎng zhī māo.', 'Nhà tôi có hai con mèo.', 'moi')),
 ('狗', 'gǒu', 'danh từ', 'chó', 'tuVung', 1,
  [('两只狗', 'liǎng zhī gǒu'), ('小狗', 'xiǎo gǒu'), ('我家的狗', 'wǒ jiā de gǒu')],
  ('A：你家有狗吗？\nB：没有，我家有猫。', 'A: Nǐ jiā yǒu gǒu ma?\nB: Méi·yǒu, wǒ jiā yǒu māo.', 'A: Nhà bạn có chó không?\nB: Không có, nhà mình có mèo.', 'slide'),
  ('他们家有一只很好看的狗。', 'Tāmen jiā yǒu yì zhī hěn hǎokàn de gǒu.', 'Nhà họ có một con chó rất đẹp.', 'slide')),
 ('哪儿', 'nǎr', 'đại từ', 'đâu, chỗ nào', 'tuVung', 1,
  [('去哪儿', 'qù nǎr'), ('在哪儿', 'zài nǎr'), ('哪儿的人', 'nǎr de rén')],
  ('A：你去哪儿？\nB：我去学校。', 'A: Nǐ qù nǎr?\nB: Wǒ qù xuéxiào.', 'A: Bạn đi đâu?\nB: Mình đến trường.', 'moi'),
  ('小狗在这儿，小猫在哪儿？', 'Xiǎo gǒu zài zhèr, xiǎo māo zài nǎr?', 'Con chó ở đây, con mèo ở đâu?', 'slide')),
 ('那儿', 'nàr', 'đại từ', 'chỗ đó, ở đó', 'tuVung', 1,
  [('去那儿', 'qù nàr'), ('在那儿', 'zài nàr'), ('那儿的商店', 'nàr de shāngdiàn')],
  ('我们去那儿吃饭。', 'Wǒmen qù nàr chī fàn.', 'Chúng tôi đến đó ăn cơm.', 'slide'),
  ('A：小猫在哪儿？\nB：小猫在那儿。', 'A: Xiǎo māo zài nǎr?\nB: Xiǎo māo zài nàr.', 'A: Con mèo ở đâu?\nB: Con mèo ở đó.', 'slide')),
 ('这儿', 'zhèr', 'đại từ', 'chỗ này, ở đây', 'moRong', 1,
  [('去这儿', 'qù zhèr'), ('在这儿', 'zài zhèr'), ('这儿的茶', 'zhèr de chá')],
  ('A：我的杯子呢？\nB：杯子在这儿。', 'A: Wǒ de bēizi ne?\nB: Bēizi zài zhèr.', 'A: Cốc của mình đâu?\nB: Cốc ở đây.', 'slide'),
  ('这儿的米饭很好吃。', 'Zhèr de mǐfàn hěn hǎochī.', 'Cơm ở đây rất ngon.', 'moi')),
 # ===== Chặng 2 · Đồ vật, vị trí =====
 ('在', 'zài', 'động từ, giới từ', '(động từ) ở; (giới từ) ở, tại — làm gì ở đâu', 'tuVung', 2,
  [('在家', 'zài jiā'), ('在学校', 'zài xuéxiào'), ('在商店', 'zài shāngdiàn'), ('在家看书', 'zài jiā kàn shū')],
  ('A：李老师在学校吗？\nB：她不在学校，她在家。', 'A: Lǐ lǎoshī zài xuéxiào ma?\nB: Tā bú zài xuéxiào, tā zài jiā.', 'A: Cô Lý có ở trường không?\nB: Cô ấy không ở trường, cô ấy ở nhà.', 'slide'),
  ('他们在家学中文。', 'Tāmen zài jiā xué Zhōngwén.', 'Họ học tiếng Trung ở nhà.', 'slide')),
 ('椅子', 'yǐzi', 'danh từ', 'cái ghế', 'tuVung', 2,
  [('买椅子', 'mǎi yǐzi'), ('两把椅子', 'liǎng bǎ yǐzi'), ('小椅子', 'xiǎo yǐzi')],
  ('A：你想买椅子吗？\nB：不，我想买杯子。', 'A: Nǐ xiǎng mǎi yǐzi ma?\nB: Bù, wǒ xiǎng mǎi bēizi.', 'A: Bạn có muốn mua ghế không?\nB: Không, mình muốn mua cốc.', 'slide'),
  ('这个椅子是我爸爸的。', 'Zhè ge yǐzi shì wǒ bàba de.', 'Cái ghế này là của bố tôi.', 'moi')),
 ('桌子', 'zhuōzi', 'danh từ', 'cái bàn', 'moRong', 2,
  [('一张桌子', 'yì zhāng zhuōzi'), ('同学的桌子', 'tóngxué de zhuōzi'), ('桌子上', 'zhuōzi shang')],
  ('爸爸想买一张桌子和几把椅子。', 'Bàba xiǎng mǎi yì zhāng zhuōzi hé jǐ bǎ yǐzi.', 'Bố muốn mua một cái bàn và mấy cái ghế.', 'slide'),
  ('我的汉语书在桌子上。', 'Wǒ de Hànyǔ shū zài zhuōzi shang.', 'Sách tiếng Trung của tôi ở trên bàn.', 'moi')),
 ('下面', 'xiàmiàn', 'danh từ', 'phía dưới, bên dưới', 'tuVung', 2,
  [('椅子下面', 'yǐzi xiàmiàn'), ('桌子下面', 'zhuōzi xiàmiàn'), ('下面的书', 'xiàmiàn de shū')],
  ('A：小狗在哪儿？\nB：小狗在椅子下面。', 'A: Xiǎo gǒu zài nǎr?\nB: Xiǎo gǒu zài yǐzi xiàmiàn.', 'A: Con chó ở đâu?\nB: Con chó ở dưới ghế.', 'slide'),
  ('桌子下面有什么？', 'Zhuōzi xiàmiàn yǒu shénme?', 'Dưới bàn có gì?', 'slide')),
 # ===== Chặng 3 · Gia đình, công việc =====
 ('工作', 'gōngzuò', 'danh từ, động từ', 'công việc; làm việc', 'tuVung', 3,
  [('不工作', 'bù gōngzuò'), ('不想工作', 'bù xiǎng gōngzuò'), ('什么工作', 'shénme gōngzuò'), ('在哪儿工作', 'zài nǎr gōngzuò')],
  ('我是学生，不工作。', 'Wǒ shì xué·shēng, bù gōngzuò.', 'Tôi là học sinh, không đi làm.', 'slide'),
  ('A：你们做什么工作？\nB：我是中文老师。', 'A: Nǐmen zuò shénme gōngzuò?\nB: Wǒ shì Zhōngwén lǎoshī.', 'A: Các bạn làm nghề gì?\nB: Tôi là giáo viên tiếng Trung.', 'slide')),
 ('爸爸', 'bàba', 'danh từ', 'bố, ba', 'tuVung', 3,
  [('我爸爸', 'wǒ bàba'), ('爸爸妈妈', 'bàba māma'), ('他爸爸', 'tā bàba')],
  ('A：你爸爸在家吗？\nB：不在家。', 'A: Nǐ bàba zài jiā ma?\nB: Bú zài jiā.', 'A: Bố bạn có ở nhà không?\nB: Không ở nhà.', 'slide'),
  ('我爸爸是汉语老师。', 'Wǒ bàba shì Hànyǔ lǎoshī.', 'Bố tôi là giáo viên tiếng Trung.', 'moi')),
 ('儿子', 'érzi', 'danh từ', 'con trai', 'tuVung', 3,
  [('我儿子', 'wǒ érzi'), ('两个儿子', 'liǎng ge érzi'), ('李老师的儿子', 'Lǐ lǎoshī de érzi')],
  ('A：你儿子在哪儿工作？\nB：我儿子在医院工作。', 'A: Nǐ érzi zài nǎr gōngzuò?\nB: Wǒ érzi zài yīyuàn gōngzuò.', 'A: Con trai anh làm việc ở đâu?\nB: Con trai tôi làm việc ở bệnh viện.', 'slide'),
  ('你爸爸妈妈有几个儿子？', 'Nǐ bàba māma yǒu jǐ ge érzi?', 'Bố mẹ bạn có mấy người con trai?', 'slide')),
 ('孩子', 'háizi', 'danh từ', 'trẻ con; con cái', 'moRong', 3,
  [('男孩子', 'nán háizi'), ('女孩子', 'nǚ háizi'), ('两个孩子', 'liǎng ge háizi')],
  ('他们有两个孩子，一个儿子、一个女儿。', 'Tāmen yǒu liǎng ge háizi, yí ge érzi, yí ge nǚ’ér.', 'Họ có hai đứa con, một con trai, một con gái.', 'slide'),
  ('这两个孩子是我的学生。', 'Zhè liǎng ge háizi shì wǒ de xué·shēng.', 'Hai đứa trẻ này là học sinh của tôi.', 'slide')),
 ('医院', 'yīyuàn', 'danh từ', 'bệnh viện', 'tuVung', 3,
  [('去医院', 'qù yīyuàn'), ('这家医院', 'zhè jiā yīyuàn'), ('在医院工作', 'zài yīyuàn gōngzuò')],
  ('明天我想去医院看奶奶。', 'Míngtiān wǒ xiǎng qù yīyuàn kàn nǎinai.', 'Ngày mai tôi muốn đến bệnh viện thăm bà.', 'slide'),
  ('A：你爸爸是医生吗？\nB：是，他在医院工作。', 'A: Nǐ bàba shì yīshēng ma?\nB: Shì, tā zài yīyuàn gōngzuò.', 'A: Bố bạn là bác sĩ à?\nB: Đúng vậy, bố mình làm việc ở bệnh viện.', 'slide')),
 ('医生', 'yīshēng', 'danh từ', 'bác sĩ', 'tuVung', 3,
  [('一位医生', 'yí wèi yīshēng'), ('看医生', 'kàn yīshēng'), ('中国医生', 'Zhōngguó yīshēng')],
  ('这家医院的医生很好。', 'Zhè jiā yīyuàn de yīshēng hěn hǎo.', 'Bác sĩ của bệnh viện này rất tốt.', 'slide'),
  ('A：你去哪儿？\nB：我去医院看医生。', 'A: Nǐ qù nǎr?\nB: Wǒ qù yīyuàn kàn yīshēng.', 'A: Bạn đi đâu?\nB: Mình đến bệnh viện khám bệnh.', 'slide')),
]

# ---------- Bộ thủ mới của bài (đã có thẻ ở Bài 1–8: 亻 小 心 女 子 门 戈 手 宀 匕 讠 身 寸 又 走 氵 殳 日 人 口 马 夕 木 囗 玉 羊 冂 白 勺 隹 豕 山 父 艹 冖 目 厶 饣 广 辶 阝(ấp) 钅) ----------
# 犭: slide 3 (/quǎn/: KHUYỂN, con chó). 匚 · 阝(phụ): theo cách tách bộ của kho cấu tạo, cô xem trên web.
BO_THU = [
 {'boThu': '犭', 'ten': 'Bộ khuyển', 'pinyin': 'quǎn', 'nghia': 'con chó', 'docAm': '犬',
  'chuChua': [{'hanzi': '猫', 'pinyin': 'māo', 'nghia': 'mèo'}, {'hanzi': '狗', 'pinyin': 'gǒu', 'nghia': 'chó'}], 'tenGoi': '反犬旁', 'tenGoiPinyin': 'fǎnquǎnpáng'},
 {'boThu': '匚', 'ten': 'Bộ phương', 'pinyin': 'fāng', 'nghia': 'đồ đựng hình vuông', 'docAm': '方',
  'chuChua': [{'hanzi': '医', 'pinyin': 'yī', 'nghia': 'chữa bệnh; y'}]},
 {'boThu': '阝', 'ten': 'Bộ phụ', 'pinyin': 'fù', 'nghia': 'gò đất (đứng bên trái chữ)', 'docAm': '阜',
  'chuChua': [{'hanzi': '院', 'pinyin': 'yuàn', 'nghia': 'viện, sân'}],
  'ghiChu': '阝 bên trái chữ là bộ phụ (阜); ở Bài 8, 阝 bên phải chữ 那 là bộ ấp (邑).'},
]
# ---------- Ghép chữ: (chữ, [thành phần], chặng) ----------
GHEP = [
 ('猫', ['犭', '苗'], 1), ('狗', ['犭', '句'], 1),
 ('椅', ['木', '奇'], 2),
 ('作', ['亻', '乍'], 3), ('孩', ['子', '亥'], 3), ('院', ['阝', '完'], 3),
]
THANH_PHAN = {
 '苗': {'pinyin': 'miáo', 'ten': 'Chữ 苗', 'nghia': 'mạ, mầm cây'},
 '奇': {'pinyin': 'qí', 'ten': 'Chữ 奇', 'nghia': 'lạ, kỳ lạ'},
 '乍': {'pinyin': 'zhà', 'ten': 'Chữ 乍', 'nghia': 'chợt, bỗng'},
 '亥': {'pinyin': 'hài', 'ten': 'Chữ 亥', 'nghia': 'chi Hợi (địa chi thứ 12)'},
 '完': {'pinyin': 'wán', 'ten': 'Chữ 完', 'nghia': 'xong, hết'},
}
