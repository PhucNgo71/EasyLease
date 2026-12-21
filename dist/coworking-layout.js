// Sơ đồ coworking: khách bấm chọn chỗ ngồi (hot desk, chỗ cố định) hoặc phòng riêng.
// Đồng bộ với form coworking (hình thức, số chỗ) và gửi kèm vị trí trong yêu cầu.
(()=>{
  const sec=document.getElementById('coworking-intake');if(!sec)return;
  const get=id=>document.getElementById(id);
  const NS='http://www.w3.org/2000/svg';
  const L=window.COWORKING_LAYOUT;

  // ---- Dữ liệu sơ đồ (mẫu) ----
  const seats=[]; // {id,plan,x,y,w,h,label}
  const rooms=[]; // {id,cap,x,y,w,h}
  // Hot desk: 3 bàn dài dùng chung, mỗi bàn 8 chỗ
  [[70,120],[70,270],[70,420]].forEach(([x,y],t)=>{
    for(let i=0;i<4;i++){
      seats.push({id:`H${t*8+i+1}`,plan:'hot',x:x+18+i*70,y:y-34,w:44,h:24});
      seats.push({id:`H${t*8+i+5}`,plan:'hot',x:x+18+i*70,y:y+50,w:44,h:24});
    }
  });
  const hotTables=[[70,120],[70,270],[70,420]].map(([x,y])=>({x,y,w:300,h:40}));
  // Chỗ cố định: 4 cụm bàn, mỗi cụm 2 dãy × 3 bàn đối diện
  const fixedClusters=[[440,140],[440,330],[590,140],[590,330]];
  fixedClusters.forEach(([x,y],c)=>{
    for(let r=0;r<2;r++)for(let i=0;i<3;i++)
      seats.push({id:`F${c*6+r*3+i+1}`,plan:'fixed',x:x,y:y+r*86+i*0,w:0,h:0,desk:{x:x+i*42,y:y+r*42},facing:r});
  });
  seats.filter(s=>s.plan==='fixed').forEach(s=>{s.x=s.desk.x+2;s.y=s.desk.y+(s.facing?44:-30);s.w=36;s.h=24});
  // Phòng riêng dọc tường phải
  [['P1',2,64],['P2',4,64],['P3',4,64],['P4',6,92],['P5',8,112]].reduce((y,[id,cap,h])=>{rooms.push({id,cap,x:770,y,w:200,h});return y+h+8},62);

  const taken=new Set(L?.taken||['H2','H3','H6','H11','H12','H17','H20','H21','F1','F2','F5','F9','F14','F15','F19','F22','P2','P4']);

  // ---- Khung HTML ----
  const box=document.createElement('div');box.className='cw-layout';
  box.innerHTML=`<div class="cw-layout-head"><div><span class="eyebrow">SƠ ĐỒ CHỖ NGỒI · BẢN MẪU</span><h3>Chọn vị trí trên mặt bằng</h3><p>Bấm vào chỗ trống để chọn, bấm lần nữa để bỏ. Bấm vào khu khác trên sơ đồ để đổi hình thức thuê. Với phòng riêng, bấm vào phòng để chọn cả phòng.</p></div><ul class="cw-legend"><li><i class="lg-free"></i>Còn trống</li><li><i class="lg-taken"></i>Đã có người</li><li><i class="lg-sel"></i>Bạn chọn</li></ul></div><p class="cw-swipe-hint">Vuốt ngang để xem toàn bộ sơ đồ.</p><div class="cw-map-scroll"><svg id="cw-map" viewBox="0 0 1000 640" role="group" aria-label="Sơ đồ mặt bằng coworking"></svg></div><p id="cw-pick-status" class="cw-pick-status" aria-live="polite"></p>`;
  sec.querySelector('.cw-quote').before(box);
  const svg=get('cw-map');

  const mk=(tag,attrs={},text)=>{const e=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(text!=null)e.textContent=text;return e};

  // Tường, khu chức năng
  svg.append(mk('rect',{x:20,y:20,width:960,height:600,class:'m-wall'}));
  const zones={hot:mk('g',{class:'m-zone','data-plan':'hot'}),fixed:mk('g',{class:'m-zone','data-plan':'fixed'}),private:mk('g',{class:'m-zone','data-plan':'private'})};
  zones.hot.append(mk('rect',{x:40,y:40,width:360,height:460,class:'m-area'}),mk('text',{x:56,y:66,class:'m-zone-label'},'HOT DESK · KHU CHUNG'));
  zones.fixed.append(mk('rect',{x:420,y:40,width:330,height:460,class:'m-area'}),mk('text',{x:436,y:66,class:'m-zone-label'},'CHỖ NGỒI CỐ ĐỊNH'));
  zones.private.append(mk('text',{x:772,y:52,class:'m-zone-label'},'PHÒNG RIÊNG'));
  hotTables.forEach(t=>zones.hot.append(mk('rect',{x:t.x,y:t.y,width:t.w,height:t.h,rx:4,class:'m-table'})));
  seats.filter(s=>s.plan==='fixed').forEach(s=>zones.fixed.append(mk('rect',{x:s.desk.x,y:s.desk.y,width:40,height:40,class:'m-table'})));
  // Tiện ích (không chọn được)
  const amen=mk('g',{class:'m-amen'});
  [['Lễ tân',40,520,170],['Pantry',220,520,180],['Phòng họp chung',420,520,200],['Phone booth',630,520,120],['WC',770,520,90],['Lối vào',870,520,100]].forEach(([t,x,y,w])=>{amen.append(mk('rect',{x,y,width:w,height:84,class:'m-amen-box'}),mk('text',{x:x+w/2,y:y+47,'text-anchor':'middle'},t))});
  svg.append(zones.hot,zones.fixed,zones.private,amen);

  // Ghế
  const nodes=new Map();
  function focusable(g,label){g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',label);g.setAttribute('aria-pressed','false')}
  seats.forEach(s=>{
    const g=mk('g',{class:'m-seat'+(taken.has(s.id)?' is-taken':''),'data-id':s.id});
    g.append(mk('rect',{x:s.x,y:s.y,width:s.w,height:s.h,rx:5}),mk('text',{x:s.x+s.w/2,y:s.y+s.h/2+4,'text-anchor':'middle'},s.id));
    if(taken.has(s.id)){g.setAttribute('aria-label',`${s.id} đã có người`);g.append(mk('title',{},`${s.id} · đã có người`))}
    else{focusable(g,`Chỗ ${s.id}`);g.append(mk('title',{},`${s.id} · còn trống`))}
    zones[s.plan].append(g);nodes.set(s.id,g);
  });
  rooms.forEach(r=>{
    const g=mk('g',{class:'m-room'+(taken.has(r.id)?' is-taken':''),'data-id':r.id});
    g.append(mk('rect',{x:r.x,y:r.y,width:r.w,height:r.h,rx:3}),mk('text',{x:r.x+14,y:r.y+26,class:'m-room-id'},r.id),mk('text',{x:r.x+14,y:r.y+46,class:'m-room-cap'},`${r.cap} chỗ${taken.has(r.id)?' · đã thuê':''}`));
    // biểu tượng ghế trong phòng
    for(let i=0;i<r.cap;i++)g.append(mk('circle',{cx:r.x+r.w-20-(i%4)*18,cy:r.y+22+Math.floor(i/4)*18,r:5,class:'m-dot'}));
    if(!taken.has(r.id))focusable(g,`Phòng ${r.id}, ${r.cap} chỗ`);
    zones.private.append(g);nodes.set(r.id,g);
  });

  // ---- Trạng thái chọn ----
  const sel=new Set();
  const planOf=id=>id[0]==='H'?'hot':id[0]==='F'?'fixed':'private';
  const currentPlan=()=>sec.querySelector('[name=cw-plan]:checked')?.value;
  const seatsInput=get('cw-seats');
  let syncing=false;

  function setPlan(p){
    const r=sec.querySelector(`[name=cw-plan][value="${p}"]`);
    if(r&&!r.checked){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}
  }
  function pushCount(){
    if(!sel.size)return;
    const n=currentPlan()==='private'?rooms.find(r=>sel.has(r.id)).cap:sel.size;
    syncing=true;seatsInput.value=n;seatsInput.dispatchEvent(new Event('input',{bubbles:true}));syncing=false;
  }
  function render(){
    const p=currentPlan();
    Object.entries(zones).forEach(([k,z])=>z.classList.toggle('is-inactive',k!==p));
    nodes.forEach((g,id)=>{const on=sel.has(id);g.classList.toggle('is-selected',on);if(g.hasAttribute('aria-pressed'))g.setAttribute('aria-pressed',on)});
    const st=get('cw-pick-status');const want=Math.round(+seatsInput.value)||0;
    if(!sel.size){st.className='cw-pick-status';st.textContent=p==='private'?'Chưa chọn phòng. Bấm vào một phòng còn trống ở cột Phòng riêng.':'Chưa chọn vị trí. Bạn có thể bấm chọn trên sơ đồ, hoặc để EasyLease xếp chỗ theo số chỗ đã nhập.';return}
    const ids=[...sel].sort((a,b)=>parseInt(a.slice(1))-parseInt(b.slice(1)));
    if(p==='private'){const r=rooms.find(r=>sel.has(r.id));st.className='cw-pick-status is-ok';st.textContent=`Đã chọn phòng ${r.id} · ${r.cap} chỗ.`;return}
    const diff=want-sel.size;
    st.className='cw-pick-status '+(diff===0?'is-ok':'is-warn');
    st.textContent=`Đã chọn ${sel.size} chỗ: ${ids.join(', ')}.`+(diff>0?` Bạn nhập ${want} chỗ, EasyLease sẽ xếp thêm ${diff} chỗ gần các vị trí này.`:diff<0?` Số chỗ đang nhập (${want}) ít hơn số vị trí đã chọn.`:'');
  }

  function toggle(id){
    const g=nodes.get(id);if(!g||g.classList.contains('is-taken'))return;
    const p=planOf(id);
    if(p!==currentPlan()){sel.clear();setPlan(p)}
    if(p==='private'){const had=sel.has(id);sel.clear();if(!had)sel.add(id)}
    else if(sel.has(id))sel.delete(id);
    else{if(sel.size>=50)return;sel.add(id)}
    pushCount();render();
  }
  svg.addEventListener('click',e=>{const g=e.target.closest('[data-id]');if(g)toggle(g.dataset.id)});
  svg.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const g=e.target.closest('[data-id]');if(!g)return;e.preventDefault();toggle(g.dataset.id)});

  // Đổi hình thức trên form → bỏ các vị trí thuộc khu khác
  sec.addEventListener('change',e=>{if(e.target.name==='cw-plan'){[...sel].forEach(id=>{if(planOf(id)!==e.target.value)sel.delete(id)});render()}});
  seatsInput.addEventListener('input',()=>{if(!syncing)render()});

  window.cwSelection=()=>{
    if(!sel.size)return null;
    const p=currentPlan(),ids=[...sel].sort((a,b)=>parseInt(a.slice(1))-parseInt(b.slice(1)));
    return {plan:p,ids,text:p==='private'?`Phòng ${ids[0]}`:`Vị trí: ${ids.join(', ')}`};
  };
  render();
})();
