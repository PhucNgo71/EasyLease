// Sơ đồ coworking theo bản vẽ "Co-working Prototype Layout #12"
// (76'-6" × 38'-7" ≈ 23,3 × 11,8 m · 38 bàn · 2 phòng họp · 2 khu lounge).
// Khách bấm chọn bàn (hot desk, chỗ cố định) hoặc cả cụm 2 bàn có vách (phòng riêng).
// Đồng bộ với form coworking (hình thức, số chỗ) và gửi kèm vị trí trong yêu cầu.
(()=>{
  const sec=document.getElementById('coworking-intake');if(!sec)return;
  const get=id=>document.getElementById(id);
  const NS='http://www.w3.org/2000/svg';

  // Toạ độ lấy theo bản vẽ gốc (ảnh 640px), quy đổi sang khung SVG 1000px
  const K=1.7,X=x=>+(20+(x-47)*K).toFixed(1),Y=y=>+(20+(y-75)*K).toFixed(1),S=v=>+(v*K).toFixed(1);

  // ---- Bàn làm việc: hot desk #9–#26, chỗ cố định #27–#38 ----
  const seats=[]; // {id,num,plan,x,y,w,h,chair:[cx,cy]}
  const desk=(num,plan,x,y,w,h,chairDy)=>seats.push({id:'D'+num,num,plan,x:X(x),y:Y(y),w:S(w),h:S(h),chair:[X(x+w/2),Y(chairDy<0?y+chairDy:y+h+chairDy)]});
  // Bàn mở (bench) ở giữa: 2 dãy đối diện
  [[[135,165,195],29,[9,10,11],[12,13,14]],[[230,258],27,[15,16],[17,18]],[[318,347,376],28,[19,20,21],[23,24,25]],[[410],28,[22],[26]]]
    .forEach(([xs,w,top,bot])=>xs.forEach((x,i)=>{desk(top[i],'hot',x,200,w,13,-5);desk(bot[i],'hot',x,213,w,13,5)}));
  // Khu bàn cố định góc phải dưới: bench 2 dãy + 1 dãy sát tường
  [492,521,550,579].forEach((x,i)=>{desk(27+i,'fixed',x,291,28,11,-5);desk(31+i,'fixed',x,302,28,11,5);desk(35+i,'fixed',x,335,28,9,-5)});

  // ---- Phòng riêng: 4 cụm vách ngăn, mỗi cụm 2 bàn (#1–#8) ----
  const rooms=[[286,1],[325,3],[364,5],[403,7]].map(([x,n],i)=>({id:'B'+(i+1),cap:2,desks:[n,n+1],x:X(x),y:Y(270),w:S(37),h:S(75)}));

  const taken=new Set(['D10','D13','D16','D20','D25','D28','D31','D36','B2']);
  const planById=new Map([...seats.map(s=>[s.id,s.plan]),...rooms.map(r=>[r.id,'private'])]);
  const labelOf=id=>id[0]==='B'?`Phòng ${id.slice(1)} (bàn #${rooms.find(r=>r.id===id).desks.join(', #')})`:'#'+id.slice(1);

  // ---- Khung HTML ----
  const box=document.createElement('div');box.className='cw-layout';
  box.innerHTML=`<div class="cw-layout-head"><div><span class="eyebrow">SƠ ĐỒ CHỖ NGỒI · PROTOTYPE LAYOUT #12</span><h3>Chọn vị trí trên mặt bằng</h3><p>Bấm vào bàn còn trống để chọn, bấm lần nữa để bỏ. Bấm vào khu khác trên sơ đồ để đổi hình thức thuê. Phòng riêng là cụm 2 bàn có vách ngăn, bấm để chọn cả cụm.</p></div><ul class="cw-legend"><li><i class="lg-free"></i>Còn trống</li><li><i class="lg-taken"></i>Đã có người</li><li><i class="lg-sel"></i>Bạn chọn</li></ul></div><p class="cw-swipe-hint">Vuốt ngang để xem toàn bộ sơ đồ.</p><div class="cw-map-scroll"><svg id="cw-map" viewBox="0 0 1000 520" role="group" aria-label="Sơ đồ mặt bằng coworking"></svg></div><p id="cw-pick-status" class="cw-pick-status" aria-live="polite"></p>`;
  sec.querySelector('.cw-quote').before(box);
  const svg=get('cw-map');
  const mk=(tag,attrs={},text)=>{const e=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(text!=null)e.textContent=text;return e};
  const R=(x,y,w,h,cls,extra={})=>mk('rect',{x:X(x),y:Y(y),width:S(w),height:S(h),class:cls,...extra});
  const T=(x,y,t,cls='m-label',extra={})=>mk('text',{x:X(x),y:Y(y),class:cls,...extra},t);
  const C=(x,y,r,cls)=>mk('circle',{cx:X(x),cy:Y(y),r:S(r),class:cls});

  // ---- Nền, tường, tiện ích (không chọn được) ----
  const base=mk('g',{class:'m-amen'});
  base.append(R(47,75,565,270,'m-wall'));
  base.append(mk('path',{d:`M${X(47)} ${Y(267)}H${X(138)}M${X(150)} ${Y(267)}H${X(284)}M${X(144)} ${Y(267)}V${Y(345)}M${X(284)} ${Y(267)}V${Y(345)}`,class:'m-inwall'}));
  [[372,410],[425,465]].forEach(([a,b])=>base.append(mk('line',{x1:X(a),y1:Y(75),x2:X(b),y2:Y(75),class:'m-window'})));
  base.append(T(418,70,'CỬA SỔ MỚI','m-note',{'text-anchor':'middle'}));
  base.append(T(497,70,'LỐI THOÁT HIỂM','m-note',{'text-anchor':'middle'}));
  base.append(mk('line',{x1:X(612),y1:Y(262),x2:X(612),y2:Y(290),class:'m-door'}),T(607,259,'LỐI VÀO','m-note',{'text-anchor':'end'}));
  base.append(mk('line',{x1:X(47),y1:Y(120),x2:X(47),y2:Y(150),class:'m-door'}),mk('line',{x1:X(47),y1:Y(310),x2:X(47),y2:Y(340),class:'m-door'}));
  // Lễ tân
  base.append(mk('path',{d:`M${X(108)} ${Y(82)}L${X(150)} ${Y(124)}L${X(140)} ${Y(132)}L${X(100)} ${Y(92)}Z`,class:'m-furn'}),T(150,106,'Lễ tân','m-label'));
  // Lounge 1 (giữa trên) & lounge 2 (trái)
  base.append(R(195,108,20,20,'m-furn',{rx:3}),R(225,104,22,22,'m-furn-light'),R(225,140,40,14,'m-furn',{rx:5}),R(270,100,14,44,'m-furn',{rx:5}),
    R(300,108,20,20,'m-furn',{rx:3}),R(335,100,14,44,'m-furn',{rx:5}),R(358,104,24,24,'m-furn-light'),R(392,108,20,20,'m-furn',{rx:3}),R(350,140,40,14,'m-furn',{rx:5}));
  base.append(T(300,166,'LOUNGE · FLEX 1','m-zone-label',{'text-anchor':'middle'}));
  base.append(R(55,162,14,52,'m-furn',{rx:5}),R(80,160,20,18,'m-furn',{rx:3}),R(80,200,20,18,'m-furn',{rx:3}),R(84,182,14,14,'m-furn-light'));
  base.append(T(55,154,'LOUNGE · FLEX 2','m-zone-label'));
  base.append(C(70,95,8,'m-plant'),C(310,95,8,'m-plant'));
  // Café
  [[440,105],[440,158]].forEach(([x,y])=>{base.append(C(x,y,8,'m-furn-light'));[[-13,0],[13,0],[0,-13],[0,13]].forEach(([dx,dy])=>base.append(C(x+dx,y+dy,4,'m-chair')))});
  // Quầy pantry + ghế đẩu, bếp, phone booth, WC, thang, phòng kỹ thuật
  base.append(R(484,150,9,100,'m-furn'));for(let i=0;i<7;i++)base.append(C(474,158+i*14,4,'m-chair'));
  base.append(T(470,262,'Quầy pantry','m-label',{'text-anchor':'middle'}));
  base.append(R(500,140,55,72,'m-room-amen'),T(527,180,'Bếp','m-label',{'text-anchor':'middle'}));
  base.append(R(513,78,36,32,'m-room-amen'),R(553,78,36,32,'m-room-amen'),T(531,98,'Phone','m-label-s',{'text-anchor':'middle'}),T(571,98,'Phone','m-label-s',{'text-anchor':'middle'}));
  base.append(R(562,148,48,84,'m-room-amen'),T(586,193,'WC','m-label',{'text-anchor':'middle'}));
  base.append(R(535,238,30,28,'m-room-amen'),mk('path',{d:`M${X(535)} ${Y(238)}L${X(565)} ${Y(266)}M${X(565)} ${Y(238)}L${X(535)} ${Y(266)}`,class:'m-inwall-thin'}),T(550,234,'Thang','m-label-s',{'text-anchor':'middle'}));
  base.append(R(447,300,36,44,'m-room-amen'),T(465,320,'Điện','m-label-s',{'text-anchor':'middle'}),T(465,331,'mạng','m-label-s',{'text-anchor':'middle'}));
  // Phòng họp
  const conf=(x,w,tx,ty,tw,th,n,label)=>{base.append(R(tx,ty,tw,th,'m-furn-light',{rx:4}));const per=n/2;for(let i=0;i<per;i++){const cx=tx+tw*(i+.5)/per;base.append(C(cx,ty-6,4,'m-chair'),C(cx,ty+th+6,4,'m-chair'))}base.append(T(x+w/2,338,label,'m-label',{'text-anchor':'middle'}))};
  conf(47,97,68,290,58,22,8,'Phòng họp #2 · 8 chỗ');
  conf(144,140,165,288,100,24,12,'Phòng họp #1 · 12 chỗ');

  // ---- Khu chọn được ----
  const zones={hot:mk('g',{class:'m-zone','data-plan':'hot'}),fixed:mk('g',{class:'m-zone','data-plan':'fixed'}),private:mk('g',{class:'m-zone','data-plan':'private'})};
  zones.hot.append(R(128,183,320,56,'m-area'),T(132,180,'HOT DESK · BÀN MỞ #9–#26','m-zone-label'));
  zones.fixed.append(R(488,282,122,64,'m-area'),T(490,279,'CHỖ CỐ ĐỊNH #27–#38','m-zone-label'));
  zones.private.append(T(287,264,'PHÒNG RIÊNG 2 CHỖ · #1–#8','m-zone-label'));
  svg.append(base,zones.hot,zones.fixed,zones.private);

  const nodes=new Map();
  const focusable=(g,label)=>{g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',label);g.setAttribute('aria-pressed','false')};
  seats.forEach(s=>{
    const busy=taken.has(s.id);
    const g=mk('g',{class:'m-seat'+(busy?' is-taken':''),'data-id':s.id});
    g.append(mk('circle',{cx:s.chair[0],cy:s.chair[1],r:6.5,class:'m-seat-chair'}),mk('rect',{x:s.x,y:s.y,width:s.w,height:s.h,rx:2}),mk('text',{x:s.x+s.w/2,y:s.y+s.h/2+4,'text-anchor':'middle'},'#'+s.num));
    g.append(mk('title',{},`Bàn #${s.num} · ${busy?'đã có người':'còn trống'}`));
    if(busy)g.setAttribute('aria-label',`Bàn #${s.num} đã có người`);else focusable(g,`Bàn #${s.num}`);
    zones[s.plan].append(g);nodes.set(s.id,g);
  });
  rooms.forEach(r=>{
    const busy=taken.has(r.id);
    const g=mk('g',{class:'m-room'+(busy?' is-taken':''),'data-id':r.id});
    g.append(mk('rect',{x:r.x,y:r.y,width:r.w,height:r.h,rx:2}));
    const dx=r.x+S(4),dw=r.w-S(8);
    g.append(mk('rect',{x:dx,y:Y(280),width:dw,height:S(11),class:'m-room-desk'}),mk('rect',{x:dx,y:Y(320),width:dw,height:S(11),class:'m-room-desk'}),
      mk('circle',{cx:r.x+r.w/2,cy:Y(298),r:6,class:'m-dot'}),mk('circle',{cx:r.x+r.w/2,cy:Y(313),r:6,class:'m-dot'}));
    g.append(mk('text',{x:r.x+r.w/2,y:Y(285.5)+4,'text-anchor':'middle',class:'m-room-num'},'#'+r.desks[0]),mk('text',{x:r.x+r.w/2,y:Y(325.5)+4,'text-anchor':'middle',class:'m-room-num'},'#'+r.desks[1]));
    g.append(mk('text',{x:r.x+r.w/2,y:Y(341),'text-anchor':'middle',class:'m-room-id'},busy?'Đã thuê':'P'+r.id.slice(1)));
    g.append(mk('title',{},`Phòng ${r.id.slice(1)} · 2 chỗ (bàn #${r.desks.join(', #')}) · ${busy?'đã thuê':'còn trống'}`));
    if(!busy)focusable(g,`Phòng ${r.id.slice(1)}, 2 chỗ, bàn #${r.desks.join(' và #')}`);
    zones.private.append(g);nodes.set(r.id,g);
  });
  svg.append(mk('text',{x:500,y:Y(345)+26,'text-anchor':'middle',class:'m-caption'},'76\'-6" × 38\'-7" (≈ 23,3 × 11,8 m) · 38 bàn · 2 phòng họp · 2 khu lounge'));

  // ---- Trạng thái chọn ----
  const sel=new Set();
  const planOf=id=>planById.get(id);
  const currentPlan=()=>sec.querySelector('[name=cw-plan]:checked')?.value;
  const seatsInput=get('cw-seats');
  const byNum=(a,b)=>parseInt(a.slice(1))-parseInt(b.slice(1));
  let syncing=false;

  function setPlan(p){const r=sec.querySelector(`[name=cw-plan][value="${p}"]`);if(r&&!r.checked){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}}
  function pushCount(){
    if(!sel.size)return;
    const n=currentPlan()==='private'?sel.size*2:sel.size;
    syncing=true;seatsInput.value=n;seatsInput.dispatchEvent(new Event('input',{bubbles:true}));syncing=false;
  }
  function render(){
    const p=currentPlan();
    Object.entries(zones).forEach(([k,z])=>z.classList.toggle('is-inactive',k!==p));
    nodes.forEach((g,id)=>{const on=sel.has(id);g.classList.toggle('is-selected',on);if(g.hasAttribute('aria-pressed'))g.setAttribute('aria-pressed',on)});
    const st=get('cw-pick-status');const want=Math.round(+seatsInput.value)||0;
    if(!sel.size){st.className='cw-pick-status';st.textContent=p==='private'?'Chưa chọn phòng. Bấm vào một cụm 2 bàn còn trống ở khu Phòng riêng.':'Chưa chọn vị trí. Bạn có thể bấm chọn bàn trên sơ đồ, hoặc để EasyLease xếp chỗ theo số chỗ đã nhập.';return}
    const ids=[...sel].sort(byNum),cap=p==='private'?sel.size*2:sel.size,diff=want-cap;
    const what=p==='private'?`${sel.size} phòng (${cap} chỗ): ${ids.map(labelOf).join(', ')}`:`${sel.size} bàn: ${ids.map(labelOf).join(', ')}`;
    st.className='cw-pick-status '+(diff===0?'is-ok':'is-warn');
    st.textContent=`Đã chọn ${what}.`+(diff>0?` Bạn nhập ${want} chỗ, EasyLease sẽ xếp thêm ${diff} chỗ gần các vị trí này.`:diff<0?` Số chỗ đang nhập (${want}) ít hơn số chỗ đã chọn.`:'');
  }
  const announce=()=>window.dispatchEvent(new CustomEvent('cw-map-change',{detail:{ids:[...sel],plan:currentPlan()}}));
  function toggle(id){
    const g=nodes.get(id);if(!g||g.classList.contains('is-taken'))return;
    const p=planOf(id);
    if(p!==currentPlan()){sel.clear();setPlan(p)}
    if(sel.has(id))sel.delete(id);else if(sel.size<50)sel.add(id);
    pushCount();render();announce();
  }
  svg.addEventListener('click',e=>{const g=e.target.closest('[data-id]');if(g)toggle(g.dataset.id)});
  svg.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const g=e.target.closest('[data-id]');if(!g)return;e.preventDefault();toggle(g.dataset.id)});
  sec.addEventListener('change',e=>{if(e.target.name==='cw-plan'){[...sel].forEach(id=>{if(planOf(id)!==e.target.value)sel.delete(id)});render();announce()}});
  seatsInput.addEventListener('input',()=>{if(!syncing)render()});

  window.cwSelection=()=>{
    if(!sel.size)return null;
    const p=currentPlan(),ids=[...sel].sort(byNum);
    return {plan:p,ids,text:p==='private'?ids.map(labelOf).join('; '):`Bàn: ${ids.map(labelOf).join(', ')}`};
  };
  // Cho lớp chuyển động (coworking-motion.js)
  window.cwMap={svg,box,X,Y,S,mk,base,zones,nodes,seats,rooms,taken};
  render();
})();
