#!/usr/bin/env python3
"""Câu nghe của trang Luyện số đếm (Bài 4 HSK 3.0). CHỈ dùng câu đã có giọng thu trong assets/am/ban-do.json (cô chốt 02/01/2027).
Chạy: python3 tools/luyen_so/nghe.py  → ghi data/bai/luyen-so-dem.json; câu chưa có file thì báo và bỏ.
Mỗi dòng: (số, câu, pinyin của câu; '' = câu chỉ là con số, web tự sinh pinyin)."""
import json, os
GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
T = lambda a: a
DS = [
 (14,'十四',''),(16,'十六',''),(17,'十七',''),(20,'二十',''),(22,'二十二',''),(40,'四十',''),(50,'五十',''),(90,'九十',''),(99,'九十九',''),
 (12,'我女儿十二岁。',"Wǒ nǚ'ér shí'èr suì."),
 (15,'去年我十五岁。','Qùnián wǒ shíwǔ suì.'),
 (16,'她今年十六岁。','Tā jīnnián shíliù suì.'),
 (18,'我今年十八岁。','Wǒ jīnnián shíbā suì.'),
 (18,'明年我十八岁。','Míngnián wǒ shíbā suì.'),
 (19,'我今年十九岁。','Wǒ jīnnián shíjiǔ suì.'),
 (20,'她有二十个学生。','Tā yǒu èrshí ge xué·shēng.'),
 (22,'我有二十二个中国朋友。',"Wǒ yǒu èrshí'èr ge Zhōngguó péngyou."),
 (23,'她有二十三个学生。','Tā yǒu èrshísān ge xué·shēng.'),
 (25,'他今年二十五岁。','Tā jīnnián èrshíwǔ suì.'),
 (29,'大女儿今年二十九岁。',"Dà nǚ'ér jīnnián èrshíjiǔ suì."),
 (30,'他妻子今年三十岁。','Tā qīzi jīnnián sānshí suì.'),
 (31,'我哥哥三十一岁。','Wǒ gēge sānshíyī suì.'),
 (35,'我老公今年三十五岁。','Wǒ lǎogōng jīnnián sānshíwǔ suì.'),
 (40,'我妈妈今年四十岁。','Wǒ māma jīnnián sìshí suì.'),
 (45,'我妈妈今年四十五岁。','Wǒ māma jīnnián sìshíwǔ suì.'),
 (50,'我爸爸今年五十岁。','Wǒ bàba jīnnián wǔshí suì.'),
 (60,'他今年六十岁。','Tā jīnnián liùshí suì.'),
 (75,'她今年七十五岁了。','Tā jīnnián qīshíwǔ suì le.'),
 (78,'我姥姥今年七十八岁了。','Wǒ lǎolao jīnnián qīshíbā suì le.'),
 (80,'她今年八十岁了。','Tā jīnnián bāshí suì le.'),
 (90,'他今年九十岁了。','Tā jīnnián jiǔshí suì le.'),
 (99,'我们有九十九个学生。','Wǒmen yǒu jiǔshíjiǔ ge xué·shēng.'),
 (100,'一百',''),(101,'一百零一',''),(108,'一百零八',''),(110,'一百一十',''),(200,'两百',''),(208,'二百零八',''),(999,'九百九十九',''),
 (101,'他爷爷今年一百零一岁。','Tā yéye jīnnián yìbǎi líng yī suì.'),
 (108,'他有一百零八个朋友。','Tā yǒu yìbǎi líng bā ge péngyou.'),
 (110,'我们有一百一十个学生。','Wǒmen yǒu yìbǎi yīshí ge xué·shēng.'),
 (120,'她有一百二十个学生。','Tā yǒu yìbǎi èrshí ge xué·shēng.'),
 (205,'我们有两百零五个学生。','Wǒmen yǒu liǎngbǎi líng wǔ ge xué·shēng.'),
 (208,'我们有二百零八个学生。','Wǒmen yǒu èrbǎi líng bā ge xué·shēng.'),
 (300,'我们有三百个学生。','Wǒmen yǒu sānbǎi ge xué·shēng.'),
 (320,'我们有三百二十个学生。','Wǒmen yǒu sānbǎi èrshí ge xué·shēng.'),
 (486,'我们有四百八十六个学生。','Wǒmen yǒu sìbǎi bāshíliù ge xué·shēng.'),
 (1000,'一千',''),(1005,'一千零五',''),(1010,'一千零一十',''),(1528,'一千五百二十八',''),(2000,'两千',''),(3000,'三千',''),(10000,'一万',''),(20000,'两万',''),(100000,'十万',''),
 (1000,'他们有一千个学生。','Tāmen yǒu yìqiān ge xué·shēng.'),
 (1001,'我们有一千零一个学生。','Wǒmen yǒu yìqiān líng yī ge xué·shēng.'),
 (1050,'我们有一千零五十个学生。','Wǒmen yǒu yìqiān líng wǔshí ge xué·shēng.'),
 (1500,'他有一千五百个朋友。','Tā yǒu yìqiān wǔbǎi ge péngyou.'),
 (1528,'他有一千五百二十八个朋友。','Tā yǒu yìqiān wǔbǎi èrshíbā ge péngyou.'),
 (2000,'我们有两千个学生。','Wǒmen yǒu liǎngqiān ge xué·shēng.'),
 (10000,'我们有一万个学生。','Wǒmen yǒu yíwàn ge xué·shēng.'),
]
def main():
    bd = json.load(open(os.path.join(GOC, 'assets/am/ban-do.json'), encoding='utf-8')); ra = []
    for so, cau, py in DS:
        f = bd.get(cau)
        if not f or '|' in f or not os.path.exists(os.path.join(GOC, f)): print('CHƯA CÓ GIỌNG, bỏ:', cau); continue
        ra.append({'so': so, 'cau': cau, 'py': py, 'doc': f})
    with open(os.path.join(GOC, 'data/bai/luyen-so-dem.json'), 'w', encoding='utf-8') as o:
        o.write('{"nghe":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False) for x in ra) + '\n]}\n')
    for a, b in ((0, 99), (100, 999), (1000, 10**9)): print(a, b, len([x for x in ra if a <= x['so'] <= b]), 'câu,', len({x['so'] for x in ra if a <= x['so'] <= b}), 'số khác nhau')
if __name__ == '__main__': main()
