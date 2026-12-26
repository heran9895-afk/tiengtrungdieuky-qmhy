/* =========================================================
   RẮN SĂN CHỮ 贪吃蛇 · Tiếng Trung Diệu Kỳ (13/12/2026)
   Đề là nghĩa tiếng Việt của một từ; rắn ăn lần lượt ĐÚNG THỨ TỰ từng chữ của từ đó, né chữ nhiễu.
   Điều khiển: phím mũi tên / WASD, vuốt trên bàn, hoặc 4 nút dưới bàn (điện thoại).
   3 mạng. Ăn sai chữ / sai thứ tự, đâm tường hoặc đâm vào thân đều mất mạng, nhưng MỖI TỪ MẤT TỐI ĐA 1 MẠNG.
   Mỗi mốc 500 điểm hồi 1 mạng (tối đa 3). Xong mọi từ là thắng.
   Dễ: chậm, hiện pinyin, 2 chữ nhiễu · TB: vừa, 3 chữ nhiễu · Khó: nhanh, 5 chữ nhiễu.
   Khung chung: tro-choi-tu.js (QM_GTU).
   ========================================================= */
(function () {
  const goc = document.getElementById('ran-chu');
  if (!goc || !window.QM_GTU) return;
  const U = QM_GTU, esc = U.esc, pyH = U.py, am = U.am, nghiaNgan = U.nghiaNgan;
  const MUC = {
    de: { ten: 'Dễ', buoc: 300, nhieu: 2, py: true },
    tb: { ten: 'Trung bình', buoc: 220, nhieu: 3 },
    kho: { ten: 'Khó', buoc: 160, nhieu: 5 }
  };
  const MANG = 3, MOC = 500, TOI_DA_TU = 30;
  const laTu = w => /^[㐀-鿿]{1,6}$/.test(w.han || '');

  if ((window.QM_GTU_CF || {}).anPy) MUC.de.py = false;   // trang Học riêng HSK 7–9: đề chỉ cho nghĩa, không hiện pinyin (cô chốt 26/12/2026)
  U({ el: goc, tro: 'ran-chu', ten: 'Rắn săn chữ', MUC, loc: laTu, man: manDau });

  let X = null;
  function huy() { if (X) { X.xong = true; clearTimeout(X.hen); X = null; } }
  function manDau(ctx) {
    huy();
    const m = ctx.MUC, kl = +localStorage.getItem(ctx.bestKey()) || 0, n = Math.min(TOI_DA_TU, ctx.tu.length);
    ctx.game.innerHTML = `<div class="rc-khung">
      <div class="gc-hud rc-hud" hidden><span class="gc-mang"></span><span class="rc-tien"></span><span class="gc-diem"></span>
        <button type="button" class="nc-nut rc-dung" title="Tạm dừng">❚❚</button><button type="button" class="nc-nut rc-am"></button></div>
      <div class="rc-de" hidden></div>
      <div class="rc-moi" role="status" hidden></div>
      <div class="rc-ban"><canvas class="rc-cv"></canvas><div class="gc-bao rc-bao"></div>
        <div class="gc-man on"><div class="nc-the">
          <div class="nc-the-ico">🐍</div>
          <h3>Rắn săn chữ · ${esc(ctx.ten)}</h3>
          ${n < 1 ? '<p class="nc-loi">Phần này chưa có từ để chơi. Bạn chọn phần khác nhé.</p>' : `
          <ul class="nc-luat">
            <li>Đọc nghĩa tiếng Việt, điều khiển rắn ăn <b>lần lượt đúng thứ tự</b> các chữ của từ đó.</li>
            <li>Rắn đứng yên chờ bạn, chọn hướng đầu tiên thì mới chạy. Máy tính: phím mũi tên hoặc W A S D. Điện thoại: vuốt trên bàn hoặc bấm 4 nút bên dưới.</li>
            <li>${MANG} mạng. Ăn sai chữ, đâm tường hoặc đâm vào thân thì mất mạng, nhưng <b>mỗi từ mất tối đa 1 mạng</b>. Mỗi ${MOC} điểm hồi 1 mạng.</li>
          </ul>
          <div class="bb-chip"><span>${n} từ${ctx.tu.length > n ? ' (bốc ngẫu nhiên)' : ''}</span><span>${m.nhieu} chữ nhiễu</span>${m.py ? '<span>Có pinyin</span>' : ''}</div>
          ${ctx.oNhap()}
          ${kl ? `<p class="nc-kl">🏆 Kỷ lục trên máy này: <b>${kl}</b> điểm</p>` : ''}
          <button type="button" class="btn gold rc-bat">▶ Bắt đầu</button>`}
        </div></div>
      </div>
      <div class="rc-phim" aria-label="Điều khiển">
        <button type="button" data-h="0" aria-label="Lên">▲</button><button type="button" data-h="3" aria-label="Trái">◀</button>
        <button type="button" data-h="2" aria-label="Xuống">▼</button><button type="button" data-h="1" aria-label="Phải">▶</button></div>
    </div>`;
    const b = ctx.game.querySelector('.rc-bat');
    if (b) b.onclick = () => choi(ctx);
    ctx.game.querySelectorAll('.gc-man input').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') choi(ctx); }));
  }

  const HUONG = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // lên, phải, xuống, trái
  function choi(ctx) {
    const g = ctx.game, hs = ctx.docNhap(g.querySelector('.gc-man'));
    huy();
    const ban = g.querySelector('.rc-ban'), cv = g.querySelector('.rc-cv');
    const hep = ban.clientWidth < 560, C = hep ? 11 : 16, R = hep ? 12 : 11;
    const o = Math.floor(Math.min(ban.clientWidth / C, hep ? 40 : 44));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = C * o * dpr; cv.height = R * o * dpr; cv.style.width = C * o + 'px'; cv.style.height = R * o + 'px';
    const ve = cv.getContext('2d'); ve.setTransform(dpr, 0, 0, dpr, 0, 0);
    X = { ctx, m: ctx.MUC, hs, C, R, o, ve, cv, ds: U.tron(ctx.tu).slice(0, TOI_DA_TU), i: -1, mang: MANG, diem: 0, moc: MOC, chuoi: 0, chuoiMax: 0,
      xong: false, tam: false, cho: 0, luc: Date.now(), log: [], sai: new Set(), dung: 0, matTu: false };
    g.querySelector('.gc-man').className = 'gc-man';
    g.querySelector('.rc-hud').hidden = false; g.querySelector('.rc-de').hidden = false;
    ctx.khoa(true);
    const veAm = () => { g.querySelector('.rc-am').textContent = am.bat ? '🔔' : '🔕'; };
    veAm(); g.querySelector('.rc-am').onclick = () => { am.doi(); veAm(); };
    g.querySelector('.rc-dung').onclick = () => tamDung(!X.tam);
    g.querySelectorAll('.rc-phim button').forEach(bt => { bt.onpointerdown = e => { e.preventDefault(); re(+bt.dataset.h); }; });
    let x0 = 0, y0 = 0;
    cv.onpointerdown = e => { x0 = e.clientX; y0 = e.clientY; };
    cv.onpointerup = e => {
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      re(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
    };
    cv.style.touchAction = 'none';
    am.bat_dau();
    const h = document.querySelector('.sh-header'), cao = h ? h.getBoundingClientRect().height : 0, r = g.getBoundingClientRect();
    if (r.top < cao || r.top > window.innerHeight * .4) window.scrollTo({ top: r.top + window.scrollY - cao - 6, behavior: 'smooth' });
    datRan(3);
    tuSau();
  }
  function datRan(dai) {
    const cy = Math.floor(X.R / 2), cx = Math.floor(X.C / 2);
    X.ran = Array.from({ length: dai }, (_, k) => [cx - k, cy]);
    X.huong = 1; X.huongSau = [];
    X.dai = dai;
    doiLenh();
  }
  // Rắn đứng yên tới khi người chơi chọn hướng đầu tiên (cô chốt 26/12/2026): lúc bắt đầu, sau khi mất mạng, sau khi tạm dừng
  function doiLenh() {
    X.doi = true; X.huongSau = []; clearTimeout(X.hen);
    const b = X.ctx.game.querySelector('.rc-moi');
    if (b) { b.hidden = false; b.innerHTML = '🐍 <b>Chọn hướng để rắn chạy</b>'; }
  }
  function chayDi(h) {
    if ((h + 2) % 4 === X.huong) {   // chọn ngược chiều: cho rắn quay đầu, khỏi tự đâm vào thân
      const t = X.ran[X.ran.length - 1], n = [t[0] + HUONG[h][0], t[1] + HUONG[h][1]];
      if ([t, n].some(p => p[0] < 0 || p[1] < 0 || p[0] >= X.C || p[1] >= X.R) || X.ran.some(p => p[0] === n[0] && p[1] === n[1])) return;
      X.ran.reverse();
    }
    X.huong = h; X.doi = false; X.cho = 0;
    X.ctx.game.querySelector('.rc-moi').innerHTML = '&nbsp;';
    ve(); clearTimeout(X.hen); X.hen = setTimeout(nhip, X.m.buoc);
  }
  function re(h) {
    if (!X || X.xong || X.tam) return;
    if (X.doi) return chayDi(h);
    const cuoi = X.huongSau.length ? X.huongSau[X.huongSau.length - 1] : X.huong;
    if (h === cuoi || (h + 2) % 4 === cuoi || X.huongSau.length > 2) return;
    X.huongSau.push(h);
  }
  document.addEventListener('keydown', e => {
    if (!X || X.xong) return;
    const k = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 }[e.code];
    if (k == null) { if (e.code === 'Space' || e.code === 'KeyP') { e.preventDefault(); tamDung(!X.tam); } return; }
    if (e.target.tagName === 'INPUT') return;
    e.preventDefault(); re(k);
  });
  function tamDung(on) {
    if (!X || X.xong) return;
    X.tam = on;
    const man = X.ctx.game.querySelector('.gc-man');
    X.ctx.game.querySelector('.rc-dung').textContent = on ? '▶' : '❚❚';
    man.className = on ? 'gc-man on' : 'gc-man';
    man.innerHTML = on ? '<div class="nc-the"><h3>Tạm dừng</h3><button type="button" class="btn gold rc-tiep">▶ Chơi tiếp</button></div>' : '';
    if (on) man.querySelector('.rc-tiep').onclick = () => tamDung(false);
    else doiLenh();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && X && !X.xong && !X.tam) tamDung(true); });

  // ----- Từ mới: rải các chữ của từ + chữ nhiễu lên bàn -----
  function trong(cam) {
    const ban = new Set(X.ran.map(p => p.join())), dau = X.ran[0], kq = [];
    (cam || []).forEach(p => ban.add(p.join()));
    for (let y = 0; y < X.R; y++) for (let x = 0; x < X.C; x++) {
      if (ban.has(x + ',' + y)) continue;
      if (Math.abs(x - dau[0]) + Math.abs(y - dau[1]) < 3) continue;   // không đặt sát đầu rắn
      kq.push([x, y]);
    }
    return U.tron(kq);
  }
  function tuSau() {
    X.i++;
    if (X.i >= X.ds.length) return ketThuc(true);
    const w = X.ds[X.i];
    X.w = w; X.an = 0; X.matTu = false;
    const chu = [...w.han];
    const khac = [...new Set(X.ctx.tu.filter(t => t !== w).flatMap(t => [...t.han]))].filter(c => !chu.includes(c));
    const nhieu = U.tron(khac).slice(0, X.m.nhieu);
    while (nhieu.length < X.m.nhieu) nhieu.push('一人大中口山水火木日月'.split('').filter(c => !chu.includes(c) && !nhieu.includes(c))[0]);
    const cho = trong();
    X.moi = chu.concat(nhieu).map((c, k) => ({ c, p: cho[k], dung: k < chu.length }));
    veDe(); hud();
    ve();
  }
  function veDe() {
    const w = X.w, chu = [...w.han];
    X.ctx.game.querySelector('.rc-de').innerHTML = `<div class="rc-nghia">${esc(nghiaNgan(w.nghia))}</div>
      ${X.m.py ? `<div class="rc-py">${pyH(w.py)}</div>` : ''}
      <div class="rc-o-chu">${chu.map((c, k) => `<span class="${k < X.an ? 'xong' : ''}">${k < X.an ? `<b class="hanzi">${esc(c)}</b>` : ''}</span>`).join('')}</div>`;
  }
  // ----- Một nhịp di chuyển -----
  function nhip() {
    if (!X || X.xong || X.tam || X.doi) return;
    if (X.cho > 0) { X.cho--; ve(); X.hen = setTimeout(nhip, X.m.buoc); return; }
    if (X.huongSau.length) X.huong = X.huongSau.shift();
    const d = HUONG[X.huong], dau = X.ran[0], moi = [dau[0] + d[0], dau[1] + d[1]];
    const dam = moi[0] < 0 || moi[1] < 0 || moi[0] >= X.C || moi[1] >= X.R || X.ran.slice(0, -1).some(p => p[0] === moi[0] && p[1] === moi[1]);
    if (dam) {
      matMang('Đâm ' + (moi[0] < 0 || moi[1] < 0 || moi[0] >= X.C || moi[1] >= X.R ? 'tường' : 'vào thân') + ' rồi!');
      if (X.xong) return;
      datRan(X.dai);
      // chữ đang nằm trên chỗ rắn đặt lại thì dời đi
      const choTrong = trong(X.moi.map(m => m.p));
      X.moi.forEach(m => { if (X.ran.some(p => p[0] === m.p[0] && p[1] === m.p[1])) m.p = choTrong.pop(); });
      ve(); return;
    }
    X.ran.unshift(moi);
    while (X.ran.length > X.dai) X.ran.pop();
    const k = X.moi.findIndex(m => m.p[0] === moi[0] && m.p[1] === moi[1]);
    if (k >= 0) an(k);
    if (X.xong) return;
    ve();
    X.hen = setTimeout(nhip, X.m.buoc);
  }
  function an(k) {
    const m = X.moi[k], can = [...X.w.han][X.an];
    if (m.c === can) {
      X.moi.splice(k, 1);
      X.an++; X.diem += 5; am.dung(X.an - 1);
      if (X.an >= [...X.w.han].length) return xongTu();
      veDe(); thuong(); hud();
      return;
    }
    // sai chữ hoặc sai thứ tự: chữ đó dời sang chỗ khác
    X.chuoi = 0; am.sai();
    X.log.push({ stt: X.log.length + 1, dang: 'Rắn săn chữ', cauHoi: nghiaNgan(X.w.nghia), dapAn: X.w.han, chon: [...X.w.han].slice(0, X.an).join('') + m.c, dung: false });
    X.sai.add(X.w);
    const p = trong(X.moi.map(x => x.p)).pop(); if (p) m.p = p;
    matMang(`Chữ tiếp theo không phải <span class="hanzi">${esc(m.c)}</span>.`);
  }
  function matMang(ly) {
    X.chuoi = 0;
    if (X.matTu) { bao(ly + ' (từ này đã trừ mạng rồi)', 'sai'); am.sai(); return; }
    X.matTu = true; X.mang--; am.mat(); hud();
    bao(ly + ' Mất 1 mạng.', 'sai');
    if (X.mang <= 0) ketThuc(false);
  }
  function xongTu() {
    const w = X.w;
    X.dung++; X.chuoi++; X.chuoiMax = Math.max(X.chuoiMax, X.chuoi);
    const cong = 20 + Math.min(X.chuoi - 1, 4) * 5;
    X.diem += cong; X.dai++;
    if (!X.matTu) X.log.push({ stt: X.log.length + 1, dang: 'Rắn săn chữ', cauHoi: nghiaNgan(w.nghia), dapAn: w.han, chon: w.han, dung: true });
    X.ctx.docTu(w);
    bao(`+${cong + 5} · <span class="hanzi">${esc(w.han)}</span> <b>${pyH(w.py)}</b> · ${esc(nghiaNgan(w.nghia))}`, 'ok');
    thuong();
    X.cho = 2;
    tuSau();
  }
  function thuong() {
    let mang = 0;
    while (X.diem >= X.moc) { X.moc += MOC; if (X.mang < MANG) { X.mang++; mang++; } }
    if (mang) { am.thuong(); setTimeout(() => X && bao(`🎉 Đạt ${X.moc - MOC} điểm: hồi ${mang} mạng ♥`, 'thuong'), 900); }
    hud();
  }
  function bao(html, lop) {
    const b = X.ctx.game.querySelector('.rc-bao');
    b.className = 'gc-bao rc-bao show ' + (lop || ''); b.innerHTML = html;
    clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.remove('show'), 2000);
  }
  function hud() {
    const g = X.ctx.game;
    g.querySelector('.gc-mang').innerHTML = Array.from({ length: MANG }, (_, i) => `<span class="${i < X.mang ? '' : 'lost'}">♥</span>`).join('');
    g.querySelector('.rc-tien').textContent = 'Từ ' + Math.min(X.i + 1, X.ds.length) + '/' + X.ds.length;
    g.querySelector('.gc-diem').textContent = X.diem + ' điểm';
  }
  function ve() {
    const { ve: c, o, C, R } = X;
    c.clearRect(0, 0, C * o, R * o);
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { c.fillStyle = (x + y) % 2 ? '#f6f1e2' : '#fbf8ee'; c.fillRect(x * o, y * o, o, o); }
    // chữ trên bàn
    c.textAlign = 'center'; c.textBaseline = 'middle';
    X.moi.forEach(m => {
      if (!m.p) return;
      const cx = m.p[0] * o + o / 2, cy = m.p[1] * o + o / 2;
      c.beginPath(); c.arc(cx, cy, o * .44, 0, Math.PI * 2); c.fillStyle = '#fffdf5'; c.fill();
      c.lineWidth = 2; c.strokeStyle = '#e2ad28'; c.stroke();
      c.fillStyle = '#b31916'; c.font = `700 ${o * .6}px "Noto Serif SC", serif`; c.fillText(m.c, cx, cy + o * .03);
    });
    // rắn: thân mang các chữ đã ăn của từ đang làm (gần đầu là chữ mới nhất)
    const daAn = [...X.w.han].slice(0, X.an).reverse();
    X.ran.slice().reverse().forEach((p, ri) => {
      const k = X.ran.length - 1 - ri, dau = k === 0;
      const x = p[0] * o, y = p[1] * o, r = o * .2;
      c.fillStyle = dau ? '#0b5a2a' : (k % 2 ? '#3f8f3a' : '#4fa047');
      c.beginPath(); c.roundRect ? c.roundRect(x + 2, y + 2, o - 4, o - 4, r) : c.rect(x + 2, y + 2, o - 4, o - 4); c.fill();
      if (!dau && daAn[k - 1]) { c.fillStyle = '#fff'; c.font = `700 ${o * .52}px "Noto Serif SC", serif`; c.fillText(daAn[k - 1], x + o / 2, y + o / 2 + o * .03); }
      if (dau) {
        const d = HUONG[X.huong], ex = -d[1], ey = d[0];
        [-1, 1].forEach(s => {
          const mx = x + o / 2 + d[0] * o * .18 + ex * s * o * .17, my = y + o / 2 + d[1] * o * .18 + ey * s * o * .17;
          c.fillStyle = '#fff'; c.beginPath(); c.arc(mx, my, o * .1, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#222'; c.beginPath(); c.arc(mx + d[0] * o * .03, my + d[1] * o * .03, o * .05, 0, Math.PI * 2); c.fill();
        });
      }
    });
  }
  function ketThuc(thang) {
    const ctx = X.ctx, g = ctx.game;
    X.xong = true; clearTimeout(X.hen);
    ctx.khoa(false);
    const k = ctx.bestKey(), cu = +localStorage.getItem(k) || 0, moi = X.diem > cu;
    if (moi) try { localStorage.setItem(k, X.diem); } catch (e) {}
    am.het(thang);
    const sai = [...X.sai];
    const man = g.querySelector('.gc-man');
    man.className = 'gc-man on';
    man.innerHTML = `<div class="nc-the">
      <div class="nc-the-ico">${thang ? '🎉' : '💔'}</div>
      <h3>${thang ? 'Săn hết chữ!' : 'Hết mạng'}</h3>
      <div class="nc-to">${X.diem}<small> điểm</small></div>
      ${X.hs && X.hs.hoTen ? `<p>${esc(X.hs.hoTen)}${X.hs.lop ? ', lớp ' + esc(X.hs.lop) : ''}</p>` : ''}
      <div class="dd-khu"></div>
      <div class="bb-chip"><span>✓ ${X.dung}/${X.ds.length} từ</span><span>🔥 Chuỗi ${X.chuoiMax}</span><span>🐍 Dài ${X.dai}</span></div>
      <p class="nc-kl">${moi && X.diem ? '🏆 Kỷ lục mới trên máy này!' : 'Kỷ lục trên máy này: ' + Math.max(cu, X.diem) + ' điểm'}</p>
      ${sai.length ? `<details class="nc-on" open><summary>Ôn lại ${sai.length} từ ăn nhầm</summary><ul>${sai.map(w => `<li class="sai"><b class="hanzi">${esc(w.han)}</b><span>${pyH(w.py)}</span><span>${esc(nghiaNgan(w.nghia))}</span></li>`).join('')}</ul></details>` : ''}
      <div class="nc-nut-ket"><button type="button" class="btn gold rc-lai">↻ Chơi lại</button></div></div>`;
    man.querySelector('.rc-lai').onclick = () => choi(ctx);
    ctx.gui({ score: X.diem, total: Math.max(X.diem, X.ds.length * 60), bestStreak: X.chuoiMax, durationSeconds: (Date.now() - X.luc) / 1000,
      chiTiet: X.log, hoTen: X.hs ? X.hs.hoTen : '', lop: X.hs ? X.hs.lop : '' }, man.querySelector('.dd-khu'));
  }
})();
