/* =========================================================
   GÕ CHỮ RƠI 打字雨 · Tiếng Trung Diệu Kỳ (13/12/2026)
   Từ chữ Hán rơi xuống, gõ pinyin để bắn trước khi chữ chạm đất.
   Dễ / Trung bình: gõ chữ cái, không cần dấu (ü gõ u hoặc v). Khó: gõ kèm số thanh sau mỗi âm (xue2xi2); thanh nhẹ không cần gõ.
   3 mạng (chữ chạm đất mất 1 mạng), thời gian theo số từ (4 giây/từ, 60–600 giây).
   Mỗi mốc 500 điểm: +10 giây và hồi 1 mạng (tối đa 3) — như Chém chữ Hán.
   Khung chung: tro-choi-tu.js (QM_GTU) — Thư viện (cấp + chặng) hoặc Chương trình (bài + Tổng hợp, Bảng xếp hạng).
   ========================================================= */
(function () {
  const goc = document.getElementById('go-chu');
  if (!goc || !window.QM_GTU) return;
  const U = QM_GTU, esc = U.esc, pyH = U.py, am = U.am, nghiaNgan = U.nghiaNgan;
  const MUC = {
    de: { ten: 'Dễ', roi: 14, toiDa: 3, cach: 3.2, thanh: false, nghia: true },
    tb: { ten: 'Trung bình', roi: 10, toiDa: 4, cach: 2.4, thanh: false },
    kho: { ten: 'Khó', roi: 8.5, toiDa: 5, cach: 1.9, thanh: true }
  };
  const MANG = 3, MOC = 500, GIAY_THUONG = 10, GIAY_MOI_TU = 4;
  const DAU = { '̄': 1, '́': 2, '̌': 3, '̀': 4 };
  // pinyin → { chu: chữ cái (ü → u), thanh: [số thanh theo thứ tự dấu] }; nhiều cách đọc "a/b" thì mỗi cách một mục
  function giai(py) {
    return String(py || '').split('/').map(p => {
      let chu = '', thanh = [];
      for (const c of p.toLowerCase().normalize('NFD')) {
        if (DAU[c]) thanh.push(DAU[c]);
        else if (/[a-z]/.test(c)) chu += c;
      }
      return { chu: chu.replace(/v/g, 'u'), thanh };
    }).filter(x => x.chu);
  }
  function giaiNhap(s) {
    s = String(s || '').toLowerCase().normalize('NFD');
    let chu = '', thanh = [];
    for (const c of s) {
      if (/[1-4]/.test(c)) thanh.push(+c);
      else if (/[a-zü]/.test(c)) chu += c;
    }
    return { chu: chu.replace(/ü/g, 'u').replace(/v/g, 'u'), thanh };
  }

  U({
    el: goc, tro: 'go-chu', ten: 'Gõ chữ rơi', MUC,
    loc: w => /[㐀-鿿]/.test(w.han) && giai(w.py).length,
    man: batDauMan
  });

  let X = null;   // trạng thái lượt chơi
  function batDauMan(ctx) {
    huy();
    const m = ctx.MUC, kl = +localStorage.getItem(ctx.bestKey()) || 0;
    const tg = Math.min(600, Math.max(60, Math.ceil(ctx.tu.length * GIAY_MOI_TU / 5) * 5));
    ctx.game.innerHTML = `<div class="gc-khung">
      <div class="gc-hud" hidden><span class="gc-mang"></span><span class="gc-gio"></span><span class="gc-diem"></span>
        <button type="button" class="nc-nut gc-dung" title="Tạm dừng">❚❚</button><button type="button" class="nc-nut gc-am"></button></div>
      <div class="gc-troi"><div class="gc-dat"></div><div class="gc-bao"></div>
        <div class="gc-man on"><div class="nc-the">
          <div class="nc-the-ico">⌨️</div>
          <h3>Gõ chữ rơi · ${esc(ctx.ten)}</h3>
          ${ctx.tu.length < 2 ? '<p class="nc-loi">Phần này chưa đủ từ để chơi. Bạn chọn phần khác nhé.</p>' : `
          <ul class="nc-luat">
            <li>Chữ Hán rơi xuống, gõ <b>pinyin</b> của từ vào ô dưới để bắn.</li>
            <li>${m.thanh ? 'Mức Khó: gõ <b>số thanh</b> sau mỗi âm, ví dụ 学习 → <b>xue2xi2</b>. Thanh nhẹ không cần gõ.' : 'Không cần gõ dấu thanh. ü gõ <b>u</b> hoặc <b>v</b>.'}</li>
            <li>${MANG} mạng, ${tg} giây. Chữ chạm đất thì mất 1 mạng. Mỗi ${MOC} điểm: <b>+${GIAY_THUONG} giây</b> và <b>hồi 1 mạng</b> (tối đa ${MANG}).</li>
          </ul>
          <div class="bb-chip"><span>${ctx.tu.length} từ</span><span>Tối đa ${m.toiDa} chữ cùng rơi</span></div>
          ${ctx.oNhap()}
          ${kl ? `<p class="nc-kl">🏆 Kỷ lục trên máy này: <b>${kl}</b> điểm</p>` : ''}
          <button type="button" class="btn gold gc-bat">▶ Bắt đầu</button>`}
        </div></div>
      </div>
      <div class="gc-go"><input type="text" class="gc-o" placeholder="Gõ pinyin…" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" disabled aria-label="Gõ pinyin">
        <button type="button" class="btn solid gc-ban" disabled>Bắn</button></div>
    </div>`;
    const b = ctx.game.querySelector('.gc-bat');
    if (b) b.onclick = () => choi(ctx, tg);
    ctx.game.querySelectorAll('.gc-man input').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') choi(ctx, tg); }));
  }
  function huy() { if (X) { X.xong = true; cancelAnimationFrame(X.raf); X = null; } }

  function choi(ctx, tg) {
    const g = ctx.game, hs = ctx.docNhap(g.querySelector('.gc-man'));
    huy();
    const m = ctx.MUC;
    X = { ctx, m, hs, tg, con: tg, mang: MANG, diem: 0, chuoi: 0, chuoiMax: 0, trung: 0, roi: 0, nham: 0, moc: MOC, giayThem: 0,
      roiDs: [], tui: [], cho: 0.3, nhanh: 1, raf: 0, tam: false, xong: false, luc: Date.now(), log: [], last: performance.now() };
    const troi = g.querySelector('.gc-troi'), o = g.querySelector('.gc-o'), nut = g.querySelector('.gc-ban');
    X.troi = troi; X.o = o;
    g.querySelector('.gc-man').className = 'gc-man';
    g.querySelector('.gc-hud').hidden = false;
    o.disabled = nut.disabled = false; o.value = '';
    ctx.khoa(true);
    const veAm = () => { g.querySelector('.gc-am').textContent = am.bat ? '🔔' : '🔕'; };
    veAm(); g.querySelector('.gc-am').onclick = () => { am.doi(); veAm(); o.focus(); };
    g.querySelector('.gc-dung').onclick = () => tamDung(!X.tam);
    o.oninput = () => kiem(false);
    o.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); kiem(true); } };
    nut.onclick = () => { kiem(true); o.focus(); };
    am.bat_dau();
    hud();
    o.focus({ preventScroll: true });
    const h = document.querySelector('.sh-header'), cao = h ? h.getBoundingClientRect().height : 0, r = g.getBoundingClientRect();
    if (r.top < cao || r.top > window.innerHeight * .4) window.scrollTo({ top: r.top + window.scrollY - cao - 6, behavior: 'smooth' });
    X.raf = requestAnimationFrame(vong);
  }
  function tamDung(on) {
    if (!X || X.xong) return;
    X.tam = on;
    const man = X.ctx.game.querySelector('.gc-man');
    X.ctx.game.querySelector('.gc-dung').textContent = on ? '▶' : '❚❚';
    X.troi.classList.toggle('an', on);
    man.className = on ? 'gc-man on' : 'gc-man';
    man.innerHTML = on ? '<div class="nc-the"><h3>Tạm dừng</h3><button type="button" class="btn gold gc-tiep">▶ Chơi tiếp</button></div>' : '';
    if (on) man.querySelector('.gc-tiep').onclick = () => { tamDung(false); X.o.focus(); };
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && X && !X.xong && !X.tam) tamDung(true); });

  function layTu() {
    const tren = new Set(X.roiDs.map(r => r.w.han));
    for (let lan = 0; lan < 2; lan++) {
      if (!X.tui.length) X.tui = U.tron(X.ctx.tu);
      for (let i = X.tui.length - 1; i >= 0; i--) if (!tren.has(X.tui[i].han)) return X.tui.splice(i, 1)[0];
      X.tui = [];
    }
    return null;
  }
  function tha() {
    const w = layTu(); if (!w) return;
    const H = X.troi.clientHeight, W = X.troi.clientWidth;
    const d = document.createElement('div');
    d.className = 'gc-chu';
    d.innerHTML = `<b class="hanzi">${esc(w.han)}</b>${X.m.nghia ? `<small>${esc(nghiaNgan(w.nghia))}</small>` : ''}`;
    X.troi.appendChild(d);
    const rong = d.offsetWidth;
    // chọn chỗ thả ít chồng lên chữ đang ở trên cao nhất
    let x = 0, tot = -1;
    for (let lan = 0; lan < 8; lan++) {
      const th = 6 + Math.random() * Math.max(1, W - rong - 12);
      const xa = Math.min(...X.roiDs.filter(r => r.y < H * .35).map(r => Math.abs(r.x - th)).concat([W]));
      if (xa > tot) { tot = xa; x = th; }
    }
    const r = { w, el: d, x, y: -50, v: (H + 50) / X.m.roi * X.nhanh, ds: giai(w.py) };
    d.style.left = x + 'px';
    d.style.transform = `translateY(${r.y}px)`;
    X.roiDs.push(r);
  }
  function vong(t) {
    if (!X || X.xong) return;
    const dt = Math.min(.05, (t - X.last) / 1000); X.last = t;
    if (!X.tam) {
      X.con -= dt;
      X.cho -= dt;
      if (X.cho <= 0 && X.roiDs.length < X.m.toiDa) { tha(); X.cho = X.m.cach / X.nhanh; }
      if (!X.roiDs.length && X.cho > .4) X.cho = .4;
      const day = X.troi.clientHeight - 34;
      X.roiDs.slice().forEach(r => {
        r.y += r.v * dt;
        r.el.style.transform = `translateY(${r.y}px)`;
        if (r.y + r.el.offsetHeight >= day) chamDat(r);
      });
      hud();
      if (X.mang <= 0 || X.con <= 0) return ketThuc();
    }
    X.raf = requestAnimationFrame(vong);
  }
  function bo(r, lop) {
    X.roiDs = X.roiDs.filter(x => x !== r);
    r.el.classList.add(lop);
    setTimeout(() => r.el.remove(), 450);
  }
  function chamDat(r) {
    bo(r, 'cham');
    X.mang--; X.roi++; X.chuoi = 0; am.mat();
    X.log.push({ stt: X.log.length + 1, dang: 'Gõ pinyin', cauHoi: r.w.han, dapAn: r.w.py, chon: '(chạm đất)', dung: false });
    if (!X.roiDs.some(x => x.w === r.w)) X.loi = X.loi || [];
    (X.loi = X.loi || []).push(r.w);
    bao(`<span class="hanzi">${esc(r.w.han)}</span> đọc là <b>${pyH(r.w.py)}</b> · ${esc(nghiaNgan(r.w.nghia))}`, 'sai');
  }
  // So ô gõ với các chữ đang rơi; Enter / Bắn mà không trúng chữ nào thì tính gõ nhầm
  function kiem(enter) {
    if (!X || X.xong || X.tam) return;
    const n = giaiNhap(X.o.value);
    X.roiDs.forEach(r => r.el.classList.toggle('gan', !!n.chu && r.ds.some(a => a.chu.startsWith(n.chu))));
    if (!n.chu) return;
    const trung = X.roiDs.filter(r => r.ds.some(a => a.chu === n.chu && (!X.m.thanh || a.thanh.join() === n.thanh.join())))
      .sort((a, b) => b.y - a.y)[0];
    if (trung) return ban(trung);
    if (!enter) return;
    X.nham++; X.chuoi = 0; am.sai();
    const gan = X.roiDs.find(r => r.ds.some(a => a.chu === n.chu));
    bao(gan && X.m.thanh ? `Đúng chữ cái rồi, kiểm tra lại <b>số thanh</b> của <span class="hanzi">${esc(gan.w.han)}</span> nhé.` : `Chưa có chữ nào đọc là “${esc(X.o.value.trim())}”.`, 'sai');
    X.o.classList.remove('rung'); void X.o.offsetWidth; X.o.classList.add('rung');
    X.o.select();
  }
  function ban(r) {
    bo(r, 'no');
    X.trung++; X.chuoi++; X.chuoiMax = Math.max(X.chuoiMax, X.chuoi);
    const cong = 10 + Math.min(X.chuoi - 1, 4) * 5;
    X.diem += cong;
    if (X.trung % 10 === 0) X.nhanh = Math.min(1.5, X.nhanh * 1.06);
    X.log.push({ stt: X.log.length + 1, dang: 'Gõ pinyin', cauHoi: r.w.han, dapAn: r.w.py, chon: X.o.value.trim(), dung: true });
    am.dung(X.chuoi - 1); X.ctx.docTu(r.w);
    X.o.value = ''; X.roiDs.forEach(x => x.el.classList.remove('gan'));
    bao(`+${cong} · <span class="hanzi">${esc(r.w.han)}</span> <b>${pyH(r.w.py)}</b> · ${esc(nghiaNgan(r.w.nghia))}`, 'ok');
    // mốc 500 điểm: +10 giây, hồi 1 mạng (không quá 3)
    let giay = 0, mang = 0;
    while (X.diem >= X.moc) { X.moc += MOC; giay += GIAY_THUONG; if (X.mang < MANG) { X.mang++; mang++; } }
    if (giay) {
      X.con += giay; X.giayThem += giay; am.thuong();
      bao(`🎉 Đạt ${X.moc - MOC} điểm: thêm ${giay} giây${mang ? ' và hồi ' + mang + ' mạng ♥' : ''}!`, 'thuong');
      const el = X.ctx.game.querySelector('.gc-gio'); el.classList.remove('thuong'); void el.offsetWidth; el.classList.add('thuong');
    }
    hud();
  }
  function bao(html, lop) {
    const b = X.ctx.game.querySelector('.gc-bao');
    b.className = 'gc-bao show ' + (lop || ''); b.innerHTML = html;
    clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.remove('show'), 2200);
  }
  function hud() {
    const g = X.ctx.game, s = Math.max(0, Math.ceil(X.con));
    g.querySelector('.gc-mang').innerHTML = Array.from({ length: MANG }, (_, i) => `<span class="${i < X.mang ? '' : 'lost'}">♥</span>`).join('');
    g.querySelector('.gc-gio').textContent = s + ' giây';
    g.querySelector('.gc-gio').classList.toggle('low', s <= 10);
    g.querySelector('.gc-diem').textContent = X.diem + ' điểm';
  }
  function ketThuc() {
    const ctx = X.ctx, g = ctx.game;
    X.xong = true; cancelAnimationFrame(X.raf);
    ctx.khoa(false);
    X.roiDs.forEach(r => r.el.remove()); X.roiDs = [];
    const o = g.querySelector('.gc-o'); o.disabled = true; g.querySelector('.gc-ban').disabled = true; o.blur();
    const k = ctx.bestKey(), cu = +localStorage.getItem(k) || 0, moi = X.diem > cu;
    if (moi) try { localStorage.setItem(k, X.diem); } catch (e) {}
    am.het(moi && X.diem > 0);
    const daThay = new Set(), loi = (X.loi || []).filter(w => !daThay.has(w.han) && daThay.add(w.han));
    const man = g.querySelector('.gc-man');
    man.className = 'gc-man on';
    man.innerHTML = `<div class="nc-the">
      <p>${X.mang <= 0 ? 'Hết mạng' : 'Hết giờ'}</p>
      <div class="nc-to">${X.diem}<small> điểm</small></div>
      ${X.hs && X.hs.hoTen ? `<p>${esc(X.hs.hoTen)}${X.hs.lop ? ', lớp ' + esc(X.hs.lop) : ''}</p>` : ''}
      <div class="dd-khu"></div>
      <div class="bb-chip"><span>✓ Bắn trúng ${X.trung}</span><span>⬇ Chạm đất ${X.roi}</span><span>✗ Gõ nhầm ${X.nham}</span><span>🔥 Chuỗi ${X.chuoiMax}</span>${X.giayThem ? `<span>🎉 +${X.giayThem} giây thưởng</span>` : ''}</div>
      <p class="nc-kl">${moi && X.diem ? '🏆 Kỷ lục mới trên máy này!' : 'Kỷ lục trên máy này: ' + Math.max(cu, X.diem) + ' điểm'}</p>
      ${loi.length ? `<details class="nc-on" open><summary>Ôn lại ${loi.length} từ để chạm đất</summary><ul>${loi.map(w => `<li class="sai"><b class="hanzi">${esc(w.han)}</b><span>${pyH(w.py)}</span><span>${esc(nghiaNgan(w.nghia))}</span></li>`).join('')}</ul></details>` : ''}
      <div class="nc-nut-ket"><button type="button" class="btn gold gc-lai">↻ Chơi lại</button></div></div>`;
    man.querySelector('.gc-lai').onclick = () => choi(ctx, X ? X.tg : 60);
    ctx.gui({ score: X.diem, total: Math.max(X.diem, X.tg * 10), bestStreak: X.chuoiMax, durationSeconds: (Date.now() - X.luc) / 1000,
      chiTiet: X.log, hoTen: X.hs ? X.hs.hoTen : '', lop: X.hs ? X.hs.lop : '' }, man.querySelector('.dd-khu'));
  }
})();
