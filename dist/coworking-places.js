// Địa điểm coworking thật: hình vị trí trước, thông tin và nguồn sau. Dữ liệu: COWORKING.places.
(()=>{
  const D=window.COWORKING,sec=document.getElementById('coworking-intake');if(!D?.places?.length||!sec)return;
  const q=p=>encodeURIComponent(`${p.brand} ${p.name}, ${p.address}`),at=p=>encodeURIComponent(p.address),zone=document.getElementById('cw-zone');
  let chosen=null;window.cwPlace=()=>chosen;
  const box=document.createElement('section');box.className='cw-places';box.setAttribute('aria-labelledby','cw-places-title');
  const link=(href,text)=>`<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
  const card=p=>`<article class="cw-place" data-place="${p.id}"><div class="cw-place-map"><iframe title="Location of ${p.brand} ${p.name} on Google Maps" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${at(p)}&hl=en&t=k&z=18&output=embed"></iframe></div><div class="cw-place-body"><span class="cw-status ${p.status}">${p.status==='listed'?'Still advertised':'Check again'}</span><h4>${p.brand} ${p.name}</h4><p>${p.address}<br>${p.at}</p>${p.prices.length?`<ul class="cw-place-price">${p.prices.map(([v,n,u])=>`<li><b>${v}</b> ${link(u,n)}</li>`).join('')}</ul>`:'<p class="cw-place-none">No public price</p>'}<p class="cw-place-plans">${p.plans.join(' · ')}</p>${p.perks.length?`<p class="cw-place-perks">${p.perks.join(' · ')}</p>`:''}${p.warn?`<p class="cw-place-warn">${p.warn}</p>`:''}<div class="cw-place-links">${link(p.source,'UPGen page')}${link('https://www.google.com/maps/search/?api=1&query='+q(p),'Photos on Google Maps')}</div><button type="button" class="outline" aria-pressed="false">Choose this location</button></div></article>`;
  const list=D.places.filter(p=>p.status==='listed'),ask=D.places.filter(p=>p.status!=='listed');
  box.innerHTML=`<div class="cw-places-head"><h3 id="cw-places-title">UPGen locations in HCMC</h3><p id="cw-place-now" role="status">No location selected.</p></div><div class="cw-places-row">${list.map(card).join('')}</div><details><summary>${ask.length} other branches; check whether they are still open</summary><div class="cw-places-row">${ask.map(card).join('')}</div></details><p class="helper">Reference information from public sources, viewed 23 Dec 2026; not an offer from UPGen. The up-gen.com site has had no news since July 2020, so prices and amenities may have changed. The seating plan is a sample layout, not a UPGen floor plan.</p>`;
  sec.querySelector('.cw-layout').after(box);
  function choose(id){
    chosen=chosen?.id===id?null:D.places.find(p=>p.id===id);
    box.querySelectorAll('.cw-place').forEach(c=>{const on=c.dataset.place===chosen?.id,b=c.querySelector('button');c.classList.toggle('is-on',on);b.setAttribute('aria-pressed',String(on));b.textContent=on?'Selected · tap to remove':'Choose this location'});
    box.querySelector('#cw-place-now').textContent=chosen?`Selected: ${chosen.brand} ${chosen.name}.`:'No location selected.';
    if(chosen){zone.value=chosen.zone;zone.dispatchEvent(new Event('change',{bubbles:true}))}
    ref.hidden=!chosen;if(chosen)ref.innerHTML=`<b>${chosen.brand} ${chosen.name}:</b> ${chosen.prices.length?'public price '+chosen.prices.map(([v,n,u])=>`${v} (${link(u,n)})`).join('; '):'no public price yet'}. The amount above uses Mazeasy’s sample price list and is not the price of this location.`;
  }
  const ref=document.createElement('p');ref.className='cw-place-ref';ref.hidden=true;sec.querySelector('#cw-sub').after(ref);
  box.addEventListener('click',e=>{const b=e.target.closest('.cw-place button');if(b)choose(b.closest('.cw-place').dataset.place)});
  // Đổi khu vực bằng tay sang nơi khác thì bỏ địa điểm đang chọn
  zone.addEventListener('change',()=>{if(chosen&&zone.value!=='all'&&zone.value!==chosen.zone)choose(chosen.id)});
})();
