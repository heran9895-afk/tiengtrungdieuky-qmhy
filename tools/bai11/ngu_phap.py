# Ngữ pháp Bài 11 (HSK 3.0) — 5 thẻ, theo slide của cô (slide 6, 9, 11, 14, 23, 28, 30) · soạn 19/12/2026
# Cú pháp ghi nhanh: C(chữ có đánh dấu, pinyin, nghĩa) — đoạn màu viết [chữ:loại]; phần không đánh dấu là chữ thường.
# loại: codinh dt dgt tt st pho cau.
import re

def C(mk, py, nghia=''):
    doan, han, pos = [], '', 0
    for m in re.finditer(r'\[([^\]:]+):(\w+)\]', mk):
        if m.start() > pos: doan.append([mk[pos:m.start()], None]); han += mk[pos:m.start()]
        doan.append([m.group(1), m.group(2)]); han += m.group(1); pos = m.end()
    if pos < len(mk): doan.append([mk[pos:], None]); han += mk[pos:]
    return [han, py, nghia, doan]

NGU_PHAP = [
 dict(id='shihou', ten='……的时候 / ……时: khi…, lúc…',
  congThuc=[[['ĐT / cụm từ', 'dgt'], ['的时候', 'codinh']], [['ĐT / cụm từ', 'dgt'], ['时', 'codinh']], [['什么时候', 'codinh'], ['+ ĐT', 'dgt'], ['？', 'codinh']]],
  giaiThich='**时候** là danh từ chỉ **lúc, khi**. Đặt sau động từ hoặc cụm từ, nối bằng **的**: **吃饭的时候** (lúc ăn cơm). Văn viết gọn hơn dùng **……时**: 妈妈做饭时. Hỏi thời gian dùng **什么时候 + ĐT？** (khi nào, lúc nào).',
  y=[
   dict(noiDung='ĐT / cụm từ + 的时候 (= ……时): khi…',
    cum=[C('吃饭[的时候:codinh]', 'chī fàn de shíhou'), C('上课[的时候:codinh]', 'shàng kè de shíhou'), C('大家工作[时:codinh]', 'dàjiā gōngzuò shí')],
    viDu=[C('吃饭[的时候:codinh]，我喜欢看电视。', 'Chī fàn de shíhou, wǒ xǐhuan kàn diànshì.', 'Lúc ăn cơm, tôi thích xem ti vi.'),
          C('妈妈做饭[时:codinh]我去商店买东西。', 'Māma zuò fàn shí wǒ qù shāngdiàn mǎi dōngxi.', 'Lúc mẹ nấu cơm, tôi đi cửa hàng mua đồ.')]),
   dict(noiDung='什么时候 + ĐT？: khi nào, lúc nào?',
    cum=[C('[什么时候:codinh]下班', 'shénme shíhou xià bān'), C('[什么时候:codinh]去', 'shénme shíhou qù'), C('[那个时候:codinh]', 'nà ge shíhou')],
    viDu=[C('你[什么时候:codinh]下班？', 'Nǐ shénme shíhou xià bān?', 'Bạn tan làm lúc nào?'),
          C('[那个时候:codinh]他们不在家。', 'Nà ge shíhou tāmen bú zài jiā.', 'Lúc đó họ không có ở nhà.')]),
  ],
  luuY=['Thứ tự ngược tiếng Việt: **吃饭的时候** = lúc ăn cơm (không nói 的时候吃饭).',
        '**……的时候** thường đứng **đầu câu**, sau đó có dấu phẩy: 上课的时候，我们不说越南语。',
        'Trả lời **什么时候** bằng thời gian cụ thể: 晚上六点, 明天下午…']),

 dict(id='zhengzai', ten='Hành động đang diễn ra: (正)在 + ĐT (+ 呢)',
  congThuc=[[['在 / 正在', 'codinh'], ['ĐT (+ O)', 'dgt']], [['在 / 正在', 'codinh'], ['ĐT (+ O)', 'dgt'], ['呢', 'codinh']], [['ĐT (+ O)', 'dgt'], ['呢', 'codinh']], [['S', 'dt'], ['正', 'codinh'], ['在 + nơi chốn', 'dt'], ['ĐT (+ O)', 'dgt']]],
  giaiThich='Diễn tả hành động **đang diễn ra**: đặt **在** hoặc **正在** (nhấn mạnh "đúng lúc này") trước động từ; cuối câu thường thêm **呢**, cũng có thể chỉ dùng **ĐT + 呢**. Phủ định dùng **没(有) + ĐT**. Muốn nói **đang làm gì ở đâu**: **S + 正 + 在 + nơi chốn + ĐT** hoặc **S + 在 + nơi chốn + ĐT + 呢**.',
  y=[
   dict(noiDung='在 / 正在 + ĐT (+ O): đang…',
    cum=[C('[在:codinh]找', 'zài zhǎo'), C('[正在:codinh]开车', 'zhèngzài kāi chē'), C('[正在:codinh]上课', 'zhèngzài shàng kè')],
    viDu=[C('学生们[在:codinh]上课。', 'Xuéshengmen zài shàng kè.', 'Các bạn học sinh đang học.'),
          C('爸爸[正在:codinh]开车。', 'Bàba zhèngzài kāi chē.', 'Bố đang lái xe.')]),
   dict(noiDung='(正)在 + ĐT (+ O) + 呢 · ĐT (+ O) + 呢',
    cum=[C('[在:codinh]工作[呢:codinh]', 'zài gōngzuò ne'), C('[正在:codinh]学习[呢:codinh]', 'zhèngzài xuéxí ne'), C('读书[呢:codinh]', 'dú shū ne')],
    viDu=[C('他[正在:codinh]看电视[呢:codinh]。', 'Tā zhèngzài kàn diànshì ne.', 'Anh ấy đang xem ti vi.'),
          C('我们读书[呢:codinh]。', 'Wǒmen dú shū ne.', 'Chúng tôi đang học bài.')]),
   dict(noiDung='Phủ định: 没(有) + ĐT (+ O)',
    cum=[C('[没:codinh]开车', 'méi kāi chē'), C('[没有:codinh]上课', 'méi·yǒu shàng kè')],
    viDu=[C('我[没:codinh]买菜，买水果呢。', 'Wǒ méi mǎi cài, mǎi shuǐguǒ ne.', 'Tôi không mua rau, tôi đang mua hoa quả.'),
          C('她[没:codinh]在看电视，她在看书呢。', 'Tā méi zài kàn diànshì, tā zài kàn shū ne.', 'Cô ấy không xem ti vi, cô ấy đang đọc sách.')]),
   dict(noiDung='Đang… ở…: S + 正 + 在 + nơi chốn + ĐT · S + 在 + nơi chốn + ĐT + 呢',
    cum=[C('[正在:codinh]饭店吃饭', 'zhèng zài fàndiàn chī fàn'), C('[在:codinh]家看电影[呢:codinh]', 'zài jiā kàn diànyǐng ne')],
    viDu=[C('他们[正在:codinh]饭店吃饭。', 'Tāmen zhèng zài fàndiàn chī fàn.', 'Họ đang ăn cơm ở nhà hàng.'),
          C('姐姐[在:codinh]房间里唱歌[呢:codinh]。', 'Jiějie zài fángjiān li chàng gē ne.', 'Chị gái đang hát trong phòng.')]),
  ],
  luuY=['Không dùng với động từ **không mang tính động tác**: 是, 有, 知道, 认识 — không nói 我正在知道 (sai).',
        'Câu hỏi: **你在做什么（呢）？** · **你在看电视吗？** Trả lời phủ định: **没有，我在学习呢。**',
        'Đang ở đâu làm gì: **在** vừa là "đang" vừa là "ở" — 他们正在饭店吃饭 = 他们在饭店吃饭呢.']),

 dict(id='zhengfan', ten='Câu hỏi chính phản: X 不 X？ · X 没 X？',
  congThuc=[[['X', 'dgt'], ['不', 'codinh'], ['X', 'dgt'], ['？', 'codinh']], [['ĐT', 'dgt'], ['没', 'codinh'], ['ĐT', 'dgt'], ['？', 'codinh']]],
  giaiThich='Ghép **dạng khẳng định + dạng phủ định** của động từ hoặc tính từ để hỏi: **忙不忙？ 是不是？** (có… không?). Hỏi việc **đã xảy ra chưa** dùng **ĐT + 没 + ĐT？** (= ĐT + 了没有 / 了吗): **你去没去学校？** Tính từ chỉ dùng **不**. Từ hai âm tiết AB thường nói **A 不 AB**: 喜不喜欢, 知不知道.',
  y=[
   dict(noiDung='ĐT / TT + 不 + ĐT / TT: có… không?',
    cum=[C('忙[不:codinh]忙', 'máng bu máng'), C('是[不:codinh]是', 'shì bu shì'), C('贵[不:codinh]贵', 'guì bu guì')],
    viDu=[C('你是[不:codinh]是学生？', 'Nǐ shì bu shì xué·shēng?', 'Bạn có phải là học sinh không?'),
          C('你们学习忙[不:codinh]忙？', 'Nǐmen xuéxí máng bu máng?', 'Các bạn học có bận không?')]),
   dict(noiDung='A 不 AB: 喜不喜欢 · 知不知道 · 好不好看',
    cum=[C('喜[不:codinh]喜欢', 'xǐ bu xǐhuan'), C('知[不:codinh]知道', 'zhī bu zhī·dào'), C('好[不:codinh]好看', 'hǎo bu hǎokàn')],
    viDu=[C('你喜[不:codinh]喜欢吃苹果？', 'Nǐ xǐ bu xǐhuan chī píngguǒ?', 'Bạn có thích ăn táo không?'),
          C('这件衣服好[不:codinh]好看？', 'Zhè jiàn yīfu hǎo bu hǎokàn?', 'Chiếc áo này có đẹp không?')]),
   dict(noiDung='ĐT + 没 + ĐT: đã… chưa? (有没有)',
    cum=[C('去[没:codinh]去', 'qù méi qù'), C('开车[没:codinh]开车', 'kāi chē méi kāi chē'), C('有[没:codinh]有', 'yǒu méi·yǒu')],
    viDu=[C('你昨天去[没:codinh]去超市？', 'Nǐ zuótiān qù méi qù chāoshì?', 'Hôm qua bạn có đi siêu thị không?'),
          C('弟弟起床[没:codinh]起床？', 'Dìdi qǐ chuáng méi qǐ chuáng?', 'Em trai đã dậy chưa?')]),
  ],
  luuY=['Câu hỏi chính phản **không thêm 吗** ở cuối: 你是不是学生吗？ (sai)',
        '**有** chỉ ghép với **没**: **有没有**; tính từ chỉ ghép với **不**: 贵不贵, 大不大.',
        '不 ở giữa đọc nhẹ: máng bu máng, shì bu shì.']),

 dict(id='dui', ten='Giới từ 对: A 对 B + ĐT / TT',
  congThuc=[[['A', 'dt'], ['对', 'codinh'], ['B', 'dt'], ['说', 'dgt']], [['A', 'dt'], ['对', 'codinh'], ['B', 'dt'], ['(很) 好 / 不好', 'tt']]],
  giaiThich='**对** là giới từ, nghĩa **với, đối với**, đặt trước người nghe hoặc người được đối xử: **对他说** (nói với anh ấy), **对孩子很好** (đối xử với con rất tốt). Cụm **对 + B** đứng **trước** động từ / tính từ.',
  y=[
   dict(noiDung='A 对 B 说: A nói với B',
    cum=[C('[对:codinh]他们说', 'duì tāmen shuō'), C('[对:codinh]我说', 'duì wǒ shuō'), C('要[对:codinh]你说', 'yào duì nǐ shuō')],
    viDu=[C('妈妈[对:codinh]弟弟说：“起床吧！”', 'Māma duì dìdi shuō: “Qǐ chuáng ba!”', 'Mẹ nói với em trai: "Dậy đi con!"'),
          C('我昨天问他，他[对:codinh]我说他不去。', 'Wǒ zuótiān wèn tā, tā duì wǒ shuō tā bú qù.', 'Hôm qua tôi hỏi em ấy, em ấy nói với tôi là không đi.')]),
   dict(noiDung='A 对 B + (很) 好 / 不好: A đối xử với B…',
    cum=[C('[对:codinh]孩子很好', 'duì háizi hěn hǎo'), C('[对:codinh]你不好', 'duì nǐ bù hǎo')],
    viDu=[C('爸妈[对:codinh]孩子很好。', 'Bàmā duì háizi hěn hǎo.', 'Bố mẹ đối xử với con cái rất tốt.'),
          C('他们[对:codinh]你怎么样？', 'Tāmen duì nǐ zěnmeyàng?', 'Họ đối xử với bạn thế nào?')]),
  ],
  luuY=['Không đặt **对 + B** ở cuối câu như tiếng Việt: 他对我说 (không nói 他说对我).',
        '**对** còn là tính từ **"đúng"** (Bài 2): 对，我读大学呢。 — nhìn vị trí trong câu để phân biệt.',
        '**和 B 说** cũng dùng được: 他和我说……']),

 dict(id='yao', ten='要 + ĐT · 不想 · 不要',
  congThuc=[[['要', 'codinh'], ['ĐT (+ O)', 'dgt']], [['不想', 'codinh'], ['ĐT (+ O)', 'dgt']], [['不要', 'codinh'], ['DT', 'dt']], [['不要', 'codinh'], ['ĐT', 'dgt']]],
  giaiThich='**要** là động từ năng nguyện, đặt trước động từ: **muốn, cần, phải** làm gì (ý muốn mạnh, dứt khoát hơn 想). Phủ định của "muốn" dùng **不想 + ĐT**. **不要 + DT**: không cần, không lấy cái gì. **不要 + ĐT**: **đừng** làm gì (khuyên, ngăn).',
  y=[
   dict(noiDung='要 + ĐT (+ O): muốn, cần, phải…',
    cum=[C('[要:codinh]买手机', 'yào mǎi shǒujī'), C('[要:codinh]对你说', 'yào duì nǐ shuō'), C('[要:codinh]对孩子好', 'yào duì háizi hǎo')],
    viDu=[C('他今天[要:codinh]和小朋友玩。', 'Tā jīntiān yào hé xiǎopéngyǒu wán.', 'Hôm nay em ấy muốn chơi với các bạn nhỏ.'),
          C('这个小朋友说[要:codinh]买新手机。', 'Zhè ge xiǎopéngyǒu shuō yào mǎi xīn shǒujī.', 'Bạn nhỏ này nói muốn mua điện thoại mới.')]),
   dict(noiDung='Phủ định: 不想 + ĐT (không muốn)',
    cum=[C('[不想:codinh]吃', 'bù xiǎng chī'), C('[不想:codinh]起床', 'bù xiǎng qǐ chuáng'), C('[不想:codinh]上班', 'bù xiǎng shàng bān')],
    viDu=[C('我[不想:codinh]吃米饭，我要吃包子。', 'Wǒ bù xiǎng chī mǐfàn, wǒ yào chī bāozi.', 'Tôi không muốn ăn cơm, tôi muốn ăn bánh bao.'),
          C('今天星期天，我[不想:codinh]起床。', 'Jīntiān Xīngqītiān, wǒ bù xiǎng qǐ chuáng.', 'Hôm nay chủ nhật, tôi không muốn dậy.')]),
   dict(noiDung='不要 + DT: không cần · 不要 + ĐT: đừng…',
    cum=[C('[不要:codinh]你的钱', 'bú yào nǐ de qián'), C('[不要:codinh]买', 'bú yào mǎi'), C('[不要:codinh]和他玩', 'bú yào hé tā wán')],
    viDu=[C('他们[不要:codinh]你的钱。', 'Tāmen bú yào nǐ de qián.', 'Họ không cần tiền của bạn.'),
          C('这件衣服太贵了，[不要:codinh]买！', 'Zhè jiàn yīfu tài guì le, bú yào mǎi!', 'Chiếc áo này đắt quá, đừng mua!')]),
  ],
  luuY=['"Không muốn" nói **不想**, không nói 不要 + ĐT (不要 + ĐT = **đừng**).',
        '不 trước 要 (thanh 4) đọc **bú**: bú yào.',
        '**要** mạnh, dứt khoát hơn **想**: 我想去 (tôi muốn đi — mong muốn) · 我要去 (tôi sẽ / phải đi).']),
]
