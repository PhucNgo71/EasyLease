// Lớp chuyển động của tab Coworking. Chỉ để minh họa, không đổi dữ liệu hay giá.
// 1) Mặt bằng tự dựng lên  2) Người đi lại, ngồi làm việc  3) Bấm chọn bàn: có người đi từ cửa vào ngồi
// 4) Bàn làm việc đổi theo gói nội thất  5) Dải thời hạn và giá chạy số.
// Tôn trọng "giảm chuyển động" của hệ điều hành; có nút tạm dừng.
(()=>{
  const M=window.cwMap,sec=document.getElementById('coworking-intake');if(!M||!sec)return;
  const {svg,box,X,Y,S,mk,base,zones,nodes,seats,rooms,taken}=M;
  const get=id=>document.getElementById(id);
  const calmQuery=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=calmQuery.matches,visible=false;
  const still=()=>paused||calmQuery.matches;
  const BACK='cubic-bezier(.34,1.5,.64,1)',OUT='cubic-bezier(.2,.7,.2,1)';

  // ---------- Lối đi: đồ thị theo hành lang trên bản vẽ (đơn vị của bản vẽ gốc) ----------
  const G=new Map(),P=new Map();
  const node=(id,x,y)=>{if(!P.has(id)){P.set(id,[x,y]);G.set(id,new Set())}return id};
  const link=(...ids)=>ids.forEach((id,i)=>{if(i){G.get(id).add(ids[i-1]);G.get(ids[i-1]).add(id)}});
  const lanes={main:{y:248,at:[]},top:{y:181,at:[]},hall:{y:275,at:[]},aisle:{y:324,at:[]}};
  const on=(lane,x)=>{const id=node(lane+Math.round(x),x,lanes[lane].y);if(!lanes[lane].at.includes(id))lanes[lane].at.push(id);return id};
  node('door',611,275);
  const spots={}; // điểm dừng: {id nút, hướng nhìn}
  const spot=(id,x,y,face,...via)=>{node(id,x,y);let prev=via.shift();via.forEach(([a,b],i)=>{const v=node(id+'v'+i,a,b);link(prev,v);prev=v});link(prev,id);spots[id]=face};
  link('door',on('hall',605));
  const west=on('main',115),nw=on('top',115);link(west,nw);
  const bar=on('main',463),barTop=on('top',463);link(bar,barTop);link(on('hall',497),bar);
  // Chỗ ngồi
  seats.forEach(s=>{
    const x=(s.chair[0]-20)/1.7+47,y=(s.chair[1]-20)/1.7+75;
    if(s.plan==='hot')spot(s.id,x,y,s.num<=22&&![12,13,14,17,18].includes(s.num)?90:-90,on(y<205?'top':'main',x));
    else if(s.num<=30)spot(s.id,x,y,90,on('hall',x));
    else spot(s.id,x,y,s.num<=34?-90:90,on('aisle',x));
  });
  const side=on('aisle',487);link(on('hall',487),side);
  const roomSpots={};
  rooms.forEach(r=>{const x=(r.x-20)/1.7+47,c=x+18.5,e=on('main',x+34);roomSpots[r.id]=[r.id+'a',r.id+'b'];spot(r.id+'a',c,298,-90,e,[x+34,298]);spot(r.id+'b',c,313,90,e,[x+34,313])});
  // Nơi người ta hay ghé
  spot('sofa1',245,148,90,on('top',245));spot('sofa2',370,148,90,on('top',370));
  spot('lounge1',92,169,180,on('top',115),[115,169]);spot('lounge2',92,209,180,on('main',115),[115,209]);
  spot('desk',126,133,-60,on('top',115));
  spot('stool1',474,172,0,barTop,[463,172]);spot('stool2',474,214,0,barTop,[463,214]);
  spot('phone',531,103,-90,barTop,[463,128],[531,128]);
  spot('wc',586,236,-90,on('hall',586));
  spot('meet1',181.7,282,90,on('main',150),[150,268],[152,276]);spot('meet2',110,284,90,on('main',139),[139,268],[137,277]);
  Object.values(lanes).forEach(l=>{l.at.sort((a,b)=>P.get(a)[0]-P.get(b)[0]);for(let i=1;i<l.at.length;i++)link(l.at[i-1],l.at[i])});

  function route(from,to){
    const dist=new Map([[from,0]]),prev=new Map(),todo=new Set([from]);
    while(todo.size){
      let u=null;for(const k of todo)if(u===null||dist.get(k)<dist.get(u))u=k;todo.delete(u);if(u===to)break;
      for(const v of G.get(u)){const a=P.get(u),b=P.get(v),d=dist.get(u)+Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<(dist.get(v)??1e9)){dist.set(v,d);prev.set(v,u);todo.add(v)}}
    }
    const ids=[to];while(ids[0]!==from){const p=prev.get(ids[0]);if(!p)return null;ids.unshift(p)}
    const pts=ids.map(i=>{const [x,y]=P.get(i);return [X(x),Y(y)]}).filter((p,i,a)=>!i||p[0]!==a[i-1][0]||p[1]!==a[i-1][1]);
    const len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
    return {pts,len,total:len.at(-1)};
  }

  // ---------- Người (nhìn từ trên xuống) ----------
  const trails=mk('g',{class:'m-trails','aria-hidden':'true'}),people=mk('g',{class:'m-people','aria-hidden':'true'}),fx=mk('g',{class:'m-fx','aria-hidden':'true'});
  svg.append(trails,people,fx);
  const TONES=['a','b','c','d'];let tone=0;
  function person(cls){
    const g=mk('g',{class:'m-person '+cls}),i=mk('g',{class:'m-person-in'});
    i.append(mk('ellipse',{cx:3,cy:-4.6,rx:4,ry:1.9,class:'p-arm'}),mk('ellipse',{cx:3,cy:4.6,rx:4,ry:1.9,class:'p-arm'}),mk('ellipse',{cx:0,cy:0,rx:4.2,ry:7.4,class:'p-body'}),mk('circle',{cx:.6,cy:0,r:3.9,class:'p-head'}));
    g.append(i);people.append(g);return g;
  }
  const place=(g,x,y,a)=>g.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`);
  const sitAt=(g,id)=>{const [x,y]=P.get(id);place(g,X(x),Y(y),spots[id]);g.classList.add('is-sitting')};
  const walkers=new Set();
  function walk(g,from,to,{speed=95,min=0,max=1e9,done}={}){
    const r=route(from,to);if(!r||!r.total){done?.();return null}
    g.classList.remove('is-sitting');
    const w={g,r,t:0,dur:Math.min(max,Math.max(min,r.total/speed)),angle:null,to,done};walkers.add(w);
    if(from==='door'||to==='door')swing();wake();return w;
  }
  function step(w,dt){
    w.t=Math.min(w.dur,w.t+dt);const k=w.t/w.dur,e=k<.5?2*k*k*.5+k*.5:1-((1-k)*(1-k)*2*.5+(1-k)*.5),d=e*w.r.total;
    let i=1;while(i<w.r.len.length-1&&w.r.len[i]<d)i++;
    const a=w.r.pts[i-1],b=w.r.pts[i],f=(d-w.r.len[i-1])/((w.r.len[i]-w.r.len[i-1])||1);
    const aim=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;if(w.angle===null)w.angle=aim;
    let turn=((aim-w.angle+540)%360)-180;w.angle+=turn*Math.min(1,dt*11);
    place(w.g,a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,w.angle+Math.sin(d*.22)*5);
    if(w.trail)w.trail.style.strokeDashoffset=-d;
    if(k>=1){walkers.delete(w);w.done?.()}
  }

  // Cửa ra vào mở khi có người qua
  const doorLeaf=mk('line',{x1:X(612),y1:Y(262),x2:X(612),y2:Y(290),class:'m-door-leaf'});base.append(doorLeaf);
  function swing(){if(still())return;doorLeaf.animate([{transform:'rotate(0deg)'},{transform:'rotate(72deg)',offset:.25},{transform:'rotate(72deg)',offset:.6},{transform:'rotate(0deg)'}],{duration:1500,easing:'ease-in-out'})}

  // ---------- Người đã ngồi sẵn ở bàn "taken", phòng họp ----------
  const residents=[];
  const seatPerson=id=>{const g=person('p-'+TONES[tone++%4]);sitAt(g,id);g.style.setProperty('--d',(-Math.random()*4).toFixed(2)+'s');residents.push(g)};
  taken.forEach(id=>id[0]==='B'?roomSpots[id].forEach(seatPerson):seatPerson(id));
  [[0,0],[2,0],[1,1],[4,1],[5,0]].forEach(([i,row])=>{const id='c1-'+i+row;node(id,165+100*(i+.5)/6,row?318:282);spots[id]=row?-90:90;if(i)seatPerson(id)});
  // Bong bóng trò chuyện trong phòng họp
  const chat=mk('g',{class:'m-chat',transform:`translate(${X(208)} ${Y(300)})`});chat.append(mk('rect',{x:-15,y:-8,width:30,height:16,rx:8}));[-7,0,7].forEach((x,i)=>chat.append(mk('circle',{cx:x,cy:0,r:2,style:`animation-delay:${i*.18}s`})));fx.append(chat);
  // Hơi cà phê và cây
  [[440,105],[440,158]].forEach(([x,y],i)=>{const g=mk('g',{class:'m-steam',transform:`translate(${X(x)} ${Y(y)})`});g.append(mk('circle',{r:4,class:'cup'}));[-3,3].forEach((dx,j)=>g.append(mk('path',{d:`M${dx} -5q3 -4 0 -8t0 -8`,style:`animation-delay:${(i*.7+j*.9).toFixed(1)}s`})));fx.append(g)});

  // ---------- Khách ghé: vài người đi lại giữa các khu ----------
  const PLACES=['sofa1','sofa2','lounge1','lounge2','desk','stool1','stool2','phone','wc','meet1','meet2'];
  const inUse=new Set(),guests=[];
  const later=[];// {t,fn} chạy theo đồng hồ cảnh, dừng khi tạm dừng
  const after=(s,fn)=>later.push({t:s,fn});
  function guestGo(q){
    const free=PLACES.filter(p=>!inUse.has(p)),leave=q.at!=='door'&&Math.random()<.22,to=leave||!free.length?'door':free[Math.floor(Math.random()*free.length)];
    if(to==='door'&&q.at==='door'){after(2,()=>guestGo(q));return}
    inUse.delete(q.at);if(to!=='door')inUse.add(to);q.g.style.opacity=1;
    walk(q.g,q.at,to,{speed:70+Math.random()*25,done:()=>{q.at=to;if(to==='door'){q.g.style.opacity=0;after(1.5+Math.random()*3,()=>guestGo(q))}else{sitAt(q.g,to);after(3+Math.random()*6,()=>guestGo(q))}}});
  }
  function startGuests(){if(guests.length)return;for(let i=0;i<4;i++){const q={g:person('p-'+TONES[i%4]),at:'door'};q.g.style.opacity=0;guests.push(q);after(.4+i*1.7,()=>guestGo(q))}}

  // ---------- Khách bấm chọn: người màu xanh đi từ cửa vào đúng chỗ ----------
  const mine=new Map();// spot -> {g,w}
  const spotsOf=id=>id[0]==='B'?roomSpots[id]:[id];
  function ripple(id){
    if(still())return;const el=nodes.get(id),r=el.querySelector('rect'),x=+r.getAttribute('x'),y=+r.getAttribute('y'),w=+r.getAttribute('width'),h=+r.getAttribute('height');
    for(let i=0;i<2;i++){const c=mk('rect',{x,y,width:w,height:h,rx:4,class:'m-ripple'});fx.append(c);c.animate([{transform:'scale(1)',opacity:.75},{transform:id[0]==='B'?'scale(1.35)':'scale(1.7,2.6)',opacity:0}],{duration:750,delay:i*170,easing:OUT,fill:'both'}).onfinish=()=>c.remove()}
  }
  function arrive(id,sp,i){
    const g=person('p-me');mine.set(sp,{g});
    if(still()||!visible){sitAt(g,sp);return}
    const go=()=>{if(!mine.has(sp)||mine.get(sp).g!==g)return;g.style.opacity=1;const w=walk(g,'door',sp,{speed:330,min:1.1,max:2.6,done:()=>{w?.trail?.remove();sitAt(g,sp);ripple(id)}});if(!w)return;mine.get(sp).w=w;
      w.trail=mk('polyline',{points:w.r.pts.map(p=>p.join(',')).join(' '),class:'m-trail'});w.trail.style.strokeDasharray=`${w.r.total} ${w.r.total}`;const mask=w.trail;trails.append(mask)};
    g.style.opacity=0;if(i)after(.45*i,go);else go();
  }
  function depart(sp){
    const m=mine.get(sp);if(!m)return;mine.delete(sp);if(m.w){walkers.delete(m.w);m.w.trail?.remove()}
    if(still()||!visible||m.g.style.opacity==='0'){m.g.remove();return}
    m.g.classList.add('is-leaving');m.g.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-in',fill:'forwards'}).onfinish=()=>m.g.remove();
  }
  let lastPlan='hot';
  window.addEventListener('cw-map-change',e=>{
    const want=new Set(e.detail.ids.flatMap(spotsOf));
    [...mine.keys()].forEach(sp=>{if(!want.has(sp))depart(sp)});
    e.detail.ids.forEach(id=>spotsOf(id).forEach((sp,i)=>{if(!mine.has(sp)){if(!i){const n=nodes.get(id);if(!still())n.animate([{transform:'scale(1)'},{transform:'scale(1.14)'},{transform:'scale(1)'}],{duration:320,easing:BACK})}arrive(id,sp,i)}}));
    if(e.detail.plan!==lastPlan){lastPlan=e.detail.plan;wave(zones[lastPlan])}
  });
  // Đổi hình thức thuê: khu tương ứng gợn sóng
  function wave(z){if(still()||!z||!visible)return;[...z.querySelectorAll('[data-id]')].sort((a,b)=>a.getBBox().x-b.getBBox().x).forEach((n,i)=>n.animate([{transform:'translateY(0)'},{transform:'translateY(-7px)'},{transform:'translateY(0)'}],{duration:480,delay:i*32,easing:'ease-in-out'}));z.querySelector('.m-area')?.animate([{strokeDashoffset:0},{strokeDashoffset:-48}],{duration:1300,easing:'linear'})}

  // ---------- Mặt bằng tự dựng lên ----------
  function build(){
    if(still())return;
    const show=(el,frames,o)=>el.animate(frames,{fill:'backwards',...o});
    base.querySelectorAll('.m-wall,.m-inwall,.m-window,.m-inwall-thin').forEach((el,i)=>{const n=el.getTotalLength();show(el,[{strokeDasharray:`${n} ${n}`,strokeDashoffset:n,fillOpacity:0},{strokeDasharray:`${n} ${n}`,strokeDashoffset:0,fillOpacity:1}],{duration:i?700:1100,delay:i?450+i*70:0,easing:'cubic-bezier(.5,0,.2,1)'})});
    const from=[X(612),Y(275)],far=b=>Math.hypot(b.x+b.width/2-from[0],b.y+b.height/2-from[1]);
    base.querySelectorAll('.m-furn,.m-furn-light,.m-chair,.m-room-amen,.m-plant').forEach(el=>show(el,[{transform:'scale(0)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:420,delay:650+far(el.getBBox())*.7,easing:BACK}));
    base.querySelectorAll('text').forEach(el=>show(el,[{opacity:0},{opacity:1}],{duration:400,delay:1300}));
    nodes.forEach(el=>show(el,[{transform:'translateY(-22px) scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:460,delay:900+far(el.getBBox())*.85,easing:BACK}));
    [people,fx].forEach(el=>show(el,[{opacity:0},{opacity:1}],{duration:500,delay:1900}));
  }

  // ---------- Vòng lặp: chỉ chạy khi sơ đồ đang hiện trên màn hình ----------
  let raf=0,last=0;
  const running=()=>visible&&!document.hidden&&!still();
  function loop(now){
    raf=0;if(!running())return;const dt=last?Math.min(.05,(now-last)/1000):.016;last=now;
    for(const w of [...walkers])step(w,dt);
    for(const l of [...later]){l.t-=dt;if(l.t<=0){later.splice(later.indexOf(l),1);l.fn()}}
    raf=requestAnimationFrame(loop);
  }
  function wake(){if(!raf&&running()){last=0;raf=requestAnimationFrame(loop)}}
  function finishMine(){mine.forEach((m,sp)=>{if(m.w){walkers.delete(m.w);m.w.trail?.remove();m.w=null}m.g.style.opacity=1;sitAt(m.g,sp)})}
  function sync(){box.classList.toggle('is-still',!running());wake()}
  document.addEventListener('visibilitychange',sync);

  // Nút điều khiển
  const bar2=document.createElement('div');bar2.className='cw-motion-bar';
  bar2.innerHTML='<span>People on the plan are illustrative and do not show actual occupancy.</span><button type="button" id="cw-replay">Rebuild the floor plan</button><button type="button" id="cw-pause" aria-pressed="false">Pause motion</button>';
  box.querySelector('.cw-layout-head').after(bar2);
  const label=()=>{get('cw-pause').textContent=paused?'Turn motion on':'Pause motion';get('cw-pause').setAttribute('aria-pressed',String(paused));get('cw-replay').disabled=paused};
  get('cw-pause').onclick=()=>{paused=!paused;if(paused)finishMine();else startGuests();label();sync()};
  get('cw-replay').onclick=build;
  if(calmQuery.matches)bar2.querySelectorAll('button').forEach(b=>b.hidden=true);
  calmQuery.addEventListener('change',()=>{paused=calmQuery.matches;bar2.querySelectorAll('button').forEach(b=>b.hidden=paused);if(paused)finishMine();label();sync()});
  label();
  let built=false;
  new IntersectionObserver(es=>{visible=es.at(-1).isIntersecting;if(visible&&!built){built=true;build();if(!still())after(1.6,startGuests)}if(!visible)finishMine();sync()},{threshold:.12}).observe(svg);

  // ---------- Bàn làm việc theo gói nội thất ----------
  const demo=document.createElement('div');demo.className='cw-desk full';demo.dataset.furn='basic';
  demo.innerHTML=`<svg viewBox="0 -44 640 274" role="img" aria-labelledby="cw-desk-cap"><rect class="d-floor" x="-600" y="204" width="1840" height="26"/>
  <g class="d-locker"><rect x="70" y="84" width="58" height="120" rx="2"/><path d="M70 124h58M70 164h58"/><circle cx="118" cy="104" r="2.5"/><circle cx="118" cy="144" r="2.5"/><circle cx="118" cy="184" r="2.5"/></g>
  <g class="d-drawer"><rect x="372" y="160" width="46" height="40" rx="2"/><path d="M372 173h46M372 187h46"/><circle cx="381" cy="202" r="3"/><circle cx="409" cy="202" r="3"/></g>
  <g class="d-foot"><path d="M268 203l44-13v13z"/></g>
  <g class="d-legs"><rect x="222" y="150" width="12" height="52"/><rect x="426" y="150" width="12" height="52"/><rect x="206" y="199" width="44" height="5" rx="2"/><rect x="410" y="199" width="44" height="5" rx="2"/></g>
  <g class="d-lift"><rect class="d-inner" x="225" y="136" width="6" height="52"/><rect class="d-inner" x="429" y="136" width="6" height="52"/><rect class="d-motor d-m1" x="218" y="136" width="20" height="9" rx="2"/><rect class="d-motor d-m2" x="422" y="136" width="20" height="9" rx="2"/><rect class="d-top" x="200" y="129" width="260" height="8" rx="2"/>
    <g class="d-laptop"><path d="M296 128l7-32h52l7 32z"/><rect x="290" y="126" width="78" height="4" rx="2"/></g>
    <g class="d-screen"><rect class="d-stand" x="324" y="104" width="7" height="24"/><rect class="d-stand" x="306" y="125" width="43" height="4" rx="2"/><path class="d-arm" d="M392 129V100l-46-18"/><g class="d-panel"><rect class="d-bezel" x="281" y="46" width="93" height="56" rx="3"/><rect class="d-glow" x="285" y="50" width="85" height="48"/><path class="d-lines" d="M293 62h42M293 72h60M293 82h30"/></g></g>
    <g class="d-lamp"><path class="d-beam" d="M236 84l-26 45h72z"/><path class="d-lampbody" d="M216 129h20M226 129V92l18-18M236 66l18 16"/></g></g>
  <g class="d-chair"><path class="d-post" d="M510 170v24M488 202l22-8 22 8"/><rect class="d-seat" x="482" y="160" width="54" height="10" rx="5"/><rect class="d-back" x="528" y="96" width="10" height="66" rx="5"/><path class="d-armrest" d="M494 160v-20h26"/><rect class="d-head" x="529" y="74" width="9" height="18" rx="4"/></g></svg><p id="cw-desk-cap" aria-live="polite"></p>`;
  const furnBox=sec.querySelector('.cw-furniture');furnBox.querySelector('legend').after(demo);
  const CAP={basic:'Basic: 1.2 m fixed desk, basic chair, mobile pedestal. Laptop shown for illustration, not included.',medium:'Medium: single-motor sit-stand desk, 24-inch monitor, mid-range chair.',advanced:'Premium: dual-motor sit-stand desk, 27-inch monitor on an arm, desk lamp, footrest, locker.'};
  function furniture(){
    const f=sec.querySelector('[name=cw-furn]:checked').value;if(demo.dataset.furn===f&&get('cw-desk-cap').textContent)return;
    demo.dataset.furn=f;get('cw-desk-cap').textContent=CAP[f];
    demo.querySelector('.d-lift').getAnimations().filter(a=>!(a instanceof CSSTransition)).forEach(a=>a.cancel());
    if(f!=='basic'&&!still())demo.querySelector('.d-lift').animate([{transform:'translateY(0)'},{transform:'translateY(-34px)',offset:.38},{transform:'translateY(-34px)',offset:.62},{transform:'translateY(0)'}],{duration:f==='medium'?3400:2300,delay:350,easing:'ease-in-out'});
  }

  // ---------- Dải thời hạn ----------
  const term=document.createElement('div');term.className='cw-term full';term.setAttribute('aria-hidden','true');get('cw-start').closest('label').before(term);
  let termKey='';
  function terms(){
    const u=get('cw-unit').value,cells={day:31,month:12,year:60}[u],q=Math.round(+get('cw-qty').value)||0,fill=u==='year'?q*12:q;
    if(termKey!==u){termKey=u;term.dataset.unit=u;term.replaceChildren(...Array.from({length:cells},()=>document.createElement('i')))}
    const was=[...term.children].filter(c=>c.classList.contains('on')).length;
    [...term.children].forEach((c,i)=>{const on=i<fill;c.style.transitionDelay=still()?'0s':(on?Math.max(0,i-was)*(u==='year'?9:22):0)+'ms';c.classList.toggle('on',on)});
  }

  // ---------- Giá chạy số, dòng chi phí trượt vào ----------
  const total=get('cw-total'),roll=document.createElement('span');roll.className='cw-roll';roll.setAttribute('aria-hidden','true');
  const wrap=document.createElement('div');wrap.className='cw-total-wrap';total.before(wrap);wrap.append(total,roll);
  const num=s=>/₫/.test(s)?+s.replace(/\D/g,''):null;let shown=num(total.textContent),spin=0;
  new MutationObserver(()=>{
    const to=num(total.textContent),from=shown;cancelAnimationFrame(spin);
    if(to===null||from===null||still()||from===to){shown=to;wrap.classList.remove('is-rolling');return}
    let t0=0;wrap.classList.add('is-rolling');roll.textContent=Math.round(from).toLocaleString('en-US')+' ₫';
    const tick=t=>{t0||=t;const k=Math.min(1,(t-t0)/650),v=from+(to-from)*(1-Math.pow(1-k,3));shown=v;roll.textContent=Math.round(v).toLocaleString('en-US')+' ₫';if(k<1)spin=requestAnimationFrame(tick);else{shown=to;wrap.classList.remove('is-rolling')}};
    spin=requestAnimationFrame(tick);
  }).observe(total,{childList:true,characterData:true,subtree:true});
  let oldRows=[];
  new MutationObserver(()=>{const rows=[...get('cw-rows').children],now=rows.map(r=>r.textContent);if(!still())rows.forEach((r,i)=>{if(!oldRows.includes(now[i]))r.animate([{opacity:0,transform:'translateX(14px)'},{opacity:1,transform:'none'}],{duration:320,delay:i*45,easing:OUT,fill:'backwards'})});oldRows=now}).observe(get('cw-rows'),{childList:true});

  // ---------- Mở tab: các ô hiện lần lượt ----------
  let opened=false;
  get('coworking-sector').addEventListener('click',()=>{
    if(opened)return;opened=true;furniture();terms();if(calmQuery.matches)return;
    sec.querySelectorAll('.intake-intro>*,.cw-option,.intake-fields>label,.cw-desk,.cw-term').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420,delay:i*38,easing:OUT,fill:'backwards'}));
  });
  const refresh=()=>{furniture();terms()};sec.addEventListener('input',refresh);sec.addEventListener('change',refresh);
  refresh();sync();
})();
