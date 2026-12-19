/* Luyện nghe – Shadowing (miễn phí). Dữ liệu: data/luyen-nghe.json; âm thanh: assets/am/luyen-nghe/<id>.mp3
   Trang danh sách: thu-vien/luyen-nghe/   ·   Trang bài: thu-vien/luyen-nghe/?bai=<id> */
(function () {
  var GOC = '../../', KHUNG = document.getElementById('luyen-nghe');
  var q = new URLSearchParams(location.search).get('bai');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mmss(t) { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  function luu(k, v) { try { localStorage.setItem('qm-ln-' + k, JSON.stringify(v)); } catch (e) {} }
  function doc(k, md) { try { var v = JSON.parse(localStorage.getItem('qm-ln-' + k)); return v == null ? md : v; } catch (e) { return md; } }

  fetch(GOC + 'data/luyen-nghe.json?v=20261220a').then(function (r) { return r.json(); }).then(function (ds) {
    var b = q && ds.filter(function (x) { return x.id === q; })[0];
    if (b) moBai(b, ds); else danhSach(ds);
  }).catch(function () { KHUNG.innerHTML = '<p class="ln-loi">Không tải được danh sách bài. Bạn thử tải lại trang nhé.</p>'; });

  function danhSach(ds) {
    var nhom = [], da = doc('da-nghe', {});
    ds.forEach(function (x) { if (nhom.indexOf(x.nhom) < 0) nhom.push(x.nhom); });
    KHUNG.innerHTML = nhom.map(function (n) {
      return '<h2 class="ln-nhom">' + esc(n) + '</h2><div class="ln-luoi">' + ds.filter(function (x) { return x.nhom === n; }).map(function (x) {
        return '<a class="card ln-the" href="?bai=' + x.id + '">' +
          '<div class="ln-the-zh">' + esc(x.zh) + '</div>' +
          '<div class="ln-the-vi">' + esc(x.vi) + '</div>' +
          '<div class="ln-the-meta"><span>' + esc(x.dang) + '</span><span>' + x.cau.length + ' câu</span><span>' + mmss(x.dai) + '</span>' +
          (da[x.id] ? '<span class="ln-da">✓ Đã nghe</span>' : '') + '</div></a>';
      }).join('') + '</div>';
    }).join('');
  }

  function moBai(b, ds) {
    document.title = b.zh + ' · Luyện nghe · Tiếng Trung Diệu Kỳ';
    var hd = document.querySelector('.sec-head'); if (hd) hd.style.display = 'none';
    var am = new Audio(GOC + 'assets/am/luyen-nghe/' + b.id + '.mp3?v=20261217a'); am.preload = 'auto';
    var C = b.cau, cur = -1, che = doc('che', 'thuong'), toc = doc('toc', 1), hienPy = doc('py', true), hienVi = doc('vi', true), anHan = false, trenChu = doc('tren', false);
    var dungDen = null, cho = null;
    var i = ds.indexOf(b), sau = ds[i + 1];
    KHUNG.innerHTML =
      '<p class="ln-ve"><a href="./">‹ Tất cả bài nghe</a></p>' +
      '<div class="ln-dau"><div class="ln-dau-zh">' + esc(b.zh) + '</div><div class="ln-dau-vi">' + esc(b.vi) +
      (b.hoi ? ' · ' + esc(b.hoi) : '') + '</div><div class="ln-dau-meta">' + esc(b.cap) + ' · ' + C.length + ' câu · ' + mmss(b.dai) +
      (b.nguon ? ' · Nguồn text: ' + esc(b.nguon) : '') + '</div>' +
      (b.tu && b.tu.length ? '<a class="ln-tu-nut" href="#ln-tu">📚 Từ vựng trong bài (' + b.tu.length + ')</a>' : '') + '</div>' +
      '<div class="ln-vung"><div class="card ln-noi"><div class="ln-dem"></div><div class="ln-py"></div><div class="ln-han"></div><div class="ln-vi"></div>' +
      '<div class="ln-thanh"><i></i></div>' +
      '<div class="ln-nut">' +
        '<button class="ln-b" data-l="lui" title="Câu trước">⏮</button>' +
        '<button class="ln-b ln-chinh" data-l="choi" title="Phát / Tạm dừng">▶</button>' +
        '<button class="ln-b" data-l="toi" title="Câu sau">⏭</button>' +
      '</div>' +
      '<div class="ln-chon">' +
        '<div class="ln-nhom-nut" data-k="che">' +
          '<button data-v="thuong">🎧 Nghe cả bài</button><button data-v="shadow">🗣️ Shadowing</button><button data-v="lap">🔁 Lặp 1 câu</button></div>' +
        '<div class="ln-nhom-nut" data-k="toc"><button data-v="0.75">0.75×</button><button data-v="1">1×</button><button data-v="1.5">1.5×</button><button data-v="2">2×</button></div>' +
        '<div class="ln-nhom-nut ln-bat"><button data-t="py">Pinyin</button><button data-t="tren">拼 Trên chữ</button><button data-t="vi">Nghĩa</button><button data-t="han">🙈 Ẩn nội dung</button></div>' +
      '</div><div class="ln-goi-y"></div></div>' +
      '<div class="ln-ds">' + C.map(function (c, k) {
        return '<div class="ln-dong" data-i="' + k + '"><span class="ln-tg">' + mmss(c.a) + '</span><div class="ln-nd">' +
          '<div class="ln-d-py">' + esc(c.py) + '</div><div class="ln-d-han" data-i="' + k + '">' + hanHtml(c) + '</div><div class="ln-d-vi">' + esc(c.vi) + '</div><div class="ln-cham"></div></div></div>';
      }).join('') + '</div></div>' +
      (b.tu && b.tu.length ? '<div class="card ln-tu" id="ln-tu"><h2 class="ln-tu-tit">📚 Từ vựng trong bài</h2><div class="ln-tu-ds">' + b.tu.map(function (t, k) {
        return '<div class="ln-tu-dong">' + (t.am ? '<button class="ln-tu-loa" data-tu="' + k + '" title="Nghe">🔊</button>' : '<span class="ln-tu-loa"></span>') +
          '<div><div class="ln-tu-han">' + esc(t.han) + '</div><div class="ln-tu-py">' + esc(t.py) + '</div></div><div class="ln-tu-vi">' + esc(t.vi) + '</div></div>';
      }).join('') + '</div></div>' : '') +
      (sau ? '<p class="ln-tiep"><a class="btn" href="?bai=' + sau.id + '">Bài tiếp: ' + esc(sau.zh) + ' ›</a></p>' : '');

    /* Pinyin trên từng chữ (cô chốt 17/12): tách âm tiết bằng QM_THANH.tachAmTiet (thanh-dieu.js); tách không được thì giữ dòng pinyin như cũ */
    var RUBY;
    function rubyCua(c) {
      RUBY = RUBY || {}; if (c.han in RUBY) return RUBY[c.han];
      var ds = window.QM_THANH ? QM_THANH.tachAmTiet(c.py, c.han) : null, out = null;
      if (ds) {
        var i = 0, chu = [].slice.call(c.han); out = '';
        for (var k = 0; k < chu.length; k++) {
          var ch = chu[k];
          if (!/[\u3400-\u9fff\u3007]/.test(ch)) { out += '<span class="ln-dc">' + esc(ch) + '</span>'; continue; }
          var d = ds[i];
          if (!d || d.c !== ch) { out = null; break; }
          var py = d.py, er = /r$/.test(py) && chu[k + 1] === '儿' && d.t !== undefined && !/^er$/i.test(py);
          out += '<ruby>' + esc(ch) + '<rt>' + esc(er ? py.slice(0, -1) : py) + '</rt></ruby>';
          if (er) { out += '<ruby>儿<rt>r</rt></ruby>'; k++; }
          i++;
        }
      }
      return (RUBY[c.han] = out);
    }
    function hanHtml(c) { var r = trenChu ? rubyCua(c) : null; return r || esc(c.han); }
    function veLaiHan() {
      KHUNG.querySelectorAll('.ln-d-han[data-i]').forEach(function (el) { el.innerHTML = hanHtml(C[+el.dataset.i]); });
      var c = C[Math.max(0, cur)]; if (c) $('.ln-han').innerHTML = hanHtml(c);
    }
    var $ = function (s) { return KHUNG.querySelector(s); }, dong = KHUNG.querySelectorAll('.ln-dong');
    var GOIY = { thuong: 'Nghe liền mạch cả bài. Bấm vào câu bất kỳ để nghe từ câu đó.',
      shadow: 'Sau mỗi câu, bài tự dừng để bạn nói đuổi theo, rồi tự sang câu tiếp. Bấm 🎤 Nói thử dưới câu đang học để máy chấm.',
      lap: 'Câu đang chọn được phát lặp lại liên tục. Bấm ⏮ ⏭ để đổi câu.' };

    function veNut() {
      KHUNG.querySelectorAll('[data-k=che] button').forEach(function (x) { x.classList.toggle('on', x.dataset.v === che); });
      KHUNG.querySelectorAll('[data-k=toc] button').forEach(function (x) { x.classList.toggle('on', +x.dataset.v === toc); });
      KHUNG.querySelector('[data-t=py]').classList.toggle('on', hienPy);
      KHUNG.querySelector('[data-t=vi]').classList.toggle('on', hienVi);
      KHUNG.querySelector('[data-t=han]').classList.toggle('on', anHan);
      KHUNG.querySelector('[data-t=tren]').classList.toggle('on', trenChu); KHUNG.classList.toggle('ln-tren-chu', trenChu);
      KHUNG.classList.toggle('ln-an-py', !hienPy); KHUNG.classList.toggle('ln-an-vi', !hienVi); KHUNG.classList.toggle('ln-an-han', anHan);
      $('.ln-goi-y').textContent = GOIY[che];
      am.playbackRate = toc;
    }
    var dangMau = false, BUF = null, napBuf = null, nguonMau = null, gan = null;
    function layBuf() {
      if (!napBuf) napBuf = fetch(am.src).then(function (r) { return r.arrayBuffer(); }).then(function (ab) {
        var A = new (window.AudioContext || window.webkitAudioContext)(); return A.decodeAudioData(ab); }).then(function (b) { BUF = b; return b; });
      return napBuf;
    }
    function catMau(k) { return layBuf().then(function (b) {
      var sr = b.sampleRate, s0 = Math.floor((C[k].a - 0.03) * sr), n = Math.floor((C[k].b - C[k].a + 0.08) * sr);
      var A = new (window.AudioContext || window.webkitAudioContext)(), o = A.createBuffer(1, n, sr); o.copyToChannel(b.getChannelData(0).subarray(s0, s0 + n), 0); A.close && A.close(); return o; }); }
    function phatMau(k) { return new Promise(function (ok) {
      am.pause(); clearTimeout(cho); cho = null; dungDen = k; dangMau = true; am.currentTime = C[k].a - 0.05; hien(k);
      var xong = function () { am.removeEventListener('pause', xong); ok(); }; am.addEventListener('pause', xong); am.play().catch(ok); }); }
    function ganCham(k) {
      if (gan) { gan.huy(); gan = null; }
      KHUNG.querySelectorAll('.ln-cham').forEach(function (x) { x.innerHTML = ''; });
      if (che !== 'shadow' || !window.QM_CHAM || !QM_CHAM.coMic || k < 0) return;
      gan = QM_CHAM.gan(dong[k].querySelector('.ln-cham'), { han: C[k].han, py: C[k].py, dai: C[k].b - C[k].a, am: C[k].am, lech: 0.03,
        mau: function () { return catMau(k); }, phatMau: function () { return phatMau(k); },
        truocKhiNoi: function () { am.pause(); clearTimeout(cho); cho = null; $('.ln-noi').classList.remove('ln-den-luot'); } });
    }
    function hien(k) {
      if (k === cur) return; cur = k;
      dong.forEach(function (d, j) { d.classList.toggle('on', j === k); d.classList.toggle('qua', j < k); });
      ganCham(k);
      var c = C[Math.max(0, k)];
      $('.ln-dem').textContent = 'Câu ' + (Math.max(0, k) + 1) + '/' + C.length;
      $('.ln-py').textContent = c.py; $('.ln-han').innerHTML = hanHtml(c); $('.ln-vi').textContent = c.vi;
      if (k >= 0) { var d = dong[k], r = d.getBoundingClientRect(), noi = $('.ln-noi').getBoundingClientRect();
        if (r.top < noi.bottom + 8 || r.bottom > innerHeight - 70) window.scrollBy({ top: r.top - noi.bottom - 24, behavior: 'smooth' }); }
    }
    function nhay(k, phat) {
      k = Math.max(0, Math.min(C.length - 1, k)); clearTimeout(cho); cho = null; dangMau = false;
      am.currentTime = C[k].a - 0.05; hien(k); dungDen = (che === 'thuong') ? null : k;
      if (phat) am.play();
    }
    function cauTai(t) { for (var k = C.length - 1; k >= 0; k--) if (t >= C[k].a - 0.15) return k; return 0; }
    am.addEventListener('timeupdate', function () {
      var t = am.currentTime;
      $('.ln-thanh i').style.width = (100 * t / b.dai) + '%';
      if (dungDen != null && t >= C[dungDen].b + 0.05) {
        var k = dungDen; am.pause();
        if (dangMau) { dangMau = false; return; }
        if (che === 'lap') { cho = setTimeout(function () { nhay(k, true); }, 600); }
        else if (che === 'shadow') {
          var cho_ms = ((C[k].b - C[k].a) / toc * 1.3 + 0.8) * 1000;
          $('.ln-noi').classList.add('ln-den-luot');
          cho = setTimeout(function () { $('.ln-noi').classList.remove('ln-den-luot'); if (k + 1 < C.length) nhay(k + 1, true); else xong(); }, cho_ms);
        }
        return;
      }
      if (dungDen == null) hien(cauTai(t));
    });
    am.addEventListener('play', function () { $('[data-l=choi]').textContent = '⏸'; });
    am.addEventListener('pause', function () { $('[data-l=choi]').textContent = '▶'; });
    am.addEventListener('ended', xong);
    function xong() { var da = doc('da-nghe', {}); da[b.id] = 1; luu('da-nghe', da); }

    KHUNG.addEventListener('click', function (e) {
      if (e.target.closest('.ln-cham')) return;
      var tl = e.target.closest('.ln-tu-loa[data-tu]');
      if (tl) { am.pause(); clearTimeout(cho); cho = null; try { (window._lnTu = window._lnTu || new Audio()).src = GOC + b.tu[+tl.dataset.tu].am; window._lnTu.play(); } catch (er) {} return; }
      var x = e.target.closest('button, .ln-dong'); if (!x) return;
      if (x.classList.contains('ln-dong')) return nhay(+x.dataset.i, true);
      if (x.dataset.l === 'choi') {
        if (!am.paused || cho) { am.pause(); clearTimeout(cho); cho = null; $('.ln-noi').classList.remove('ln-den-luot'); }
        else if (che === 'thuong' && am.currentTime > 0.1 && !am.ended) am.play();
        else nhay(Math.max(cur, 0), true);
        return;
      }
      if (x.dataset.l === 'lui') return nhay(cur - 1, true);
      if (x.dataset.l === 'toi') return nhay(cur + 1, true);
      var g = x.parentNode.dataset.k;
      if (g === 'che') { che = x.dataset.v; luu('che', che); dungDen = che === 'thuong' ? null : Math.max(cur, 0); ganCham(Math.max(cur, 0)); }
      if (g === 'toc') { toc = +x.dataset.v; luu('toc', toc); }
      if (x.dataset.t === 'py') { hienPy = !hienPy; luu('py', hienPy); }
      if (x.dataset.t === 'tren') { trenChu = !trenChu; luu('tren', trenChu); if (trenChu && !hienPy) { hienPy = true; luu('py', true); } veLaiHan(); }
      if (x.dataset.t === 'vi') { hienVi = !hienVi; luu('vi', hienVi); }
      if (x.dataset.t === 'han') anHan = !anHan;
      veNut();
    });
    document.addEventListener('keydown', function (e) {
      if (e.target.closest('input, textarea')) return;
      if (e.code === 'Space') { e.preventDefault(); $('[data-l=choi]').click(); }
      if (e.code === 'ArrowLeft') nhay(cur - 1, true);
      if (e.code === 'ArrowRight') nhay(cur + 1, true);
    });
    function dinhTren() { var h = document.querySelector('.sh-header'); $('.ln-noi').style.top = ((h ? h.getBoundingClientRect().bottom : 0) + 8) + 'px'; }
    addEventListener('scroll', dinhTren, { passive: true }); addEventListener('resize', dinhTren);
    veNut(); hien(0); dinhTren();
  }
})();
