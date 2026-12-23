# -*- coding: utf-8 -*-
"""Bài dịch Việt → Trung · Ôn tập tổng hợp Bài 6–10 (HSK 3.0) — phủ kiến thức Bài 1–10.

Soạn 03/12/2026 theo quy ước của Ôn tập 1–5 (cô Nhiên chốt 04/11/2026): MỖI CÂU MỘT ĐÁP ÁN; câu có thể dịch nhiều cách thì ghi
goiY (tối đa 3 từ / cụm) để chỉ còn một cách; riêng vị trí từ chỉ thời gian (trước / sau chủ ngữ) thì chấp nhận cả hai (zh thứ hai).
Chữ "—" trong vi = câu hỏi – đáp A/B (tách 2 vế).
Tỉ lệ: khoảng 30% câu Bài 1–5 (CAU_1_5: lấy lại 38 câu cô đã duyệt ở Ôn tập 1–5) và 70% câu Bài 6–10 (CAU mới).

Mỗi mục: vi = câu tiếng Việt (đề), zh = [đáp án chính, cách dịch khác được chấp nhận…], np = mã thẻ ngữ pháp 'bN-id'.
Kiểm: python3 tools/on_tap_6_10/kiem.py
"""
import os, importlib.util

# ---------------- Phần 1 · Dịch câu (Bài 6–10) ----------------
CAU = [
    # --- Bài 6: số điện thoại, 给, 想, 些, 非常, 怎么, liên động, lượng từ ---
    {'ma': 'n001', 'vi': 'Số điện thoại di động của bạn là bao nhiêu?', 'zh': ['你的手机号是多少？'], 'goiY': ['手机号'], 'np': ['b6-soDT']},
    {'ma': 'n002', 'vi': 'Tối nay mình gọi điện cho cậu.', 'zh': ['今天晚上我给你打电话。', '我今天晚上给你打电话。'], 'np': ['b6-gei', 'b7-trangNgu']},
    {'ma': 'n003', 'vi': 'Ngày mai bạn muốn đi đâu?', 'zh': ['明天你想去哪儿？', '你明天想去哪儿？'], 'goiY': ['哪儿'], 'np': ['b6-xiang']},
    {'ma': 'n004', 'vi': 'Mình muốn đi siêu thị mua ít đồ.', 'zh': ['我想去超市买些东西。'], 'goiY': ['些'], 'np': ['b6-xiang', 'b6-lienDong', 'b6-xie']},
    {'ma': 'n005', 'vi': 'Bạn có muốn uống trà sữa không?', 'zh': ['你想不想喝奶茶？'], 'goiY': ['想不想'], 'np': ['b6-xiang']},
    {'ma': 'n006', 'vi': 'Tôi rất nhớ mẹ tôi.', 'zh': ['我很想我妈妈。'], 'np': ['b6-xiang']},
    {'ma': 'n007', 'vi': 'Món bánh bao của nhà hàng này vô cùng ngon.', 'zh': ['这家饭店的包子非常好吃。'], 'goiY': ['家', '非常'], 'np': ['b6-feichang', 'b6-luongTu']},
    {'ma': 'n008', 'vi': 'Bạn đi bệnh viện bằng gì? — Mình đi taxi.', 'zh': ['你怎么去医院？——我坐出租车去。'], 'np': ['b6-zenme', 'b6-lienDong']},
    {'ma': 'n009', 'vi': 'Em trai tôi đạp xe đi học.', 'zh': ['我弟弟骑自行车去学校。'], 'goiY': ['学校'], 'np': ['b6-lienDong']},
    {'ma': 'n010', 'vi': 'Bố tôi lái xe đi làm.', 'zh': ['我爸爸开车去上班。'], 'np': ['b6-lienDong']},
    {'ma': 'n011', 'vi': 'Mình đi tàu điện ngầm đến nhà hàng ăn tối.', 'zh': ['我坐地铁去饭店吃晚饭。'], 'np': ['b6-lienDong']},
    {'ma': 'n012', 'vi': 'Nhà tôi có hai chiếc xe đạp và một chiếc xe điện.', 'zh': ['我家有两辆自行车和一辆电动车。'], 'np': ['b6-luongTu', 'b4-stlt']},
    {'ma': 'n013', 'vi': 'Tôi muốn ăn một bát cơm.', 'zh': ['我想吃一碗米饭。'], 'np': ['b6-luongTu', 'b6-xiang']},
    {'ma': 'n014', 'vi': 'Siêu thị ở bên kia bán những gì?', 'zh': ['那边的超市卖什么东西？'], 'goiY': ['那边', '东西'], 'np': ['b6-xie', 'b10-de2']},
    {'ma': 'n015', 'vi': 'Cái bánh bao này ăn thế nào?', 'zh': ['这个包子怎么吃？'], 'np': ['b6-zenme']},
    {'ma': 'n016', 'vi': 'Bánh bao ở đây thế nào? — Rất ngon.', 'zh': ['这儿的包子怎么样？——很好吃。'], 'goiY': ['这儿'], 'np': ['b6-zenme', 'b10-zenmeyang']},
    {'ma': 'n017', 'vi': 'Buổi sáng tôi uống sữa bò, không uống trà.', 'zh': ['早上我喝牛奶，不喝茶。', '我早上喝牛奶，不喝茶。'], 'np': ['b7-trangNgu']},
    {'ma': 'n018', 'vi': 'Bạn muốn đi siêu thị nào?', 'zh': ['你想去哪家超市？'], 'goiY': ['家'], 'np': ['b6-xiang', 'b9-zhishi']},
    {'ma': 'n019', 'vi': 'Cửa hàng này bán những thứ nào?', 'zh': ['这家商店卖哪些东西？'], 'goiY': ['家', '哪些'], 'np': ['b6-xie']},
    # --- Bài 7: giờ, 前/后, 吧, 呢, 在 ---
    {'ma': 'n020', 'vi': 'Bây giờ là mấy giờ? — Bây giờ là bảy giờ rưỡi.', 'zh': ['现在几点？——现在七点半。'], 'np': ['b7-gio']},
    {'ma': 'n021', 'vi': 'Bây giờ là chín giờ kém mười lăm.', 'zh': ['现在差一刻九点。'], 'goiY': ['一刻'], 'np': ['b7-gio']},
    {'ma': 'n022', 'vi': 'Tôi tan làm lúc sáu giờ rưỡi tối.', 'zh': ['我晚上六点半下班。', '晚上六点半我下班。'], 'np': ['b7-gio', 'b7-trangNgu']},
    {'ma': 'n023', 'vi': 'Tám giờ sáng chúng tôi vào học, mười hai giờ tan học.', 'zh': ['我们上午八点上课，十二点下课。', '上午八点我们上课，十二点下课。'], 'goiY': ['上午'], 'np': ['b7-gio']},
    {'ma': 'n024', 'vi': 'Một tiết học bốn mươi lăm phút.', 'zh': ['一节课四十五分钟。'], 'np': ['b7-gio', 'b7-luongTu']},
    {'ma': 'n025', 'vi': 'Sau khi tan học, chúng ta đi xem phim nhé!', 'zh': ['下课后，我们去看电影吧！'], 'np': ['b7-qianhou', 'b7-ba']},
    {'ma': 'n026', 'vi': 'Trước khi đi làm, mẹ tôi ăn sáng.', 'zh': ['上班前，我妈妈吃早饭。'], 'np': ['b7-qianhou']},
    {'ma': 'n027', 'vi': 'Bạn đang làm gì đấy? — Mình đang xem ti vi.', 'zh': ['你在做什么呢？——我在看电视呢。'], 'np': ['b7-ne']},
    {'ma': 'n028', 'vi': 'Anh ấy làm việc ở bệnh viện, chắc là bác sĩ nhỉ?', 'zh': ['他在医院工作，是医生吧？'], 'np': ['b7-ba']},
    {'ma': 'n029', 'vi': 'Bạn ở đâu? — Mình ở bệnh viện.', 'zh': ['你在哪儿？——我在医院。'], 'goiY': ['哪儿'], 'np': ['b7-zaiDong']},
    {'ma': 'n030', 'vi': 'Chị gái tôi làm việc ở một cửa hàng.', 'zh': ['我姐姐在一家商店工作。'], 'goiY': ['家', '商店'], 'np': ['b7-zaiGioi', 'b6-luongTu']},
    {'ma': 'n031', 'vi': 'Tôi có một việc muốn hỏi bạn.', 'zh': ['我有一件事想问你。'], 'np': ['b7-luongTu', 'b6-xiang']},
    {'ma': 'n032', 'vi': 'Bộ phim này rất hay.', 'zh': ['这部电影很好看。'], 'np': ['b7-luongTu', 'b5-haoV']},
    {'ma': 'n033', 'vi': 'Bạn có thời gian không? Chúng ta đi uống trà nhé.', 'zh': ['你有时间吗？我们去喝茶吧。'], 'np': ['b7-ba']},
    {'ma': 'n034', 'vi': 'Bốn giờ chiều mẹ tôi đi khám bệnh.', 'zh': ['下午四点我妈妈去看病。', '我妈妈下午四点去看病。'], 'np': ['b7-gio', 'b7-trangNgu']},
    {'ma': 'n035', 'vi': 'Mười phút nữa tôi sẽ đến.', 'zh': ['十分钟后我到。'], 'goiY': ['后', '到'], 'np': ['b7-qianhou']},
    {'ma': 'n036', 'vi': 'Một tiếng đồng hồ có sáu mươi phút.', 'zh': ['一个小时有六十分钟。'], 'np': ['b7-gio']},
    {'ma': 'n037', 'vi': 'Bố tôi đâu? — Bố đang làm việc ở bên ngoài.', 'zh': ['我爸爸呢？——他在外面工作呢。'], 'goiY': ['外面'], 'np': ['b4-ne', 'b7-zaiGioi', 'b7-ne']},
    # --- Bài 8: phương vị, 只/张/所, 没, bổ ngữ kết quả, 能 ---
    {'ma': 'n038', 'vi': 'Trên bàn có một con mèo nhỏ.', 'zh': ['桌子上有一只小猫。'], 'np': ['b8-fangwei', 'b8-liangci', 'b9-cunxian']},
    {'ma': 'n039', 'vi': 'Con mèo của tôi ở dưới bàn.', 'zh': ['我的猫在桌子下面。'], 'goiY': ['下面'], 'np': ['b8-fangwei']},
    {'ma': 'n040', 'vi': 'Phòng của bạn rất đẹp!', 'zh': ['你的房间很漂亮！'], 'np': ['b10-xingrong']},
    {'ma': 'n041', 'vi': 'Bên ngoài trường học có rất nhiều nhà hàng.', 'zh': ['学校外面有很多饭店。'], 'goiY': ['外面', '很多'], 'np': ['b8-fangwei', 'b9-cunxian']},
    {'ma': 'n042', 'vi': 'Phía trước hiệu sách là một trường đại học.', 'zh': ['书店前面是一所大学。'], 'goiY': ['前面', '是'], 'np': ['b8-fangwei', 'b8-liangci', 'b9-cunxian']},
    {'ma': 'n043', 'vi': 'Phòng tôi có hai cái bàn.', 'zh': ['我的房间有两张桌子。'], 'np': ['b8-liangci']},
    {'ma': 'n044', 'vi': 'Bạn có nhìn thấy điện thoại của mình không?', 'zh': ['你看见我的手机了吗？'], 'np': ['b8-jieguo']},
    {'ma': 'n045', 'vi': 'Tôi không nhìn thấy con chó của bạn.', 'zh': ['我没看见你的狗。'], 'np': ['b8-jieguo', 'b8-mei']},
    {'ma': 'n046', 'vi': 'Hôm qua tôi không đi siêu thị.', 'zh': ['昨天我没去超市。', '我昨天没去超市。'], 'np': ['b8-mei']},
    {'ma': 'n047', 'vi': 'Tôi vẫn chưa ăn trưa.', 'zh': ['我还没吃午饭。'], 'np': ['b8-mei']},
    {'ma': 'n048', 'vi': 'Ngày mai bạn có thể đến bệnh viện không?', 'zh': ['明天你能到医院吗？', '你明天能到医院吗？'], 'goiY': ['能', '到'], 'np': ['b8-neng']},
    {'ma': 'n049', 'vi': 'Hôm nay tôi bị ốm, không thể đi làm.', 'zh': ['今天我生病了，不能上班。', '我今天生病了，不能上班。'], 'np': ['b8-neng']},
    {'ma': 'n050', 'vi': 'Bố tôi cũng làm việc ở bệnh viện, ông là bác sĩ.', 'zh': ['我爸爸也在医院工作，他是医生。'], 'np': ['b7-zaiGioi', 'b2-ye']},
    {'ma': 'n051', 'vi': 'Bệnh viện này có rất nhiều bệnh nhân.', 'zh': ['这家医院有很多病人。'], 'goiY': ['家', '很多'], 'np': ['b9-cunxian']},
    {'ma': 'n052', 'vi': 'Tôi đã mua được cái cốc đó rồi.', 'zh': ['我买到那个杯子了。'], 'goiY': ['买到'], 'np': ['b8-jieguo']},
    {'ma': 'n053', 'vi': 'Đồng nghiệp của tôi rất yêu mèo.', 'zh': ['我的同事很爱猫。'], 'goiY': ['爱'], 'np': ['b10-xingrong']},
    {'ma': 'n054', 'vi': 'Bạn ăn sáng chưa? — Chưa ăn.', 'zh': ['你吃早饭了吗？——没吃。'], 'np': ['b8-mei']},
    # --- Bài 9: 边, tồn hiện, 家/本/把/首, 这/那/哪 + LT, 第, thời gian + 在 + nơi chốn, 和 ---
    {'ma': 'n055', 'vi': 'Bên trái trường học có một hiệu sách.', 'zh': ['学校左边有一家书店。'], 'np': ['b9-bian', 'b9-cunxian', 'b9-liangci2']},
    {'ma': 'n056', 'vi': 'Hiệu sách ở bên phải siêu thị.', 'zh': ['书店在超市右边。'], 'np': ['b9-bian', 'b7-zaiDong']},
    {'ma': 'n057', 'vi': 'Phía sau nhà tôi là một siêu thị.', 'zh': ['我家后边是一家超市。'], 'goiY': ['后边', '是'], 'np': ['b9-bian', 'b9-cunxian']},
    {'ma': 'n058', 'vi': 'Trên ghế có hai quyển sách.', 'zh': ['椅子上有两本书。'], 'np': ['b9-cunxian', 'b9-liangci2']},
    {'ma': 'n059', 'vi': 'Trong phòng có mấy cái ghế?', 'zh': ['房间里有几把椅子？'], 'np': ['b9-liangci2', 'b4-ji']},
    {'ma': 'n060', 'vi': 'Bài hát này rất hay.', 'zh': ['这首歌很好听。'], 'np': ['b9-liangci2', 'b9-zhishi']},
    {'ma': 'n061', 'vi': 'Quyển sách kia là của ai?', 'zh': ['那本书是谁的？'], 'np': ['b9-zhishi']},
    {'ma': 'n062', 'vi': 'Bạn thích quyển sách nào?', 'zh': ['你喜欢哪本书？'], 'np': ['b9-zhishi']},
    {'ma': 'n063', 'vi': 'Đây là quyển sách tiếng Trung đầu tiên của tôi.', 'zh': ['这是我的第一本中文书。'], 'goiY': ['中文'], 'np': ['b9-di']},
    {'ma': 'n064', 'vi': 'Sáng mai tôi học ở trường.', 'zh': ['我明天上午在学校学习。', '明天上午我在学校学习。'], 'np': ['b9-zhuangyu']},
    {'ma': 'n065', 'vi': 'Ban ngày tôi đi học, buổi tối tôi xem ti vi ở nhà.', 'zh': ['白天我读书，晚上我在家看电视。'], 'goiY': ['读书'], 'np': ['b9-zhuangyu']},
    {'ma': 'n066', 'vi': 'Thứ Bảy tôi và bạn đi hát.', 'zh': ['星期六我和朋友去唱歌。'], 'goiY': ['星期六'], 'np': ['b9-he']},
    {'ma': 'n067', 'vi': 'Bố và mẹ tôi là giáo viên.', 'zh': ['我爸爸和妈妈是老师。'], 'np': ['b9-he']},
    {'ma': 'n068', 'vi': 'Chiều nay em gái tôi chơi với chó ở bên ngoài.', 'zh': ['今天下午我妹妹在外边和狗玩。', '我妹妹今天下午在外边和狗玩。'], 'goiY': ['外边', '和狗玩'], 'np': ['b9-he', 'b9-zhuangyu']},
    {'ma': 'n069', 'vi': 'Bên trong cửa hàng có rất nhiều người.', 'zh': ['商店里边有很多人。'], 'goiY': ['里边', '很多'], 'np': ['b9-bian', 'b9-cunxian']},
    {'ma': 'n070', 'vi': 'Trên ghế là cái gì vậy? — Là áo của tôi.', 'zh': ['椅子上边是什么？——是我的衣服。'], 'np': ['b9-bian']},
    # --- Bài 10: 这/那/哪, 的, tiền, hỏi giá, tính từ, 怎么样, lượng từ ---
    {'ma': 'n071', 'vi': 'Táo ở đây rẻ thật!', 'zh': ['这儿的苹果真便宜！'], 'goiY': ['这儿'], 'np': ['b10-zhina', 'b10-xingrong']},
    {'ma': 'n072', 'vi': 'Cái áo này bao nhiêu tiền?', 'zh': ['这件衣服多少钱？'], 'np': ['b10-wenjia', 'b10-liangci3']},
    {'ma': 'n073', 'vi': 'Chuối bao nhiêu tiền một cân? — Ba đồng rưỡi một cân.', 'zh': ['香蕉多少钱一斤？——三块五一斤。'], 'np': ['b10-wenjia', 'b10-qian']},
    {'ma': 'n074', 'vi': 'Cái cốc này mười lăm đồng.', 'zh': ['这个杯子十五块。'], 'goiY': ['块'], 'np': ['b10-qian']},
    {'ma': 'n075', 'vi': 'Áo sơ mi ở cửa hàng đó đắt quá!', 'zh': ['那家商店的衬衫太贵了！'], 'goiY': ['家', '商店'], 'np': ['b10-xingrong', 'b3-tai']},
    {'ma': 'n076', 'vi': 'Bộ quần áo này không đắt lắm.', 'zh': ['这套衣服不太贵。'], 'np': ['b10-liangci3', 'b10-xingrong']},
    {'ma': 'n077', 'vi': 'Những quả táo này rất rẻ, những quả kia rất đắt.', 'zh': ['这些苹果很便宜，那些很贵。'], 'np': ['b10-zhina']},
    {'ma': 'n078', 'vi': 'Bạn muốn mua đôi giày nào?', 'zh': ['你想买哪双鞋子？'], 'np': ['b10-zhina', 'b10-liangci3']},
    {'ma': 'n079', 'vi': 'Tôi muốn mua một đôi giày thể thao và một chiếc mũ.', 'zh': ['我想买一双运动鞋和一顶帽子。'], 'np': ['b10-liangci3']},
    {'ma': 'n080', 'vi': 'Chiếc váy này rất đẹp, tôi mặc được không?', 'zh': ['这条裙子很漂亮，我能穿吗？'], 'np': ['b10-liangci3', 'b8-neng']},
    {'ma': 'n081', 'vi': 'Đây là quần áo con gái mặc, quần áo con trai ở đằng kia.', 'zh': ['这是女孩子穿的衣服，男孩子的衣服在那儿。'], 'goiY': ['女孩子', '那儿'], 'np': ['b10-de2', 'b10-zhina']},
    {'ma': 'n082', 'vi': 'Đây là món mẹ tôi nấu.', 'zh': ['这是我妈妈做的菜。'], 'np': ['b10-de2']},
    {'ma': 'n083', 'vi': 'Người bán hàng ở cửa hàng này đâu?', 'zh': ['这家商店的售货员呢？'], 'goiY': ['家', '商店'], 'np': ['b4-ne', 'b10-de2']},
    {'ma': 'n084', 'vi': 'Áo len thì sao? Áo len rất rẻ.', 'zh': ['毛衣怎么样？毛衣很便宜。'], 'np': ['b10-zenmeyang']},
    {'ma': 'n085', 'vi': 'Chúng ta đi mua hoa quả, thế nào?', 'zh': ['我们去买水果，怎么样？'], 'np': ['b10-zenmeyang']},
    {'ma': 'n086', 'vi': 'Tôi mua hai cân nho.', 'zh': ['我买两斤葡萄。'], 'np': ['b10-liangci3', 'b4-stlt']},
    {'ma': 'n088', 'vi': 'Ở đây có áo mưa không?', 'zh': ['这儿有雨衣吗？'], 'goiY': ['这儿'], 'np': ['b10-zhina', 'b9-cunxian']},
    {'ma': 'n089', 'vi': 'Bạn mặc áo phông, tôi mặc áo sơ mi.', 'zh': ['你穿T恤，我穿衬衫。'], 'np': ['b10-liangci3']},
    {'ma': 'n090', 'vi': 'Cởi giày rồi đi dép lê vào nhé.', 'zh': ['脱鞋子，穿拖鞋吧。'], 'goiY': ['鞋子'], 'np': ['b7-ba']},
    {'ma': 'n091', 'vi': 'Cái áo khoác này hai trăm đồng, đắt quá.', 'zh': ['这件外衣二百块，太贵了。'], 'goiY': ['块'], 'np': ['b10-qian', 'b3-tai']},
    {'ma': 'n092', 'vi': 'Dưa hấu bao nhiêu tiền một cân?', 'zh': ['西瓜多少钱一斤？'], 'np': ['b10-wenjia']},
    {'ma': 'n093', 'vi': 'Những đồ này là của ai?', 'zh': ['这些东西是谁的？'], 'np': ['b10-zhina']},
    {'ma': 'n094', 'vi': 'Tôi muốn đổi đôi giày này.', 'zh': ['我想换这双鞋子。'], 'np': ['b10-liangci3']},
    # --- câu tổng hợp nhiều bài ---
    {'ma': 'n095', 'vi': 'Mẹ tôi làm việc ở bệnh viện, tám giờ sáng đi làm, năm giờ chiều tan làm.', 'zh': ['我妈妈在医院工作，上午八点上班，下午五点下班。'], 'goiY': ['上午'], 'np': ['b7-zaiGioi', 'b7-gio']},
    {'ma': 'n096', 'vi': 'Chủ nhật bạn có thời gian không? Chúng ta đi siêu thị mua quần áo nhé.', 'zh': ['星期天你有时间吗？我们去超市买衣服吧。'], 'goiY': ['星期天'], 'np': ['b7-ba', 'b6-lienDong']},
    {'ma': 'n097', 'vi': 'Anh trai tôi không có máy tính, anh ấy muốn mua một cái.', 'zh': ['我哥哥没有电脑，他想买一台。'], 'np': ['b4-you', 'b6-xiang', 'b6-luongTu']},
    {'ma': 'n098', 'vi': 'Sinh nhật của tôi là ngày mười tháng mười, bạn có thể đến nhà tôi không?', 'zh': ['我的生日是十月十号，你能到我家吗？'], 'goiY': ['号', '能', '到'], 'np': ['b5-ngayThang', 'b8-neng']},
    {'ma': 'n099', 'vi': 'Trường của chúng tôi rất to, có bốn nghìn học sinh.', 'zh': ['我们学校很大，有四千个学生。'], 'np': ['b4-so', 'b10-xingrong']},
    # --- bổ sung để phủ từ Bài 6–10 ---
    {'ma': 'n101', 'vi': 'Số điện thoại của nhà hàng đó là bao nhiêu?', 'zh': ['那家饭店的电话号码是多少？'], 'goiY': ['电话号码'], 'np': ['b6-soDT', 'b6-luongTu']},
    {'ma': 'n102', 'vi': 'Bạn là người ở đâu?', 'zh': ['你是哪里人？'], 'goiY': ['哪里'], 'np': ['b7-zaiDong']},
    {'ma': 'n103', 'vi': 'Tôi muốn uống một cốc nước.', 'zh': ['我想喝一杯水。'], 'np': ['b7-luongTu', 'b6-xiang']},
    {'ma': 'n104', 'vi': 'Bên này là nhà tôi, bên kia là trường học.', 'zh': ['这边是我家，那边是学校。'], 'np': ['b10-zhina']},
    {'ma': 'n105', 'vi': 'Mười giờ rồi, chúng ta đi thôi!', 'zh': ['十点了，我们走吧！'], 'goiY': ['走'], 'np': ['b7-ba']},
    {'ma': 'n106', 'vi': 'Bây giờ là mười giờ mười phút.', 'zh': ['现在十点十分。'], 'np': ['b7-gio']},
    {'ma': 'n107', 'vi': 'Buổi trưa tôi ăn cơm ở nhà hàng.', 'zh': ['中午我在饭店吃饭。', '我中午在饭店吃饭。'], 'goiY': ['吃饭'], 'np': ['b7-zaiGioi']},
    {'ma': 'n108', 'vi': 'Trong tiệm có ai không?', 'zh': ['店里面有人吗？'], 'goiY': ['店', '里面'], 'np': ['b8-fangwei', 'b9-cunxian']},
    {'ma': 'n109', 'vi': 'Tôi đi xe buýt đi làm.', 'zh': ['我坐公交车去上班。'], 'goiY': ['公交车'], 'np': ['b6-lienDong']},
    {'ma': 'n110', 'vi': 'Trên bàn có gì?', 'zh': ['桌子上面有什么？'], 'goiY': ['上面'], 'np': ['b8-fangwei', 'b9-cunxian']},
    {'ma': 'n111', 'vi': 'Phía sau trường học là gì?', 'zh': ['学校后面是什么？'], 'goiY': ['后面'], 'np': ['b8-fangwei']},
    {'ma': 'n112', 'vi': 'Chiếc áo phông này năm mươi tệ.', 'zh': ['这件T恤五十元。'], 'goiY': ['元'], 'np': ['b10-qian']},
    {'ma': 'n113', 'vi': 'Cái này ba tệ năm hào.', 'zh': ['这个三元五角。'], 'goiY': ['元', '角'], 'np': ['b10-qian']},
    {'ma': 'n114', 'vi': 'Chuối hai đồng năm hào một cân.', 'zh': ['香蕉两块五毛一斤。'], 'goiY': ['块', '毛'], 'np': ['b10-qian', 'b10-wenjia']},
    {'ma': 'n115', 'vi': 'Tôi muốn mua một ki-lô-gam táo.', 'zh': ['我想买一公斤苹果。'], 'np': ['b10-liangci3']},
    {'ma': 'n116', 'vi': 'Mẹ tôi không thích đi giày cao gót, mẹ thích đi giày bệt.', 'zh': ['我妈妈不喜欢穿高跟鞋，她喜欢穿平底鞋。'], 'np': ['b10-liangci3']},
    {'ma': 'n117', 'vi': 'Bố tôi đội mũ, đi giày da.', 'zh': ['我爸爸戴帽子，穿皮鞋。'], 'np': ['b10-liangci3']},
    {'ma': 'n118', 'vi': 'Tôi muốn mua một chiếc quần và một bộ đồ ngủ.', 'zh': ['我想买一条裤子和一套睡衣。'], 'np': ['b10-liangci3']},
    {'ma': 'n119', 'vi': 'Tôi không phải là giáo viên, tôi là bác sĩ.', 'zh': ['我不是老师，我是医生。'], 'np': ['b2-bu', 'b2-shi']},
    {'ma': 'n120', 'vi': 'Tạm biệt các bạn! Mai gặp lại!', 'zh': ['同学们，再见！明天见！'], 'np': ['b1-men', 'b1-taobiet']},
    {'ma': 'n121', 'vi': 'Cảm ơn cô! — Không có gì.', 'zh': ['谢谢老师！——不客气。'], 'np': ['b1-camon']},
]

# ---------------- Câu Bài 1–5 (lấy lại từ Ôn tập 1–5, cô đã duyệt 04/11/2026) ----------------
_sp = importlib.util.spec_from_file_location('dich15', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'on_tap_1_5', 'dich.py'))
_m = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_m)
_BAI_NP = {'shi': 2, 'bu': 2, 'ye': 2, 'shenme': 2, 'qing': 2, 'hen': 2, 'de': 3, 'ma': 3, 'zhenana': 3, 'tai': 3, 'hai': 3, 'xiang': 3,
           'you': 4, 'so': 4, 'stlt': 4, 'di': 4, 'duoshao': 4, 'ji': 4, 'hoiTuoi': 4, 'ne': 4,
           'ngayThang': 5, 'vnDanhTu': 5, 'trangNgu': 5, 'hui': 5, 'yixie': 5, 'zhen': 5, 'haoV': 5}
GOI_Y_THEM_15 = {'c149': ['好看']}           # từ Bài 6–10 mở thêm cách dịch (漂亮) → gợi ý để chỉ còn một đáp án
# Câu Bài 1–5 cô Nhiên yêu cầu rà lại 23/12/2026: thêm văn cảnh cho câu cụt, đổi lượng từ (chỉ áp dụng ở Ôn tập 6–10)
SUA_15 = {
    'c01': ('Cảm ơn bạn nhé, bạn khách sáo quá!', ['谢谢你，你太客气了！']),
    'c49': ('Bạn nói gì vậy? Mình không biết nói tiếng Hán.', ['你说什么？我不会说汉语。']),
    'c53': ('Hôm nay là sinh nhật tôi, tôi rất vui.', ['今天是我的生日，我很高兴。']),
    'c65': ('Bạn là học sinh à? Bạn học ở trường nào?', ['你是学生吗？你在哪所学校学习？'], ['所']),
    'c73': ('Chiếc váy này đẹp thật, tôi thích quá!', ['这条裙子真漂亮，我太喜欢了！']),
    'c81': ('Hôm nay là thứ Bảy, tôi không muốn đi làm.', ['今天星期六，我不想上班。']),
    'c101': ('Trường đại học đó có 1 500 sinh viên Việt Nam.', ['那所大学有一千五百个越南学生。'], ['所']),
    'c117': ('Mẹ ơi, máy tính của con đâu rồi?', ['妈妈，我的电脑呢？']),
    'c125': ('Năm ngoái anh ấy hai mươi tuổi, năm nay hai mươi mốt tuổi.', ['去年他二十岁，今年二十一岁。']),
}
CAU_1_5 = []
for c in _m.CAU[::4]:
    o = dict(c)
    o['ma'] = 'o' + c['ma'][1:]
    if c['ma'] in SUA_15:
        o['vi'], o['zh'] = SUA_15[c['ma']][:2]
        if len(SUA_15[c['ma']]) > 2: o['goiY'] = SUA_15[c['ma']][2]
    o['np'] = [p if p.startswith('b1-') else f'b{_BAI_NP[p]}-{p}' for p in c.get('np', [])]
    if c['ma'] in GOI_Y_THEM_15: o['goiY'] = list(dict.fromkeys(c.get('goiY', []) + GOI_Y_THEM_15[c['ma']]))
    CAU_1_5.append(o)
CAU = CAU + CAU_1_5


# ---------------- Phần 2 · Hội thoại ----------------
HOI_THOAI = [
    {'ma': 'h1',
     'ten': 'Đi mua quần áo',
     'np': ['b10-wenjia', 'b10-qian', 'b10-liangci3', 'b10-zenmeyang', 'b10-xingrong', 'b8-neng'],
     'luot': [{'ai': '售货员', 'vi': 'Chào chị! Chị muốn mua gì ạ?', 'zh': ['您好！您想买什么？'], 'goiY': ['您']},
              {'ai': '王一雪', 'vi': 'Tôi muốn mua một chiếc áo sơ mi.', 'zh': ['我想买一件衬衫。']},
              {'ai': '售货员', 'vi': 'Chiếc này thế nào? Rất đẹp.', 'zh': ['这件怎么样？很漂亮。']},
              {'ai': '王一雪', 'vi': 'Chiếc áo sơ mi này bao nhiêu tiền?', 'zh': ['这件衬衫多少钱？']},
              {'ai': '售货员', 'vi': 'Chín mươi chín đồng.', 'zh': ['九十九块。'], 'goiY': ['块']},
              {'ai': '王一雪', 'vi': 'Đắt quá! Có cái nào rẻ không?', 'zh': ['太贵了！有便宜的吗？']},
              {'ai': '售货员', 'vi': 'Có. Những chiếc ở bên kia rất rẻ, sáu mươi đồng một chiếc.', 'zh': ['有。那边的很便宜，六十块一件。'], 'goiY': ['那边', '块']},
              {'ai': '王一雪', 'vi': 'Con gái tôi mặc được không?', 'zh': ['我女儿能穿吗？']},
              {'ai': '售货员', 'vi': 'Được ạ.', 'zh': ['能。']},
              {'ai': '王一雪', 'vi': 'Tốt quá, tôi mua hai chiếc.', 'zh': ['太好了，我买两件。']}]},
    {'ma': 'h2',
     'ten': 'Hẹn đi xem phim',
     'np': ['b7-gio', 'b7-ba', 'b7-qianhou', 'b6-lienDong', 'b6-zenme', 'b9-bian'],
     'luot': [{'ai': '白家月', 'vi': 'Thiên Trung, chiều nay bạn có thời gian không?', 'zh': ['天中，今天下午你有时间吗？', '天中，你今天下午有时间吗？']},
              {'ai': '陈天中', 'vi': 'Có. Có việc gì thế?', 'zh': ['有。什么事？']},
              {'ai': '白家月', 'vi': 'Chúng ta đi xem phim nhé!', 'zh': ['我们去看电影吧！']},
              {'ai': '陈天中', 'vi': 'Được! Mấy giờ đi?', 'zh': ['好！几点去？']},
              {'ai': '白家月', 'vi': 'Hai giờ rưỡi. Chúng ta đi bằng gì?', 'zh': ['两点半。我们怎么去？']},
              {'ai': '陈天中', 'vi': 'Đi tàu điện ngầm, mất hai mươi phút.', 'zh': ['坐地铁去，二十分钟。']},
              {'ai': '白家月', 'vi': 'Rạp chiếu phim ở đâu?', 'zh': ['电影院在哪儿？'], 'goiY': ['哪儿']},
              {'ai': '陈天中', 'vi': 'Ở bên phải siêu thị.', 'zh': ['在超市右边。']},
              {'ai': '白家月', 'vi': 'Sau khi xem phim, chúng ta đi ăn tối nhé.', 'zh': ['看电影后，我们去吃晚饭吧。']},
              {'ai': '陈天中', 'vi': 'Được, hai giờ gặp nhau ở trước cửa siêu thị.', 'zh': ['好，两点在超市前边见。'], 'goiY': ['前边']}]},
    {'ma': 'h3',
     'ten': 'Con mèo ở đâu?',
     'np': ['b8-fangwei', 'b8-jieguo', 'b8-mei', 'b8-liangci', 'b9-cunxian', 'b9-bian'],
     'luot': [{'ai': '安妮', 'vi': 'Lý Văn, bạn có nhìn thấy con mèo của mình không?', 'zh': ['李文，你看见我的猫了吗？']},
              {'ai': '李文', 'vi': 'Không nhìn thấy. Nó không ở trong phòng à?', 'zh': ['没看见。它不在房间里吗？']},
              {'ai': '安妮', 'vi': 'Không ở. Trong phòng chỉ có một cái bàn và hai cái ghế.', 'zh': ['不在。房间里只有一张桌子和两把椅子。']},
              {'ai': '李文', 'vi': 'Bạn xem ở dưới bàn đi.', 'zh': ['你看看桌子下面吧。'], 'goiY': ['看看', '下面']},
              {'ai': '安妮', 'vi': 'Dưới bàn có hai quyển sách, không có mèo.', 'zh': ['桌子下面有两本书，没有猫。'], 'goiY': ['下面']},
              {'ai': '李文', 'vi': 'Bên ngoài thì sao? Mình nhìn thấy một con mèo nhỏ ở bên ngoài.', 'zh': ['外边呢？我在外边看见一只小猫。'], 'goiY': ['外边']},
              {'ai': '安妮', 'vi': 'Đúng! Đó là mèo của mình!', 'zh': ['对！那是我的猫！']}]},
    {'ma': 'h4',
     'ten': 'Gọi điện hỏi số điện thoại',
     'np': ['b6-soDT', 'b6-gei', 'b7-ne', 'b7-zaiGioi', 'b8-neng', 'b2-qing'],
     'luot': [{'ai': '刘明', 'vi': 'A lô, xin hỏi Dương Đồng Lạc có ở đó không?', 'zh': ['喂，请问杨同乐在吗？']},
              {'ai': '王一雪', 'vi': 'Anh ấy không có ở đây, anh ấy đang làm việc ở bệnh viện.', 'zh': ['他不在，他在医院工作呢。']},
              {'ai': '刘明', 'vi': 'Anh ấy mấy giờ tan làm?', 'zh': ['他几点下班？']},
              {'ai': '王一雪', 'vi': 'Bảy giờ tối.', 'zh': ['晚上七点。']},
              {'ai': '刘明', 'vi': 'Số điện thoại di động của anh ấy là bao nhiêu?', 'zh': ['他的手机号是多少？'], 'goiY': ['手机号']},
              {'ai': '王一雪', 'vi': 'Tối nay anh ấy gọi điện cho anh nhé.', 'zh': ['今天晚上他给你打电话吧。', '他今天晚上给你打电话吧。']},
              {'ai': '刘明', 'vi': 'Được, cảm ơn chị!', 'zh': ['好，谢谢您！'], 'goiY': ['您']}]},
]

# ---------------- Phần 3 · Đoạn văn ----------------
DOAN_VAN = [
    {'ma': 'd1',
     'ten': 'Một ngày của tôi (Lý Văn kể)',
     'np': ['b7-gio', 'b7-qianhou', 'b6-lienDong', 'b9-zhuangyu', 'b9-he', 'b7-luongTu'],
     'cau': [{'vi': 'Tôi là Lý Văn, tôi học ở một trường đại học.', 'zh': ['我是李文，我在一所大学学习。']},
             {'vi': 'Buổi sáng tôi ăn sáng lúc bảy giờ, bảy rưỡi đi xe buýt đến trường.', 'zh': ['我早上七点吃早饭，七点半坐公共汽车去学校。'], 'goiY': ['早上', '公共汽车']},
             {'vi': 'Buổi sáng tôi có bốn tiết học, mười hai giờ tan học.', 'zh': ['上午我有四节课，十二点下课。'], 'goiY': ['上午']},
             {'vi': 'Sau khi tan học, tôi và bạn đi ăn trưa.', 'zh': ['下课后，我和朋友去吃午饭。']},
             {'vi': 'Buổi chiều tôi đọc sách ở hiệu sách.', 'zh': ['下午我在书店看书。'], 'goiY': ['看书']},
             {'vi': 'Buổi tối tôi gọi điện cho mẹ ở nhà.', 'zh': ['晚上我在家给妈妈打电话。'], 'goiY': ['在家']},
             {'vi': 'Mười một giờ tôi nghỉ ngơi.', 'zh': ['十一点我休息。', '我十一点休息。']}]},
    {'ma': 'd2',
     'ten': 'Đi chợ hoa quả (Vương Nhất Tuyết kể)',
     'np': ['b10-wenjia', 'b10-qian', 'b10-xingrong', 'b10-liangci3', 'b10-zhina', 'b9-cunxian'],
     'cau': [{'vi': 'Hôm nay là chủ nhật, tôi không đi làm.', 'zh': ['今天星期天，我不上班。'], 'goiY': ['星期天']},
             {'vi': 'Buổi sáng tôi và chồng đi cửa hàng mua hoa quả.', 'zh': ['上午我和老公去商店买水果。'], 'goiY': ['上午', '老公', '商店']},
             {'vi': 'Cửa hàng ở bên trái nhà tôi, cửa hàng có rất nhiều hoa quả.', 'zh': ['商店在我家左边，商店里有很多水果。'], 'goiY': ['很多']},
             {'vi': 'Táo năm đồng một cân, chuối ba đồng rưỡi một cân, rất rẻ.', 'zh': ['苹果五块一斤，香蕉三块五一斤，很便宜。'], 'goiY': ['块']},
             {'vi': 'Nho không rẻ, mười hai đồng một cân.', 'zh': ['葡萄不便宜，十二块一斤。'], 'goiY': ['块']},
             {'vi': 'Chúng tôi mua hai cân táo, ba cân chuối và một quả dưa hấu.', 'zh': ['我们买两斤苹果、三斤香蕉和一个西瓜。']},
             {'vi': 'Con trai tôi rất thích ăn dưa hấu.', 'zh': ['我儿子很喜欢吃西瓜。']}]},
    {'ma': 'd3',
     'ten': 'Nhà tôi (An Ni kể)',
     'np': ['b8-fangwei', 'b8-liangci', 'b9-bian', 'b9-cunxian', 'b9-liangci2', 'b4-you'],
     'cau': [{'vi': 'Nhà tôi ở phía sau trường học.', 'zh': ['我家在学校后边。'], 'goiY': ['后边']},
             {'vi': 'Nhà tôi có ba phòng. Phòng của tôi không to lắm, rất đẹp.', 'zh': ['我家有三个房间。我的房间不太大，很漂亮。']},
             {'vi': 'Trong phòng có một cái bàn và một cái ghế.', 'zh': ['房间里有一张桌子和一把椅子。']},
             {'vi': 'Trên bàn có một cái máy tính và năm quyển sách tiếng Trung.', 'zh': ['桌子上有一台电脑和五本中文书。'], 'goiY': ['中文']},
             {'vi': 'Tôi có một con mèo nhỏ, nó rất đẹp.', 'zh': ['我有一只小猫，它很漂亮。']},
             {'vi': 'Con mèo thích ở dưới ghế.', 'zh': ['小猫喜欢在椅子下边。'], 'goiY': ['下边']},
             {'vi': 'Bên phải nhà tôi có một siêu thị, bên trái là một nhà hàng.', 'zh': ['我家右边有一家超市，左边是一家饭店。']}]},
]
