/* TRÒ CHƠI CHO TRANG 顶石中文 (26/12/2026): tro-choi.html#<bài>/<trò>. Giải mã từ của bài bằng khoá đã nhớ lúc nhập mã (hoc-rieng.js),
   rồi chạy đúng các trò chơi cá nhân của Kho từ vựng 9 cấp. Chưa nhập mã thì về trang bài. Chỉ phát giọng đã thu, không dùng giọng máy. */
(async function(){'use strict';
const G=document.currentScript.src.replace(/assets\/js\/.*$/,''),O=document.getElementById('hc'),KK='qm-hr-khoa',KN='qm-hr-choi';
const TRO={'noi-chu':['🀄','Pikachu chữ Hán','连连看','Nối các cặp ô trước khi hết giờ.',['noi-chu.js?v=20261226a']],'chem-chu':['🍉','Chém chữ Hán','切汉字','Nhìn nghĩa tiếng Việt, vuốt chém quả mang chữ Hán đúng.',['chem-chu.js?v=20261213c']],
 'go-chu':['⌨️','Gõ chữ rơi','打字雨','Chữ Hán rơi xuống, gõ pinyin để bắn trước khi chữ chạm đất.',['tro-choi-tu.js?v=20261226a','go-chu.js?v=20261213a']],'ran-chu':['🐍','Rắn săn chữ','贪吃蛇','Đọc nghĩa, điều khiển rắn ăn lần lượt đúng thứ tự các chữ của từ.',['tro-choi-tu.js?v=20261226a','ran-chu.js?v=20261213a']],
 'mot-net':['✍️','Một nét thành từ','一笔连词','Kéo một đường qua các ô để nối thành từ 3 chữ trở lên.',['tro-choi-tu.js?v=20261226a','mot-net.js?v=20261213a']]};
const doc=(k)=>{for(const s of[localStorage,sessionStorage])try{const x=s.getItem(k);if(x)return x}catch(e){}return''},b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
let h=location.hash.slice(1);try{h=h||sessionStorage.getItem(KN)||'';sessionStorage.setItem(KN,h)}catch(e){}   // trò chơi đổi địa chỉ trang (bỏ phần #): nhớ lại để tải lại trang vẫn đúng trò
const[bai,tro]=h.split('/'),khoa=doc(KK);
addEventListener('hashchange',()=>location.reload());
if(!khoa||!TRO[tro]||!/^\d-\d$/.test(bai))return location.replace('./');
const js=f=>new Promise((ok,hong)=>{const x=document.createElement('script');x.src=G+'assets/js/'+f;x.onload=ok;x.onerror=hong;document.head.appendChild(x)});
let L;
try{const o=await fetch(G+'data/hoc-rieng/'+bai+'.json?v=20261226b').then(r=>{if(!r.ok)throw 0;return r.json()}),k=await crypto.subtle.importKey('raw',b64(khoa),'AES-GCM',false,['decrypt']);
 L=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(o.n)},k,b64(o.d)))).LT}
catch(e){if(e&&e.name=='OperationError')return location.replace('./');O.innerHTML='<p style="text-align:center">Chưa tải được, kiểm tra mạng rồi tải lại trang nhé.</p>';return}
const[ico,ten,zh,mo,tep]=TRO[tro];document.title=ten+' · '+L.ten+' · Tiếng Trung Diệu Kỳ';
O.innerHTML=`<p class="duong-dan"><a href="./#${bai}/bk"><span class="hanzi">顶石中文</span></a> › <a href="./#${bai}/on">Ôn từ</a> › ${ten}</p><nav class="hc-doi" aria-label="Chọn trò chơi">${Object.keys(TRO).map(m=>`<a href="#${bai}/${m}"${m==tro?' class="on" aria-current="page"':''}>${TRO[m][0]} ${TRO[m][1]}</a>`).join('')}</nav><div class="sec-head"><div class="sec-kicker">${zh}</div><h1 class="sec-title">${ico} ${ten}</h1><p class="sec-sub">${mo} Kỷ lục lưu trên máy này.</p><div class="sec-orn"><i></i><b></b><i></i></div></div><div id="${tro}"></div>`;
const t=O.querySelector('.hc-doi .on');t.parentNode.scrollLeft=t.offsetLeft-60;
history.replaceState(null,'','?cap='+encodeURIComponent(L.cap));
window.QM_CAP=[L.cap];window.QM_TEN_CAP={[L.cap]:L.ten};window.QM_CHANG=L.chang;window.QM_GTU_CF={thuVien:true};
window.TU_VUNG_MAU={[L.cap]:L.tu.filter(w=>/^[\u3400-\u9fff]+$/.test(w['Chữ Hán']))};   // trò chơi ghép từng chữ: bỏ câu có dấu phẩy
if(tro=='chem-chu')window.QM_TC={phamVi:L.cap,tongHop:true,kbToiDa:10,kbNhan:'chặng',bxh:false,nhanNhom:'Chặng',thamSo:'',nhom:L.chem.map((c,i)=>({ma:'chang-'+(i+1),ten:'Chặng '+(i+1),tep:URL.createObjectURL(new Blob([JSON.stringify(c)],{type:'application/json'}))}))};
try{for(const f of['tu-vung-chung.js?v=20261226a','khoang-bai.js?v=20261213b',...tep])await js(f)}catch(e){document.getElementById(tro).innerHTML='<p style="text-align:center">Chưa tải được, tải lại trang giúp nhé.</p>'}
})();
