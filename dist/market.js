// Tab "Market analysis": dữ liệu Mazeasy ở trên (own.js), số chung của các hãng ở dưới. Dữ liệu: market-data.js.
(()=>{
  const M=window.MARKET,flow=document.getElementById('flow-info');if(!M||!flow)return;
  const get=id=>document.getElementById(id),HASH='#market',TEAM='#team-data',LEED='#leed';
  // Link cũ tiếng Việt vẫn mở đúng trang
  const old=()=>{const h={'#bao-cao':HASH,'#nhap-lieu':TEAM}[location.hash];if(h)history.replaceState(null,'',location.pathname+location.search+h)};old();window.addEventListener('hashchange',old,{capture:true});
  const vn=n=>n.toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1});
  // Giá lưu bằng USD, hiện bằng nghìn ₫; tỷ lệ trống giữ nguyên %
  const K=v=>Math.round(v*M.fx/1000),kn=n=>n.toLocaleString('en-US'),money=(v,u)=>u?vn(v)+u:kn(K(v));
  const link=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const ACCESS={open:'Read now',pdf:'PDF available',form:'Registration needed',press:'Quoted by press'};
  const ALL=M.segments[0].firms.map(f=>[f.id,f.name]);
  const END=Object.fromEntries(M.quarters.map(k=>[k,['Mar','Jun','Sep','Dec'][k[1]-1]+' '+k.slice(3)]));
  let seg=M.segments[0],q='latest',pair=['cbre','cw'],libFirm='all';

  const tab=document.createElement('button');tab.id='report-sector';tab.type='button';tab.textContent='Market analysis';
  document.querySelector('.sector-switch').append(tab);
  const box=document.createElement('section');box.id='market-channel';box.className='market';box.hidden=true;box.setAttribute('aria-labelledby','market-title');
  box.innerHTML=`<div class="market-head"><h1 id="market-title">Market analysis</h1><div class="market-q" role="group" aria-label="Choose a market">${M.segments.map(s=>`<button type="button" data-seg="${s.id}">${s.name}</button>`).join('')}</div></div><section id="own-view" class="own" hidden></section><section id="market-body" aria-label="Overall market"></section><p class="own-entry"><button type="button" class="text-button" id="own-toggle">Enter Mazeasy data (team only)</button></p>`;
  flow.append(box);const body=get('market-body'),own=window.OwnView(get('own-view'),{getSeg:()=>seg,team:()=>location.hash===TEAM});

  const latest=(f,keys)=>[...M.quarters].reverse().find(k=>f.data[k]&&keys.some(x=>f.data[k][x]!=null));
  const axis=(c,fn)=>Array.from({length:c.max/c.step+1},(_,i)=>fn(i*c.step,i*c.step/c.max*100)).join('');
  function chart(c){return `<figure data-chart="${c.id}"><figcaption>${c.title}</figcaption>${seg.firms.map(f=>`<div class="market-row" data-firm="${f.id}"><div class="market-firm"><b>${f.name}</b><small></small></div><div class="market-plot">${axis(c,(_,p)=>`<u style="left:${p}%"></u>`)}${Object.entries(c.keys).map(([k,[s]])=>`<span class="market-dot ${s}" data-k="${k}" tabindex="0" role="img" hidden><em></em></span>`).join('')}<p hidden>No public figures found</p></div></div>`).join('')}<div class="market-row market-axis" aria-hidden="true"><div></div><div class="market-plot">${axis(c,(v,p)=>`<span style="left:${p}%">${kn(v)}</span>`)}</div></div></figure>`}
  function table(){return `<table><thead><tr><th>Firm</th><th>Quarter</th>${seg.metrics.map(m=>`<th>${m[1]}${m[2]?'':' (thousand ₫)'}</th>`).join('')}<th>Notes</th></tr></thead><tbody>${seg.firms.map(f=>M.quarters.filter(k=>f.data[k]).reverse().map(k=>{const d=f.data[k];return `<tr><th scope="row">${link(d.url,f.name)}</th><td>${k}</td>${seg.metrics.map(([x,,u])=>`<td>${d[x]==null?'–':money(d[x],u)+(u?'':` <small>${vn(d[x])} USD</small>`)}</td>`).join('')}<td>${[d.note,d.calc].filter(Boolean).join('. ')}</td></tr>`}).join('')).join('')}</tbody></table>`}

  function build(){
    const quarters=M.quarters.filter(k=>seg.firms.some(f=>f.data[k]));if(!quarters.includes(q))q='latest';
    const legend=new Map(seg.charts.flatMap(c=>Object.values(c.keys)));
    body.innerHTML=`<div class="market-sub"><h2>The overall market, by firm</h2></div><div class="market-bar">${legend.size>1?`<div class="market-legend">${[...legend].map(([k,t])=>`<span><i class="${k}"></i>${t}</span>`).join('')}</div>`:'<div></div>'}<div class="market-q" role="group" aria-label="Choose a quarter">${[['latest','Latest figures'],...quarters.map(k=>[k,k])].map(([v,t])=>`<button type="button" data-q="${v}">${t}</button>`).join('')}</div></div>
    <div class="market-charts">${seg.charts.map(chart).join('')}</div>
    <div class="market-news"><h3>What changed in ${M.quarters.at(-1)}</h3><ul class="market-read">${seg.news.map(t=>`<li>${t}</li>`).join('')}</ul><p><b>Unchanged:</b> ${seg.same}</p></div>
    ${seg.extra?`<p class="market-dn"><b>${seg.extra.title}</b>${seg.extra.items.map(([v,t])=>`<span><strong>${v}</strong> ${t}</span>`).join('')}<small>Sources: ${seg.extra.sources.map(([t,u])=>link(u,t)).join('; ')}</small></p>`:''}
    <details class="market-diff"><summary>Why the firms’ numbers differ</summary>${seg.diffs.map(d=>`<article><div class="market-diff-head"><span class="${d.kind}">${d.kind==='conflict'?'Conflicting':'Different method'}</span><h3>${d.title}</h3></div><ul>${d.says.map(([f,t])=>`<li><b>${f}</b> ${t}</li>`).join('')}</ul><div><p>${d.why}</p><p><b>What to do:</b> ${d.use}</p></div></article>`).join('')}</details>
    <details class="market-pair"><summary>Compare two firms side by side</summary><div class="market-pick">${[0,1].map(i=>`<label><span>Firm ${i+1}</span><select data-pair="${i}">${seg.firms.map(f=>`<option value="${f.id}" ${pair[i]===f.id?'selected':''}>${f.name}</option>`).join('')}</select></label>`).join('')}</div><div id="market-pair-out" aria-live="polite"></div></details>
    <details class="market-lib"><summary>Original reports, data table and method</summary><div class="market-chips" role="group" aria-label="Filter by firm">${[['all','All'],...ALL].map(([v,t])=>`<button type="button" data-lib="${v}">${t}</button>`).join('')}</div><ul id="market-lib-list"></ul><div class="market-table" tabindex="0" role="region" aria-label="Market data table">${table()}</div><p class="helper">Each firm picks buildings and calculates rent differently, so we do not average across firms. Figures published in USD are converted to VND at ${M.fx.toLocaleString('en-US')} ₫/USD, so they may differ slightly from today’s rate. Vacancy = 100% minus occupancy when a firm publishes occupancy only. ${seg.notes} Viewed ${M.checked}. These are averages, not asking rents for any one property.</p></details>`;
    box.querySelectorAll('[data-seg]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.seg===seg.id)));
    draw();drawPair();drawLib();own.render();
  }
  function draw(){
    body.querySelectorAll('[data-q]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.q===q)));
    seg.charts.forEach(c=>seg.firms.forEach(f=>{
      const row=body.querySelector(`[data-chart=${c.id}] [data-firm=${f.id}]`),keys=Object.keys(c.keys),k=q==='latest'?latest(f,keys):q,d=f.data[k]||{};let any=false;
      keys.forEach(x=>{const dot=row.querySelector(`[data-k=${x}]`),v=d[x];dot.hidden=v==null;if(v==null)return;any=true;
        const pct=c.unit==='%',x100=pct?v:K(v),t=money(v,pct?'%':''),tip=`${f.name}, ${k}, ${c.keys[x][1]}: ${t}${pct?'':` thousand ₫/m²/month (about ${vn(v)} USD)`}`;
        dot.style.left=x100/c.max*100+'%';dot.querySelector('em').textContent=t;dot.dataset.tip=tip;dot.setAttribute('aria-label',tip);dot.classList.toggle('flip',x100/c.max>.5)});
      row.querySelector('small').innerHTML=any?`to ${END[k]}<br>${f.tag[c.id]}`:'';row.querySelector('p').hidden=any;
    }));
  }
  // So từng chỉ số ở quý gần nhất mà CẢ HAI hãng cùng có; nếu không có quý chung thì chỉ đặt cạnh nhau, không trừ
  function drawPair(){
    const [A,B]=pair.map(id=>seg.firms.find(f=>f.id===id)),out=get('market-pair-out');
    if(A===B){out.innerHTML='<p>Choose two different firms to compare.</p>';return}
    const last=(f,x)=>latest(f,[x]);
    const cell=(f,k,x,u,tag)=>k&&f.data[k]?.[x]!=null?`<td><strong>${money(f.data[k][x],u)}</strong>${u?'':' thousand ₫'}${tag?` <small>${k}</small>`:''}</td>`:'<td>–</td>';
    const rows=seg.metrics.map(([x,name,u=''])=>{
      const both=[...M.quarters].reverse().find(k=>A.data[k]?.[x]!=null&&B.data[k]?.[x]!=null);
      if(both){const a=u?A.data[both][x]:K(A.data[both][x]),b=u?B.data[both][x]:K(B.data[both][x]),d=Math.round((b-a)*10)/10;return `<tr><th scope="row">${name}<small>${both}</small></th>${cell(A,both,x,u)}${cell(B,both,x,u)}<td>${d===0?'Equal':`${B.name.split(' ')[0]} is ${u?vn(Math.abs(d))+' points':kn(Math.abs(d))+' thousand ₫'}${u?'':` (${Math.round(Math.abs(d)/a*100)}%)`} ${d>0?'higher':'lower'}`}</td></tr>`}
      const ka=last(A,x),kb=last(B,x);if(!ka&&!kb)return '';
      return `<tr><th scope="row">${name}</th>${cell(A,ka,x,u,1)}${cell(B,kb,x,u,1)}<td>${ka&&kb?'Different quarters, not subtracted':`No ${(ka?B:A).name.split(' ')[0]} figure available`}</td></tr>`}).join('');
    out.innerHTML=`<div class="market-table"><table class="market-vs"><thead><tr><th></th><th>${A.name}</th><th>${B.name}</th><th>Difference</th></tr></thead><tbody>${rows}<tr><th scope="row">Rent basis</th><td>${A.basis}</td><td>${B.basis}</td><td></td></tr><tr><th scope="row">Scope</th><td>${A.scope}</td><td>${B.scope}</td><td></td></tr></tbody></table></div>`;
  }
  function drawLib(){
    body.querySelectorAll('[data-lib]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lib===libFirm)));
    const name=Object.fromEntries(ALL),list=M.reports.filter(r=>r.seg.includes(seg.id)&&(libFirm==='all'||r.firm===libFirm));
    get('market-lib-list').innerHTML=list.map(r=>`<li><b>${name[r.firm]}</b><span>${r.q}</span><div>${link(r.url,r.title)}<small>${r.what}${r.date?`. Published ${r.date}`:''}</small></div><em class="${r.access}">${ACCESS[r.access]}</em></li>`).join('')||'<li class="none">No reports from this firm for the selected market yet.</li>';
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
  document.addEventListener('click',e=>{if(active&&e.target.closest('#planner-nav,.book'))get('office-sector').click()},{capture:true});
  window.showMarket=id=>{if(id)seg=M.segments.find(s=>s.id===id)||seg;build();tab.click();flow.scrollIntoView({behavior:'smooth',block:'start'})};

  // Lối vào ngắn từ tab Văn phòng và Kho
  const strip=(id,text)=>{const p=document.createElement('p');p.className='market-strip';p.innerHTML=`<span>${text}</span><button type="button" class="outline">View market analysis</button>`;p.querySelector('button').onclick=()=>window.showMarket(id);return p};
  document.querySelector('#flow-info>.intake-grid').append(strip('office','<b>Grade A in HCMC:</b> rent is about 1.25–1.38 million ₫/m²/month, with about 10–18% vacant depending on the firm.'));
  get('warehouse-intake').append(strip('warehouse','<b>Southern ready-built warehouses:</b> rent is about 124–134 thousand ₫/m²/month, with 6–20% vacant depending on the firm.'));
  build();
  const team=on=>{own.edit(on);get('own-toggle').textContent=on?'Close data entry':'Enter Mazeasy data (team only)'};
  get('own-toggle').onclick=()=>{const on=location.hash!==TEAM;history.replaceState(null,'',location.pathname+location.search+(on?TEAM:HASH));team(on);if(on)get('own-view').scrollIntoView({behavior:'smooth',block:'start'})};
  const open=()=>{if(![HASH,TEAM,LEED].includes(location.hash))return;team(location.hash===TEAM);if(!active)tab.click()};window.addEventListener('hashchange',open);open();
})();
