/* =========================================================
   MỘT NÉT THÀNH TỪ 一笔连词 · Tiếng Trung Diệu Kỳ (13/12/2026)
   Bàn ô vuông, mỗi ô một chữ; các từ 3 chữ trở lên được giấu thành những đường uốn khúc (chỉ đi ngang / dọc)
   phủ KÍN cả bàn, không có ô thừa. Kéo một đường qua các ô theo đúng thứ tự chữ để nối thành từ.
   Gợi ý bên cạnh: nghĩa tiếng Việt (+ pinyin ở mức Dễ) và số chữ. Kéo đúng chữ của một từ nhưng khác chỗ giấu
   thì không tính sai (báo "từ này nằm ở chỗ khác"). Hết giờ thì hiện các từ còn lại.
   Thư viện: chặng = 10 từ dài của cấp; Chương trình 3.0: chỉ có Tổng hợp (mỗi bài quá ít từ dài).
   Khung chung: tro-choi-tu.js (QM_GTU).
   ========================================================= */
(function () {
  const goc = document.getElementById('mot-net');
  if (!goc || !window.QM_GTU) return;
  const U = QM_GTU, esc = U.esc, am = U.am, pyH = U.py, nghiaNgan = U.nghiaNgan;
  const MUC = {
    de: { ten: 'Dễ', giay: 300, py: true, goiY: 4 },
    tb: { ten: 'Trung bình', giay: 240, goiY: 3 },
    kho: { ten: 'Khó', giay: 150, goiY: 1 }
  };
  const laTuDai = w => /^[㐀-鿿]{3,7}$/.test(w.han || '');
  const HUONG = [[0, 1], [1, 0], [0, -1], [-1, 0]];

  if ((window.QM_GTU_CF || {}).anPy) MUC.de.py = false;   // trang Học riêng HSK 7–9: đề chỉ cho nghĩa, không hiện pinyin (cô chốt 26/12/2026)
  U({ el: goc, tro: 'mot-net', ten: 'Một nét thành từ', MUC, loc: laTuDai, locTruoc: true, chang: 10, chiTongHop: true, man: manDau });

  /* ----- Dựng bàn: chọn nhóm từ có tổng số chữ vừa một hình chữ nhật, rồi chia bàn thành các đường ----- */
  const KICH = [];   // [hàng, cột] ưu tiên gần vuông, cột ≤ 6 cho vừa điện thoại
  for (let r = 3; r <= 8; r++) for (let c = 3; c <= 6; c++) if (Math.abs(r - c) <= 2) KICH.push([r, c]);
  function chonTu(tu) {
    // thử nhiều tập con ngẫu nhiên, ưu tiên nhiều từ và tổng chữ đúng bằng một kích thước bàn
    let tot = null;
    for (let lan = 0; lan < 400; lan++) {
      const ds = U.tron(tu), chon = [];
      let tong = 0;
      for (const w of ds) { if (tong + w.han.length <= 40) { chon.push(w); tong += w.han.length; } }
      // bớt dần từ cuối tới khi tổng khớp một kích thước
      while (chon.length) {
        const k = KICH.find(([r, c]) => r * c === tong);
        if (k) { if (!tot || chon.length > tot.ds.length) tot = { ds: chon.slice(), R: k[0], C: k[1] }; break; }
        tong -= chon.pop().han.length;
      }
      if (tot && tot.ds.length >= Math.min(tu.length, 7)) break;
    }
    return tot;
  }
  function chiaBan(R, C, ds) {
    const o = Array.from({ length: R }, () => Array(C).fill(-1)), duong = [];
    const het = Date.now() + 600;
    const conTrong = () => { for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (o[r][c] < 0) return [r, c]; return null; };
    function vungOk(dai) {   // mọi vùng trống phải đủ chỗ cho ít nhất từ ngắn nhất còn lại
      const tham = Array.from({ length: R }, () => Array(C).fill(false));
      const ngan = Math.min(...dai);
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (o[r][c] >= 0 || tham[r][c]) continue;
        let n = 0; const st = [[r, c]]; tham[r][c] = true;
        while (st.length) { const [y, x] = st.pop(); n++; for (const [dy, dx] of HUONG) { const a = y + dy, b = x + dx; if (a >= 0 && b >= 0 && a < R && b < C && o[a][b] < 0 && !tham[a][b]) { tham[a][b] = true; st.push([a, b]); } } }
        if (n < ngan) return false;
      }
      return true;
    }
    function dat(con) {
      if (Date.now() > het) return false;
      const bd = conTrong(); if (!bd) return !con.length;
      for (const i of U.tron(con.map((_, k) => k))) {
        const w = con[i], L = w.han.length, path = [bd];
        o[bd[0]][bd[1]] = duong.length;
        const di = () => {
          if (path.length === L) {
            duong.push({ w, path: path.slice() });
            const sau = con.filter((_, k) => k !== i);
            if ((!sau.length || vungOk(sau.map(x => x.han.length))) && dat(sau)) return true;
            duong.pop(); return false;
          }
          const [y, x] = path[path.length - 1];
          for (const [dy, dx] of U.tron(HUONG)) {
            const a = y + dy, b = x + dx;
            if (a < 0 || b < 0 || a >= R || b >= C || o[a][b] >= 0) continue;
            o[a][b] = duong.length; path.push([a, b]);
            if (di()) return true;
            path.pop(); o[a][b] = -1;
          }
          return false;
        };
        if (di()) return true;
        o[bd[0]][bd[1]] = -1;
      }
      return false;
    }
    if (!dat(ds)) return null;
    // chữ đặt xuôi hoặc ngược theo đường (đầu từ không phải lúc nào cũng ở góc trên)
    return duong.map(d => ({ w: d.w, path: Math.random() < .5 ? d.path : d.path.slice().reverse() }));
  }
  function taoBan(tu) {
    for (let lan = 0; lan < 25; lan++) {
      const c = chonTu(tu); if (!c) return null;
      const d = chiaBan(c.R, c.C, c.ds);
      if (d) return { R: c.R, C: c.C, duong: d };
    }
    return null;
  }

  let X = null;
  function huy() { if (X) { X.xong = true; clearInterval(X.dh); X = null; } }
  function manDau(ctx) {
    huy();
    const m = ctx.MUC, kl = +localStorage.getItem(ctx.bestKey()) || 0;
    ctx.game.innerHTML = `<div class="mn-khung">
      <div class="gc-hud mn-hud" hidden><span class="mn-dem"></span><span class="gc-gio"></span><span class="gc-diem"></span>
        <button type="button" class="nc-nut mn-goi-y" title="Gợi ý chữ đầu của một từ">💡 <span></span></button>
        <button type="button" class="nc-nut mn-am"></button></div>
      <div class="mn-than">
        <div class="mn-ban-khung"><div class="mn-ban"></div><svg class="mn-net" aria-hidden="true"></svg><div class="gc-bao mn-bao"></div>
          <div class="gc-man on"><div class="nc-the">
            <div class="nc-the-ico">✍️</div>
            <h3>Một nét thành từ · ${esc(ctx.ten)}</h3>
            ${ctx.tu.length < 2 ? '<p class="nc-loi">Phần này chưa đủ từ 3 chữ trở lên để chơi. Bạn chọn phần khác nhé.</p>' : `
            <ul class="nc-luat">
              <li>Các từ được giấu thành những <b>đường liền</b> (đi ngang hoặc dọc, có thể uốn khúc) phủ kín cả bàn.</li>
              <li>Nhìn gợi ý nghĩa, <b>kéo một nét</b> qua các ô theo đúng thứ tự chữ để nối thành từ.</li>
              <li>${m.giay / 60} phút · ${m.goiY} lượt 💡 gợi ý chữ đầu${m.py ? ' · gợi ý có pinyin' : ''}. Tìm hết từ được cộng 1 điểm cho mỗi giây còn lại.</li>
            </ul>
            ${ctx.oNhap()}
            ${kl ? `<p class="nc-kl">🏆 Kỷ lục trên máy này: <b>${kl}</b> điểm</p>` : ''}
            <button type="button" class="btn gold mn-bat">▶ Bắt đầu</button>`}
          </div></div>
        </div>
        <ol class="mn-goi"></ol>
      </div></div>`;
    const b = ctx.game.querySelector('.mn-bat');
    if (b) b.onclick = () => choi(ctx);
    ctx.game.querySelectorAll('.gc-man input').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') choi(ctx); }));
  }

  function choi(ctx) {
    const g = ctx.game, hs = ctx.docNhap(g.querySelector('.gc-man'));
    const ban = taoBan(ctx.tu);
    if (!ban) { g.querySelector('.gc-man .nc-the').insertAdjacentHTML('beforeend', '<p class="nc-loi">Chưa xếp được bàn cho phần này, bạn bấm lại thử nhé.</p>'); return; }
    huy();
    X = { ctx, m: ctx.MUC, hs, ban, tim: new Set(), con: ctx.MUC.giay, diem: 0, goiY: ctx.MUC.goiY, xong: false, luc: Date.now(), log: [], nham: 0, chuoi: 0, chuoiMax: 0 };
    const { R, C } = ban;
    // ô → chữ + từ chứa nó
    X.o = Array.from({ length: R }, () => Array(C).fill(null));
    ban.duong.forEach((d, k) => d.path.forEach(([r, c], i) => { X.o[r][c] = { ch: d.w.han[i], k }; }));
    const lb = g.querySelector('.mn-ban');
    lb.style.gridTemplateColumns = `repeat(${C}, 1fr)`;
    lb.style.setProperty('--mn-c', C);
    lb.innerHTML = X.o.map((hang, r) => hang.map((x, c) => `<div class="mn-o" data-r="${r}" data-c="${c}"><b class="hanzi">${esc(x.ch)}</b></div>`).join('')).join('');
    veGoi();
    g.querySelector('.gc-man').className = 'gc-man';
    g.querySelector('.mn-hud').hidden = false;
    ctx.khoa(true);
    const veAm = () => { g.querySelector('.mn-am').textContent = am.bat ? '🔔' : '🔕'; };
    veAm(); g.querySelector('.mn-am').onclick = () => { am.doi(); veAm(); };
    g.querySelector('.mn-goi-y').onclick = goiY;
    ganKeo(lb);
    am.bat_dau(); hud();
    let truoc = Date.now();
    X.dh = setInterval(() => {
      if (!X || X.xong) return;
      const bay = Date.now(); if (!document.hidden) X.con -= (bay - truoc) / 1000; truoc = bay;
      hud(); if (X.con <= 0) ketThuc(false);
    }, 250);
    const h = document.querySelector('.sh-header'), cao = h ? h.getBoundingClientRect().height : 0, rr = g.getBoundingClientRect();
    if (rr.top < cao || rr.top > window.innerHeight * .4) window.scrollTo({ top: rr.top + window.scrollY - cao - 6, behavior: 'smooth' });
  }
  function veGoi() {
    const ul = X.ctx.game.querySelector('.mn-goi');
    ul.innerHTML = X.ban.duong.map((d, k) => {
      const xong = X.tim.has(k);
      return `<li class="${xong ? 'xong' : ''}" data-k="${k}"><span class="mn-so">${d.w.han.length} chữ</span>
        ${xong ? `<b class="hanzi">${esc(d.w.han)}</b> <span class="mn-py">${pyH(d.w.py)}</span><br>` : (X.m.py ? `<span class="mn-py">${pyH(d.w.py)}</span><br>` : '')}
        <span class="mn-nghia">${esc(nghiaNgan(d.w.nghia))}</span></li>`;
    }).join('');
  }
  const MAU = ['#3f8f3a', '#2f7fb8', '#c06a1d', '#8b4fb3', '#b31916', '#1f8a85', '#9a7a12', '#c2477a', '#4a5fbf', '#5d7d2a'];
  function ganKeo(lb) {
    let keo = null;   // [[r,c],…]
    const oTai = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest ? el.closest('.mn-o') : null; };
    const ve = () => {
      lb.querySelectorAll('.mn-o.keo').forEach(e => e.classList.remove('keo'));
      (keo || []).forEach(([r, c]) => lb.children[r * X.ban.C + c].classList.add('keo'));
      veNet();
    };
    lb.addEventListener('pointerdown', e => {
      if (!X || X.xong) return;
      const el = e.target.closest('.mn-o'); if (!el || el.classList.contains('xong')) return;
      e.preventDefault();
      try { lb.setPointerCapture(e.pointerId); } catch (er) {}
      keo = [[+el.dataset.r, +el.dataset.c]]; am.tone(880, .05, 'square', .06); ve();
    });
    lb.addEventListener('pointermove', e => {
      if (!keo) return;
      const el = oTai(e.clientX, e.clientY); if (!el) return;
      const r = +el.dataset.r, c = +el.dataset.c, [lr, lc] = keo[keo.length - 1];
      if (r === lr && c === lc) return;
      if (keo.length > 1 && keo[keo.length - 2][0] === r && keo[keo.length - 2][1] === c) { keo.pop(); ve(); return; }   // kéo lùi = bỏ ô cuối
      if (Math.abs(r - lr) + Math.abs(c - lc) !== 1 || el.classList.contains('xong') || keo.some(p => p[0] === r && p[1] === c)) return;
      keo.push([r, c]); am.tone(880 + keo.length * 60, .04, 'square', .05); ve();
    });
    const tha = () => { if (!keo) return; const k = keo; keo = null; ve(); if (k.length > 1) kiem(k); };
    lb.addEventListener('pointerup', tha);
    lb.addEventListener('pointercancel', tha);
    X.veKeo = () => keo;
  }
  function tam(r, c) {
    const lb = X.ctx.game.querySelector('.mn-ban'), khung = X.ctx.game.querySelector('.mn-ban-khung');
    const a = lb.children[r * X.ban.C + c].getBoundingClientRect(), k = khung.getBoundingClientRect();
    return [a.left - k.left + a.width / 2, a.top - k.top + a.height / 2];
  }
  function veNet() {
    const svg = X.ctx.game.querySelector('.mn-net'), khung = X.ctx.game.querySelector('.mn-ban-khung').getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${khung.width} ${khung.height}`);
    let h = '';
    X.tim.forEach(k => { h += `<polyline style="stroke:${MAU[k % MAU.length]}" points="${X.ban.duong[k].path.map(([r, c]) => tam(r, c).join(',')).join(' ')}"/>`; });
    const keo = X.veKeo && X.veKeo();
    if (keo && keo.length > 1) h += `<polyline class="dang" points="${keo.map(([r, c]) => tam(r, c).join(',')).join(' ')}"/>`;
    svg.innerHTML = h;
  }
  window.addEventListener('resize', () => { if (X && !X.xong) veNet(); });
  function kiem(keo) {
    const chu = keo.map(([r, c]) => X.o[r][c].ch).join('');
    const k = X.ban.duong.findIndex((d, i) => !X.tim.has(i) && d.path.length === keo.length && d.path.every((p, j) => p[0] === keo[j][0] && p[1] === keo[j][1]));
    const kNguoc = X.ban.duong.findIndex((d, i) => !X.tim.has(i) && d.path.length === keo.length && d.path.every((p, j) => p[0] === keo[keo.length - 1 - j][0] && p[1] === keo[keo.length - 1 - j][1]));
    if (k >= 0) return tim(k);
    if (kNguoc >= 0) { bao('Đúng chỗ rồi, nhưng kéo <b>ngược</b>. Bắt đầu từ chữ đầu của từ nhé.', ''); return; }
    const cungChu = X.ban.duong.findIndex((d, i) => !X.tim.has(i) && d.w.han === chu);
    if (cungChu >= 0) { bao(`<span class="hanzi">${esc(chu)}</span> đúng là một từ cần tìm, nhưng nó nằm ở <b>chỗ khác</b> trên bàn. Tìm tiếp nhé.`, ''); return; }
    X.nham++; X.chuoi = 0; am.sai();
    X.log.push({ stt: X.log.length + 1, dang: 'Một nét thành từ', cauHoi: '', dapAn: '', chon: chu, dung: false });
    bao(`“<span class="hanzi">${esc(chu)}</span>” chưa phải từ cần tìm.`, 'sai');
  }
  function tim(k) {
    const d = X.ban.duong[k];
    X.tim.add(k); X.chuoi++; X.chuoiMax = Math.max(X.chuoiMax, X.chuoi);
    const cong = 10 * d.w.han.length;
    X.diem += cong;
    d.path.forEach(([r, c]) => { const el = X.ctx.game.querySelector('.mn-ban').children[r * X.ban.C + c]; el.classList.add('xong'); el.style.setProperty('--mau', MAU[k % MAU.length]); });
    X.log.push({ stt: X.log.length + 1, dang: 'Một nét thành từ', cauHoi: nghiaNgan(d.w.nghia), dapAn: d.w.han, chon: d.w.han, dung: true });
    am.dung(X.chuoi - 1); X.ctx.docTu(d.w);
    bao(`+${cong} · <span class="hanzi">${esc(d.w.han)}</span> <b>${pyH(d.w.py)}</b> · ${esc(nghiaNgan(d.w.nghia))}`, 'ok');
    veGoi(); veNet(); hud();
    if (X.tim.size === X.ban.duong.length) setTimeout(() => X && !X.xong && ketThuc(true), 700);
  }
  function goiY() {
    if (!X || X.xong || !X.goiY) return;
    const con = X.ban.duong.map((d, i) => i).filter(i => !X.tim.has(i)); if (!con.length) return;
    const k = con[Math.random() * con.length | 0], [r, c] = X.ban.duong[k].path[0];
    X.goiY--; hud();
    const el = X.ctx.game.querySelector('.mn-ban').children[r * X.ban.C + c];
    el.classList.remove('goi-y'); void el.offsetWidth; el.classList.add('goi-y');
    X.ctx.game.querySelectorAll('.mn-goi li').forEach(li => li.classList.toggle('goi-y', +li.dataset.k === k));
    bao('💡 Ô nhấp nháy là chữ đầu của từ đang tô vàng trong danh sách gợi ý.', '');
  }
  function bao(html, lop) {
    const b = X.ctx.game.querySelector('.mn-bao');
    b.className = 'gc-bao mn-bao show ' + (lop || ''); b.innerHTML = html;
    clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.remove('show'), 2600);
  }
  function hud() {
    const g = X.ctx.game, s = Math.max(0, Math.ceil(X.con));
    g.querySelector('.mn-dem').textContent = X.tim.size + '/' + X.ban.duong.length + ' từ';
    g.querySelector('.gc-gio').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    g.querySelector('.gc-gio').classList.toggle('low', s <= 20);
    g.querySelector('.gc-diem').textContent = X.diem + ' điểm';
    g.querySelector('.mn-goi-y span').textContent = X.goiY;
    g.querySelector('.mn-goi-y').disabled = !X.goiY;
  }
  function ketThuc(thang) {
    const ctx = X.ctx, g = ctx.game;
    X.xong = true; clearInterval(X.dh);
    ctx.khoa(false);
    const thuong = thang ? Math.round(X.con) : 0;
    X.diem += thuong;
    // hết giờ: lộ các từ còn lại (tô xám)
    if (!thang) X.ban.duong.forEach((d, k) => { if (!X.tim.has(k)) d.path.forEach(([r, c]) => g.querySelector('.mn-ban').children[r * X.ban.C + c].classList.add('lo')); });
    const k = ctx.bestKey(), cu = +localStorage.getItem(k) || 0, moi = X.diem > cu;
    if (moi) try { localStorage.setItem(k, X.diem); } catch (e) {}
    am.het(thang);
    const sot = X.ban.duong.filter((d, i) => !X.tim.has(i)).map(d => d.w);
    const man = g.querySelector('.gc-man');
    man.className = 'gc-man on';
    man.innerHTML = `<div class="nc-the">
      <div class="nc-the-ico">${thang ? '🎉' : '⏰'}</div>
      <h3>${thang ? 'Nối hết từ!' : 'Hết giờ'}</h3>
      <div class="nc-to">${X.diem}<small> điểm</small></div>
      ${X.hs && X.hs.hoTen ? `<p>${esc(X.hs.hoTen)}${X.hs.lop ? ', lớp ' + esc(X.hs.lop) : ''}</p>` : ''}
      <div class="dd-khu"></div>
      <div class="bb-chip"><span>✓ ${X.tim.size}/${X.ban.duong.length} từ</span><span>✗ Nối nhầm ${X.nham}</span>${thuong ? `<span>⏱ +${thuong} điểm thời gian</span>` : ''}</div>
      <p class="nc-kl">${moi && X.diem ? '🏆 Kỷ lục mới trên máy này!' : 'Kỷ lục trên máy này: ' + Math.max(cu, X.diem) + ' điểm'}</p>
      ${sot.length ? `<details class="nc-on" open><summary>Ôn lại ${sot.length} từ chưa tìm được</summary><ul>${sot.map(w => `<li class="sai"><b class="hanzi">${esc(w.han)}</b><span>${pyH(w.py)}</span><span>${esc(nghiaNgan(w.nghia))}</span></li>`).join('')}</ul></details>` : ''}
      <div class="nc-nut-ket"><button type="button" class="btn gold mn-lai">↻ Bàn mới</button>${!thang ? '<button type="button" class="btn mn-xem">👀 Xem bàn</button>' : ''}</div></div>`;
    man.querySelector('.mn-lai').onclick = () => choi(ctx);
    const xem = man.querySelector('.mn-xem');
    if (xem) xem.onclick = () => { man.className = 'gc-man'; setTimeout(() => { man.className = 'gc-man on'; }, 4000); };
    ctx.gui({ score: X.diem, total: Math.max(X.diem, X.ban.duong.reduce((s, d) => s + d.w.han.length * 10, 0) + X.m.giay), bestStreak: X.chuoiMax,
      durationSeconds: (Date.now() - X.luc) / 1000, chiTiet: X.log, hoTen: X.hs ? X.hs.hoTen : '', lop: X.hs ? X.hs.lop : '' }, man.querySelector('.dd-khu'));
  }
})();
