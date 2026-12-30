// Gợi ý mức đáp ứng nhu cầu: đánh dấu từng mặt bằng ở bước 3 và cảnh báo ở bước rà soát proposal
// khi test-fit chưa đủ bàn/phòng. Chỉ đọc dữ liệu, không thay đổi luồng của app.js / planner.js / journey.js.
(()=>{
  const get=id=>document.getElementById(id);

  function currentBrief(){
    try{
      const n=id=>Number(get(id)?.value);
      const b={people:n('tf-people'),attendance:n('tf-attendance'),meet:n('tf-meet'),office:n('tf-office'),focus:n('tf-focus'),style:get('tf-style')?.value||'balanced'};
      const lb=window.leasingBrief;
      if(lb){if(Number.isFinite(+lb.people))b.people=+lb.people;if(Number.isFinite(+lb.attendance))b.attendance=+lb.attendance}
      if(![b.people,b.attendance,b.meet,b.office,b.focus].every(Number.isFinite))return null;
      return b;
    }catch{return null}
  }

  function assess(area,brief){
    try{if(!window.assessFit)return null;const p=window.assessFit(area,brief);return {fits:p.complete,desks:p.desks.length,desired:p.desired,rooms:p.rooms.length,needRooms:brief.meet+brief.office+brief.focus,svg:p.svg}}
    catch{return null}
  }

  let busy=false;
  function annotateCards(){
    if(busy)return;busy=true;
    try{
      const brief=currentBrief();
      document.querySelectorAll('#cards .card').forEach(card=>{
        card.querySelector('.fit-hint')?.remove();
        card.classList.remove('card-fits','card-short');
        const area=parseFloat((card.querySelector('h3')?.textContent||'').replace(/,/g,''));
        if(!brief||!area)return;
        const r=assess(area,brief);if(!r)return;
        const preview=card.querySelector('.mini-plan');
        if(preview){
          const unit=card.querySelector('.card-top span')?.textContent.split(' · ')[0]||'Sample floor';
          const key='card-hatch-'+Array.from(card.parentElement.children).indexOf(card);
          preview.replaceChildren();preview.classList.add('live-plan');preview.removeAttribute('aria-label');
          const open=document.createElement('button');open.type='button';open.className='plan-preview-button';
          open.setAttribute('aria-label',`Preview ${unit.toLowerCase()}, ${area.toLocaleString('en-US')} square metres`);
          open.innerHTML=r.svg.replaceAll('id="hatch"',`id="${key}"`).replaceAll('url(#hatch)',`url(#${key})`);
          open.querySelector('svg')?.setAttribute('aria-hidden','true');
          open.onclick=()=>card.querySelector('.card-bottom button')?.click();
          open.disabled=!!card.querySelector('.card-bottom button')?.disabled;
          const badge=document.createElement('span');badge.className='plan-preview-label';badge.textContent=unit+' / SAMPLE TEST-FIT';
          const view=document.createElement('span');view.className='plan-preview-arrow';view.textContent='↗';view.setAttribute('aria-hidden','true');
          open.append(badge,view);preview.append(open);
          const numbers=document.createElement('div');numbers.className='space-at-a-glance';
          for(const [value,label]of [[r.desks,'desks placed'],[r.rooms,'rooms placed'],[r.fits?'Fits brief':'Review size','preliminary fit']]){const item=document.createElement('div'),b=document.createElement('b'),s=document.createElement('span');b.textContent=value;s.textContent=label;item.append(b,s);numbers.append(item)}
          card.querySelector('.space-at-a-glance')?.remove();card.querySelector('h3')?.after(numbers);
        }
        const hint=document.createElement('p');
        hint.className='fit-hint '+(r.fits?'fit-hint-ok':'fit-hint-short');
        hint.textContent=r.fits
          ?`Meets the brief · ${r.desks}/${r.desired} desks · ${r.rooms}/${r.needRooms} rooms`
          :`Too small for the brief · ${r.desks}/${r.desired} desks · ${r.rooms}/${r.needRooms} rooms`;
        card.classList.add(r.fits?'card-fits':'card-short');
        card.querySelector('.card-bottom')?.before(hint);
      });
    }finally{busy=false}
  }

  function warnReview(){
    const cards=get('review-cards');if(!cards)return;
    cards.parentElement.querySelector('.review-fit-warning')?.remove();
    const status=get('fit-status');
    if(!status||!status.classList.contains('fit-warning'))return;
    const box=document.createElement('div');
    box.className='review-fit-warning';box.setAttribute('role','alert');
    const title=document.createElement('strong');title.textContent='This option does not meet your needs yet.';
    const text=document.createElement('span');
    text.textContent=` ${status.textContent} You can still export the proposal for reference; we suggest going back to Floor space to choose a larger area or reduce the requirements.`;
    box.append(title,text);
    cards.before(box);
  }

  const cardsEl=get('cards');
  if(cardsEl)new MutationObserver(annotateCards).observe(cardsEl,{childList:true});
  ['intake-form','brief-form'].forEach(id=>get(id)?.addEventListener('submit',()=>setTimeout(annotateCards,0)));
  get('brief-form')?.addEventListener('change',()=>setTimeout(annotateCards,0));
  window.addEventListener('easylease-building-selected',()=>setTimeout(annotateCards,0));

  const watchReview=()=>{const rc=get('review-cards');if(rc)new MutationObserver(warnReview).observe(rc,{childList:true});else setTimeout(watchReview,200)};
  watchReview();
  annotateCards();
})();
