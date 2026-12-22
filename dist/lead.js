// Form chung "Gửi yêu cầu cho EasyLease" cho văn phòng, coworking và đặt lịch tham quan.
// Gửi tới EASYLEASE_CONFIG.leadEndpoint nếu có; luôn lưu một bản trên trình duyệt.
(()=>{
  const cfg=window.EASYLEASE_CONFIG||{};
  const el=(tag,attrs={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs)){if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else e.setAttribute(k,v)}e.append(...kids);return e};

  const dlg=el('dialog',{id:'lead','aria-labelledby':'lead-title'});
  dlg.innerHTML=`<button class="close" type="button" aria-label="Đóng">×</button><span class="eyebrow">GỬI YÊU CẦU · EASYLEASE</span><h2 id="lead-title">Gửi yêu cầu tư vấn.</h2><p id="lead-intro">EasyLease liên hệ lại để làm rõ nhu cầu và các hạng mục ảnh hưởng giá thuê trước khi làm việc với tòa nhà.</p><div id="lead-context" class="lead-context"></div><form id="lead-form"><div class="form-row"><label>Họ và tên<input name="name" autocomplete="name" required placeholder="Tên của bạn"></label><label>Công ty<input name="company" autocomplete="organization" placeholder="Tùy chọn"></label></div><div class="form-row"><label>Số điện thoại / Zalo<input name="phone" type="tel" autocomplete="tel" required pattern="[0-9 +().-]{8,20}" placeholder="09xx xxx xxx"></label><label>Email công việc<input name="email" type="email" autocomplete="email" placeholder="ban@congty.vn"></label></div><label>Ghi chú thêm<textarea name="note" rows="3" placeholder="Thời gian thuận tiện để liên hệ, câu hỏi về giá thuê…"></textarea></label><label class="lead-consent"><input type="checkbox" name="consent" required> Tôi đồng ý để EasyLease dùng thông tin này để liên hệ tư vấn.</label><button class="primary" type="submit">Gửi yêu cầu</button></form><div id="lead-result" class="lead-result" hidden role="status"></div>`;
  document.body.append(dlg);
  const form=dlg.querySelector('#lead-form'),result=dlg.querySelector('#lead-result');
  dlg.querySelector('.close').onclick=()=>dlg.close();
  dlg.addEventListener('click',e=>{if(e.target!==dlg)return;const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()});

  const defaultIntro=dlg.querySelector('#lead-intro').textContent;
  let current=null;
  window.openLead=({type,title,intro,lines=[],payload={}})=>{
    current={type,payload,lines};
    dlg.querySelector('#lead-title').textContent=title||'Gửi yêu cầu tư vấn.';
    dlg.querySelector('#lead-intro').textContent=intro||defaultIntro;
    const ctx=dlg.querySelector('#lead-context');ctx.replaceChildren();
    if(lines.length){const ul=el('ul');lines.forEach(l=>ul.append(el('li',{text:l})));ctx.append(el('strong',{text:'Nội dung gửi kèm'}),ul)}
    ctx.hidden=!lines.length;
    form.hidden=false;result.hidden=true;
    dlg.showModal();
  };

  function store(rec){try{const k='easylease-leads',all=JSON.parse(localStorage.getItem(k)||'[]');all.push(rec);localStorage.setItem(k,JSON.stringify(all.slice(-50)))}catch{}}

  async function post(rec){
    if(!cfg.leadEndpoint)return 'local';
    try{
      // text/plain tránh preflight CORS (tương thích Google Apps Script / Power Automate)
      const r=await fetch(cfg.leadEndpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(rec)});
      return r.ok||r.type==='opaque'?'sent':'failed';
    }catch{return 'failed'}
  }
  window.sendLead=async(type,contact,payload={},lines=[])=>{
    const rec={id:'EL-'+Date.now().toString(36).toUpperCase(),type,createdAt:new Date().toISOString(),page:location.href,contact,payload,summary:lines};
    store(rec);
    return {rec,status:await post(rec)};
  };

  function contactLine(){const p=[cfg.contactPhone&&`Hotline/Zalo ${cfg.contactPhone}`,cfg.contactEmail&&`email ${cfg.contactEmail}`].filter(Boolean);return p.length?` Bạn cũng có thể liên hệ trực tiếp: ${p.join(' · ')}.`:''}

  form.onsubmit=async e=>{
    e.preventDefault();if(!current)return;
    const data=Object.fromEntries(new FormData(form));delete data.consent;
    const btn=form.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Đang gửi…';
    const {rec,status}=await sendLead(current.type,data,current.payload,current.lines);
    btn.disabled=false;btn.textContent='Gửi yêu cầu';
    form.hidden=true;result.hidden=false;result.className='lead-result '+(status==='failed'?'lead-failed':'lead-ok');
    result.textContent=status==='sent'
      ?`Đã gửi yêu cầu ${rec.id}. EasyLease sẽ liên hệ ${data.name} qua ${data.phone} trong giờ làm việc.`
      :status==='failed'
      ?`Chưa gửi được do lỗi kết nối. Yêu cầu ${rec.id} đã được lưu trên thiết bị này, vui lòng thử lại sau.${contactLine()}`
      :`Bản demo: yêu cầu ${rec.id} mới được lưu trên thiết bị này, chưa gửi tới EasyLease.${contactLine()}`;
    if(status!=='failed')form.reset();
  };

  // Đặt lịch tham quan (app.js) cũng đi qua cùng kênh gửi yêu cầu
  const booking=document.getElementById('booking-form');
  booking?.addEventListener('submit',async()=>{
    const data=Object.fromEntries(new FormData(booking));
    const where=document.getElementById('booking-space')?.textContent||'';
    const {status}=await sendLead('tham-quan',data,{building:window.currentBuilding?.id,where},[where]);
    if(status==='sent'){const s=document.getElementById('success');if(s)s.textContent=`Đã gửi yêu cầu tham quan cho ${data.name} vào ${data.time}, ngày ${String(data.date).split('-').reverse().join('/')}. EasyLease sẽ xác nhận lại với bạn.`}
  });
})();
