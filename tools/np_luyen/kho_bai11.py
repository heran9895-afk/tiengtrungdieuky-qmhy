# Kho Luyện ngữ pháp Bài 11 (HSK 3.0) — soạn 19/12/2026. Cùng quy ước với kho_bai10.py.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kho_bai2_4 import C, P, D, H, X

DD = {11: [
 ('shihou', 'sh-de', 'ĐT / cụm từ + 的时候 (= ……时): khi…', 'y1-L1'),
 ('shihou', 'sh-dau', '……的时候 thường đứng đầu câu', 'L2'),
 ('shihou', 'sh-hoi', '什么时候 + ĐT？ · 那个时候', 'y2-L3'),
 ('zhengzai', 'zz-dt', '在 / 正在 + ĐT (+ O): đang…', 'y1'),
 ('zhengzai', 'zz-ne', '(正)在 + ĐT + 呢 · ĐT + 呢', 'y2'),
 ('zhengzai', 'zz-mei', 'Phủ định: 没(有) + ĐT', 'y3-L2'),
 ('zhengzai', 'zz-noi', 'Đang… ở…: S + 正在 + nơi chốn + ĐT', 'y4-L3'),
 ('zhengzai', 'zz-khong', 'Không dùng với 是 · 有 · 知道 · 认识', 'L1'),
 ('zhengfan', 'zf-bu', 'ĐT / TT + 不 + ĐT / TT', 'y1'),
 ('zhengfan', 'zf-ab', 'A 不 AB: 喜不喜欢 · 知不知道', 'y2'),
 ('zhengfan', 'zf-mei', 'ĐT + 没 + ĐT · 有没有', 'y3-L2'),
 ('zhengfan', 'zf-ma', 'Câu hỏi chính phản không thêm 吗', 'L1'),
 ('dui', 'du-shuo', 'A 对 B 说', 'y1-L1'),
 ('dui', 'du-hao', 'A 对 B + (很) 好 / 不好 · 怎么样', 'y2'),
 ('yao', 'ya-dt', '要 + ĐT: muốn, cần, phải', 'y1-L3'),
 ('yao', 'ya-buxiang', 'Phủ định "muốn": 不想 + ĐT', 'y2-L1'),
 ('yao', 'ya-buyao', '不要 + DT: không cần · 不要 + ĐT: đừng', 'y3-L2'),
]}

CAU = {11: [
 # ……的时候
 C('sh-de', '吃饭的＿＿，我喜欢看电视。'.replace('＿＿', '＿'), 'Chī fàn de shíhou, wǒ xǐhuan kàn diànshì.', 'Lúc ăn cơm, tôi thích xem ti vi.', '时候', ['时间', '小时'], '**ĐT + 的时候**: lúc…'),
 X('sh-de', ['shihou'], '上课的时候我们不说越南语。', 'Shàng kè de shíhou wǒmen bù shuō Yuènányǔ.', 'Lúc học chúng tôi không nói tiếng Việt.', ['上课', '的时候', '我们', '不说', '越南语'], ['上课的时候，我们不说越南语。']),
 C('sh-de', '妈妈做饭＿我去商店买东西。', 'Māma zuò fàn shí wǒ qù shāngdiàn mǎi dōngxi.', 'Lúc mẹ nấu cơm, tôi đi cửa hàng mua đồ.', '时', ['后', '前'], '**……时** = ……的时候.'),
 D('sh-dau', '的时候吃饭，我喜欢看电视。', 'De shíhou chī fàn, wǒ xǐhuan kàn diànshì.', '**的时候** đứng **sau** động từ: 吃饭的时候.', '吃饭的时候，我喜欢看电视。', 'Chī fàn de shíhou, wǒ xǐhuan kàn diànshì.', 'luuY'),
 D('sh-dau', '睡觉的时候，我不看手机。', 'Shuì jiào de shíhou, wǒ bú kàn shǒujī.', '**ĐT + 的时候** đứng đầu câu, sau đó là việc làm lúc ấy.'),
 H('sh-hoi', '晚上六点。', 'Wǎnshang liù diǎn.', '你什么时候下班？', 'Nǐ shénme shíhou xià bān?', ['你在哪儿上班？', '你怎么去上班？'], 'Trả lời bằng thời gian → hỏi **什么时候**.'),
 C('sh-hoi', '你＿＿＿＿去饭店？'.replace('＿＿＿＿', '＿'), 'Nǐ shénme shíhou qù fàndiàn?', 'Khi nào bạn đến nhà hàng?', '什么时候', ['什么', '几个'], 'Hỏi khi nào: **什么时候 + ĐT**.'),
 C('sh-hoi', '那个＿＿他们不在家。'.replace('＿＿', '＿'), 'Nà ge shíhou tāmen bú zài jiā.', 'Lúc đó họ không có ở nhà.', '时候', ['小时', '时间'], '**那个时候**: lúc đó.'),
 # (正)在
 C('zz-dt', '学生们＿上课。', 'Xuéshengmen zài shàng kè.', 'Các bạn học sinh đang học.', '在', ['是', '有'], 'Đang làm gì: **在 + ĐT**.'),
 C('zz-dt', '爸爸＿＿开车。'.replace('＿＿', '＿'), 'Bàba zhèngzài kāi chē.', 'Bố đang lái xe.', '正在', ['还是', '没有'], '**正在 + ĐT**: đang… (nhấn mạnh đúng lúc này).'),
 X('zz-dt', ['zhengzai'], '她在找东西。', 'Tā zài zhǎo dōngxi.', 'Cô ấy đang tìm đồ.', ['她', '在', '找', '东西']),
 C('zz-ne', '他正在看电视＿。', 'Tā zhèngzài kàn diànshì ne.', 'Anh ấy đang xem ti vi.', '呢', ['吗', '吧'], 'Cuối câu đang làm gì thêm **呢**.'),
 C('zz-ne', '我在商店，我买衣服＿。', 'Wǒ zài shāngdiàn, wǒ mǎi yīfu ne.', 'Mình đang ở cửa hàng, mình đang mua quần áo.', '呢', ['吗', '吧'], '**ĐT (+ O) + 呢**: đang…'),
 H('zz-ne', '我正在找饭店呢。', 'Wǒ zhèngzài zhǎo fàndiàn ne.', '你正在做什么呢？', 'Nǐ zhèngzài zuò shénme ne?', ['你去哪里？', '饭店在哪里？'], 'Hỏi đang làm gì: **在 / 正在 + 做什么（呢）？**'),
 C('zz-mei', '我们＿上课，在休息呢。', 'Wǒmen méi shàng kè, zài xiūxi ne.', 'Chúng mình không học, đang nghỉ.', '没', ['不', '在'], 'Phủ định việc đang làm: **没 + ĐT**.'),
 H('zz-mei', '没有，我在学习呢。', 'Méi·yǒu, wǒ zài xuéxí ne.', '你在看电视吗？', 'Nǐ zài kàn diànshì ma?', ['你喜欢看电视吗？', '电视在哪儿？'], 'Trả lời phủ định: **没有，我在……呢。**'),
 D('zz-mei', '我不开车，坐车呢。', 'Wǒ bù kāi chē, zuò chē ne.', 'Phủ định việc **đang** làm dùng **没**, không dùng 不.', '我没开车，坐车呢。', 'Wǒ méi kāi chē, zuò chē ne.', 'luuY'),
 C('zz-noi', '他们正＿饭店吃饭。', 'Tāmen zhèng zài fàndiàn chī fàn.', 'Họ đang ăn cơm ở nhà hàng.', '在', ['是', '去'], '**正 + 在 + nơi chốn + ĐT**: đang… ở…'),
 X('zz-noi', ['zhengzai'], '姐姐在房间里唱歌呢。', 'Jiějie zài fángjiān li chàng gē ne.', 'Chị gái đang hát trong phòng.', ['姐姐', '在', '房间里', '唱歌', '呢']),
 X('zz-noi', ['zhengzai'], '小语正在超市买牛奶呢。', 'Xiǎo Yǔ zhèngzài chāoshì mǎi niúnǎi ne.', 'Tiểu Ngữ đang mua sữa ở siêu thị.', ['小语', '正在', '超市', '买牛奶', '呢']),
 D('zz-khong', '我正在知道他的名字。', 'Wǒ zhèngzài zhī·dào tā de míngzi.', '**知道** không mang tính động tác, không dùng với 正在.', '我知道他的名字。', 'Wǒ zhī·dào tā de míngzi.', 'luuY'),
 D('zz-khong', '他正在是医生。', 'Tā zhèngzài shì yīshēng.', '**是** không dùng với 正在.', '他是医生。', 'Tā shì yīshēng.', 'luuY'),
 # câu hỏi chính phản
 C('zf-bu', '你们学习忙＿忙？', 'Nǐmen xuéxí máng bu máng?', 'Các bạn học có bận không?', '不', ['没', '很'], 'Tính từ: **TT + 不 + TT**.'),
 C('zf-bu', '你是＿是学生？', 'Nǐ shì bu shì xué·shēng?', 'Bạn có phải là học sinh không?', '不', ['没', '也'], '**是不是**: có phải… không?'),
 H('zf-bu', '不是，我是中学生。', 'Bú shì, wǒ shì zhōngxuéshēng.', '你是不是大学生？', 'Nǐ shì bu shì dàxuéshēng?', ['你读几年级？', '你在哪儿读书？'], 'Đáp 不是 → hỏi **是不是**.'),
 C('zf-ab', '你喜＿喜欢吃苹果？', 'Nǐ xǐ bu xǐhuan chī píngguǒ?', 'Bạn có thích ăn táo không?', '不', ['没', '很'], 'Từ hai âm tiết: **A 不 AB** — 喜不喜欢.'),
 X('zf-ab', ['zhengfan'], '你知不知道她做什么工作？', 'Nǐ zhī bu zhī·dào tā zuò shénme gōngzuò?', 'Bạn có biết cô ấy làm nghề gì không?', ['你', '知不知道', '她', '做', '什么工作']),
 C('zf-ab', '这件衣服好不好＿？', 'Zhè jiàn yīfu hǎo bu hǎokàn?', 'Chiếc áo này có đẹp không?', '看', ['吃', '喝'], '**好不好看**: có đẹp không?'),
 C('zf-mei', '你昨天去＿去超市？', 'Nǐ zuótiān qù méi qù chāoshì?', 'Hôm qua bạn có đi siêu thị không?', '没', ['不', '在'], 'Việc đã xảy ra: **ĐT + 没 + ĐT**.'),
 C('zf-mei', '你有＿有哥哥？', 'Nǐ yǒu méi·yǒu gēge?', 'Bạn có anh trai không?', '没', ['不', '在'], '**有** chỉ ghép với **没**: 有没有.'),
 H('zf-mei', '还没起床呢。', 'Hái méi qǐ chuáng ne.', '弟弟起床没起床？', 'Dìdi qǐ chuáng méi qǐ chuáng?', ['弟弟几点睡觉？', '弟弟在哪儿？'], '**起床没起床？** = đã dậy chưa?'),
 D('zf-ma', '你是不是学生吗？', 'Nǐ shì bu shì xué·shēng ma?', 'Câu hỏi chính phản **không thêm 吗**.', '你是不是学生？', 'Nǐ shì bu shì xué·shēng?', 'luuY'),
 D('zf-ma', '这件衣服贵不贵吗？', 'Zhè jiàn yīfu guì bu guì ma?', 'Đã dùng **贵不贵** thì bỏ 吗.', '这件衣服贵不贵？', 'Zhè jiàn yīfu guì bu guì?', 'luuY'),
 # 对
 C('du-shuo', '妈妈＿弟弟说：“起床吧！”', 'Māma duì dìdi shuō: “Qǐ chuáng ba!”', 'Mẹ nói với em trai: "Dậy đi con!"', '对', ['在', '是'], 'Nói với ai: **对 + người + 说**.'),
 D('du-shuo', '他说对我，他今天不去。', 'Tā shuō duì wǒ, tā jīntiān bú qù.', '**对 + người** đứng trước động từ 说.', '他对我说，他今天不去。', 'Tā duì wǒ shuō, tā jīntiān bú qù.', 'luuY'),
 X('du-shuo', ['dui'], '我有一件事要对你说。', 'Wǒ yǒu yí jiàn shì yào duì nǐ shuō.', 'Tôi có một việc muốn nói với bạn.', ['我', '有一件事', '要', '对你', '说']),
 C('du-hao', '爸妈＿孩子很好。', 'Bàmā duì háizi hěn hǎo.', 'Bố mẹ đối xử với con cái rất tốt.', '对', ['在', '有'], 'Đối xử với ai: **对 + người + 好**.'),
 H('du-hao', '他们对我很好。', 'Tāmen duì wǒ hěn hǎo.', '他们对你怎么样？', 'Tāmen duì nǐ zěnmeyàng?', ['他们是谁？', '他们在哪儿？'], 'Hỏi cách đối xử: **对 + người + 怎么样？**'),
 # 要
 C('ya-dt', '他今天＿和小朋友玩。', 'Tā jīntiān yào hé xiǎopéngyǒu wán.', 'Hôm nay em ấy muốn chơi với các bạn nhỏ.', '要', ['在', '对'], 'Muốn làm gì (dứt khoát): **要 + ĐT**.'),
 C('ya-dt', '他明天＿上课。', 'Tā míngtiān yào shàng kè.', 'Ngày mai anh ấy phải đi học.', '要', ['在', '没'], '**要 + ĐT**: cần, phải.'),
 X('ya-dt', ['yao'], '这个小朋友说要买新手机。', 'Zhè ge xiǎopéngyǒu shuō yào mǎi xīn shǒujī.', 'Bạn nhỏ này nói muốn mua điện thoại mới.', ['这个小朋友', '说', '要', '买', '新手机']),
 C('ya-buxiang', '我＿＿吃米饭，我要吃包子。'.replace('＿＿', '＿'), 'Wǒ bù xiǎng chī mǐfàn, wǒ yào chī bāozi.', 'Tôi không muốn ăn cơm, tôi muốn ăn bánh bao.', '不想', ['不要', '没要'], '"Không muốn" nói **不想**.'),
 D('ya-buxiang', '今天星期天，我不要起床。', 'Jīntiān Xīngqītiān, wǒ bú yào qǐ chuáng.', '"Không muốn dậy" dùng **不想**; 不要 + ĐT là "đừng".', '今天星期天，我不想起床。', 'Jīntiān Xīngqītiān, wǒ bù xiǎng qǐ chuáng.', 'luuY'),
 C('ya-buyao', '这件衣服太贵了，＿＿买！'.replace('＿＿', '＿'), 'Zhè jiàn yīfu tài guì le, bú yào mǎi!', 'Chiếc áo này đắt quá, đừng mua!', '不要', ['不想', '没有'], 'Khuyên ngăn: **不要 + ĐT** = đừng.'),
 C('ya-buyao', '他们＿＿你的钱。'.replace('＿＿', '＿'), 'Tāmen bú yào nǐ de qián.', 'Họ không cần tiền của bạn.', '不要', ['不想', '没在'], '**不要 + DT**: không cần, không lấy.'),
 D('ya-buyao', '这个小朋友对你不好，你不要和他玩。', 'Zhè ge xiǎopéngyǒu duì nǐ bù hǎo, nǐ bú yào hé tā wán.', '**不要 + ĐT**: đừng làm gì.'),
]}
