/* Tự chấm thanh điệu (miễn phí, chạy trên máy học sinh). Soạn 17/12/2026.
   QM_THANH.tachAmTiet: pinyin → âm tiết. QM_SOSANH.soSanh: so dáng cao độ từng âm tiết giữa giọng em và giọng mẫu
   (ranh giới âm tiết của mẫu tính sẵn: data/luyen-nghe.json trường "am", data/am-ranh.json cho Khẩu ngữ).
   Thử trên 171 câu, giọng mẫu dựng lại đổi cao độ / tốc độ: báo nhầm ~4% âm tiết, bắt được ~2/3 lỗi thanh cố ý. */
/* Tách pinyin câu thành âm tiết có thanh, khớp từng chữ Hán (erhua, dấu · thanh nhẹ, biến điệu 3-3).
   tachAmTiet(py, han) → [{c: chữ, py: âm tiết, t: 1..5 (5 = thanh nhẹ), nhe: bool, chap?: [2,3]}] */
(function (G) {
  var AM = new Set(["a", "ai", "an", "ang", "ao", "ba", "bai", "ban", "bang", "bao", "bei", "ben", "beng", "bi", "bian", "biang", "biao", "bie", "bin", "bing", "bo", "bong", "bu", "ca", "cai", "can", "cang", "cao", "ce", "cei", "cen", "ceng", "cha", "chai", "chan", "chang", "chao", "che", "chen", "cheng", "chi", "chong", "chou", "chu", "chua", "chuai", "chuan", "chuang", "chui", "chun", "chuo", "ci", "cong", "cou", "cu", "cuan", "cui", "cun", "cuo", "da", "dai", "dan", "dang", "dao", "de", "dei", "den", "deng", "di", "dia", "dian", "diao", "die", "din", "ding", "diu", "dong", "dou", "du", "duan", "dui", "dun", "duo", "e", "ei", "en", "eng", "er", "fa", "fan", "fang", "fei", "fen", "feng", "fiao", "fo", "fou", "fu", "ga", "gai", "gan", "gang", "gao", "ge", "gei", "gen", "geng", "gong", "gou", "gu", "gua", "guai", "guan", "guang", "gui", "gun", "guo", "ha", "hai", "han", "hang", "hao", "he", "hei", "hen", "heng", "hm", "hng", "hong", "hou", "hu", "hua", "huai", "huan", "huang", "hui", "hun", "huo", "ji", "jia", "jian", "jiang", "jiao", "jie", "jin", "jing", "jiong", "jiu", "ju", "juan", "jue", "jun", "ka", "kai", "kan", "kang", "kao", "ke", "kei", "ken", "keng", "kong", "kou", "ku", "kua", "kuai", "kuan", "kuang", "kui", "kun", "kuo", "la", "lai", "lan", "lang", "lao", "le", "lei", "len", "leng", "li", "lia", "lian", "liang", "liao", "lie", "lin", "ling", "liu", "lo", "long", "lou", "lu", "luan", "lun", "luo", "lv", "lve", "m", "ma", "mai", "man", "mang", "mao", "me", "mei", "men", "meng", "mi", "mian", "miao", "mie", "min", "ming", "miu", "mo", "mou", "mu", "n", "na", "nai", "nan", "nang", "nao", "ne", "nei", "nen", "neng", "ng", "ni", "nia", "nian", "niang", "niao", "nie", "nin", "ning", "niu", "nong", "nou", "nu", "nuan", "nun", "nuo", "nv", "nve", "o", "ou", "pa", "pai", "pan", "pang", "pao", "pei", "pen", "peng", "pi", "pian", "piao", "pie", "pin", "ping", "po", "pou", "pu", "qi", "qia", "qian", "qiang", "qiao", "qie", "qin", "qing", "qiong", "qiu", "qu", "quan", "que", "qun", "ran", "rang", "rao", "re", "ren", "reng", "ri", "rong", "rou", "ru", "rua", "ruan", "rui", "run", "ruo", "sa", "sai", "san", "sang", "sao", "se", "sen", "seng", "sha", "shai", "shan", "shang", "shao", "she", "shei", "shen", "sheng", "shi", "shou", "shu", "shua", "shuai", "shuan", "shuang", "shui", "shun", "shuo", "si", "song", "sou", "su", "suan", "sui", "sun", "suo", "ta", "tai", "tan", "tang", "tao", "te", "tei", "teng", "ti", "tian", "tiao", "tie", "ting", "tong", "tou", "tu", "tuan", "tui", "tun", "tuo", "wa", "wai", "wan", "wang", "wei", "wen", "weng", "wo", "wong", "wu", "xi", "xia", "xian", "xiang", "xiao", "xie", "xin", "xing", "xiong", "xiu", "xu", "xuan", "xue", "xun", "ya", "yan", "yang", "yao", "ye", "yi", "yin", "ying", "yo", "yong", "you", "yu", "yuan", "yue", "yun", "za", "zai", "zan", "zang", "zao", "ze", "zei", "zen", "zeng", "zha", "zhai", "zhan", "zhang", "zhao", "zhe", "zhei", "zhen", "zheng", "zhi", "zhong", "zhou", "zhu", "zhua", "zhuai", "zhuan", "zhuang", "zhui", "zhun", "zhuo", "zi", "zong", "zou", "zu", "zuan", "zui", "zun", "zuo"]);
  var DAU = { 'āēīōūǖ': 1, 'áéíóúǘ': 2, 'ǎěǐǒǔǚ': 3, 'àèìòùǜ': 4 };
  function thanhCua(s) { for (var k in DAU) for (var i = 0; i < s.length; i++) if (k.indexOf(s[i]) >= 0) return DAU[k]; return 5; }
  function boDau(s) {
    return s.normalize('NFD').replace(/ü/g, 'v').replace(/[̀-ͯ]/g, '').replace(/ü/g, 'v').toLowerCase();
  }
  // các cách tách một từ (không dấu cách) thành âm tiết; trả về mảng các cách, mỗi cách là mảng [đầu, cuối)
  function cachTach(w) {
    var b = boDau(w), n = b.length, memo = {};
    function f(i) {
      if (i === n) return [[]];
      if (memo[i]) return memo[i];
      var out = [];
      for (var j = Math.min(n, i + 6); j > i; j--) {
        var s = b.slice(i, j), er = false;
        if (!AM.has(s) && s.length > 1 && s[s.length - 1] === 'r' && AM.has(s.slice(0, -1)) && s !== 'er') er = true;
        if (AM.has(s) || er) {
          if (b[j] && /[aeiouv]/.test(b[j]) && /[ngr]$/.test(s) && !er) { /* để DP thử cả 2 cách */ }
          f(j).forEach(function (r) { if (out.length < 12) out.push([[i, j, er]].concat(r)); });
        }
      }
      return (memo[i] = out);
    }
    return f(0);
  }
  function tachAmTiet(py, han) {
    var chu = [].filter.call(han, function (c) { return /[一-鿿〇]/.test(c); });
    var tu = [], nhe = false;
    String(py).replace(/([^\s,.;:!?，。！？、“”"'’\-·]+)|(·)/g, function (m, w, dot) {
      if (dot) { nhe = true; return m; }
      tu.push({ w: w, nhe: nhe }); nhe = false; return m;
    });
    // mỗi từ: các cách tách; chọn tổ hợp sao cho tổng âm tiết (tính cả 儿) = số chữ
    var C = tu.map(function (x) { return cachTach(x.w); });
    var can = chu.length, best = null;
    (function thu(k, tong, chon) {
      if (best) return;
      if (k === C.length) { if (tong === can) best = chon.slice(); return; }
      for (var i = 0; i < C[k].length; i++) {
        var c = C[k][i], them = c.length + c.filter(function (s) { return s[2]; }).length;
        if (tong + them > can) continue;
        chon.push(i); thu(k + 1, tong + them, chon); chon.pop();
        if (best) return;
      }
    })(0, 0, []);
    if (!best) return null;
    var ds = [], ci = 0;
    tu.forEach(function (x, k) {
      C[k][best[k]].forEach(function (s, j) {
        var p = x.w.slice(s[0], s[1]);
        ds.push({ c: chu[ci++], py: p, t: thanhCua(p), nhe: (j === 0 && x.nhe) });
        if (s[2]) ci++;                                   // 儿 của âm tiết uốn lưỡi
      });
    });
    // biến điệu 3-3: âm trước đọc thành thanh 2 (chấp nhận cả 2 và 3 vì cách ngắt câu có thể khác)
    for (var i = 0; i < ds.length - 1; i++) if (ds[i].t === 3 && ds[i + 1].t === 3) ds[i].chap = [2, 3];
    return ds;
  }

  var X = { tachAmTiet: tachAmTiet };
  if (typeof module !== 'undefined') module.exports = X; else G.QM_THANH = X;
})(this);

/* So thanh điệu từng âm tiết giữa giọng em và giọng mẫu.
   Giọng mẫu có sẵn ranh giới từng chữ (rg, giây, tính từ đầu đoạn mẫu). Giọng em được căn theo giọng mẫu bằng DTW
   trên đặc trưng phổ, rồi so dáng đường cao độ của từng âm tiết (sau khi quy về bán cung, cân theo âm vực từng người). */
(function (G) {
  var H = 160, FS = 16000, NGUONG = 2.5;                       // bước 10 ms ở 16 kHz
  function ve16k(x, sr) {                         // đổi về 16 kHz (lọc trung bình + nội suy tuyến tính)
    if (sr === FS) return x;
    var r = sr / FS, n = Math.floor(x.length / r), y = new Float32Array(n), k = Math.max(1, Math.round(r));
    for (var i = 0; i < n; i++) { var p = i * r, s = 0, c = 0; for (var q = 0; q < k; q++) { var v = x[Math.floor(p) + q]; if (v != null) { s += v; c++; } } y[i] = c ? s / c : 0; }
    return y;
  }
  /* FFT thực 512 điểm (Cooley–Tukey) */
  var N = 512, COS = new Float32Array(N / 2), SIN = new Float32Array(N / 2), REV = new Uint16Array(N), HAN = new Float32Array(400);
  (function () { for (var i = 0; i < N / 2; i++) { COS[i] = Math.cos(2 * Math.PI * i / N); SIN[i] = -Math.sin(2 * Math.PI * i / N); }
    for (i = 0; i < N; i++) { var r = 0, v = i; for (var b = 0; b < 9; b++) { r = (r << 1) | (v & 1); v >>= 1; } REV[i] = r; }
    for (i = 0; i < 400; i++) HAN[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / 399); })();
  function fft(re, im) {
    for (var i = 0; i < N; i++) { var j = REV[i]; if (j > i) { var t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (var s = 2; s <= N; s <<= 1) { var h = s >> 1, st = N / s;
      for (var a = 0; a < N; a += s) for (var k = 0; k < h; k++) {
        var c = COS[k * st], sn = SIN[k * st], xr = re[a + k + h] * c - im[a + k + h] * sn, xi = re[a + k + h] * sn + im[a + k + h] * c;
        re[a + k + h] = re[a + k] - xr; im[a + k + h] = im[a + k] - xi; re[a + k] += xr; im[a + k] += xi; } }
  }
  var NB = 20, BANG = (function () {               // 20 dải mel 100–6000 Hz
    var mel = function (f) { return 2595 * Math.log10(1 + f / 700); }, inv = function (m) { return 700 * (Math.pow(10, m / 2595) - 1); };
    var lo = mel(100), hi = mel(6000), pts = []; for (var i = 0; i < NB + 2; i++) pts.push(Math.floor(inv(lo + (hi - lo) * i / (NB + 1)) / FS * N));
    return pts;
  })();
  function pho(y) {                               // log-mel từng khung 10 ms
    var nf = Math.max(0, Math.floor((y.length - 400) / H) + 1), out = [], re = new Float32Array(N), im = new Float32Array(N);
    for (var f = 0; f < nf; f++) {
      re.fill(0); im.fill(0); for (var i = 0; i < 400; i++) re[i] = y[f * H + i] * HAN[i];
      fft(re, im); var p = new Float32Array(N / 2 + 1); for (i = 0; i <= N / 2; i++) p[i] = re[i] * re[i] + im[i] * im[i];
      var v = new Float32Array(NB);
      for (var b = 0; b < NB; b++) { var s = 0, a = BANG[b], c = BANG[b + 1], d = BANG[b + 2];
        for (i = a; i < c; i++) s += p[i] * (i - a) / Math.max(1, c - a); for (i = c; i < d; i++) s += p[i] * (d - i) / Math.max(1, d - c);
        v[b] = s; }
      out.push(v);
    }
    var mx = 1e-12; out.forEach(function (v) { for (var b = 0; b < NB; b++) if (v[b] > mx) mx = v[b]; });
    var san = mx * 3e-4;                           // sàn nhiễu: khoảng lặng của mẫu (sạch) và của em (có tiếng ồn) coi như nhau
    out.forEach(function (v) { for (var b = 0; b < NB; b++) v[b] = Math.log(v[b] + san); });
    return out;
  }
  function caoDo(y) {                             // F0 (Hz, 0 = không kêu) + năng lượng, bước 10 ms, khung 30 ms
    var W = 480, lo = Math.floor(FS / 450), hi = Math.ceil(FS / 70), f0 = [], en = [], i;
    for (var s = 0; s + W + hi < y.length; s += H) {
      var e = 0; for (i = 0; i < W; i++) e += y[s + i] * y[s + i]; en.push(Math.sqrt(e / W));
      var best = 0, bl = 0, cs = [];
      for (var l = lo; l <= hi; l++) { var c = 0, e2 = 0; for (i = 0; i < W; i += 2) { c += y[s + i] * y[s + i + l]; e2 += y[s + i + l] * y[s + i + l]; } c = c / Math.sqrt(e / 2 * e2 + 1e-12); cs[l] = c; if (c > best) { best = c; bl = l; } }
      if (best > 0.45) {
        for (var l2 = lo; l2 < bl; l2++) if (cs[l2] > best * 0.9 && cs[l2] >= (cs[l2 - 1] || 0) && cs[l2] >= (cs[l2 + 1] || 0)) { bl = l2; break; }
        var a1 = cs[bl - 1] || cs[bl], a2 = cs[bl], a3 = cs[bl + 1] || cs[bl], dd = a1 - 2 * a2 + a3, dl = dd ? 0.5 * (a1 - a3) / dd : 0;
        f0.push(FS / (bl + Math.max(-0.5, Math.min(0.5, dl))));
      } else f0.push(0);
    }
    var pk = 1e-9; en.forEach(function (v) { if (v > pk) pk = v; });
    for (i = 0; i < f0.length; i++) if (en[i] < pk * 0.04) f0[i] = 0;
    var v = f0.filter(Boolean).sort(function (a, b) { return a - b; }), med = v[v.length >> 1] || 200;
    for (i = 0; i < f0.length; i++) if (f0[i]) { var t = 12 * Math.log2(f0[i] / med);
      if (Math.abs(t - 12) < 2.5) f0[i] /= 2; else if (Math.abs(t + 12) < 2.5) f0[i] *= 2; else if (Math.abs(t) > 10) f0[i] = 0; }
    var o = f0.slice();
    for (i = 2; i < f0.length - 2; i++) { var w = [f0[i - 2], f0[i - 1], f0[i], f0[i + 1], f0[i + 2]].filter(Boolean).sort(function (a, b) { return a - b; }); o[i] = f0[i] && w.length >= 3 ? w[w.length >> 1] : 0; }
    return { f0: o, en: en, pk: pk };
  }
  function vung(en, pk) { var t = pk * 0.05, a = 0, b = en.length - 1; while (a < b && en[a] < t) a++; while (b > a && en[b] < t) b--; return [a, b]; }
  function phanTich(x, sr) {
    var y = ve16k(x, sr), C = caoDo(y), M = pho(y), n = Math.min(C.f0.length, M.length), v = vung(C.en.slice(0, n), C.pk);
    // chuẩn hoá phổ theo trung bình cả câu (bớt khác biệt micro / giọng)
    var mu = new Float32Array(NB), c = 0; for (var i = v[0]; i <= v[1]; i++) { for (var b = 0; b < NB; b++) mu[b] += M[i][b]; c++; }
    for (b = 0; b < NB; b++) mu[b] /= Math.max(1, c);
    for (i = 0; i < n; i++) for (b = 0; b < NB; b++) M[i][b] -= mu[b];
    return { f0: C.f0.slice(0, n), en: C.en.slice(0, n), mel: M.slice(0, n), a: v[0], b: v[1] };
  }
  function dtw(A, B) {                            // A: mẫu, B: em → với mỗi khung mẫu, khung em tương ứng (trung bình)
    var n = A.length, m = B.length, INF = 1e18, D = new Float64Array((n + 1) * (m + 1)).fill(INF), w = Math.max(20, Math.round(Math.max(n, m) * 0.3));
    D[0] = 0;
    for (var i = 1; i <= n; i++) { var jc = Math.round(i * m / n), j0 = Math.max(1, jc - w), j1 = Math.min(m, jc + w);
      for (var j = j0; j <= j1; j++) { var d = 0, a = A[i - 1], bb = B[j - 1]; for (var k = 0; k < NB; k++) { var z = a[k] - bb[k]; d += z * z; } d = Math.sqrt(d);
        var p = D[(i - 1) * (m + 1) + j - 1], q = D[(i - 1) * (m + 1) + j] + d * 0.3, r = D[i * (m + 1) + j - 1] + d * 0.3;
        D[i * (m + 1) + j] = d + Math.min(p, q, r); } }
    var map = new Array(n), i2 = n, j2 = m, acc = {};
    while (i2 > 0 && j2 > 0) {
      (acc[i2 - 1] = acc[i2 - 1] || []).push(j2 - 1);
      var p2 = D[(i2 - 1) * (m + 1) + j2 - 1], q2 = D[(i2 - 1) * (m + 1) + j2], r2 = D[i2 * (m + 1) + j2 - 1];
      if (p2 <= q2 && p2 <= r2) { i2--; j2--; } else if (q2 < r2) i2--; else j2--;
    }
    for (i = 0; i < n; i++) { var L = acc[i]; map[i] = L ? L.reduce(function (s, x) { return s + x; }, 0) / L.length : (i ? map[i - 1] : 0); }
    return map;
  }
  function amVuc(f0, a, b) { var v = []; for (var i = a; i <= b; i++) if (f0[i]) v.push(f0[i]); v.sort(function (x, y) { return x - y; });
    if (v.length < 8) return null; var med = v[v.length >> 1], st = function (f) { return 12 * Math.log2(f / med); };
    return { med: med, thap: st(v[Math.floor(v.length * 0.1)]), cao: st(v[Math.floor(v.length * 0.9)]) }; }
  function doanCao(f0, a, b, R) {                 // đoạn bán cung của một âm tiết: bỏ 18% hai đầu, bỏ điểm lệch, tính độ dốc (Theil–Sen) + mức
    var m = Math.round((b - a) * 0.18), p = [];
    for (var k = a + m; k < b - m; k++) if (f0[k]) p.push([(k - a) / Math.max(1, b - a), 12 * Math.log2(f0[k] / R.med)]);
    if (p.length < 4) return null;
    var vs = p.map(function (x) { return x[1]; }).sort(function (x, y) { return x - y; }), md = vs[vs.length >> 1];
    p = p.filter(function (x) { return Math.abs(x[1] - md) < 4.5; });
    if (p.length < 4) return null;
    var sl = [];
    for (var i = 0; i < p.length; i++) for (var j = i + 1; j < p.length; j++) if (p[j][0] - p[i][0] > 0.05) sl.push((p[j][1] - p[i][1]) / (p[j][0] - p[i][0]));
    sl.sort(function (x, y) { return x - y; });
    var doc = sl.length ? sl[sl.length >> 1] * (p[p.length - 1][0] - p[0][0]) : 0;    // thay đổi trong đoạn đo được (bán cung)
    var lv = p.map(function (x) { return x[1]; }).sort(function (x, y) { return x - y; });
    return { doc: doc, muc: lv[lv.length >> 1], o: p.map(function (x) { return x[1]; }) };
  }
  /* so một câu: mau/em = {x, sr}; rg = ranh giới từng chữ của mẫu (giây, lệch lechMau); ds = âm tiết (tachAmTiet) */
  function soSanh(mau, em, rg, lechMau, ds) {
    var A = phanTich(mau.x, mau.sr), B = phanTich(em.x, em.sr);
    if (B.b - B.a < 20) return null;
    var RA = amVuc(A.f0, A.a, A.b), RB = amVuc(B.f0, B.a, B.b); if (!RA || !RB) return null;
    var map = dtw(A.mel.slice(A.a, A.b + 1), B.mel.slice(B.a, B.b + 1));
    var toEm = function (fr) { fr = Math.max(A.a, Math.min(A.b, fr)) - A.a; return B.a + map[Math.min(map.length - 1, Math.round(fr))]; };
    var rgA = rg;   // ranh giới theo âm tiết (N + 1 mốc, giây)
    var tile = Math.max(0.5, Math.min(2, (RA.cao - RA.thap) / Math.max(1, RB.cao - RB.thap)));   // cân âm vực em theo mẫu
    var kq = ds.map(function (d, i) {
      var a = Math.round((rgA[i] + lechMau) * 100), b = Math.round((rgA[i + 1] + lechMau) * 100);
      var o = { c: d.c, py: d.py, t: d.t, ket: 'bo' };
      if (d.t === 5 || d.nhe) return o;
      var sa = doanCao(A.f0, a, b, RA), sb = doanCao(B.f0, Math.round(toEm(a)), Math.round(toEm(b)), RB);
      o.mau = sa; o.em = sb;
      if (!sa || !sb) { o.ket = '?'; return o; }
      var Sm = sa.doc, Ss = sb.doc * tile, Lm = sa.muc, Ls = sb.muc * tile;
      o.Sm = Sm; o.Ss = Ss; o.Lm = Lm; o.Ls = Ls;
      var cung = Sm * Ss > 0 && Math.min(Math.abs(Sm), Math.abs(Ss)) > 1.2;       // cùng chiều lên / xuống thì không tính chênh độ lớn
      o.diem = (cung ? 0 : Math.abs(Sm - Ss)) + 0.4 * Math.abs(Lm - Ls);
      if (Math.abs(Lm - Ls) > 8.5) { o.ket = '?'; o.diem = null; return o; }   // lệch cả quãng: thường do đo cao độ / căn hàng sai, không kết luận
      o.ket = o.diem > NGUONG ? 'sai' : 'dung';
      if (o.ket === 'sai') o.loi = Math.abs(Sm - Ss) >= 0.4 * Math.abs(Lm - Ls) ? (Sm < Ss ? 'xuong' : 'len') : (Lm > Ls ? 'cao' : 'thap');
      return o;
    });
    var xd = kq.filter(function (o) { return o.ket === 'dung' || o.ket === 'sai'; });
    return { ds: kq, diem: xd.length ? Math.round(100 * xd.filter(function (o) { return o.ket === 'dung'; }).length / xd.length) : null };
  }
  var X = { soSanh: soSanh, phanTich: phanTich, datNguong: function (v) { NGUONG = v; } };
  if (typeof module !== 'undefined') module.exports = X; else G.QM_SOSANH = X;
})(this);
