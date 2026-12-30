// Hạng hoàn thiện fit-out A / A- / B+ / B- / C, dùng chung cho Test-fit và Budget.
// factor: hệ số trên benchmark (B+ = 1,00). style: cỡ bàn gợi ý trong test-fit. Mọi hệ số là GIẢ ĐỊNH, sửa tại đây khi có báo giá thật.
(()=>{
  const GRADES=[
    {id:'A',name:'Premium',factor:1.35,style:'generous',desc:'Designer ceiling, slim-frame glass partitions, imported materials, electric sit-stand desks, full AV.'},
    {id:'A-',name:'Near premium',factor:1.2,style:'generous',desc:'Premium touches in reception and meeting rooms, well-finished work area.'},
    {id:'B+',name:'Good standard',factor:1,style:'balanced',desc:'Standard office finishes, mid-range furniture. Equal to the benchmark.'},
    {id:'B-',name:'Economy standard',factor:.85,style:'balanced',desc:'Keep the existing ceiling and floor, plasterboard partitions, standard furniture.'},
    {id:'C',name:'Basic',factor:.7,style:'compact',desc:'Minimal paint, flooring and electrical work; basic or reused furniture.'}
  ];
  const get=id=>document.getElementById(id),vi=(n,d=0)=>n.toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
  const sel=get('cost-quality'),desks={generous:'1.6 m desks',balanced:'1.4 m desks',compact:'1.2 m desks'};
  let grade=GRADES[2];window.fitoutGrade=()=>grade;
  sel.replaceChildren(...GRADES.map(g=>new Option(`Grade ${g.id} · ${g.name} · ×${vi(g.factor,2)}`,g.factor,g===grade,g===grade)));

  // Test-fit: 5 nút hạng, đổi luôn cỡ bàn gợi ý và bố trí lại
  const tf=get('tf-grade');tf.className='grade-pick';
  tf.innerHTML=`<div class="grade-art"></div><fieldset><legend>Fit-out grade</legend><div>${GRADES.map(g=>`<label><input type="radio" name="tf-grade" value="${g.id}"><span>${g.id}</span></label>`).join('')}</div></fieldset><p class="grade-note" aria-live="polite"></p>`;
  tf.addEventListener('input',e=>e.stopPropagation()); // không đánh dấu "yêu cầu đã thay đổi": đổi hạng thì bố trí lại ngay
  tf.addEventListener('change',e=>{e.stopPropagation();choose(GRADES.find(g=>g.id===e.target.value));get('tf-style').value=grade.style;if(get('brief-form').reportValidity())get('brief-form').requestSubmit()});

  // Budget: bảng so sánh 5 hạng
  const box=get('grade-compare');box.className='grade-compare';
  box.innerHTML=`<h3>Compare fit-out grades</h3><div class="grade-cards" role="group" aria-label="Choose a fit-out grade">${GRADES.map(g=>`<button type="button" data-grade="${g.id}">${window.roomArt?.(g.id)||''}<b>${g.id}</b><span>${g.name}</span><strong></strong><small></small><em></em><p>${g.desc}</p></button>`).join('')}</div><p class="helper">These grades describe the interior finish, not the building grade. Each factor is an assumption of this tool. Changing the grade here changes only the cost and keeps the tested layout.</p>`;
  box.addEventListener('click',e=>{const b=e.target.closest('[data-grade]');if(b)choose(GRADES.find(g=>g.id===b.dataset.grade))});
  sel.addEventListener('change',()=>choose(GRADES.find(g=>g.factor===Number(sel.value))));

  function choose(g){grade=g;sel.value=String(g.factor);get('budget-form').dispatchEvent(new Event('input',{bubbles:true}));paint()}
  function paint(){
    if(tf.dataset.grade!==grade.id){tf.dataset.grade=grade.id;tf.querySelector('.grade-art').innerHTML=window.roomArt?.(grade.id)||''}
    tf.querySelectorAll('input').forEach(i=>i.checked=i.value===grade.id);
    tf.querySelector('.grade-note').textContent=`${grade.name}. ${grade.desc} Suggested: ${desks[grade.style]}.`;
    const cap=window.leasingBrief?.budget;
    box.querySelectorAll('[data-grade]').forEach(c=>{const g=GRADES.find(x=>x.id===c.dataset.grade),b=window.budgetAt?.(g.factor);c.setAttribute('aria-pressed',String(g===grade));
      c.querySelector('strong').textContent=b?window.fitoutUsd(b.total):'—';c.querySelector('small').textContent=b?`${window.fitoutUsd(b.total/b.fitArea)}/m² · ×${vi(g.factor,2)}`:'';
      const tag=c.querySelector('em');tag.textContent=b&&cap?(b.total>cap?'Over budget':'Within budget'):'';tag.className=b&&cap&&b.total>cap?'over':''});
  }
  window.addEventListener('easylease-budget',()=>{const g=GRADES.find(x=>x.factor===Number(sel.value));if(g)grade=g;paint()});
  // Rà soát proposal: thêm dòng hạng
  const cards=get('review-cards');if(cards)new MutationObserver(()=>{if(cards.children.length<4||cards.querySelector('.review-grade'))return;const d=document.createElement('div'),s=document.createElement('span'),v=document.createElement('strong');d.className='review-grade';s.textContent='Fit-out grade';v.textContent=`Grade ${grade.id} · ${grade.name}`;d.append(s,v);cards.append(d)}).observe(cards,{childList:true});
  paint();
})();
