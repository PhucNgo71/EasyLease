// Tab "Phân tích thị trường": dữ liệu Mazeasy ở trên (own.js), số chung của các hãng ở dưới. Dữ liệu: market-data.js.
(()=>{
  const M=window.MARKET,flow=document.getElementById('flow-info');if(!M||!flow)return;
  const get=id=>document.getElementById(id),HASH='#bao-cao',TEAM='#nhap-lieu',LEED='#leed';
  const vn=n=>n.toLocaleString('vi-VN',{minimumFractionDigits:1,maximumFractionDigits:1});
  // Giá lưu bằng USD, hiện bằng nghìn ₫; tỷ lệ trống giữ nguyên %
  const K=v=>Math.round(v*M.fx/1000),kn=n=>n.toLocaleString('vi-VN'),money=(v,u)=>u?vn(v)+u:kn(K(v));
  const link=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const ACCESS={open:'Đọc ngay',pdf:'Có PDF',form:'Phải đăng ký',press:'Báo dẫn lại'};
  const ALL=M.segments[0].firms.map(f=>[f.id,f.name]);
  const END=Object.fromEntries(M.quarters.map(k=>[k,['31/3','30/6','30/9','31/12'][k[1]-1]+'/'+k.slice(3)]));
  let seg=M.segments[0],q='latest',pair=['cbre','cw'],libFirm='all';

  const tab=document.createElement('button');tab.id='report-sector';tab.type='button';tab.textContent='Phân tích thị trường';
  document.querySelector('.sector-switch').append(tab);
  const box=document.createElement('section');box.id='market-channel';box.className='market';box.hidden=true;box.setAttribute('aria-labelledby','market-title');
  box.innerHTML=`<div class="market-head"><h1 id="market-title">Phân tích thị trường</h1><div class="market-q" role="group" aria-label="Chọn thị trường">${M.segments.map(s=>`<button type="button" data-seg="${s.id}">${s.name}</button>`).join('')}</div></div><section id="own-view" class="own" hidden></section><section id="market-body" aria-label="Thị trường chung"></section><p class="own-entry"><button type="button" class="text-button" id="own-toggle">Nhập dữ liệu Mazeasy (cho team)</button></p>`;
  flow.append(box);const body=get('market-body'),own=window.OwnView(get('own-view'),{getSeg:()=>seg,team:()=>location.hash===TEAM});

  const latest=(f,keys)=>[...M.quarters].reverse().find(k=>f.data[k]&&keys.some(x=>f.data[k][x]!=null));
  const axis=(c,fn)=>Array.from({length:c.max/c.step+1},(_,i)=>fn(i*c.step,i*c.step/c.max*100)).join('');
  function chart(c){return `<figure data-chart="${c.id}"><figcaption>${c.title}</figcaption>${seg.firms.map(f=>`<div class="market-row" data-firm="${f.id}"><div class="market-firm"><b>${f.name}</b><small></small></div><div class="market-plot">${axis(c,(_,p)=>`<u style="left:${p}%"></u>`)}${Object.entries(c.keys).map(([k,[s]])=>`<span class="market-dot ${s}" data-k="${k}" tabindex="0" role="img" hidden><em></em></span>`).join('')}<p hidden>Chưa thấy số công khai</p></div></div>`).join('')}<div class="market-row market-axis" aria-hidden="true"><div></div><div class="market-plot">${axis(c,(v,p)=>`<span style="left:${p}%">${kn(v)}</span>`)}</div></div></figure>`}
  function table(){return `<table><thead><tr><th>Hãng</th><th>Quý</th>${seg.metrics.map(m=>`<th>${m[1]}${m[2]?'':' (nghìn ₫)'}</th>`).join('')}<th>Ghi chú</th></tr></thead><tbody>${seg.firms.map(f=>M.quarters.filter(k=>f.data[k]).reverse().map(k=>{const d=f.data[k];return `<tr><th scope="row">${link(d.url,f.name)}</th><td>${k}</td>${seg.metrics.map(([x,,u])=>`<td>${d[x]==null?'–':money(d[x],u)+(u?'':` <small>${vn(d[x])} USD</small>`)}</td>`).join('')}<td>${[d.note,d.calc].filter(Boolean).join('. ')}</td></tr>`}).join('')).join('')}</tbody></table>`}

  function build(){
    const quarters=M.quarters.filter(k=>seg.firms.some(f=>f.data[k]));if(!quarters.includes(q))q='latest';
    const legend=new Map(seg.charts.flatMap(c=>Object.values(c.keys)));
    body.innerHTML=`<div class="market-sub"><h2>Thị trường chung theo báo cáo các hãng</h2></div><div class="market-bar">${legend.size>1?`<div class="market-legend">${[...legend].map(([k,t])=>`<span><i class="${k}"></i>${t}</span>`).join('')}</div>`:'<div></div>'}<div class="market-q" role="group" aria-label="Chọn quý">${[['latest','Số gần nhất'],...quarters.map(k=>[k,k])].map(([v,t])=>`<button type="button" data-q="${v}">${t}</button>`).join('')}</div></div>
    <div class="market-charts">${seg.charts.map(chart).join('')}</div>
    <div class="market-news"><h3>Thay đổi trong ${M.quarters.at(-1)}</h3><ul class="market-read">${seg.news.map(t=>`<li>${t}</li>`).join('')}</ul><p><b>Không đổi:</b> ${seg.same}</p></div>
    ${seg.extra?`<p class="market-dn"><b>${seg.extra.title}</b>${seg.extra.items.map(([v,t])=>`<span><strong>${v}</strong> ${t}</span>`).join('')}<small>Nguồn: ${seg.extra.sources.map(([t,u])=>link(u,t)).join('; ')}</small></p>`:''}
    <details class="market-diff"><summary>Vì sao số của các hãng khác nhau</summary>${seg.diffs.map(d=>`<article><div class="market-diff-head"><span class="${d.kind}">${d.kind==='conflict'?'Trái nhau':'Khác cách tính'}</span><h3>${d.title}</h3></div><ul>${d.says.map(([f,t])=>`<li><b>${f}</b> ${t}</li>`).join('')}</ul><div><p>${d.why}</p><p><b>Nên làm:</b> ${d.use}</p></div></article>`).join('')}</details>
    <details class="market-pair"><summary>Đặt hai hãng cạnh nhau</summary><div class="market-pick">${[0,1].map(i=>`<label><span>Hãng ${i+1}</span><select data-pair="${i}">${seg.firms.map(f=>`<option value="${f.id}" ${pair[i]===f.id?'selected':''}>${f.name}</option>`).join('')}</select></label>`).join('')}</div><div id="market-pair-out" aria-live="polite"></div></details>
    <details class="market-lib"><summary>Báo cáo gốc, bảng số liệu và cách tính</summary><div class="market-chips" role="group" aria-label="Lọc theo hãng">${[['all','Tất cả'],...ALL].map(([v,t])=>`<button type="button" data-lib="${v}">${t}</button>`).join('')}</div><ul id="market-lib-list"></ul><div class="market-table" tabindex="0" role="region" aria-label="Bảng số liệu thị trường">${table()}</div><p class="helper">Mỗi hãng chọn tòa nhà và tính giá khác nhau, nên không lấy trung bình giữa các hãng. Hãng nào công bố bằng USD thì đổi sang VND theo ${M.fx.toLocaleString('vi-VN')} ₫/USD, nên có thể lệch nhẹ so với tỷ giá hôm nay. Tỷ lệ trống = 100% trừ công suất nếu hãng chỉ công bố công suất. ${seg.notes} Xem ngày ${M.checked}. Đây là số bình quân, không phải giá chào của từng nơi.</p></details>`;
    box.querySelectorAll('[data-seg]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.seg===seg.id)));
    draw();drawPair();drawLib();own.render();
  }
  function draw(){
    body.querySelectorAll('[data-q]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.q===q)));
    seg.charts.forEach(c=>seg.firms.forEach(f=>{
      const row=body.querySelector(`[data-chart=${c.id}] [data-firm=${f.id}]`),keys=Object.keys(c.keys),k=q==='latest'?latest(f,keys):q,d=f.data[k]||{};let any=false;
      keys.forEach(x=>{const dot=row.querySelector(`[data-k=${x}]`),v=d[x];dot.hidden=v==null;if(v==null)return;any=true;
        const pct=c.unit==='%',x100=pct?v:K(v),t=money(v,pct?'%':''),tip=`${f.name}, ${k}, ${c.keys[x][1]}: ${t}${pct?'':` nghìn ₫/m²/tháng (khoảng ${vn(v)} USD)`}`;
        dot.style.left=x100/c.max*100+'%';dot.querySelector('em').textContent=t;dot.dataset.tip=tip;dot.setAttribute('aria-label',tip);dot.classList.toggle('flip',x100/c.max>.5)});
      row.querySelector('small').innerHTML=any?`đến ${END[k]}<br>${f.tag[c.id]}`:'';row.querySelector('p').hidden=any;
    }));
  }
  // So từng chỉ số ở quý gần nhất mà CẢ HAI hãng cùng có; nếu không có quý chung thì chỉ đặt cạnh nhau, không trừ
  function drawPair(){
    const [A,B]=pair.map(id=>seg.firms.find(f=>f.id===id)),out=get('market-pair-out');
    if(A===B){out.innerHTML='<p>Chọn hai hãng khác nhau để so sánh.</p>';return}
    const last=(f,x)=>latest(f,[x]);
    const cell=(f,k,x,u,tag)=>k&&f.data[k]?.[x]!=null?`<td><strong>${money(f.data[k][x],u)}</strong>${u?'':' nghìn ₫'}${tag?` <small>${k}</small>`:''}</td>`:'<td>–</td>';
    const rows=seg.metrics.map(([x,name,u=''])=>{
      const both=[...M.quarters].reverse().find(k=>A.data[k]?.[x]!=null&&B.data[k]?.[x]!=null);
      if(both){const a=u?A.data[both][x]:K(A.data[both][x]),b=u?B.data[both][x]:K(B.data[both][x]),d=Math.round((b-a)*10)/10;return `<tr><th scope="row">${name}<small>${both}</small></th>${cell(A,both,x,u)}${cell(B,both,x,u)}<td>${d===0?'Bằng nhau':`${B.name.split(' ')[0]} ${d>0?'cao':'thấp'} hơn ${u?vn(Math.abs(d))+' điểm':kn(Math.abs(d))+' nghìn ₫'}${u?'':` (${Math.round(Math.abs(d)/a*100)}%)`}`}</td></tr>`}
      const ka=last(A,x),kb=last(B,x);if(!ka&&!kb)return '';
      return `<tr><th scope="row">${name}</th>${cell(A,ka,x,u,1)}${cell(B,kb,x,u,1)}<td>${ka&&kb?'Khác quý, không trừ':`${(ka?B:A).name.split(' ')[0]} không có số này`}</td></tr>`}).join('');
    out.innerHTML=`<div class="market-table"><table class="market-vs"><thead><tr><th></th><th>${A.name}</th><th>${B.name}</th><th>Chênh lệch</th></tr></thead><tbody>${rows}<tr><th scope="row">Cách tính giá</th><td>${A.basis}</td><td>${B.basis}</td><td></td></tr><tr><th scope="row">Phạm vi</th><td>${A.scope}</td><td>${B.scope}</td><td></td></tr></tbody></table></div>`;
  }
  function drawLib(){
    body.querySelectorAll('[data-lib]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lib===libFirm)));
    const name=Object.fromEntries(ALL),list=M.reports.filter(r=>r.seg.includes(seg.id)&&(libFirm==='all'||r.firm===libFirm));
    get('market-lib-list').innerHTML=list.map(r=>`<li><b>${name[r.firm]}</b><span>${r.q}</span><div>${link(r.url,r.title)}<small>${r.what}${r.date?`. Đăng ${r.date}`:''}</small></div><em class="${r.access}">${ACCESS[r.access]}</em></li>`).join('')||'<li class="none">Chưa có báo cáo của hãng này cho thị trường đang chọn.</li>';
  }
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.seg){seg=M.segments.find(s=>s.id===b.dataset.seg);build()}
    else if(b.dataset.q){q=b.dataset.q;draw()}
    else if(b.dataset.lib){libFirm=b.dataset.lib;drawLib()}});
  box.addEventListener('change',e=>{const s=e.target.closest('[data-pair]');if(s){pair[+s.dataset.pair]=s.value;drawPair()}});

  // Chuyển tab: mượn trạng thái "ngoài luồng văn phòng" của tab Kho như tab Coworking
  let active=false;const hero=get('hero');
  function show(on){
    active=on;box.hidden=!on;tab.classList.toggle('sector-active',on);
    if(on){get('warehouse-intake').hidden=true;get('warehouse-sector').classList.remove('sector-active');hero.dataset.sector='report'}
    const here=[HASH,TEAM,LEED].includes(location.hash),want=on?(here?location.hash:HASH):'';if(location.hash!==want&&(on||here))history.replaceState(null,'',location.pathname+location.search+want);
  }
  tab.onclick=()=>{get('warehouse-sector').click();show(true)};
  ['office-sector','warehouse-sector','coworking-sector'].forEach(id=>get(id)?.addEventListener('click',()=>{if(active)show(false)}));
  // Nút trên header thuộc luồng văn phòng: rời kênh báo cáo trước rồi để nút chạy như thường
  document.addEventListener('click',e=>{if(active&&e.target.closest('#planner-nav,#landlord-shortcut,.book'))get('office-sector').click()},{capture:true});
  window.showMarket=id=>{if(id)seg=M.segments.find(s=>s.id===id)||seg;build();tab.click();flow.scrollIntoView({behavior:'smooth',block:'start'})};

  // Lối vào ngắn từ tab Văn phòng và Kho
  const strip=(id,text)=>{const p=document.createElement('p');p.className='market-strip';p.innerHTML=`<span>${text}</span><button type="button" class="outline">Xem phân tích thị trường</button>`;p.querySelector('button').onclick=()=>window.showMarket(id);return p};
  document.querySelector('#flow-info>.intake-grid').append(strip('office','<b>Hạng A ở TP.HCM:</b> giá khoảng 1,25–1,38 triệu ₫/m²/tháng, còn trống khoảng 10–18% tùy hãng.'));
  get('warehouse-intake').append(strip('warehouse','<b>Kho xây sẵn phía Nam:</b> giá khoảng 124–134 nghìn ₫/m²/tháng, còn trống 6–20% tùy hãng.'));
  build();
  const team=on=>{own.edit(on);get('own-toggle').textContent=on?'Đóng phần nhập dữ liệu':'Nhập dữ liệu Mazeasy (cho team)'};
  get('own-toggle').onclick=()=>{const on=location.hash!==TEAM;history.replaceState(null,'',location.pathname+location.search+(on?TEAM:HASH));team(on);if(on)get('own-view').scrollIntoView({behavior:'smooth',block:'start'})};
  const open=()=>{if(![HASH,TEAM,LEED].includes(location.hash))return;team(location.hash===TEAM);if(!active)tab.click()};window.addEventListener('hashchange',open);open();
})();
