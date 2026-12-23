// Hạng hoàn thiện fit-out A / A- / B+ / B- / C, dùng chung cho Test-fit và Budget.
// factor: hệ số trên benchmark (B+ = 1,00). style: cỡ bàn gợi ý trong test-fit. Mọi hệ số là GIẢ ĐỊNH, sửa tại đây khi có báo giá thật.
(()=>{
  const GRADES=[
    {id:'A',name:'Cao cấp',factor:1.35,style:'generous',desc:'Trần thiết kế, vách kính khung mảnh, vật liệu nhập, bàn nâng hạ điện, AV đầy đủ.'},
    {id:'A-',name:'Cận cao cấp',factor:1.2,style:'generous',desc:'Điểm nhấn cao cấp ở sảnh và phòng họp, khu làm việc hoàn thiện tốt.'},
    {id:'B+',name:'Tiêu chuẩn tốt',factor:1,style:'balanced',desc:'Hoàn thiện chuẩn văn phòng, nội thất tầm trung. Bằng mức benchmark.'},
    {id:'B-',name:'Tiêu chuẩn tiết kiệm',factor:.85,style:'balanced',desc:'Giữ trần, sàn có sẵn, vách thạch cao, nội thất phổ thông.'},
    {id:'C',name:'Cơ bản',factor:.7,style:'compact',desc:'Sơn, sàn và điện tối thiểu, nội thất cơ bản hoặc dùng lại.'}
  ];
  const get=id=>document.getElementById(id),vi=(n,d=0)=>n.toLocaleString('vi-VN',{maximumFractionDigits:d,minimumFractionDigits:d});
  const sel=get('cost-quality'),desks={generous:'bàn 1,6 m',balanced:'bàn 1,4 m',compact:'bàn 1,2 m'};
  let grade=GRADES[2];window.fitoutGrade=()=>grade;
  sel.replaceChildren(...GRADES.map(g=>new Option(`Hạng ${g.id} · ${g.name} · ×${vi(g.factor,2)}`,g.factor,g===grade,g===grade)));

  // Test-fit: 5 nút hạng, đổi luôn cỡ bàn gợi ý và bố trí lại
  const tf=get('tf-grade');tf.className='grade-pick';
  tf.innerHTML=`<div class="grade-art"></div><fieldset><legend>Hạng hoàn thiện</legend><div>${GRADES.map(g=>`<label><input type="radio" name="tf-grade" value="${g.id}"><span>${g.id}</span></label>`).join('')}</div></fieldset><p class="grade-note" aria-live="polite"></p>`;
  tf.addEventListener('input',e=>e.stopPropagation()); // không đánh dấu "yêu cầu đã thay đổi": đổi hạng thì bố trí lại ngay
  tf.addEventListener('change',e=>{e.stopPropagation();choose(GRADES.find(g=>g.id===e.target.value));get('tf-style').value=grade.style;if(get('brief-form').reportValidity())get('brief-form').requestSubmit()});

  // Budget: bảng so sánh 5 hạng
  const box=get('grade-compare');box.className='grade-compare';
  box.innerHTML=`<h3>So sánh theo hạng hoàn thiện</h3><div class="grade-cards" role="group" aria-label="Chọn hạng hoàn thiện">${GRADES.map(g=>`<button type="button" data-grade="${g.id}">${window.roomArt?.(g.id)||''}<b>${g.id}</b><span>${g.name}</span><strong></strong><small></small><em></em><p>${g.desc}</p></button>`).join('')}</div><p class="helper">Hạng ở đây là mức hoàn thiện nội thất, không phải hạng của tòa nhà. Hệ số từng hạng là giả định của công cụ. Đổi hạng ở bước này chỉ đổi chi phí, giữ nguyên layout đã test-fit.</p>`;
  box.addEventListener('click',e=>{const b=e.target.closest('[data-grade]');if(b)choose(GRADES.find(g=>g.id===b.dataset.grade))});
  sel.addEventListener('change',()=>choose(GRADES.find(g=>g.factor===Number(sel.value))));

  function choose(g){grade=g;sel.value=String(g.factor);get('budget-form').dispatchEvent(new Event('input',{bubbles:true}));paint()}
  function paint(){
    if(tf.dataset.grade!==grade.id){tf.dataset.grade=grade.id;tf.querySelector('.grade-art').innerHTML=window.roomArt?.(grade.id)||''}
    tf.querySelectorAll('input').forEach(i=>i.checked=i.value===grade.id);
    tf.querySelector('.grade-note').textContent=`${grade.name}. ${grade.desc} Gợi ý ${desks[grade.style]}.`;
    const cap=window.leasingBrief?.budget;
    box.querySelectorAll('[data-grade]').forEach(c=>{const g=GRADES.find(x=>x.id===c.dataset.grade),b=window.budgetAt?.(g.factor);c.setAttribute('aria-pressed',String(g===grade));
      c.querySelector('strong').textContent=b?vi(b.total*b.fx/1e9,2)+' tỷ':'—';c.querySelector('small').textContent=b?`${vi(b.total*b.fx/b.fitArea/1e6,1)} triệu/m² · ×${vi(g.factor,2)}`:'';
      const tag=c.querySelector('em');tag.textContent=b&&cap?(b.total*b.fx>cap*1e9?'Vượt ngân sách':'Trong ngân sách'):'';tag.className=b&&cap&&b.total*b.fx>cap*1e9?'over':''});
  }
  window.addEventListener('easylease-budget',()=>{const g=GRADES.find(x=>x.factor===Number(sel.value));if(g)grade=g;paint()});
  // Rà soát proposal: thêm dòng hạng
  const cards=get('review-cards');if(cards)new MutationObserver(()=>{if(cards.children.length<4||cards.querySelector('.review-grade'))return;const d=document.createElement('div'),s=document.createElement('span'),v=document.createElement('strong');d.className='review-grade';s.textContent='Hạng hoàn thiện';v.textContent=`Hạng ${grade.id} · ${grade.name}`;d.append(s,v);cards.append(d)}).observe(cards,{childList:true});
  paint();
})();
