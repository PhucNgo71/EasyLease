// Trang "Tòa nhà LEED" trong tab Phân tích thị trường. Dữ liệu: leed-data.js. Đường dẫn riêng: #leed
(()=>{
  const L=window.LEED,box=document.getElementById('market-channel');if(!L||!box)return;
  const HASH='#leed',MIN=40,MAX=90,pos=v=>(v-MIN)/(MAX-MIN)*100,link=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const count=n=>L.list.filter(r=>r.level===n).length;let level='all',mine=false,on=false;
  const seg=box.querySelector('.market-head .market-q'),btn=document.createElement('button');btn.type='button';btn.id='leed-open';btn.textContent='Tòa nhà LEED';btn.setAttribute('aria-pressed','false');seg.append(btn);
  const view=document.createElement('section');view.id='leed-view';view.className='leed';view.setAttribute('aria-label','Tòa nhà LEED');
  const scale=L.levels.slice().reverse().map(([n,a])=>[n,a]);
  const bands=scale.map(([n,a],i)=>{const end=scale[i+1]?.[1]??MAX;return `<i class="lv-${n.toLowerCase()}" style="left:${pos(a)}%;width:${pos(end)-pos(a)}%"></i>`}).join('');
  view.innerHTML=`<div class="leed-top"><h2>${L.list.length} tòa văn phòng LEED ở TP.HCM</h2><div class="market-chips" role="group" aria-label="Lọc theo cấp LEED">${[['all','Tất cả',L.list.length],...L.levels.map(([n])=>[n,n,count(n)])].map(([v,t,c])=>`<button type="button" data-level="${v}">${t} <small>${c}</small></button>`).join('')}<button type="button" data-mine>Xem được 3D <small>${L.list.filter(r=>r.id).length}</small></button></div></div>
  <div class="leed-row leed-scale" aria-hidden="true"><span></span><div class="leed-plot">${bands}${scale.map(([n,a])=>`<b style="left:${pos(a)}%">${n}<small>từ ${a} điểm</small></b>`).join('')}</div><span></span></div>
  <ul class="leed-list"></ul>
  <details><summary>Đọc chứng nhận LEED khi đi thuê</summary><div class="leed-read">
    <p><b>Xem loại chứng nhận.</b> BD+C chấm lúc thiết kế và xây dựng. O+M chấm khi tòa nhà đang vận hành, nên sát với thực tế sử dụng hơn.</p>
    <p><b>Xem ngày cấp.</b> Với chứng nhận đã lâu, hỏi tòa nhà có tái chứng nhận chưa.</p>
    <p><b>LEED của tòa không tính cho văn phòng của bạn.</b> Muốn phần nội thất có LEED thì phải làm chứng nhận riêng (ID+C).</p>
    <p><b>Nên xin chủ nhà:</b> bản chứng nhận, mã dự án USGBC, bảng điểm, tiền điện và phí điều hòa ngoài giờ thực tế.</p></div></details>
  <details><summary>Nguồn nói khác nhau, và tòa chưa có LEED</summary><div class="leed-read">
    <p><b>The Hallmark và The METT:</b> chứng nhận là Green Mark Gold của Singapore. Có trang ghi nhầm thành LEED Gold.</p>
    <p><b>Etown 6:</b> có trang ghi Gold. Danh sách có điểm ghi 83, tức Platinum.</p>
    <p><b>Viettel TechHub Đà Nẵng:</b> dự án nhắm tới LEED nhưng chưa xây xong (dự kiến quý 2/2027). Chưa tìm thấy tòa văn phòng cho thuê nào ở Đà Nẵng đã được cấp LEED.</p></div></details>
  <p class="helper">Xem ngày ${L.checked}. Phần lớn cấp, điểm và ngày lấy từ danh sách của đơn vị môi giới, chưa đối chiếu từng tòa với USGBC. Chứng nhận WELL, Green Mark, EDGE theo ${link('https://saigonoffice.com.vn/toa-nha-van-phong-dat-chung-nhan-xanh-tai-quan-1-tp-hcm.html','danh sách Quận 1')} hoặc trang của tòa nhà. Tra lại tại ${link('https://www.usgbc.org/projects','danh bạ dự án USGBC')} trước khi ký.</p>`;
  document.getElementById('own-view').before(view);const ul=view.querySelector('.leed-list');

  function draw(){
    view.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.level===level)));view.querySelector('[data-mine]').setAttribute('aria-pressed',String(mine));
    const rows=L.list.filter(r=>(level==='all'||r.level===level)&&(!mine||r.id));
    ul.innerHTML=rows.map(r=>`<li class="leed-row"><div class="leed-name"><b>${r.name}</b><small>${r.address}</small>${r.id?`<button type="button" data-go="${r.id}">Xem mô hình 3D</button>`:''}</div><div class="leed-plot${r.pts?'':' no-pts at-'+r.level.toLowerCase()}"${r.pts?` role="img" aria-label="${r.pts} điểm"`:''}>${bands}${r.pts?`<em class="lv-${r.level.toLowerCase()}" style="left:${pos(r.pts)}%"><span>${r.pts}</span></em>`:`<p>Nguồn không nêu điểm</p>`}</div><div class="leed-info"><p><strong>LEED ${r.level}</strong> ${[r.version,r.day].filter(Boolean).join(', ')}</p><small>${[r.type,r.more&&'Thêm: '+r.more,r.note].filter(Boolean).map(t=>t.replace(/\.$/,'')+'. ').join('')}Nguồn: ${link(r.source[1],r.source[0])}</small></div></li>`).join('')||'<li class="none">Không có tòa nào khớp bộ lọc này.</li>';
  }
  const put=h=>history.replaceState(null,'',location.pathname+location.search+h);
  function show(v){on=v;box.classList.toggle('is-leed',v);btn.setAttribute('aria-pressed',String(v));if(v)seg.querySelectorAll('[data-seg]').forEach(b=>b.setAttribute('aria-pressed','false'))}
  btn.onclick=()=>{show(true);put(HASH)};
  seg.addEventListener('click',e=>{if(e.target.closest('[data-seg]')){show(false);put('#bao-cao')}});
  document.getElementById('report-sector').addEventListener('click',()=>{if(on)put(HASH)});
  view.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.level){level=b.dataset.level;draw()}else if('mine' in b.dataset){mine=!mine;draw()}
    else if(b.dataset.go){document.getElementById('office-sector').click();window.openBuilding(b.dataset.go)}});
  const open=()=>{if(location.hash===HASH)show(true);else if(['#bao-cao','#nhap-lieu'].includes(location.hash)&&on)box.querySelector('[data-seg]').click()};
  window.addEventListener('hashchange',open);draw();open();
  window.showLeed=()=>{show(true);document.getElementById('report-sector').click();document.getElementById('flow-info').scrollIntoView({behavior:'smooth',block:'start'})};
})();
