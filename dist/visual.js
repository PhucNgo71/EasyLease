// Hình trước, chữ và lựa chọn sau: hình lớn đầu trang, hình kho, hình theo hạng hoàn thiện, hình trong proposal.
(()=>{
  const get=id=>document.getElementById(id),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Hình lớn đầu trang (văn phòng) ----------
  const hero=get('hero'),FEATURED=['hallmark','nexus','bitexco','mett','deutsches'].filter(id=>BUILDINGS.some(b=>b.id===id));
  let list=FEATURED,at=0,quiet=0;
  function show(i){at=(i+list.length)%list.length;const b=BUILDINGS.find(v=>v.id===list[at]);window.heroBuilding=b.id;get('hero-name').textContent=b.name;get('hero-address').textContent=b.address;get('hero-view').setAttribute('aria-label','Illustrative 3D model of '+b.name);window.dispatchEvent(new Event('hero-building'))}
  const manual=d=>{quiet=Date.now()+20000;show(at+d)};
  get('hero-prev').onclick=()=>manual(-1);get('hero-next').onclick=()=>manual(1);
  get('hero-open').onclick=()=>window.openBuilding(window.heroBuilding);
  const pause=get('hero-pause');pause.hidden=calm;pause.onclick=()=>{window.heroPaused=!window.heroPaused;pause.textContent=window.heroPaused?'Play':'Pause';pause.setAttribute('aria-pressed',String(!!window.heroPaused))};
  // Đổi khu vực trong form thì hình đổi sang tòa thuộc khu đó
  get('brief-zone').addEventListener('change',e=>{const z=e.target.value,own=BUILDINGS.filter(b=>b.district===z).map(b=>b.id);list=z==='all'||!own.length?FEATURED:[...own.filter(i=>FEATURED.includes(i)),...own.filter(i=>!FEATURED.includes(i))].slice(0,6);quiet=Date.now()+20000;show(0)});
  let seen=false;new IntersectionObserver(e=>seen=e.at(-1).intersectionRatio>.5,{threshold:[0,.5,.6]}).observe(hero.querySelector('.hero-stage'));
  if(!calm)setInterval(()=>{if(seen&&!document.hidden&&!window.heroPaused&&Date.now()>quiet&&hero.dataset.sector==='office'&&!document.activeElement?.closest?.('form'))show(at+1)},12000);
  const sector=s=>hero.dataset.sector=s;
  get('office-sector').addEventListener('click',()=>sector('office'));get('warehouse-sector').addEventListener('click',()=>sector('warehouse'));get('coworking-sector')?.addEventListener('click',()=>sector('coworking'));

  // ---------- Hình kho: vẽ theo số liệu trong form ----------
  const wh=get('hero-warehouse');
  function warehouse(){
    const n=id=>Number(get(id).value)||0,docks=Math.max(0,Math.min(100,Math.round(n('wh-docks')))),shown=Math.min(8,docks),hgt=Math.max(3,Math.min(30,n('wh-height'))),area=n('wh-area'),cold=get('wh-type').selectedIndex===1;
    const H=95+Math.min(1,(hgt-3)/17)*85,top=290-H,levels=Math.max(1,Math.min(6,Math.round(hgt/2.2))),lh=(H-22)/levels;
    let racks='';for(let r=0;r<4;r++){const x=78+r*88;racks+=`<path class="w-rack" d="M${x} 290V${290-levels*lh}M${x+66} 290V${290-levels*lh}${Array.from({length:levels},(_,i)=>`M${x} ${290-i*lh-2}h66`).join('')}"/>`;for(let l=0;l<levels;l++)for(let k=0;k<3;k++)if((r*7+l*5+k*3)%5)racks+=`<rect class="w-box b${(r+l+k)%3}" x="${x+4+k*20}" y="${290-l*lh-4-Math.min(20,lh-6)}" width="17" height="${Math.min(20,lh-6)}" style="--i:${r*3+l*2+k}"/>`}
    const gap=470/Math.max(1,shown),dw=Math.min(52,gap-12);let doors='';for(let i=0;i<shown;i++){const x=462+gap*i+(gap-dw)/2;doors+=`<g class="w-dock" style="--i:${i}"><rect class="hole" x="${x}" y="226" width="${dw}" height="50"/><rect class="shut" x="${x}" y="226" width="${dw}" height="50"/><text x="${x+dw/2}" y="220" text-anchor="middle">${i+1}</text>${i%2?'':`<g class="w-truck"><rect x="${x+3}" y="240" width="${dw-6}" height="48" rx="2"/><path d="M${x+dw/2} 243v42"/><circle cx="${x+10}" cy="292" r="5"/><circle cx="${x+dw-10}" cy="292" r="5"/></g>`}</g>`}
    wh.innerHTML=`<svg viewBox="${innerWidth<=600?'0 84 600 272':'0 56 1000 304'}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Warehouse illustration: ${area.toLocaleString('en-US')} square metres, clear height ${hgt} metres, ${pl(docks,'dock')}"><rect class="w-ground" x="-600" y="290" width="2200" height="90"/><rect class="w-in${cold?' cold':''}" x="60" y="${top}" width="380" height="${H}"/>${racks}<g class="w-lift"><rect x="0" y="266" width="26" height="16" rx="2"/><path d="M27 290V240M27 284h13"/><circle cx="6" cy="286" r="5"/><circle cx="21" cy="286" r="5"/><rect class="load" x="29" y="266" width="15" height="15"/></g><path class="w-shell" d="M440 ${top}h510V290H440z"/><path class="w-ribs" d="${Array.from({length:24},(_,i)=>`M${460+i*20.5} ${top+4}V214`).join('')}"/><path class="w-roof" d="M46 ${top}L250 ${top-26}H760L964 ${top}z"/>${doors}<g class="w-dim"><path d="M34 ${top}V290M26 ${top}h16M26 290h16"/><text x="30" y="${top-12}" text-anchor="middle">${hgt.toLocaleString('en-US')} m</text><path d="M60 320H950M60 312v16M950 312v16"/><text x="${innerWidth<=600?320:505}" y="345" text-anchor="middle">${area.toLocaleString('en-US')} m² · ${pl(docks,'dock')}${docks>shown?` (drawn ${shown})`:''}${cold?' · cold storage':''}</text></g></svg>`;
  }
  get('warehouse-form').addEventListener('input',warehouse);warehouse();matchMedia('(max-width:600px)').addEventListener('change',warehouse);

  // ---------- Hình minh họa hạng hoàn thiện ----------
  window.roomArt=id=>{
    const l=['C','B-','B+','A-','A'].indexOf(id),wall=['#eef0f2','#edf1f4','#e8eef5','#e6ecf2','#e9e4da'][l],floor=['#c3c8cd','#b9bfc6','#a9b4c0','#b9a58c','#a98a66'][l];
    const lights=l<2?[40,110,180].map(x=>`<rect x="${x}" y="9" width="30" height="4" fill="#fff" stroke="#b7c3d3"/>`).join(''):l<4?[30,95,160].map(x=>`<rect x="${x}" y="7" width="52" height="5" rx="2" fill="#fff6d8" stroke="#d6c58d"/>`).join(''):'<path d="M18 10q55 16 110 4t95-2" fill="none" stroke="#ffe19a" stroke-width="5" stroke-linecap="round"/>';
    const ceil=l<1?'<path d="M0 4h240M0 9h240" stroke="#a9b4c0" stroke-width="2"/>':'';
    const glass=l<2?'<rect x="172" y="26" width="58" height="64" fill="#f8f9fa" stroke="#c3ccd6"/><rect x="190" y="50" width="18" height="40" fill="#d3dae2"/>':`<rect x="166" y="22" width="66" height="68" fill="#cfe2f3" stroke="${l>3?'#172d49':'#7f93aa'}" stroke-width="${l>3?1.5:3}"/><path d="M199 22v68" stroke="${l>3?'#172d49':'#7f93aa'}" stroke-width="${l>3?1:2}"/><rect x="176" y="66" width="46" height="4" fill="#b88f63"/>`;
    const desk=x=>`<rect x="${x}" y="${l>3?62:68}" width="46" height="4" fill="${l>2?'#8d6237':'#c4a47c'}"/><path d="M${x+5} ${l>3?66:72}V92M${x+41} ${l>3?66:72}V92" stroke="#5d7088" stroke-width="3"/>${l?`<rect x="${x+(l>2?8:13)}" y="${(l>3?62:68)-(l>2?19:16)}" width="${l>2?30:20}" height="${l>2?16:13}" rx="1" fill="#172d49"/>`:`<path d="M${x+14} 68l3-9h13l3 9z" fill="#7a8aa0"/>`}<rect x="${x+16}" y="78" width="14" height="4" rx="2" fill="#24476d"/><path d="M${x+23} 82v10" stroke="#24476d" stroke-width="3"/>`;
    const plant=x=>`<path d="M${x} 92v-16" stroke="#6d7f58" stroke-width="2"/><circle cx="${x}" cy="68" r="9" fill="#6b9a63"/><circle cx="${x+6}" cy="74" r="6" fill="#5c8c5b"/><rect x="${x-6}" y="84" width="12" height="9" fill="#f5f1e8" stroke="#c9bfa9"/>`;
    return `<svg class="room-art" viewBox="0 0 240 110" aria-hidden="true"><rect width="240" height="92" fill="${wall}"/><rect y="90" width="240" height="20" fill="${floor}"/>${l>3?'<path d="M60 18h90v44H60z" fill="#d8c7aa"/><path d="M72 18v44M84 18v44M96 18v44M108 18v44M120 18v44M132 18v44" stroke="#c2ab86"/>':''}${ceil}${lights}${glass}${desk(20)}${desk(88)}${l>1?plant(152):''}${l>3?plant(10):''}</svg>`};

  // ---------- Proposal: ảnh tòa nhà và layout đứng trước phần chữ ----------
  const cards=get('review-cards'),pics=document.createElement('div');pics.className='review-pics';get('proposal-review').prepend(pics);
  new MutationObserver(()=>{if(cards.children.length!==4)return;pics.replaceChildren();
    const add=(el,text)=>{if(!el)return;const f=document.createElement('figure'),c=document.createElement('figcaption');c.textContent=text;f.append(el,c);pics.append(f)};
    const shot=window.buildingShot?.();if(shot){shot.setAttribute('role','img');shot.setAttribute('aria-label','Illustration of '+window.currentBuilding.name)}add(shot,`${window.currentBuilding.name} · Floor ${selected} · illustration`);
    const plan=get('layout-output').querySelector('svg')?.cloneNode(true);add(plan,'Preliminary test-fit layout')}).observe(cards,{childList:true});
  const mapBox=document.querySelector('.cw-map-scroll');get('coworking-sector')?.addEventListener('click',()=>{if(mapBox&&!mapBox.scrollLeft)mapBox.scrollLeft=(mapBox.scrollWidth-mapBox.clientWidth)*.62});
  show(0);
})();
