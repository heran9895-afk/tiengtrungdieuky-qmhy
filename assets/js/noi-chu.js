/* =========================================================
   PIKACHU CHỮ HÁN 连连看 (tên cô chốt 13/12/2026; thư mục giữ noi-chu) · Kho từ vựng 9 cấp · Tiếng Trung Diệu Kỳ (13/12/2026)
   Chọn cấp + chặng 20 từ (cùng cách chia chặng với Luyện tập) + kiểu + mức.
   Kiểu: 🀄 Chữ Hán ↔ Nghĩa (mỗi từ một cặp ô) · 🧩 Ghép chữ thành từ (từ 2 chữ, mỗi chữ một ô, ghép 2 ô thành từ).
   Luật nối: đường nối gồm tối đa 3 đoạn thẳng (rẽ tối đa 2 lần), đi qua ô trống hoặc vòng ra ngoài mép bàn.
   Mức: Dễ 6 phút · Trung bình 4 phút · Khó 3 phút + ô dồn xuống sau mỗi cặp. Hết nước đi thì máy tự đảo bàn.
   Không gửi điểm; kỷ lục + chặng đã qua lưu trên máy (qmhy:noi-chu).
   Phát âm khi nối đúng: HSK 1–6 (file Gemini / bảng tra); 7–9, Mở rộng chỉ phát khi có file, không dùng giọng máy.
   Cần tu-vung-chung.js (QM_TV) nhúng trước.
   ========================================================= */
(function () {
  const TV = window.QM_TV, goc = document.getElementById('noi-chu');
  if (!goc || !TV) return;
  const esc = TV.esc, CHANG = window.QM_CHANG || 20;
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const KIEU = { nghia: '🀄 Chữ Hán ↔ Nghĩa', ghep: '🧩 Ghép chữ thành từ' };
  const MUC = {
    de: { ten: 'Dễ', giay: 360, don: false, goiY: 5 },
    tb: { ten: 'Trung bình', giay: 240, don: false, goiY: 3 },
    kho: { ten: 'Khó', giay: 180, don: true, goiY: 2 }
  };
  const CAP = TV.CAP.filter(c => c !== 'BAI');
  const KHOA_CHON = 'qmhy:noi-chu-chon', KHOA_KQ = 'qmhy:noi-chu';
  const S = Object.assign({ cap: '1', chang: 0, kieu: 'nghia', muc: 'de' }, store.get(KHOA_CHON, {}));
  const q = new URLSearchParams(location.search);
  if (CAP.includes(q.get('cap'))) { S.cap = q.get('cap'); S.chang = Math.max(0, (+q.get('chang') || 1) - 1); }
  if (!CAP.includes(S.cap)) S.cap = '1';
  if (!KIEU[S.kieu]) S.kieu = 'nghia';
  if (!MUC[S.muc]) S.muc = 'de';

  goc.innerHTML = `
    <div class="lt-thanh nc-thanh">
      <label class="lt-o"><span class="lt-o-nhan">Cấp</span><select class="nc-cap" aria-label="Chọn cấp">${CAP.map(c => `<option value="${c}">${esc(TV.tenCap(c))}</option>`).join('')}</select></label>
      <label class="lt-o"><span class="lt-o-nhan">Chặng</span><select class="nc-chang" aria-label="Chọn chặng"></select></label>
      <label class="lt-o"><span class="lt-o-nhan">Kiểu</span><select class="nc-kieu" aria-label="Chọn kiểu">${Object.keys(KIEU).map(k => `<option value="${k}">${KIEU[k]}</option>`).join('')}</select></label>
      <label class="lt-o"><span class="lt-o-nhan">Mức độ</span><select class="nc-muc" aria-label="Chọn mức độ">${Object.keys(MUC).map(k => `<option value="${k}">${MUC[k].ten}</option>`).join('')}</select></label>
    </div>
    <div class="nc-game">
      <div class="nc-hud" hidden>
        <span class="nc-gio"><i></i><b>0:00</b></span>
        <span class="nc-diem">0 điểm</span>
        <span class="nc-con"></span>
        <button type="button" class="nc-nut nc-goi-y" title="Gợi ý một cặp">💡 <span></span></button>
        <button type="button" class="nc-nut nc-dao" title="Đảo bàn (trừ 15 giây)">🔀</button>
        <button type="button" class="nc-nut nc-dung" title="Tạm dừng">❚❚</button>
        <button type="button" class="nc-nut nc-am" title="Bật / tắt âm thanh hiệu ứng"></button>
      </div>
      <div class="nc-bao" aria-live="polite"></div>
      <div class="nc-ban-khung"><div class="nc-ban"></div><svg class="nc-duong" aria-hidden="true"></svg>
        <div class="nc-man"></div></div>
    </div>`;
  const $ = s => goc.querySelector(s);
  const sCap = $('.nc-cap'), sChang = $('.nc-chang'), sKieu = $('.nc-kieu'), sMuc = $('.nc-muc'), thanh = $('.nc-thanh');
  const hud = $('.nc-hud'), ban = $('.nc-ban'), svg = $('.nc-duong'), man = $('.nc-man'), bao = $('.nc-bao'), khung = $('.nc-ban-khung');
  sCap.value = S.cap; sKieu.value = S.kieu; sMuc.value = S.muc;

  /* ===== ÂM THANH HIỆU ỨNG (Web Audio, không cần file) ===== */
  let AC = null, amBat = (() => { try { return localStorage.getItem('qm-am-hieu-ung') !== '0'; } catch (e) { return true; } })();
  function tone(f, dur, type = 'triangle', vol = .25, delay = 0, f2 = null) {
    if (!amBat) return;
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + .02);
    } catch (e) {}
  }
  const sfx = {
    chon() { tone(880, .06, 'square', .08); },
    dung(c) { const k = Math.pow(2, Math.min(c, 6) / 12); tone(660 * k, .1); tone(990 * k, .18, 'triangle', .2, .07); },
    sai() { tone(170, .25, 'sawtooth', .15, 0, 90); },
    dao() { [400, 500, 600, 700].forEach((f, i) => tone(f, .08, 'sine', .15, i * .05)); },
    thang() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .25, i * .14)); },
    thua() { [523, 440, 349, 262].forEach((f, i) => tone(f, .22, 'triangle', .25, i * .15)); }
  };
  const veAm = () => { $('.nc-am').textContent = amBat ? '🔔' : '🔕'; };
  veAm();
  $('.nc-am').onclick = () => { amBat = !amBat; try { localStorage.setItem('qm-am-hieu-ung', amBat ? '1' : '0'); } catch (e) {} veAm(); };

  /* ===== DỮ LIỆU ===== */
  let DS = [];   // toàn bộ từ của cấp đang chọn (đúng thứ tự kho, như Luyện tập)
  const KQ = () => store.get(KHOA_KQ, {});
  const khoaKL = () => [S.cap, S.chang, S.kieu, S.muc].join('|');
  const nghiaNgan = s => {
    let t = String(s || '').split(/\n/)[0].split(/[②③④⑤]/)[0].replace(/[①]/g, '').split(/[;；]/)[0].replace(/\s*[（(][^）)]*[）)]\s*/g, ' ').replace(/\s+/g, ' ').trim();
    if (t.length > 32) t = t.split(/[,，]/)[0].trim();
    return t || String(s || '').trim();
  };
  const la2Chu = w => /^[㐀-鿿]{2}$/.test(w.han || '');
  function veChang() {
    const n = Math.ceil(DS.length / CHANG), kq = KQ();
    sChang.innerHTML = Array.from({ length: n }, (_, i) => {
      const qua = Object.keys(kq).some(k => k.startsWith(S.cap + '|' + i + '|') && kq[k].qua);
      return `<option value="${i}">Chặng ${i + 1} · từ ${i * CHANG + 1}–${Math.min(DS.length, (i + 1) * CHANG)}${qua ? ' ✓' : ''}</option>`;
    }).join('');
    if (S.chang >= n) S.chang = 0;
    sChang.value = S.chang;
  }
  /* Ghép chữ: lấy từ 2 chữ của chặng; thiếu (dưới 10 từ) thì bù từ chặng trước rồi chặng sau.
     Không lấy hai từ có chung chữ, để mỗi ô chữ chỉ ghép được với đúng một ô → bàn luôn giải được. */
  /* Từ điển từ 2 chữ của cả kho (tools/tu_2_chu.py): nhận ra từ đúng ngoài bàn + tránh chữ ghép chéo (13/12/2026) */
  let TU2 = null;
  const taiTu2 = () => TU2 ? Promise.resolve(TU2) : fetch((TV.ROOT || '../../../') + 'data/tu-vung/tu-2-chu.json?v=20261213a')
    .then(r => r.json()).then(d => (TU2 = d)).catch(() => (TU2 = {}));
  // Ưu tiên: từ trong chặng (không ghép chéo trước) → thiếu dưới 10 từ thì bù từ chặng gần đó, không ghép chéo → nới nếu vẫn thiếu.
  // "Ghép chéo" = một chữ của từ này với một chữ đã có trên bàn tạo thành một từ khác có trong kho (学 + 生 khi bàn có 学习, 生日).
  function chonTuGhep() {
    const a = S.chang * CHANG, b = a + CHANG;
    const trong = DS.slice(a, b).filter(la2Chu), ngoai = DS.slice(0, a).reverse().concat(DS.slice(b)).filter(la2Chu);
    const dung = new Set(), chon = [], tu = new Set();
    let them = 0;
    const cheo = w => [...w.han].some(c => [...dung].some(d => (TU2[c + d] && !tu.has(c + d)) || (TU2[d + c] && !tu.has(d + c))));
    const thu = (ds, chat, toiDa, laNgoai) => {
      for (const w of ds) {
        if (chon.length >= toiDa) return;
        if (chon.includes(w)) continue;
        const chu = [...new Set(w.han)];
        if (chu.some(c => dung.has(c)) || (chat && cheo(w))) continue;
        chu.forEach(c => dung.add(c)); chon.push(w); tu.add(w.han); if (laNgoai) them++;
      }
    };
    thu(trong, true, CHANG);       // từ của chặng, không ghép chéo
    thu(trong, false, CHANG);      // vẫn ưu tiên giữ từ của chặng (lỡ ghép chéo thì trò khen "từ đúng ngoài bàn", không tính sai)
    thu(ngoai, true, 10, true);    // thiếu dưới 10 từ: bù từ chặng gần đó, không ghép chéo
    thu(ngoai, false, 10, true);
    return { ds: chon, them };
  }

  /* ===== BÀN CHƠI ===== */
  let R = 0, C = 0, o = [], O = {}, G = null;   // o[r][c] = id ô (0 = trống); hàng/cột 0 và cuối là viền ngoài để đường đi vòng
  const DR = [0, 1, 0, -1], DC = [1, 0, -1, 0];
  function hopNhau(a, b) {
    if (a.id === b.id) return null;
    if (G.kieu === 'nghia') {
      if (a.loai === b.loai) return null;
      const h = a.loai === 'han' ? a : b, n = a.loai === 'han' ? b : a;
      return h.w === n.w || nghiaNgan(h.w.nghia) === n.txt ? h.w : null;
    }
    return G.tuGhep[a.txt + b.txt] || G.tuGhep[b.txt + a.txt] || null;
  }
  // Đường nối: tối đa 3 đoạn thẳng, qua ô trống (kể cả viền ngoài). Trả về các điểm gấp khúc [[r,c],…] hoặc null.
  function timDuong(a, b) {
    const H = R + 2, W = C + 2, da = new Set();
    let tang = [{ r: a.r, c: a.c, d: -1, p: [[a.r, a.c]] }];
    for (let t = 0; t < 3; t++) {
      const sau = [];
      for (const n of tang) for (let d = 0; d < 4; d++) {
        if (n.d >= 0 && (d === n.d || d === (n.d + 2) % 4)) continue;
        let r = n.r, c = n.c;
        for (;;) {
          r += DR[d]; c += DC[d];
          if (r < 0 || c < 0 || r >= H || c >= W) break;
          if (r === b.r && c === b.c) return n.p.concat([[r, c]]);
          if (o[r][c]) break;
          const k = (r * W + c) * 4 + d; if (da.has(k)) continue; da.add(k);
          sau.push({ r, c, d, p: n.p.concat([[r, c]]) });
        }
      }
      tang = sau;
    }
    return null;
  }
  const conLai = () => Object.values(O).filter(x => !x.mat);
  function timCap() {
    const ds = shuffle(conLai());
    for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++)
      if (hopNhau(ds[i], ds[j])) { const p = timDuong(ds[i], ds[j]); if (p) return [ds[i], ds[j], p]; }
    return null;
  }
  function datViTri(ds, oTrong) {   // đặt các ô vào danh sách vị trí cho sẵn
    o = Array.from({ length: R + 2 }, () => Array(C + 2).fill(0));
    ds.forEach((x, i) => { const [r, c] = oTrong[i]; x.r = r; x.c = c; o[r][c] = x.id; });
  }
  function daoBan() {   // xáo các ô còn lại trên đúng các vị trí đang có ô, tới khi có nước đi
    const ds = conLai(), vt = ds.map(x => [x.r, x.c]);
    for (let lan = 0; lan < 60; lan++) { datViTri(shuffle(ds), vt); if (!ds.length || timCap()) break; }
  }
  function don() {   // Khó: ô rơi xuống lấp chỗ trống trong từng cột
    for (let c = 1; c <= C; c++) {
      let day = R;
      for (let r = R; r >= 1; r--) if (o[r][c]) {
        const id = o[r][c]; o[r][c] = 0; o[day][c] = id; O[id].r = day; O[id].c = c; day--;
      }
    }
  }

  /* ===== GIAO DIỆN BÀN ===== */
  function cssO(x) { return `grid-row:${x.r + 1};grid-column:${x.c + 1}`; }
  function veBan() {
    ban.style.gridTemplateColumns = `10px repeat(${C}, 1fr) 10px`;
    ban.style.gridTemplateRows = `10px repeat(${R}, var(--nc-o)) 10px`;
    ban.style.setProperty('--nc-o', G.cao + 'px');
    ban.innerHTML = '<i class="nc-goc" style="grid-row:1;grid-column:1"></i><i class="nc-goc" style="grid-row:' + (R + 2) + ';grid-column:' + (C + 2) + '"></i>' +
      Object.values(O).map(x => `<button type="button" class="nc-o ${x.loai}${x.mat ? ' mat' : ''}" data-id="${x.id}" style="${cssO(x)}">${x.loai === 'nghia'
        ? `<span>${esc(x.txt)}</span>` : `<b class="hanzi" style="font-size:${x.txt.length > 3 ? .3 : x.txt.length > 2 ? .36 : x.txt.length > 1 ? .44 : .62}em">${esc(x.txt)}</b>`}</button>`).join('');
  }
  function capNhatViTri() { Object.values(O).forEach(x => { const el = ban.querySelector(`[data-id="${x.id}"]`); if (el) el.setAttribute('style', cssO(x)); }); }
  function tamO(r, c) {   // toạ độ tâm của ô (r,c) trong khung, kể cả viền ngoài
    const kb = khung.getBoundingClientRect(), bb = ban.getBoundingClientRect(), cs = getComputedStyle(ban);
    const cot = cs.gridTemplateColumns.split(' ').map(parseFloat), hang = cs.gridTemplateRows.split(' ').map(parseFloat);
    const gap = parseFloat(cs.columnGap) || 0, gapR = parseFloat(cs.rowGap) || 0;
    let x = bb.left - kb.left + (parseFloat(cs.paddingLeft) || 0), y = bb.top - kb.top + (parseFloat(cs.paddingTop) || 0);
    for (let i = 0; i < c; i++) x += cot[i] + gap;
    for (let i = 0; i < r; i++) y += hang[i] + gapR;
    return [x + cot[c] / 2, y + hang[r] / 2];
  }
  function veDuong(p) {
    const kb = khung.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${kb.width} ${kb.height}`);
    svg.innerHTML = `<polyline points="${p.map(([r, c]) => tamO(r, c).join(',')).join(' ')}" />`;
    clearTimeout(veDuong.t); veDuong.t = setTimeout(() => { svg.innerHTML = ''; }, 380);
  }

  /* ===== LƯỢT CHƠI ===== */
  let chon = null, dongHo = null, tamDung = false;
  function taoLuot() {
    let tu, them = 0;
    if (S.kieu === 'ghep') { const k = chonTuGhep(); tu = k.ds; them = k.them; }
    else tu = DS.slice(S.chang * CHANG, (S.chang + 1) * CHANG);
    G = { kieu: S.kieu, muc: MUC[S.muc], tu, them, tuGhep: {}, diem: 0, chuoi: 0, chuoiMax: 0, luc: 0, sai: 0, goiY: MUC[S.muc].goiY, dao: 0,
      daNoi: [], tuSai: new Set(), ngoai: [], con: MUC[S.muc].giay, xong: false };
    const ds = [];
    let id = 1;
    if (S.kieu === 'nghia') tu.forEach(w => { ds.push({ id: id++, loai: 'han', txt: w.han, w }, { id: id++, loai: 'nghia', txt: nghiaNgan(w.nghia), w }); });
    else tu.forEach(w => { G.tuGhep[w.han] = w; [...w.han].forEach(ch => ds.push({ id: id++, loai: 'chu', txt: ch, w })); });
    O = {}; ds.forEach(x => { O[x.id] = x; });
    // cỡ bàn: điện thoại dọc thì ít cột, máy tính nhiều cột
    const hep = goc.clientWidth < 600, n = ds.length;
    C = hep ? (n > 24 ? 5 : 4) : (n > 24 ? 8 : 6);
    R = Math.ceil(n / C);
    const vt = [];
    for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) vt.push([r, c]);
    datViTri(shuffle(ds), shuffle(vt).slice(0, n));
    if (!timCap()) daoBan();
    G.cao = Math.max(52, Math.min(78, (goc.clientWidth - 20) / C * (S.kieu === 'nghia' ? .78 : .9)));
    return G;
  }
  function batDau() {
    if (!DS.length) return;
    if (S.kieu === 'ghep' && !TU2) { taiTu2().then(batDau); return; }
    taoLuot();
    if (G.tu.length < 2) { manChao('Chặng này chưa đủ từ hai chữ để ghép. Bạn chọn chặng khác nhé.'); return; }
    chon = null; tamDung = false; svg.innerHTML = '';
    thanh.classList.add('khoa'); hud.hidden = false; man.className = 'nc-man'; man.innerHTML = '';
    veBan(); veHud();
    bao.innerHTML = G.them ? `<span class="nc-ghi">Chặng này ít từ 2 chữ nên lượt này thêm ${G.them} từ ở chặng gần đó.</span>` : '';
    G.luc = Date.now(); let truoc = performance.now();
    clearInterval(dongHo);
    dongHo = setInterval(() => {
      const bay = performance.now(); const dt = (bay - truoc) / 1000; truoc = bay;
      if (tamDung || G.xong) return;
      G.con -= dt; veHud();
      if (G.con <= 0) ketThuc(false);
    }, 200);
    const h = document.querySelector('.sh-header'), cao = h ? h.getBoundingClientRect().height : 0, r = goc.querySelector('.nc-game').getBoundingClientRect();
    if (r.top < cao || r.top > window.innerHeight * .5) window.scrollTo({ top: r.top + window.scrollY - cao - 6, behavior: 'smooth' });
  }
  function veHud() {
    const s = Math.max(0, Math.ceil(G.con));
    $('.nc-gio b').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    $('.nc-gio i').style.width = Math.max(0, G.con / G.muc.giay * 100) + '%';
    $('.nc-gio').classList.toggle('it', s <= 20);
    $('.nc-diem').textContent = G.diem + ' điểm';
    $('.nc-con').textContent = 'Còn ' + conLai().length / 2 + ' cặp';
    $('.nc-goi-y span').textContent = G.goiY;
    $('.nc-goi-y').disabled = !G.goiY;
  }
  function docTu(w) {
    if (!w) return;
    const coFile = /\.(mp3|m4a|wav|ogg)/i.test(w.doc || '');
    if (coFile) TV.doc(w.doc);
    else if (/^[1-6]$/.test(String(w.cap)) && w.doc !== '-') TV.doc(w.doc || w.han);   // HSK 1–6: bảng tra file Gemini
  }
  function baoTu(w, ok) {
    bao.innerHTML = `<span class="nc-tu ${ok ? 'ok' : ''}"><b class="hanzi">${esc(w.han)}</b> ${TV.pyHtml(w.py)} · ${esc(nghiaNgan(w.nghia))}</span>`;
  }
  ban.addEventListener('click', e => {
    const el = e.target.closest('.nc-o'); if (!el || !G || G.xong || tamDung) return;
    const x = O[el.dataset.id]; if (x.mat) return;
    ban.querySelectorAll('.goi-y').forEach(b => b.classList.remove('goi-y'));
    if (!chon) { chon = x; el.classList.add('chon'); sfx.chon(); return; }
    if (chon.id === x.id) { el.classList.remove('chon'); chon = null; return; }
    const a = chon, elA = ban.querySelector(`[data-id="${a.id}"]`);
    const w = hopNhau(a, x);
    const p = w ? timDuong(a, x) : null;
    if (w && p) {
      veDuong(p);
      a.mat = x.mat = true; o[a.r][a.c] = o[x.r][x.c] = 0;
      [elA, el].forEach(b => { b.classList.remove('chon'); b.classList.add('no'); });
      const bay = Date.now();
      G.chuoi = bay - (G.lanCuoi || 0) < 6000 ? G.chuoi + 1 : 0; G.lanCuoi = bay; G.chuoiMax = Math.max(G.chuoiMax, G.chuoi + 1);
      const cong = 10 + Math.min(G.chuoi, 5) * 2;
      G.diem += cong; G.daNoi.push(w);
      sfx.dung(G.chuoi); docTu(w); baoTu(w, true);
      chon = null;
      setTimeout(() => {
        [elA, el].forEach(b => b.classList.add('mat'));
        if (!conLai().length) return ketThuc(true);
        if (G.muc.don) { don(); capNhatViTri(); }
        if (!timCap()) { daoBan(); capNhatViTri(); sfx.dao(); bao.insertAdjacentHTML('beforeend', ' <span class="nc-ghi">Hết đường nối, máy đã đảo bàn.</span>'); }
        veHud();
      }, 260);
      veHud();
      return;
    }
    // sai: chưa đúng cặp, hoặc đúng cặp mà đường nối phải rẽ quá 2 lần
    G.chuoi = 0; sfx.sai();
    const tuNgoai = !w && G.kieu === 'ghep' && TU2 ? (TU2[a.txt + x.txt] ? a.txt + x.txt : TU2[x.txt + a.txt] ? x.txt + a.txt : '') : '';
    if (tuNgoai) {   // từ đúng nhưng không thuộc bàn này: khen, không tính sai
      const t = TU2[tuNgoai];
      if (!G.ngoai.includes(tuNgoai)) G.ngoai.push(tuNgoai);
      bao.innerHTML = `<span class="nc-tu ok">✓ <b class="hanzi">${esc(tuNgoai)}</b> ${TV.pyHtml(t[0])} · ${esc(t[1])} (${esc(TV.tenCap(t[2]))}) cũng là một từ đúng!</span> <span class="nc-ghi">Ở bàn này hai chữ đó đi với chữ khác, tìm tiếp nhé.</span>`;
      [elA, el].forEach(b => b.classList.remove('chon'));
      chon = null; sfx.chon();
      return;
    }
    if (!w) { G.sai++; [a, x].forEach(t => { if (t.w) G.tuSai.add(t.w); }); bao.innerHTML = '<span class="nc-ghi sai">Hai ô này chưa phải một cặp.</span>'; }
    else bao.innerHTML = '<span class="nc-ghi">Đúng cặp rồi, nhưng đường nối phải rẽ quá 2 lần. Tìm cặp khác trước nhé.</span>';
    [elA, el].forEach(b => { b.classList.remove('chon'); b.classList.add('rung'); setTimeout(() => b.classList.remove('rung'), 400); });
    chon = null;
  });
  $('.nc-goi-y').onclick = () => {
    if (!G || G.xong || tamDung || !G.goiY) return;
    const k = timCap(); if (!k) return;
    G.goiY--; veHud();
    [k[0], k[1]].forEach(x => ban.querySelector(`[data-id="${x.id}"]`).classList.add('goi-y'));
  };
  $('.nc-dao').onclick = () => {
    if (!G || G.xong || tamDung) return;
    G.con = Math.max(1, G.con - 15); G.dao++;
    ban.querySelectorAll('.chon').forEach(b => b.classList.remove('chon')); chon = null;
    daoBan(); capNhatViTri(); sfx.dao(); veHud();
    bao.innerHTML = '<span class="nc-ghi">Đã đảo bàn (−15 giây).</span>';
  };
  $('.nc-dung').onclick = () => {
    if (!G || G.xong) return;
    tamDung = !tamDung;
    $('.nc-dung').textContent = tamDung ? '▶' : '❚❚';
    ban.classList.toggle('an', tamDung);
    man.className = tamDung ? 'nc-man on mo' : 'nc-man';
    man.innerHTML = tamDung ? '<div class="nc-the"><h3>Tạm dừng</h3><button type="button" class="btn gold nc-tiep">▶ Chơi tiếp</button></div>' : '';
    if (tamDung) man.querySelector('.nc-tiep').onclick = () => $('.nc-dung').click();
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && G && !G.xong && !tamDung) $('.nc-dung').click(); });

  function ketThuc(thang) {
    G.xong = true; clearInterval(dongHo); thanh.classList.remove('khoa');
    const thuong = thang ? Math.round(G.con) : 0;
    G.diem += thuong;
    const kq = KQ(), k = khoaKL(), cu = kq[k] || {}, moi = G.diem > (cu.diem || 0);
    kq[k] = { diem: Math.max(G.diem, cu.diem || 0), qua: !!(cu.qua || thang) };
    store.set(KHOA_KQ, kq);
    thang ? sfx.thang() : sfx.thua();
    veChang();
    const tong = G.tu.length, xong = G.daNoi.length;
    const ds = G.tu.map(w => `<li class="${G.tuSai.has(w) ? 'sai' : ''}${G.daNoi.includes(w) ? '' : ' chua'}"><b class="hanzi">${esc(w.han)}</b><span>${TV.pyHtml(w.py)}</span><span>${esc(nghiaNgan(w.nghia))}</span></li>`).join('');
    man.className = 'nc-man on';
    man.innerHTML = `<div class="nc-the">
      <div class="nc-the-ico">${thang ? '🎉' : '⏰'}</div>
      <h3>${thang ? 'Xóa sạch bàn!' : 'Hết giờ'}</h3>
      <div class="nc-to">${G.diem}<small> điểm</small></div>
      <div class="bb-chip"><span>✓ ${xong}/${tong} cặp</span><span>🔥 Chuỗi ${G.chuoiMax}</span><span>✗ Nối nhầm ${G.sai}</span>${thuong ? `<span>⏱ +${thuong} điểm thời gian</span>` : ''}</div>
      <p class="nc-kl">${moi ? '🏆 Kỷ lục mới trên máy này!' : 'Kỷ lục trên máy này: ' + (cu.diem || 0) + ' điểm'}</p>
      <details class="nc-on"${G.tuSai.size || !thang ? ' open' : ''}><summary>Xem lại ${tong} từ của lượt này${G.tuSai.size ? ` · ${G.tuSai.size} từ nối nhầm (tô đỏ)` : ''}</summary><ul>${ds}</ul></details>
      ${G.ngoai.length ? `<p class="nc-kl">✨ Từ đúng ngoài bàn bạn đã ghép ra: ${G.ngoai.map(k => `<b class="hanzi">${esc(k)}</b> (${esc(TU2[k][1])})`).join(' · ')}</p>` : ''}
      <div class="nc-nut-ket"><button type="button" class="btn gold nc-lai">↻ Chơi lại</button>${thang && (S.chang + 1) * CHANG < DS.length ? '<button type="button" class="btn solid nc-sau">Chặng sau ›</button>' : ''}</div>
    </div>`;
    man.querySelector('.nc-lai').onclick = batDau;
    const sau = man.querySelector('.nc-sau');
    if (sau) sau.onclick = () => { S.chang++; sChang.value = S.chang; luuChon(); batDau(); };
  }

  function manChao(loi) {
    G = null; clearInterval(dongHo); thanh.classList.remove('khoa'); hud.hidden = true; bao.innerHTML = ''; svg.innerHTML = '';
    ban.innerHTML = ''; ban.classList.remove('an'); ban.style.removeProperty('grid-template-rows');
    const kl = KQ()[khoaKL()];
    man.className = 'nc-man on mo';
    man.innerHTML = `<div class="nc-the">
      <div class="nc-the-ico">🀄</div>
      <h3>Pikachu chữ Hán · ${esc(TV.tenCap(S.cap))}${(window.QM_GTU_CF || {}).boChang ? '' : ' · Chặng ' + (S.chang + 1)}</h3>
      ${loi ? `<p class="nc-loi">${esc(loi)}</p>` : ''}
      <ul class="nc-luat">
        ${S.kieu === 'nghia' ? '<li>Nối ô <b>chữ Hán</b> với ô <b>nghĩa tiếng Việt</b> của nó.</li>' : '<li>Nối <b>hai chữ</b> ghép thành một <b>từ</b> (bấm theo thứ tự nào cũng được). Ghép ra từ đúng nhưng không thuộc bàn này thì không tính sai.</li>'}
        <li>Đường nối đi qua ô trống hoặc vòng ra ngoài mép bàn, <b>rẽ tối đa 2 lần</b>.</li>
        <li>Nối nhanh liên tiếp được cộng điểm chuỗi; xóa sạch bàn được cộng 1 điểm cho mỗi giây còn lại.</li>
        <li>${G_MUC()}</li>
      </ul>
      ${kl && kl.diem ? `<p class="nc-kl">🏆 Kỷ lục: <b>${kl.diem}</b> điểm</p>` : ''}
      <button type="button" class="btn gold nc-bat-dau">▶ Bắt đầu</button></div>`;
    man.querySelector('.nc-bat-dau').onclick = batDau;
  }
  function G_MUC() {
    const m = MUC[S.muc];
    return `${m.ten}: ${m.giay / 60} phút, ${m.goiY} lượt 💡 gợi ý${m.don ? ', <b>ô dồn xuống</b> sau mỗi cặp' : ''}. 🔀 Đảo bàn trừ 15 giây.`;
  }
  function luuChon() {
    store.set(KHOA_CHON, S);
    try { history.replaceState(null, '', '?cap=' + S.cap + '&chang=' + (S.chang + 1)); } catch (e) {}
  }
  function moCap() {
    man.className = 'nc-man on mo'; man.innerHTML = '<div class="nc-the"><div class="tv-trong">Đang tải từ vựng…</div></div>';
    const cap = S.cap;
    TV.taiCap(cap).then(ds => {
      if (cap !== S.cap) return;
      DS = ds; veChang(); luuChon(); manChao();
    }).catch(() => { man.innerHTML = '<div class="nc-the"><div class="tv-trong">Chưa tải được dữ liệu, bạn kiểm tra mạng rồi thử lại nhé.</div></div>'; });
  }
  sCap.onchange = () => { S.cap = sCap.value; S.chang = 0; moCap(); };
  sChang.onchange = () => { S.chang = +sChang.value; luuChon(); manChao(); };
  sKieu.onchange = () => { S.kieu = sKieu.value; luuChon(); manChao(); };
  sMuc.onchange = () => { S.muc = sMuc.value; luuChon(); manChao(); };
  moCap();
})();
