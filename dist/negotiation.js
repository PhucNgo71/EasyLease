// Bước Proposal (văn phòng): khách xếp mức ưu tiên các hạng mục ảnh hưởng giá thuê,
// làm cơ sở để Mazeasy đàm phán với tòa nhà. Gửi kèm yêu cầu tư vấn và đưa vào file proposal.
(()=>{
  const get=id=>document.getElementById(id);
  const FACTORS=[
    ['rent','Base rent','The largest cost. A lower rent usually means giving way on floor, view or a longer commitment.'],
    ['service','Service charge & after-hours air-con','A fixed monthly cost, usually charged on top of rent; ask for the rate and how after-hours use is billed.'],
    ['rentfree','Rent-free fit-out period','Rent-free time for fit-out; there is usually more room to negotiate with a long lease or a large area.'],
    ['term','Lease term & renewal option','A longer lease usually earns a better rent; secure a renewal option and a cap on rent increases at renewal.'],
    ['escalation','Annual rent increase','A fixed yearly increase changes the total cost of the lease considerably.'],
    ['deposit','Deposit & payment schedule','The months of deposit and monthly or quarterly payment affect your initial cash flow.'],
    ['floor','Floor & view','High floors and good views usually cost more; flexibility here helps lower the rent.'],
    ['location','Building grade & location','Building grade and location set the overall rent level.'],
    ['parking','Parking','Number of car and motorbike spaces, and monthly parking fees.'],
    ['fitout','Fit-out support & handover condition','A landlord contribution, or handover with ceiling, floor and air-con in place, reduces your investment.'],
    ['handover','Handover timing','The handover date and construction time must match your relocation plan.'],
    ['signage','Signage & branding','The right to place your logo in the lobby, on your floor or on the facade.']
  ];
  const LEVELS=[['must','Must have'],['prefer','Preferred'],['flex','Flexible']];
  const state={};

  function build(){
    const review=get('proposal-review');if(!review||get('negotiation-panel'))return !!review;
    const panel=document.createElement('section');panel.id='negotiation-panel';panel.className='negotiation-panel';
    panel.innerHTML=`<div class="nego-head"><div><span class="eyebrow">NEGOTIATION PRIORITIES · FOR THE BUILDING</span><h3>What matters most to you?</h3><p>Set a priority for the items that directly affect rent. Mazeasy uses this list to clarify your goals and to talk with the building.</p></div><span id="nego-count" class="source-pill">No items selected</span></div>
    <div class="nego-list">${FACTORS.map(([id,name,why])=>`<div class="nego-row" role="group" aria-labelledby="nego-${id}"><div><b id="nego-${id}">${name}</b><small>${why}</small></div><div class="nego-levels">${LEVELS.map(([lv,t])=>`<label><input type="radio" name="nego-${id}" value="${lv}"><span>${t}</span></label>`).join('')}</div></div>`).join('')}</div>`;
    const checklist=review.querySelector('.review-checklist');
    (checklist||review.querySelector('.stage-actions')).before(panel);
    panel.addEventListener('change',e=>{const m=e.target.name?.match(/^nego-(.+)$/);if(!m)return;state[m[1]]=e.target.value;count()});

    const actions=review.querySelector('.stage-actions');
    const send=document.createElement('button');send.id='review-send';send.type='button';send.className='outline';send.textContent='Send a request to Mazeasy';
    actions.querySelector('#review-download')?.before(send);
    send.onclick=sendRequest;
    return true;
  }
  function count(){const n=Object.keys(state).length;get('nego-count').textContent=n?`Selected: ${n}/${FACTORS.length} items`:'No items selected'}

  function grouped(){return LEVELS.map(([lv,t])=>[t,FACTORS.filter(([id])=>state[id]===lv).map(([,n])=>n)]).filter(([,a])=>a.length)}

  window.negotiationPrioritiesHTML=()=>{
    const g=grouped();if(!g.length)return '';
    const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    return `<h2>Negotiation priorities with the building</h2><table>${g.map(([t,a])=>`<tr><td>${esc(t)}</td><td>${a.map(esc).join(', ')}</td></tr>`).join('')}</table>`;
  };

  function sendRequest(){
    const cards=[...document.querySelectorAll('#review-cards>div')].map(d=>`${d.querySelector('span')?.textContent}: ${d.querySelector('strong')?.textContent}`);
    const g=grouped();
    const lines=[...cards,...(g.length?g.map(([t,a])=>`${t}: ${a.join(', ')}`):['Negotiation priorities: none selected'])];
    if(document.querySelector('.review-fit-warning'))lines.push('Note: the test-fit does not yet meet your needs');
    openLead({type:'van-phong',title:'Request office leasing advice.',lines,payload:{building:window.currentBuilding?.id,brief:window.leasingBrief||null,priorities:{...state}}});
  }

  const t=setInterval(()=>{if(build())clearInterval(t)},150);
  setTimeout(()=>clearInterval(t),10000);
})();
