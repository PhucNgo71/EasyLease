// Form chung "Send a request to Mazeasy" cho văn phòng, coworking và đặt lịch tham quan.
// Gửi tới EASYLEASE_CONFIG.leadEndpoint nếu có; luôn lưu một bản trên trình duyệt.
(()=>{
  const cfg=window.EASYLEASE_CONFIG||{};
  const el=(tag,attrs={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs)){if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else e.setAttribute(k,v)}e.append(...kids);return e};

  const dlg=el('dialog',{id:'lead','aria-labelledby':'lead-title'});
  dlg.innerHTML=`<button class="close" type="button" aria-label="Close">×</button><span class="eyebrow">SEND A REQUEST · MAZEASY</span><h2 id="lead-title">Request leasing advice.</h2><p id="lead-intro">Mazeasy will contact you to clarify your needs and the items that affect rent before approaching the building.</p><div id="lead-context" class="lead-context"></div><form id="lead-form"><div class="form-row"><label>Full name<input name="name" autocomplete="name" required placeholder="Your name"></label><label>Company<input name="company" autocomplete="organization" placeholder="Optional"></label></div><div class="form-row"><label>Phone / Zalo<input name="phone" type="tel" autocomplete="tel" required pattern="[0-9 +().-]{8,20}" placeholder="09xx xxx xxx"></label><label>Work email<input name="email" type="email" autocomplete="email" placeholder="you@company.com"></label></div><label>Notes<textarea name="note" rows="3" placeholder="Best time to reach you, questions about rent…"></textarea></label><label class="lead-consent"><input type="checkbox" name="consent" required> I agree that Mazeasy may use this information to contact me with advice.</label><button class="primary" type="submit">Send request</button></form><div id="lead-result" class="lead-result" hidden role="status"></div>`;
  document.body.append(dlg);
  const form=dlg.querySelector('#lead-form'),result=dlg.querySelector('#lead-result');
  dlg.querySelector('.close').onclick=()=>dlg.close();
  dlg.addEventListener('click',e=>{if(e.target!==dlg)return;const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()});

  const defaultIntro=dlg.querySelector('#lead-intro').textContent;
  let current=null;
  window.openLead=({type,title,intro,lines=[],payload={}})=>{
    current={type,payload,lines};
    dlg.querySelector('#lead-title').textContent=title||'Request leasing advice.';
    dlg.querySelector('#lead-intro').textContent=intro||defaultIntro;
    const ctx=dlg.querySelector('#lead-context');ctx.replaceChildren();
    if(lines.length){const ul=el('ul');lines.forEach(l=>ul.append(el('li',{text:l})));ctx.append(el('strong',{text:'What will be sent'}),ul)}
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

  function contactLine(){const p=[cfg.contactPhone&&`Hotline/Zalo ${cfg.contactPhone}`,cfg.contactEmail&&`email ${cfg.contactEmail}`].filter(Boolean);return p.length?` You can also contact us directly: ${p.join(' · ')}.`:''}

  form.onsubmit=async e=>{
    e.preventDefault();if(!current)return;
    const data=Object.fromEntries(new FormData(form));delete data.consent;
    const btn=form.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Sending…';
    const {rec,status}=await sendLead(current.type,data,current.payload,current.lines);
    btn.disabled=false;btn.textContent='Send request';
    form.hidden=true;result.hidden=false;result.className='lead-result '+(status==='failed'?'lead-failed':'lead-ok');
    result.textContent=status==='sent'
      ?`Request sent: ${rec.id}. Mazeasy will contact ${data.name} on ${data.phone} during business hours.`
      :status==='failed'
      ?`Could not send because of a connection error. Request ${rec.id} has been saved on this device; please try again later.${contactLine()}`
      :`Demo version: request ${rec.id} is saved on this device only and has not been sent to Mazeasy.${contactLine()}`;
    if(status!=='failed')form.reset();
  };

  // Đặt lịch tham quan (app.js) cũng đi qua cùng kênh gửi yêu cầu
  const booking=document.getElementById('booking-form');
  booking?.addEventListener('submit',async()=>{
    const data=Object.fromEntries(new FormData(booking));
    const where=document.getElementById('booking-space')?.textContent||'';
    const {status}=await sendLead('tham-quan',data,{building:window.currentBuilding?.id,where},[where]);
    if(status==='sent'){const s=document.getElementById('success');if(s)s.textContent=`Viewing request sent for ${data.name} on ${enDate(data.date)}, ${data.time}. Mazeasy will confirm with you.`}
  });
})();
