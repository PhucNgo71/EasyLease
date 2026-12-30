// Trang "LEED buildings" trong tab Phân tích thị trường. Dữ liệu: leed-data.js. Đường dẫn riêng: #leed
(()=>{
  const L=window.LEED,box=document.getElementById('market-channel');if(!L||!box)return;
  const HASH='#leed',MIN=40,MAX=90,pos=v=>(v-MIN)/(MAX-MIN)*100,link=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const count=n=>L.list.filter(r=>r.level===n).length;let level='all',mine=false,on=false;
  const seg=box.querySelector('.market-head .market-q'),btn=document.createElement('button');btn.type='button';btn.id='leed-open';btn.textContent='LEED buildings';btn.setAttribute('aria-pressed','false');seg.append(btn);
  const view=document.createElement('section');view.id='leed-view';view.className='leed';view.setAttribute('aria-label','LEED buildings');
  const scale=L.levels.slice().reverse().map(([n,a])=>[n,a]);
  const bands=scale.map(([n,a],i)=>{const end=scale[i+1]?.[1]??MAX;return `<i class="lv-${n.toLowerCase()}" style="left:${pos(a)}%;width:${pos(end)-pos(a)}%"></i>`}).join('');
  view.innerHTML=`<div class="leed-top"><h2>${L.list.length} LEED office buildings in HCMC</h2><div class="market-chips" role="group" aria-label="Filter by LEED level">${[['all','All',L.list.length],...L.levels.map(([n])=>[n,n,count(n)])].map(([v,t,c])=>`<button type="button" data-level="${v}">${t} <small>${c}</small></button>`).join('')}<button type="button" data-mine>3D available <small>${L.list.filter(r=>r.id).length}</small></button></div></div>
  <div class="leed-row leed-scale" aria-hidden="true"><span></span><div class="leed-plot">${bands}${scale.map(([n,a])=>`<b style="left:${pos(a)}%">${n}<small>${a}+ points</small></b>`).join('')}</div><span></span></div>
  <ul class="leed-list"></ul>
  <details><summary>How to read a LEED certificate as a tenant</summary><div class="leed-read">
    <p><b>Check the certificate type.</b> BD+C is scored at design and construction. O+M is scored while the building is running, so it is closer to actual use.</p>
    <p><b>Check the date.</b> If the certificate is old, ask whether the building has been recertified.</p>
    <p><b>The building’s LEED does not cover your office.</b> For a LEED interior you need a separate certificate (ID+C).</p>
    <p><b>Ask the landlord for:</b> the certificate, the USGBC project ID, the scorecard, and actual electricity and after-hours air-con charges.</p></div></details>
  <details><summary>Where sources differ, and buildings without LEED</summary><div class="leed-read">
    <p><b>The Hallmark and The METT:</b> their certificate is Singapore’s Green Mark Gold. Some sites list it as LEED Gold by mistake.</p>
    <p><b>Etown 6:</b> some sites say Gold. The scored list shows 83 points, which is Platinum.</p>
    <p><b>Viettel TechHub Da Nang:</b> the project targets LEED but is not finished (expected Q2 2027). We have not found an office building for lease in Da Nang that already holds LEED.</p></div></details>
  <p class="helper">Viewed ${L.checked}. Most levels, points and dates come from broker lists and have not been checked with USGBC building by building. WELL, Green Mark and EDGE certificates follow the ${link('https://saigonoffice.com.vn/toa-nha-van-phong-dat-chung-nhan-xanh-tai-quan-1-tp-hcm.html','District 1 list')} or the building’s own site. Check again in the ${link('https://www.usgbc.org/projects','USGBC project directory')} before you sign.</p>`;
  document.getElementById('own-view').before(view);const ul=view.querySelector('.leed-list');

  function draw(){
    view.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.level===level)));view.querySelector('[data-mine]').setAttribute('aria-pressed',String(mine));
    const rows=L.list.filter(r=>(level==='all'||r.level===level)&&(!mine||r.id));
    ul.innerHTML=rows.map(r=>`<li class="leed-row"><div class="leed-name"><b>${r.name}</b><small>${r.address}</small>${r.id?`<button type="button" data-go="${r.id}">View 3D model</button>`:''}</div><div class="leed-plot${r.pts?'':' no-pts at-'+r.level.toLowerCase()}"${r.pts?` role="img" aria-label="${r.pts} points"`:''}>${bands}${r.pts?`<em class="lv-${r.level.toLowerCase()}" style="left:${pos(r.pts)}%"><span>${r.pts}</span></em>`:`<p>Source gives no points</p>`}</div><div class="leed-info"><p><strong>LEED ${r.level}</strong> ${[r.version,r.day].filter(Boolean).join(', ')}</p><small>${[r.type,r.more&&'Also: '+r.more,r.note].filter(Boolean).map(t=>t.replace(/\.$/,'')+'. ').join('')}Source: ${link(r.source[1],r.source[0])}</small></div></li>`).join('')||'<li class="none">No buildings match this filter.</li>';
  }
  const put=h=>history.replaceState(null,'',location.pathname+location.search+h);
  function show(v){on=v;box.classList.toggle('is-leed',v);btn.setAttribute('aria-pressed',String(v));if(v)seg.querySelectorAll('[data-seg]').forEach(b=>b.setAttribute('aria-pressed','false'))}
  btn.onclick=()=>{show(true);put(HASH)};
  seg.addEventListener('click',e=>{if(e.target.closest('[data-seg]')){show(false);put('#market')}});
  document.getElementById('report-sector').addEventListener('click',()=>{if(on)put(HASH)});
  view.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.level){level=b.dataset.level;draw()}else if('mine' in b.dataset){mine=!mine;draw()}
    else if(b.dataset.go){document.getElementById('office-sector').click();window.openBuilding(b.dataset.go)}});
  const open=()=>{if(location.hash===HASH)show(true);else if(['#market','#team-data'].includes(location.hash)&&on)box.querySelector('[data-seg]').click()};
  window.addEventListener('hashchange',open);draw();open();
  window.showLeed=()=>{show(true);document.getElementById('report-sector').click();document.getElementById('flow-info').scrollIntoView({behavior:'smooth',block:'start'})};
})();
