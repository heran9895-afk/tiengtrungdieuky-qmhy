/* TRÒ CHƠI CHO TRANG 顶石中文 (26/12/2026): tro-choi.html#<bài>/<trò>, hoặc #th:<từ bài>:<đến bài>/<trò> = Tổng hợp (mỗi lượt bốc ngẫu nhiên từ của các bài đã chọn). Giải mã từ của bài bằng khoá đã nhớ lúc nhập mã (hoc-rieng.js),
   rồi chạy đúng các trò chơi cá nhân của Kho từ vựng 9 cấp. Chưa nhập mã thì về trang bài. Chỉ phát giọng đã thu, không dùng giọng máy. */
(async function(){'use strict';
const B=Object.assign({tep:'',ten:'顶石中文',ds:'DS',kn:'qm-hr-choi',kc:'qm-hr-choi-bai'},window.QM_BO);
const G=document.currentScript.src.replace(/assets\/js\/.*$/,''),O=document.getElementById('hc'),KK='qm-hr-khoa',KN=B.kn;
const TRO={'noi-chu':['🀄','Pikachu chữ Hán','连连看','Nối các cặp ô trước khi hết giờ.',['noi-chu.js?v=20261226h']],'chem-chu':['🍉','Chém chữ Hán','切汉字','Nhìn nghĩa tiếng Việt, vuốt chém quả mang chữ Hán đúng.',['chem-chu.js?v=20261213c']],
 'go-chu':['⌨️','Gõ chữ rơi','打字雨','Chữ Hán rơi xuống, gõ pinyin để bắn trước khi chữ chạm đất.',['tro-choi-tu.js?v=20261226h','go-chu.js?v=20261213a']],'ran-chu':['🐍','Rắn săn chữ','贪吃蛇','Đọc nghĩa, điều khiển rắn ăn lần lượt đúng thứ tự các chữ của từ.',['tro-choi-tu.js?v=20261226h','ran-chu.js?v=20261226c']],
 'mot-net':['✍️','Một nét thành từ','一笔连词','Kéo một đường qua các ô để nối thành từ 3 chữ trở lên.',['tro-choi-tu.js?v=20261226h','mot-net.js?v=20261226c']]};
const doc=(k)=>{for(const s of[localStorage,sessionStorage])try{const x=s.getItem(k);if(x)return x}catch(e){}return''},b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
let h=location.hash.slice(1);try{h=h||sessionStorage.getItem(KN)||'';sessionStorage.setItem(KN,h)}catch(e){}   // trò chơi đổi địa chỉ trang (bỏ phần #): nhớ lại để tải lại trang vẫn đúng trò
const[bai,tro]=h.split('/'),khoa=doc(KK),th=/^th:(\d-\d+):(\d-\d+)$/.exec(bai),KB=B.kc;
addEventListener('hashchange',()=>location.reload());
if(!khoa||!TRO[tro]||!th&&!/^\d-\d+$/.test(bai))return location.replace('./');
const js=f=>new Promise((ok,hong)=>{const x=document.createElement('script');x.src=G+'assets/js/'+f;x.onload=ok;x.onerror=hong;document.head.appendChild(x)});
let L,ML,chuyen='';
const lay=async f=>{const o=await fetch(G+'data/hoc-rieng/'+B.tep+f+'.json?v=20261226z2').then(r=>{if(!r.ok)throw 0;return r.json()}),k=await crypto.subtle.importKey('raw',b64(khoa),'AES-GCM',false,['decrypt']);
 return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(o.n)},k,b64(o.d))))};
const so=x=>x.replace('-','.'),tron=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let BAI;
try{let d;[ML,d]=await Promise.all([lay('muc-luc'),lay(th?'choi':bai)]);BAI=ML.units.flatMap(u=>u.bai).filter(b=>b.co).map(b=>b.id);
 if(!th)L=d.LT;else{let i=BAI.indexOf(th[1]),j=BAI.indexOf(th[2]);if(i<0||j<i)return location.replace('./');
  const D={};d.D.forEach(r=>D[r['Chữ Hán']]=r);const ds=tron([...new Set(BAI.slice(i,j+1).flatMap(b=>d.bai[b]))]);
  L={cap:B.ds+'-'+th[1]+'-'+th[2],ten:'Tổng hợp '+(i==j?'Bài '+so(th[1]):'Bài '+so(th[1])+' – '+so(th[2])),chang:20,tu:ds.map(w=>D[w])};
  const P={},MEAN={},TRANH={};ds.filter(w=>d.chem.P[w]).slice(0,20).forEach(w=>{P[w]=d.chem.P[w];MEAN[w]=d.chem.MEAN[w];TRANH[w]=d.chem.TRANH[w]||[]});L.chem=[{chem:{P,CONF:{},MEAN,TRANH}}]}}
catch(e){if(e&&e.name=='OperationError')return location.replace('./');O.innerHTML='<p style="text-align:center">Chưa tải được, kiểm tra mạng rồi tải lại trang nhé.</p>';return}
try{localStorage.setItem(KB,JSON.stringify(Object.assign(JSON.parse(localStorage.getItem(KB)||'{}'),th?{th:bai}:{bai})))}catch(e){}
const nho=(k,m)=>{try{return JSON.parse(localStorage.getItem(KB)||'{}')[k]||m}catch(e){return m}};
const chonBai=(dang)=>ML.units.map((u,i)=>!u.bai.some(b=>b.co)?'':`<optgroup label="${i+1}. ${u.vi}">${u.bai.filter(b=>b.co).map(b=>`<option value="${b.id}"${b.id==dang?' selected':''}>Bài ${so(b.id)} · ${b.ten.replace(/<[^>]+>/g,'')}</option>`).join('')}</optgroup>`).join('');
const oChon=(ma,nhan,trong)=>`<label class="lt-o"><span class="lt-o-nhan">${nhan}</span><select id="${ma}" aria-label="${nhan}">${trong}</select></label>`;
const thanhBai=`<div class="ds-che"${BAI.length<2?' hidden style="display:none"':''} role="group" aria-label="Chế độ chơi"><button type="button" data-c="bai"${th?'':' class="on"'} aria-pressed="${!th}">📖 Từng bài</button><button type="button" data-c="th"${th?' class="on"':''} aria-pressed="${!!th}">🎲 Tổng hợp</button></div><div class="ds-chon${th?' th':''}">${th?oChon('dsTu','Từ bài',chonBai(th[1]))+oChon('dsDen','Đến bài',chonBai(th[2]))+'<button type="button" class="ds-boc" id="dsBoc">🔀 Bốc từ khác</button>':oChon('dsBai','Bài',chonBai(bai))}</div>`;
const[ico,ten,zh,mo,tep]=TRO[tro];document.title=ten+' · '+L.ten+' · Tiếng Trung Diệu Kỳ';
O.innerHTML=`<p class="duong-dan"><a href="./"><span class="hanzi">${B.ten}</span></a> › ${th?'Trò chơi':`<a href="./#${bai}/on">Bài ${so(bai)}</a>`} › ${ten}</p><nav class="hc-doi" aria-label="Chọn trò chơi">${Object.keys(TRO).map(m=>`<a href="#${bai}/${m}"${m==tro?' class="on" aria-current="page"':''}>${TRO[m][0]} ${TRO[m][1]}</a>`).join('')}</nav><div class="sec-head"><div class="sec-kicker">${zh}</div><h1 class="sec-title">${ico} ${ten}</h1><p class="sec-sub">${mo} Kỷ lục lưu trên máy này.</p><div class="sec-orn"><i></i><b></b><i></i></div></div>${thanhBai}<div id="${tro}"${th?' class="ds-th"':''}></div>`;
const di=x=>location.hash=x+'/'+tro,el=x=>document.getElementById(x);
O.querySelectorAll('.ds-che button').forEach(b=>b.onclick=()=>{if(!b.classList.contains('on'))di(b.dataset.c=='th'?nho('th','th:'+BAI[0]+':'+BAI[BAI.length-1]):nho('bai',th?th[1]:BAI[0]))});
if(th){const doi=e=>{let a=el('dsTu').value,b=el('dsDen').value;if(BAI.indexOf(b)<BAI.indexOf(a)){if(e.target.id=='dsTu')b=a;else a=b}di('th:'+a+':'+b)};el('dsTu').onchange=el('dsDen').onchange=doi;el('dsBoc').onclick=()=>location.reload()}
else el('dsBai').onchange=e=>di(e.target.value);
const t=O.querySelector('.hc-doi .on');t.parentNode.scrollLeft=t.offsetLeft-60;
history.replaceState(null,'','?cap='+encodeURIComponent(L.cap));
window.QM_CAP=[L.cap];window.QM_TEN_CAP={[L.cap]:L.ten};window.QM_CHANG=L.chang;window.QM_GTU_CF={thuVien:true,anPy:true,boChang:!!th};
window.TU_VUNG_MAU={[L.cap]:L.tu.filter(w=>/^[\u3400-\u9fff]+$/.test(w['Chữ Hán']))};   // trò chơi ghép từng chữ: bỏ câu có dấu phẩy
if(tro=='chem-chu')window.QM_TC={phamVi:L.cap,tongHop:L.chem.length>1,kbToiDa:10,kbNhan:'chặng',bxh:false,nhanNhom:'Chặng',thamSo:'',nhom:L.chem.map((c,i)=>({ma:'chang-'+(i+1),ten:th?L.ten:'Chặng '+(i+1),tep:URL.createObjectURL(new Blob([JSON.stringify(c)],{type:'application/json'}))}))};
try{for(const f of['tu-vung-chung.js?v=20261226a','khoang-bai.js?v=20261213b',...tep])await js(f)}catch(e){document.getElementById(tro).innerHTML='<p style="text-align:center">Chưa tải được, tải lại trang giúp nhé.</p>'}
})();
