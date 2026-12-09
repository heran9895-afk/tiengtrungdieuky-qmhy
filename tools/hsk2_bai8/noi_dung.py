# Nội dung Bài 8 (HSK 2.0) — 第八课：我想喝茶。 · soạn 08/12/2026 từ PPT đã chốt của cô Nhiên (Bài_8.pptx, 25 slide, giáo trình HSK 标准教程 1)
# Nguồn câu: 'slide' = lấy từ PPT · 'moi' = bên soạn soạn mới (đưa vào file duyệt để cô kiểm)
# Mở rộng (水 slide 4 · 上午 中午 slide 8 · 东西 slide 9 · 杯 slide 11), chia chặng và các câu 'moi' là đề xuất của bên soạn — cô chốt.
# Chữ trên slide chưa đưa vào vốn (chưa có thẻ): 咖啡 牛 面条 苹果 卖 元 角 分 毛 → không dùng trong câu / đề / đáp án của bài.

TEN = '第八课：我想喝茶。'
TEN_VIET = 'Bài 8: Tôi muốn uống trà.'
PINYIN_TEN = 'Dì bā kè: Wǒ xiǎng hē chá.'
TEN_RIENG = []
TEN_CHANG = {1: 'Ôn tập từ vựng 1 · Ăn uống', 2: 'Ôn tập từ vựng 2 · Đi mua đồ', 3: 'Ôn tập từ vựng 3 · Hỏi giá'}

NGOAI_KHUNG = {}

# ---------- Từ vựng ----------
# (chữ, pinyin, từ loại, nghĩa, nhóm, chặng, [cụm (chữ, pinyin)], câu 1, câu 2)
TU = [
 # ===== Bảng 生词 =====
 ('想', 'xiǎng', 'động từ năng nguyện', 'muốn; (想 + người) nhớ', 'tuVung', 1,
  [('想去', 'xiǎng qù'), ('想喝茶', 'xiǎng hē chá'), ('不想写', 'bù xiǎng xiě'), ('想朋友', 'xiǎng péngyou')],
  ('你们想不想去中国？', 'Nǐmen xiǎng bu xiǎng qù Zhōngguó?', 'Các bạn có muốn đi Trung Quốc không?', 'slide'),
  ('我很想我的爸爸妈妈。', 'Wǒ hěn xiǎng wǒ de bàba māma.', 'Tôi rất nhớ bố mẹ tôi.', 'slide')),
 ('喝', 'hē', 'động từ', 'uống', 'tuVung', 1,
  [('喝茶', 'hē chá'), ('喝水', 'hē shuǐ'), ('想喝什么', 'xiǎng hē shénme')],
  ('A：你喝茶吗？\nB：我不喝茶，我喝水。', 'A: Nǐ hē chá ma?\nB: Wǒ bù hē chá, wǒ hē shuǐ.', 'A: Bạn uống trà không?\nB: Mình không uống trà, mình uống nước.', 'slide'),
  ('你们喝不喝茶？', 'Nǐmen hē bu hē chá?', 'Các bạn có uống trà không?', 'moi')),
 ('茶', 'chá', 'danh từ', 'trà, chè', 'tuVung', 1,
  [('中国茶', 'Zhōngguó chá'), ('越南茶', 'Yuènán chá'), ('一杯茶', 'yì bēi chá')],
  ('中国茶很好喝。', 'Zhōngguó chá hěn hǎohē.', 'Trà Trung Quốc rất ngon.', 'slide'),
  ('A：你想喝什么？\nB：我想喝茶。', 'A: Nǐ xiǎng hē shénme?\nB: Wǒ xiǎng hē chá.', 'A: Bạn muốn uống gì?\nB: Mình muốn uống trà.', 'slide')),
 ('吃', 'chī', 'động từ', 'ăn', 'tuVung', 1,
  [('吃米饭', 'chī mǐfàn'), ('吃饭', 'chī fàn'), ('吃中国菜', 'chī Zhōngguó cài')],
  ('A：你想吃什么？\nB：我想吃米饭。', 'A: Nǐ xiǎng chī shénme?\nB: Wǒ xiǎng chī mǐfàn.', 'A: Bạn muốn ăn gì?\nB: Mình muốn ăn cơm.', 'slide'),
  ('今天我想吃越南菜。', 'Jīntiān wǒ xiǎng chī Yuènán cài.', 'Hôm nay tôi muốn ăn món Việt Nam.', 'moi')),
 ('米饭', 'mǐfàn', 'danh từ', 'cơm', 'tuVung', 1,
  [('吃米饭', 'chī mǐfàn'), ('越南米饭', 'Yuènán mǐfàn'), ('中国米饭', 'Zhōngguó mǐfàn')],
  ('越南米饭很好吃。', 'Yuènán mǐfàn hěn hǎochī.', 'Cơm Việt Nam rất ngon.', 'slide'),
  ('我不吃米饭，我吃菜。', 'Wǒ bù chī mǐfàn, wǒ chī cài.', 'Tôi không ăn cơm, tôi ăn thức ăn.', 'moi')),
 ('下午', 'xiàwǔ', 'danh từ', 'buổi chiều', 'tuVung', 2,
  [('今天下午', 'jīntiān xiàwǔ'), ('明天下午', 'míngtiān xiàwǔ'), ('星期六下午', 'xīngqīliù xiàwǔ')],
  ('A：今天下午你去学校吗？\nB：不去，我明天下午去。', 'A: Jīntiān xiàwǔ nǐ qù xuéxiào ma?\nB: Bú qù, wǒ míngtiān xiàwǔ qù.', 'A: Chiều nay bạn có đến trường không?\nB: Không, chiều mai mình mới đi.', 'slide'),
  ('星期六下午我想去你家看书。', 'Xīngqīliù xiàwǔ wǒ xiǎng qù nǐ jiā kàn shū.', 'Chiều thứ Bảy tôi muốn đến nhà bạn đọc sách.', 'slide')),
 ('商店', 'shāngdiàn', 'danh từ', 'cửa hàng', 'tuVung', 2,
  [('去商店', 'qù shāngdiàn'), ('中国商店', 'Zhōngguó shāngdiàn'), ('商店的杯子', 'shāngdiàn de bēizi')],
  ('今天我不想去商店。', 'Jīntiān wǒ bù xiǎng qù shāngdiàn.', 'Hôm nay tôi không muốn đi cửa hàng.', 'slide'),
  ('A：你去商店买什么？\nB：我去商店买书。', 'A: Nǐ qù shāngdiàn mǎi shénme?\nB: Wǒ qù shāngdiàn mǎi shū.', 'A: Bạn đến cửa hàng mua gì?\nB: Mình đến cửa hàng mua sách.', 'slide')),
 ('买', 'mǎi', 'động từ', 'mua', 'tuVung', 2,
  [('买书', 'mǎi shū'), ('买什么', 'mǎi shénme'), ('买杯子', 'mǎi bēizi')],
  ('A：你想买什么？\nB：我想买一个杯子。', 'A: Nǐ xiǎng mǎi shénme?\nB: Wǒ xiǎng mǎi yí ge bēizi.', 'A: Bạn muốn mua gì?\nB: Mình muốn mua một cái cốc.', 'slide'),
  ('她去商店买菜。', 'Tā qù shāngdiàn mǎi cài.', 'Cô ấy đến cửa hàng mua thức ăn.', 'slide')),
 ('个', 'gè', 'lượng từ', 'cái, chiếc (lượng từ dùng chung)', 'tuVung', 2,
  [('一个人', 'yí ge rén'), ('三个学生', 'sān ge xué·shēng'), ('几个朋友', 'jǐ ge péngyou')],
  ('A：你有几个中国朋友？\nB：我有三个中国朋友。', 'A: Nǐ yǒu jǐ ge Zhōngguó péngyou?\nB: Wǒ yǒu sān ge Zhōngguó péngyou.', 'A: Bạn có mấy người bạn Trung Quốc?\nB: Mình có ba người bạn Trung Quốc.', 'slide'),
  ('我会写十个汉字。', 'Wǒ huì xiě shí ge Hànzì.', 'Tôi biết viết mười chữ Hán.', 'slide')),
 ('杯子', 'bēizi', 'danh từ', 'cái cốc, cái chén', 'tuVung', 2,
  [('一个杯子', 'yí ge bēizi'), ('买杯子', 'mǎi bēizi'), ('大杯子', 'dà bēizi')],
  ('我有一个大杯子。', 'Wǒ yǒu yí ge dà bēizi.', 'Tôi có một cái cốc to.', 'slide'),
  ('A：你想买杯子吗？\nB：不想买。', 'A: Nǐ xiǎng mǎi bēizi ma?\nB: Bù xiǎng mǎi.', 'A: Bạn có muốn mua cốc không?\nB: Không muốn mua.', 'slide')),
 ('这', 'zhè', 'đại từ', 'này, đây (gần)', 'tuVung', 3,
  [('这个人', 'zhè ge rén'), ('这个杯子', 'zhè ge bēizi'), ('这是', 'zhè shì')],
  ('这是我的汉语书。', 'Zhè shì wǒ de Hànyǔ shū.', 'Đây là sách tiếng Trung của tôi.', 'slide'),
  ('A：你好！这个杯子多少钱？\nB：二十八块。', 'A: Nǐ hǎo! Zhè ge bēizi duōshao qián?\nB: Èrshíbā kuài.', 'A: Chào chị! Cái cốc này bao nhiêu tiền?\nB: 28 đồng.', 'slide')),
 ('那', 'nà', 'đại từ', 'kia, đó (xa)', 'tuVung', 3,
  [('那杯茶', 'nà bēi chá'), ('那位老师', 'nà wèi lǎoshī'), ('那个人', 'nà ge rén')],
  ('A：那个人是谁？\nB：那是我的汉语老师。', 'A: Nà ge rén shì shéi?\nB: Nà shì wǒ de Hànyǔ lǎoshī.', 'A: Người kia là ai?\nB: Đó là cô giáo dạy tiếng Trung của mình.', 'slide'),
  ('他不喝那杯茶，他喝水。', 'Tā bù hē nà bēi chá, tā hē shuǐ.', 'Anh ấy không uống cốc trà kia, anh ấy uống nước.', 'slide')),
 ('多少', 'duōshao', 'đại từ', 'bao nhiêu', 'tuVung', 3,
  [('多少学生', 'duōshao xué·shēng'), ('多少汉字', 'duōshao Hànzì'), ('多少个朋友', 'duōshao ge péngyou')],
  ('A：你们学校有多少老师？\nB：有八十个。', 'A: Nǐmen xuéxiào yǒu duōshao lǎoshī?\nB: Yǒu bāshí ge.', 'A: Trường các bạn có bao nhiêu giáo viên?\nB: Có 80 người.', 'slide'),
  ('A：你会写多少汉字？\nB：我会写五十个。', 'A: Nǐ huì xiě duōshao Hànzì?\nB: Wǒ huì xiě wǔshí ge.', 'A: Bạn biết viết bao nhiêu chữ Hán?\nB: Mình biết viết 50 chữ.', 'slide')),
 ('钱', 'qián', 'danh từ', 'tiền', 'tuVung', 3,
  [('多少钱', 'duōshao qián'), ('有钱', 'yǒu qián'), ('我的钱', 'wǒ de qián')],
  ('中国茶多少钱？', 'Zhōngguó chá duōshao qián?', 'Trà Trung Quốc bao nhiêu tiền?', 'slide'),
  ('我没有钱。', 'Wǒ méi·yǒu qián.', 'Tôi không có tiền.', 'moi')),
 ('块', 'kuài', 'lượng từ', 'đồng (đơn vị tiền, văn nói)', 'tuVung', 3,
  [('九块', 'jiǔ kuài'), ('十块钱', 'shí kuài qián'), ('二十八块', 'èrshíbā kuài')],
  ('A：你的汉语书多少钱？\nB：三十块钱。', 'A: Nǐ de Hànyǔ shū duōshao qián?\nB: Sānshí kuài qián.', 'A: Sách tiếng Trung của bạn bao nhiêu tiền?\nB: 30 đồng.', 'slide'),
  ('那个杯子十八块钱。', 'Nà ge bēizi shíbā kuài qián.', 'Cái cốc kia 18 đồng.', 'slide')),
 # ===== Mở rộng (slide 4 · 8 · 9 · 11) =====
 ('水', 'shuǐ', 'danh từ', 'nước', 'moRong', 1,
  [('喝水', 'hē shuǐ'), ('想喝水', 'xiǎng hē shuǐ')],
  ('我想喝一杯水。', 'Wǒ xiǎng hē yì bēi shuǐ.', 'Tôi muốn uống một cốc nước.', 'moi'),
  ('A：你喝什么？\nB：我喝水。', 'A: Nǐ hē shénme?\nB: Wǒ hē shuǐ.', 'A: Bạn uống gì?\nB: Mình uống nước.', 'moi')),
 ('上午', 'shàngwǔ', 'danh từ', 'buổi sáng', 'moRong', 2,
  [('今天上午', 'jīntiān shàngwǔ'), ('明天上午', 'míngtiān shàngwǔ'), ('星期天上午', 'xīngqītiān shàngwǔ')],
  ('明天上午我去学校。', 'Míngtiān shàngwǔ wǒ qù xuéxiào.', 'Sáng mai tôi đến trường.', 'moi'),
  ('星期天上午你做什么？', 'Xīngqītiān shàngwǔ nǐ zuò shénme?', 'Sáng Chủ nhật bạn làm gì?', 'moi')),
 ('中午', 'zhōngwǔ', 'danh từ', 'buổi trưa', 'moRong', 2,
  [('今天中午', 'jīntiān zhōngwǔ'), ('明天中午', 'míngtiān zhōngwǔ'), ('中午吃饭', 'zhōngwǔ chī fàn')],
  ('中午你想吃什么？', 'Zhōngwǔ nǐ xiǎng chī shénme?', 'Buổi trưa bạn muốn ăn gì?', 'moi'),
  ('今天中午我不吃米饭。', 'Jīntiān zhōngwǔ wǒ bù chī mǐfàn.', 'Trưa nay tôi không ăn cơm.', 'moi')),
 ('东西', 'dōngxi', 'danh từ', 'đồ, đồ vật', 'moRong', 2,
  [('买东西', 'mǎi dōngxi'), ('什么东西', 'shénme dōngxi'), ('很多东西', 'hěn duō dōngxi')],
  ('下午我去商店买东西。', 'Xiàwǔ wǒ qù shāngdiàn mǎi dōngxi.', 'Buổi chiều tôi đến cửa hàng mua đồ.', 'moi'),
  ('这是什么东西？', 'Zhè shì shénme dōngxi?', 'Đây là đồ gì vậy?', 'moi')),
 ('杯', 'bēi', 'lượng từ', 'cốc, ly (lượng từ)', 'moRong', 2,
  [('一杯茶', 'yì bēi chá'), ('两杯水', 'liǎng bēi shuǐ'), ('几杯', 'jǐ bēi')],
  ('妈妈想喝一杯茶。', 'Māma xiǎng hē yì bēi chá.', 'Mẹ muốn uống một cốc trà.', 'slide'),
  ('你想喝几杯水？', 'Nǐ xiǎng hē jǐ bēi shuǐ?', 'Bạn muốn uống mấy cốc nước?', 'moi')),
]

# ---------- Bộ thủ mới của bài (đã có thẻ ở Bài 1–7: 亻 小 心 女 子 门 戈 手 宀 匕 讠 身 寸 又 走 氵 殳 日 人 口 马 夕 木 囗 玉 羊 冂 白 勺 隹 豕 山 父 艹 冖 目 厶) ----------
# 广 · 辶: lấy theo thẻ đã duyệt bên HSK 3.0; 饣 · 钅: theo kho cấu tạo; 阝: theo slide 13 (cô xác nhận).
BO_THU = [
 {'boThu': '饣', 'ten': 'Bộ thực', 'pinyin': 'shí', 'nghia': 'ăn', 'docAm': '食',
  'chuChua': [{'hanzi': '饭', 'pinyin': 'fàn', 'nghia': 'cơm'}]},
 {'boThu': '广', 'ten': 'Bộ nghiễm', 'pinyin': 'yǎn', 'nghia': 'mái nhà', 'docAm': '广',
  'chuChua': [{'hanzi': '店', 'pinyin': 'diàn', 'nghia': 'cửa hàng, tiệm'}], 'ghiChu': 'Bộ này còn đọc là guǎng (广字旁).'},
 {'boThu': '辶', 'ten': 'Bộ quai xước', 'pinyin': 'chuò', 'nghia': 'bước đi', 'docAm': '走之',
  'chuChua': [{'hanzi': '这', 'pinyin': 'zhè', 'nghia': 'này, đây'}], 'tenGoi': '走之', 'tenGoiPinyin': 'zǒuzhī'},
 {'boThu': '阝', 'ten': 'Bộ ấp', 'pinyin': 'yì', 'nghia': 'thành ấp (đứng bên phải chữ)', 'docAm': '邑',
  'chuChua': [{'hanzi': '那', 'pinyin': 'nà', 'nghia': 'kia, đó'}]},
 {'boThu': '钅', 'ten': 'Bộ kim', 'pinyin': 'jīn', 'nghia': 'kim loại', 'docAm': '金',
  'chuChua': [{'hanzi': '钱', 'pinyin': 'qián', 'nghia': 'tiền'}]},
]
# ---------- Ghép chữ theo slide 3–16: (chữ, [thành phần], chặng) ----------
GHEP = [
 ('想', ['木', '目', '心'], 1), ('茶', ['艹', '人', '木'], 1), ('饭', ['饣', '反'], 1),
 ('店', ['广', '占'], 2), ('杯', ['木', '不'], 2),
 ('这', ['辶', '文'], 3), ('钱', ['钅', '戋'], 3),
]
THANH_PHAN = {
 '反': {'pinyin': 'fǎn', 'ten': 'Chữ 反', 'nghia': 'ngược lại; phản'},
 '占': {'pinyin': 'zhàn', 'ten': 'Chữ 占', 'nghia': 'chiếm giữ'},
 '戋': {'pinyin': 'jiān', 'ten': 'Chữ 戋', 'nghia': 'ít ỏi, nhỏ bé'},
}
