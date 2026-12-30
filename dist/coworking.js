// Tab Coworking: thuê theo ngày / tháng / năm, chọn gói nội thất Basic / Medium / Nâng cao, giá tạm tính.
(()=>{
  const D=window.COWORKING;if(!D)return;
  const get=id=>document.getElementById(id);
  const vnd=n=>Math.round(n).toLocaleString('en-US')+' ₫';
  const unitLabel={day:'day',month:'month',year:'year'};

  // Nút tab
  const switcher=document.querySelector('.sector-switch');
  const tab=document.createElement('button');tab.id='coworking-sector';tab.type='button';tab.textContent='Coworking';
  switcher.insertBefore(tab,get('warehouse-sector'));

  // Khu vực nội dung
  const sec=document.createElement('div');sec.id='coworking-intake';sec.hidden=true;
  sec.innerHTML=`<div class="intake-grid"><div class="intake-intro"><span class="eyebrow">COWORKING · DAY / MONTH / YEAR</span><h2>Flexible seats, furniture to suit you.</h2><p>Choose a seat type, term and furniture package to see an estimated cost, then send a request so Mazeasy can hold the seats and advise you.</p><div class="intake-note">Prices and furniture packages are for reference. Mazeasy will confirm availability and the official quote.</div></div>
  <form id="cw-form" novalidate><div class="intake-fields">
    <fieldset class="cw-plans full"><legend>Seat type</legend>${D.plans.map((p,i)=>`<label class="cw-option"><input type="radio" name="cw-plan" value="${p.id}" ${i===0?'checked':''}><span><b>${p.name}</b><small>${p.desc}</small><small class="cw-price">${vnd(p.day)}/day · ${vnd(p.month)}/month</small></span></label>`).join('')}</fieldset>
    <label>Number of seats<input id="cw-seats" type="number" min="1" max="50" value="1" required></label>
    <label>Area<select id="cw-zone">${D.zones.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>
    <label>Rent by<select id="cw-unit"><option value="day">Day</option><option value="month" selected>Month</option><option value="year">Year</option></select></label>
    <label><span id="cw-qty-label">Number of months</span><input id="cw-qty" type="number" min="1" max="31" value="3" required></label>
    <label class="full">Start date<input id="cw-start" type="date"></label>
    <fieldset class="cw-furniture full"><legend>Standard furniture package</legend>${D.furniture.map((f,i)=>`<label class="cw-option"><input type="radio" name="cw-furn" value="${f.id}" ${i===0?'checked':''}><span><b>${f.name}</b><small class="cw-price">${f.month?'+'+vnd(f.month)+'/seat/month':'Included in the price'}</small><ul>${f.items.map(x=>`<li>${x}</li>`).join('')}</ul></span></label>`).join('')}<p id="cw-furn-note" class="helper" hidden>Hot desks are shared, so only the Basic package applies. Choose a dedicated desk or private room to upgrade the furniture.</p></fieldset>
  </div></form></div>
  <div class="warehouse-result cw-quote" aria-live="polite"><span class="eyebrow">ESTIMATED COST · REFERENCE PRICES</span><h2 id="cw-total">—</h2><p id="cw-sub" class="cw-sub"></p><table class="cw-table"><tbody id="cw-rows"></tbody></table><p class="helper">Sample prices for reference, not a quote. Deposit, parking and extra services (printing, meeting rooms out of hours…) are not included.</p><div class="stage-actions"><button id="cw-send" class="primary" type="button">Send a request to Mazeasy</button></div></div>`;
  get('warehouse-intake').after(sec);
  get('cw-start').min=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);

  const val=()=>{
    const plan=D.plans.find(p=>p.id===sec.querySelector('[name=cw-plan]:checked').value);
    let furn=D.furniture.find(f=>f.id===sec.querySelector('[name=cw-furn]:checked').value);
    const unit=get('cw-unit').value;
    return {plan,furn,unit,seats:Math.round(+get('cw-seats').value),qty:Math.round(+get('cw-qty').value),zone:get('cw-zone'),start:get('cw-start').value};
  };

  function calc(){
    const v=val();
    // ràng buộc theo hình thức / đơn vị
    const furnInputs=[...sec.querySelectorAll('[name=cw-furn]')];
    furnInputs.forEach(i=>{i.disabled=!v.plan.furniture&&i.value!=='basic'});
    if(!v.plan.furniture&&v.furn.id!=='basic'){furnInputs[0].checked=true;v.furn=D.furniture[0]}
    get('cw-furn-note').hidden=v.plan.furniture;
    const maxQty={day:31,month:11,year:5}[v.unit];
    get('cw-qty').max=maxQty;get('cw-qty-label').textContent='Number of '+unitLabel[v.unit]+'s';
    get('cw-seats').min=v.plan.minSeats||1;
    const ok=Number.isInteger(v.seats)&&v.seats>=(v.plan.minSeats||1)&&v.seats<=50&&Number.isInteger(v.qty)&&v.qty>=1&&v.qty<=maxQty;
    if(!ok){get('cw-total').textContent='Check your inputs';get('cw-sub').textContent=`Number of seats ${v.plan.minSeats||1}–50 · number of ${unitLabel[v.unit]}s 1–${maxQty}.`;get('cw-rows').replaceChildren();get('cw-send').disabled=true;return null}
    get('cw-send').disabled=false;
    const months=v.unit==='year'?v.qty*12:v.qty;
    const seatUnit=v.unit==='day'?v.plan.day:v.plan.month;
    const periods=v.unit==='day'?v.qty:months;
    const seatCost=seatUnit*v.seats*periods;
    const discount=v.unit==='year'?seatCost*D.yearDiscount:0;
    const furnUnit=v.unit==='day'?v.furn.day:v.furn.month;
    const furnCost=furnUnit*v.seats*periods;
    const pre=seatCost-discount+furnCost,vat=pre*D.vatRate,total=pre+vat;
    const per=v.unit==='day'?'day':'month';
    const rows=[[`${v.plan.name} · ${pl(v.seats,'seat')} × ${vnd(seatUnit)}/${per} × ${pl(periods,per)}`,seatCost]];
    if(discount)rows.push([`Annual lease discount −${Math.round(D.yearDiscount*100)}%`,-discount]);
    rows.push([`${v.furn.name} furniture${furnUnit?` · ${pl(v.seats,'seat')} × ${vnd(furnUnit)}/${per}`:' · included'}`,furnCost]);
    rows.push(['Subtotal before VAT',pre],[`Assumed VAT ${Math.round(D.vatRate*100)}%`,vat]);
    const key=JSON.stringify(rows);if(key!==get('cw-rows').dataset.key||!get('cw-rows').children.length){get('cw-rows').dataset.key=key;get('cw-rows').replaceChildren(...rows.map(([k,n],i)=>{const tr=document.createElement('tr');if(i>=rows.length-2)tr.className='cw-sum';const a=document.createElement('td'),b=document.createElement('td');a.textContent=k;b.textContent=(n<0?'−':'')+vnd(Math.abs(n));tr.append(a,b);return tr}))}
    get('cw-total').textContent=vnd(total);
    const perSeat=total/v.seats/(v.unit==='day'?v.qty:months);
    get('cw-sub').textContent=`${pl(v.qty,unitLabel[v.unit])} · ${pl(v.seats,'seat')} · about ${vnd(perSeat)}/seat/${per} incl. VAT`;
    return {...v,rows,total,pre,vat};
  }
  sec.addEventListener('input',calc);sec.addEventListener('change',calc);
  get('cw-form').addEventListener('submit',e=>e.preventDefault());
  get('cw-unit').addEventListener('change',()=>{const q=get('cw-qty');q.value={day:5,month:3,year:1}[get('cw-unit').value];calc()});

  get('cw-send').onclick=()=>{
    const q=calc();if(!q)return;
    const zone=q.zone.options[q.zone.selectedIndex].text;
    const pick=window.cwSelection?.();
    const lines=[`${q.plan.name} · ${pl(q.seats,'seat')} · ${pl(q.qty,unitLabel[q.unit])}${q.start?' · from '+enDate(q.start):''}`,`${q.furn.name} furniture · Area: ${zone}`,`Estimate: ${vnd(q.total)} (incl. assumed VAT)`];
    lines.splice(1,0,pick?pick.text:'Seats: Mazeasy to assign');
    const place=window.cwPlace?.();if(place)lines.unshift(`Location: ${place.brand} ${place.name} · ${place.address}`);
    openLead({type:'coworking',title:'Hold coworking seats.',intro:'Mazeasy will check availability, confirm the furniture package and send you an official quote.',lines,payload:{plan:q.plan.id,seats:q.seats,unit:q.unit,qty:q.qty,start:q.start,furniture:q.furn.id,zone:q.zone.value,place:place?.id||'',positions:pick?.ids||[],estimateVND:Math.round(q.total)}});
  };

  // Chuyển tab: dùng lại trạng thái "ngoài luồng văn phòng" của tab Kho rồi đổi nội dung
  let active=false;
  function show(on){
    active=on;sec.hidden=!on;tab.classList.toggle('sector-active',on);
    if(on){get('warehouse-intake').hidden=true;get('warehouse-sector').classList.remove('sector-active');calc()}
  }
  tab.onclick=()=>{get('warehouse-sector').click();show(true)};
  get('office-sector').addEventListener('click',()=>show(false));
  get('warehouse-sector').addEventListener('click',()=>{if(active)show(false)});
  // Header shortcuts khi đang ở Coworking: về form coworking
  ['planner-nav'].forEach(id=>get(id)?.addEventListener('click',e=>{if(!active)return;e.preventDefault();e.stopImmediatePropagation();sec.scrollIntoView({behavior:'smooth',block:'start'})},{capture:true}));
  window.showCoworking=()=>{tab.click();get('flow-info').scrollIntoView({behavior:'smooth',block:'start'})};
  calc();
})();
