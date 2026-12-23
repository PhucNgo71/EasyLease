// Địa điểm coworking thật: hình vị trí trước, thông tin và nguồn sau. Dữ liệu: COWORKING.places.
(()=>{
  const D=window.COWORKING,sec=document.getElementById('coworking-intake');if(!D?.places?.length||!sec)return;
  const q=p=>encodeURIComponent(`${p.brand} ${p.name}, ${p.address}`),at=p=>encodeURIComponent(p.address),zone=document.getElementById('cw-zone');
  let chosen=null;window.cwPlace=()=>chosen;
  const box=document.createElement('section');box.className='cw-places';box.setAttribute('aria-labelledby','cw-places-title');
  const link=(href,text)=>`<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
  const card=p=>`<article class="cw-place" data-place="${p.id}"><div class="cw-place-map"><iframe title="Vị trí ${p.brand} ${p.name} trên Google Maps" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${at(p)}&hl=vi&t=k&z=18&output=embed"></iframe></div><div class="cw-place-body"><span class="cw-status ${p.status}">${p.status==='listed'?'Còn thấy rao thuê':'Cần hỏi lại'}</span><h4>${p.brand} ${p.name}</h4><p>${p.address}<br>${p.at}</p>${p.prices.length?`<ul class="cw-place-price">${p.prices.map(([v,n,u])=>`<li><b>${v}</b> ${link(u,n)}</li>`).join('')}</ul>`:'<p class="cw-place-none">Chưa có giá công khai</p>'}<p class="cw-place-plans">${p.plans.join(' · ')}</p>${p.perks.length?`<p class="cw-place-perks">${p.perks.join(' · ')}</p>`:''}${p.warn?`<p class="cw-place-warn">${p.warn}</p>`:''}<div class="cw-place-links">${link(p.source,'Trang UPGen')}${link('https://www.google.com/maps/search/?api=1&query='+q(p),'Ảnh trên Google Maps')}</div><button type="button" class="outline" aria-pressed="false">Chọn địa điểm này</button></div></article>`;
  const list=D.places.filter(p=>p.status==='listed'),ask=D.places.filter(p=>p.status!=='listed');
  box.innerHTML=`<div class="cw-places-head"><h3 id="cw-places-title">Địa điểm UPGen tại TP.HCM</h3><p id="cw-place-now" role="status">Chưa chọn địa điểm.</p></div><div class="cw-places-row">${list.map(card).join('')}</div><details><summary>${ask.length} chi nhánh khác, cần hỏi lại còn hoạt động không</summary><div class="cw-places-row">${ask.map(card).join('')}</div></details><p class="helper">Thông tin tham khảo từ nguồn công khai, xem ngày 23/12/2026; không phải chào thuê của UPGen. Trang up-gen.com không có tin mới từ tháng 7/2020 nên giá và tiện ích có thể đã đổi. Sơ đồ chỗ ngồi là layout mẫu, không phải mặt bằng của UPGen.</p>`;
  sec.querySelector('.cw-layout').after(box);
  function choose(id){
    chosen=chosen?.id===id?null:D.places.find(p=>p.id===id);
    box.querySelectorAll('.cw-place').forEach(c=>{const on=c.dataset.place===chosen?.id,b=c.querySelector('button');c.classList.toggle('is-on',on);b.setAttribute('aria-pressed',String(on));b.textContent=on?'Đang chọn · bấm để bỏ':'Chọn địa điểm này'});
    box.querySelector('#cw-place-now').textContent=chosen?`Đang chọn: ${chosen.brand} ${chosen.name}.`:'Chưa chọn địa điểm.';
    if(chosen){zone.value=chosen.zone;zone.dispatchEvent(new Event('change',{bubbles:true}))}
    ref.hidden=!chosen;if(chosen)ref.innerHTML=`<b>${chosen.brand} ${chosen.name}:</b> ${chosen.prices.length?'giá công khai '+chosen.prices.map(([v,n,u])=>`${v} (${link(u,n)})`).join('; '):'chưa có giá công khai'}. Số tiền bên trên tính theo bảng giá mẫu của EasyLease, chưa phải giá của địa điểm này.`;
  }
  const ref=document.createElement('p');ref.className='cw-place-ref';ref.hidden=true;sec.querySelector('#cw-sub').after(ref);
  box.addEventListener('click',e=>{const b=e.target.closest('.cw-place button');if(b)choose(b.closest('.cw-place').dataset.place)});
  // Đổi khu vực bằng tay sang nơi khác thì bỏ địa điểm đang chọn
  zone.addEventListener('change',()=>{if(chosen&&zone.value!=='all'&&zone.value!==chosen.zone)choose(chosen.id)});
})();
