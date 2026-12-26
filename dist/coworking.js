// Tab Coworking: thuê theo ngày / tháng / năm, chọn gói nội thất Basic / Medium / Nâng cao, giá tạm tính.
(()=>{
  const D=window.COWORKING;if(!D)return;
  const get=id=>document.getElementById(id);
  const vnd=n=>Math.round(n).toLocaleString('vi-VN')+' ₫';
  const unitLabel={day:'ngày',month:'tháng',year:'năm'};

  // Nút tab
  const switcher=document.querySelector('.sector-switch');
  const tab=document.createElement('button');tab.id='coworking-sector';tab.type='button';tab.textContent='Coworking';
  switcher.insertBefore(tab,get('warehouse-sector'));

  // Khu vực nội dung
  const sec=document.createElement('div');sec.id='coworking-intake';sec.hidden=true;
  sec.innerHTML=`<div class="intake-grid"><div class="intake-intro"><span class="eyebrow">COWORKING · NGÀY / THÁNG / NĂM</span><h2>Chỗ ngồi linh hoạt, nội thất theo nhu cầu.</h2><p>Chọn hình thức, thời hạn và gói nội thất để xem chi phí tạm tính, sau đó gửi yêu cầu để EasyLease giữ chỗ và tư vấn.</p><div class="intake-note">Giá và gói nội thất là mức tham khảo. EasyLease xác nhận chỗ trống và báo giá chính thức.</div></div>
  <form id="cw-form" novalidate><div class="intake-fields">
    <fieldset class="cw-plans full"><legend>Hình thức</legend>${D.plans.map((p,i)=>`<label class="cw-option"><input type="radio" name="cw-plan" value="${p.id}" ${i===0?'checked':''}><span><b>${p.name}</b><small>${p.desc}</small><small class="cw-price">${vnd(p.day)}/ngày · ${vnd(p.month)}/tháng</small></span></label>`).join('')}</fieldset>
    <label>Số chỗ<input id="cw-seats" type="number" min="1" max="50" value="1" required></label>
    <label>Khu vực<select id="cw-zone">${D.zones.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>
    <label>Thuê theo<select id="cw-unit"><option value="day">Ngày</option><option value="month" selected>Tháng</option><option value="year">Năm</option></select></label>
    <label><span id="cw-qty-label">Số tháng</span><input id="cw-qty" type="number" min="1" max="31" value="3" required></label>
    <label class="full">Ngày bắt đầu<input id="cw-start" type="date"></label>
    <fieldset class="cw-furniture full"><legend>Gói nội thất tiêu chuẩn</legend>${D.furniture.map((f,i)=>`<label class="cw-option"><input type="radio" name="cw-furn" value="${f.id}" ${i===0?'checked':''}><span><b>${f.name}</b><small class="cw-price">${f.month?'+'+vnd(f.month)+'/chỗ/tháng':'Đã gồm trong giá'}</small><ul>${f.items.map(x=>`<li>${x}</li>`).join('')}</ul></span></label>`).join('')}<p id="cw-furn-note" class="helper" hidden>Hot desk dùng chung bàn nên chỉ có gói Basic. Chọn chỗ cố định hoặc phòng riêng để nâng cấp nội thất.</p></fieldset>
  </div></form></div>
  <div class="warehouse-result cw-quote" aria-live="polite"><span class="eyebrow">CHI PHÍ TẠM TÍNH · GIÁ THAM KHẢO</span><h2 id="cw-total">—</h2><p id="cw-sub" class="cw-sub"></p><table class="cw-table"><tbody id="cw-rows"></tbody></table><p class="helper">Giá mẫu để tham khảo, chưa phải báo giá. Chưa gồm đặt cọc, phí gửi xe và dịch vụ phát sinh (in ấn, phòng họp ngoài giờ…).</p><div class="stage-actions"><button id="cw-send" class="primary" type="button">Gửi yêu cầu cho EasyLease</button></div></div>`;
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
    get('cw-qty').max=maxQty;get('cw-qty-label').textContent='Số '+unitLabel[v.unit];
    get('cw-seats').min=v.plan.minSeats||1;
    const ok=Number.isInteger(v.seats)&&v.seats>=(v.plan.minSeats||1)&&v.seats<=50&&Number.isInteger(v.qty)&&v.qty>=1&&v.qty<=maxQty;
    if(!ok){get('cw-total').textContent='Kiểm tra dữ liệu';get('cw-sub').textContent=`Số chỗ ${v.plan.minSeats||1}–50 · số ${unitLabel[v.unit]} 1–${maxQty}.`;get('cw-rows').replaceChildren();get('cw-send').disabled=true;return null}
    get('cw-send').disabled=false;
    const months=v.unit==='year'?v.qty*12:v.qty;
    const seatUnit=v.unit==='day'?v.plan.day:v.plan.month;
    const periods=v.unit==='day'?v.qty:months;
    const seatCost=seatUnit*v.seats*periods;
    const discount=v.unit==='year'?seatCost*D.yearDiscount:0;
    const furnUnit=v.unit==='day'?v.furn.day:v.furn.month;
    const furnCost=furnUnit*v.seats*periods;
    const pre=seatCost-discount+furnCost,vat=pre*D.vatRate,total=pre+vat;
    const per=v.unit==='day'?'ngày':'tháng';
    const rows=[[`${v.plan.name} · ${v.seats} chỗ × ${vnd(seatUnit)}/${per} × ${periods} ${per}`,seatCost]];
    if(discount)rows.push([`Ưu đãi thuê theo năm −${Math.round(D.yearDiscount*100)}%`,-discount]);
    rows.push([`Nội thất ${v.furn.name}${furnUnit?` · ${v.seats} chỗ × ${vnd(furnUnit)}/${per}`:' · đã gồm'}`,furnCost]);
    rows.push(['Tạm tính trước VAT',pre],[`VAT giả định ${Math.round(D.vatRate*100)}%`,vat]);
    const key=JSON.stringify(rows);if(key!==get('cw-rows').dataset.key||!get('cw-rows').children.length){get('cw-rows').dataset.key=key;get('cw-rows').replaceChildren(...rows.map(([k,n],i)=>{const tr=document.createElement('tr');if(i>=rows.length-2)tr.className='cw-sum';const a=document.createElement('td'),b=document.createElement('td');a.textContent=k;b.textContent=(n<0?'−':'')+vnd(Math.abs(n));tr.append(a,b);return tr}))}
    get('cw-total').textContent=vnd(total);
    const perSeat=total/v.seats/(v.unit==='day'?v.qty:months);
    get('cw-sub').textContent=`${v.qty} ${unitLabel[v.unit]} · ${v.seats} chỗ · khoảng ${vnd(perSeat)}/chỗ/${per} gồm VAT`;
    return {...v,rows,total,pre,vat};
  }
  sec.addEventListener('input',calc);sec.addEventListener('change',calc);
  get('cw-form').addEventListener('submit',e=>e.preventDefault());
  get('cw-unit').addEventListener('change',()=>{const q=get('cw-qty');q.value={day:5,month:3,year:1}[get('cw-unit').value];calc()});

  get('cw-send').onclick=()=>{
    const q=calc();if(!q)return;
    const zone=q.zone.options[q.zone.selectedIndex].text;
    const pick=window.cwSelection?.();
    const lines=[`${q.plan.name} · ${q.seats} chỗ · ${q.qty} ${unitLabel[q.unit]}${q.start?' · từ '+q.start.split('-').reverse().join('/'):''}`,`Nội thất ${q.furn.name} · Khu vực: ${zone}`,`Tạm tính: ${vnd(q.total)} (gồm VAT giả định)`];
    lines.splice(1,0,pick?pick.text:'Vị trí: để EasyLease xếp chỗ');
    const place=window.cwPlace?.();if(place)lines.unshift(`Địa điểm: ${place.brand} ${place.name} · ${place.address}`);
    openLead({type:'coworking',title:'Giữ chỗ coworking.',intro:'EasyLease kiểm tra chỗ trống, xác nhận gói nội thất và gửi báo giá chính thức cho bạn.',lines,payload:{plan:q.plan.id,seats:q.seats,unit:q.unit,qty:q.qty,start:q.start,furniture:q.furn.id,zone:q.zone.value,place:place?.id||'',positions:pick?.ids||[],estimateVND:Math.round(q.total)}});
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
  ['planner-nav','landlord-shortcut'].forEach(id=>get(id)?.addEventListener('click',e=>{if(!active)return;e.preventDefault();e.stopImmediatePropagation();sec.scrollIntoView({behavior:'smooth',block:'start'})},{capture:true}));
  window.showCoworking=()=>{tab.click();get('flow-info').scrollIntoView({behavior:'smooth',block:'start'})};
  calc();
})();
