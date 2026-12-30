// Phần "Mazeasy data" trên trang Phân tích thị trường: biểu đồ so với báo cáo các hãng, chỉ số, danh sách, bảng nhập cho team.
window.OwnView=(host,{getSeg,team})=>{
  const O=window.OwnData,M=window.MARKET,esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const vn=n=>n.toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1}),k=n=>Math.round(n/1000).toLocaleString('en-US'),dmy=d=>enDate(d);
  let shared=[],warn=[],mine=O.local(),demo=false,edit=team(),msg='';
  // Khoảng giá gần nhất mà các hãng công bố cho đúng loại và hạng
  function band(r){
    if(r.area==='danang')return null; // báo cáo đang dùng chỉ có khoảng giá cho TP.HCM và phía Nam
    const s=M.segments.find(x=>x.id===r.segment),key=r.segment==='warehouse'?'r':r.grade==='A'?(r.area==='out'?'out':'a'):r.grade==='B'?'b':null;if(!key)return null;
    const v=s.firms.map(f=>{const k=[...M.quarters].reverse().find(q=>f.data[q]?.[key]!=null);return k?f.data[k][key]*M.fx:null}).filter(x=>x!=null);
    return v.length?{lo:Math.min(...v),hi:Math.max(...v),n:v.length}:null;
  }
  const stat=(n,big,text)=>`<div><strong>${big}</strong><span>${text}</span><small>${n} rows</small></div>`;
  function stats(rows){
    const cut=rows.filter(r=>r.ask&&r.deal).map(r=>(r.ask-r.deal)/r.ask*100),free=rows.filter(r=>r.free!=null).map(r=>r.free),cmp=rows.map(r=>[r,band(r)]).filter(x=>x[1]),low=cmp.filter(([r,b])=>O.allIn(r,r.deal!=null?'deal':'ask')<b.lo).length,out=[];
    if(cut.length>=3){const c=O.median(cut);out.push(stat(cut.length,`${vn(Math.abs(c))}%`,c>=0?'signed rent below asking rent':'signed rent above asking rent'))}
    if(free.length>=3)out.push(stat(free.length,`${vn(O.median(free)).replace('.0','')} months`,'rent-free, median'));
    if(cmp.length>=3)out.push(stat(cmp.length,`${low}/${cmp.length}`,'below the range published by the firms'));
    return out.length?`<div class="own-stats">${out.join('')}</div>`:'<p class="own-few">At least 3 rows of the same type are needed for a median. Showing individual rows for now.</p>';
  }
  function fresh(r){const d=O.days(r.date),t=d===0?'today':`${pl(d,'day')} ago`;if(r.status==='deal')return `<em class="press">Signed ${t}</em>`;return d>30?`<em class="form">Check again, ${t}</em>`:`<em>Confirmed ${t}</em>`}
  function chart(rows){
    const top=Math.max(...rows.flatMap(r=>[O.allIn(r,'ask'),O.allIn(r,'deal'),band(r)?.hi].filter(x=>x!=null))),step=rows[0].segment==='warehouse'?50000:400000,max=Math.ceil(top*1.05/step)*step,p=v=>v/max*100,ticks=Array.from({length:max/step+1},(_,i)=>i*step);
    return `<div class="market-legend"><span><i class="out"></i>Asking rent</span><span><i class="a"></i>Signed rent</span><span><i class="band"></i>Range published by the firms</span></div><figure class="own-chart"><figcaption>Rent incl. service charge (thousand ₫/m²/month)</figcaption>${rows.map(r=>{const b=band(r),A=O.allIn(r,'ask'),D=O.allIn(r,'deal'),e=O.effective(r);return `<div class="market-row"><div class="market-firm"><b>${esc(r.building)}</b><small>${[r.grade?`Grade ${r.grade}`:'Warehouse',r.area==='danang'?'Da Nang':r.segment==='office'&&r.area==='out'?'outside the CBD':'',r.size?`${r.size.toLocaleString('en-US')} m²`:''].filter(Boolean).join(', ')}</small></div><div class="market-plot">${ticks.map(t=>`<u style="left:${p(t)}%"></u>`).join('')}${b?`<span class="own-band" style="left:${p(b.lo)}%;width:${p(b.hi-b.lo)}%"></span>`:''}${A!=null?`<span class="market-dot out" style="left:${p(A)}%" role="img" aria-label="Asking rent ${k(A)}"><em>${k(A)}</em></span>`:''}${D!=null?`<span class="market-dot a" style="left:${p(D)}%" role="img" aria-label="Signed rent ${k(D)}"><em>${k(D)}</em></span>`:''}</div><div class="own-side">${fresh(r)}${e!=null&&r.free?`<small>Net effective ${k(e)} after ${r.free} rent-free months</small>`:''}${r.note?`<small>${esc(r.note)}</small>`:''}</div></div>`}).join('')}<div class="market-row market-axis" aria-hidden="true"><div></div><div class="market-plot">${ticks.map(t=>`<span style="left:${p(t)}%">${k(t)}</span>`).join('')}</div><div></div></div></figure>`;
  }
  const f=(name,label,attr='')=>`<label>${label}<input name="${name}" ${attr}></label>`,sel=(name,label,o)=>`<label>${label}<select name="${name}">${o.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`,money='inputmode="numeric" placeholder="1,200,000"',num='type="number" min="0" step="0.1" inputmode="decimal"';
  function form(){return `<div class="own-edit"><h3>Enter data (team only)</h3><p>Rows entered here are saved in this browser only. Do not record tenant names, and enter only figures you are allowed to share.</p><form novalidate><div class="own-fields">${sel('segment','Type',[['office','Office'],['warehouse','Warehouse']])}${f('building','Building','required list="own-buildings" autocomplete="off"')}${sel('grade','Grade',[['A','A'],['B','B'],['C','C']])}${sel('area','Area',[['center','CBD'],['out','Outside the CBD'],['danang','Da Nang']])}${f('size','Area (m²)',num)}${sel('status','Status',[['open','Vacant'],['deal','Signed']])}${f('ask','Asking rent (₫/m²/month)',money)}${f('deal','Signed rent (₫/m²/month)',money)}${f('fee','Service charge (₫/m²/month)',money)}${f('free','Rent-free months',num)}${f('term','Term (months)',num)}${f('date','Confirmation date',`type="date" max="${O.today()}" value="${O.today()}"`)}${f('note','Notes','maxlength="120"')}</div><datalist id="own-buildings">${(typeof BUILDINGS==='undefined'?[]:BUILDINGS).map(b=>`<option value="${esc(b.name)}">`).join('')}</datalist><div class="own-actions"><button type="submit" class="primary">Add row</button><button type="button" class="outline" data-own="export">Download CSV${mine.length?` (${mine.length} rows)`:' sample'}</button><label class="outline own-file">Import from CSV<input type="file" accept=".csv,text/csv"></label></div></form><p class="own-msg" role="status">${esc(msg)}</p>${mine.length?`<ul class="own-mine">${mine.map((r,i)=>`<li>${esc(r.building)}, ${r.deal!=null?`signed ${k(r.deal)}`:`asking ${k(r.ask)}`} thousand ₫/m², ${dmy(r.date)}<button type="button" data-del="${i}" aria-label="Delete row ${esc(r.building)}">Delete</button></li>`).join('')}</ul>`:''}</div>`}
  function render(){
    const seg=getSeg(),rows=(demo?O.demo():[...shared,...mine]).filter(r=>r.segment===seg.id).sort((a,b)=>b.date.localeCompare(a.date));
    host.hidden=!rows.length&&!edit&&!demo;
    host.innerHTML=`<div class="market-sub"><h2>Mazeasy data</h2>${edit?`<button type="button" class="outline" data-own="demo" aria-pressed="${demo}">${demo?'Hide sample':'View sample'}</button>`:''}</div>${demo?'<p class="own-demo">Showing a sample. Building names and figures are made up, not real data.</p>':''}${warn.length&&edit?`<p class="own-demo">${warn.map(esc).join(' ')}</p>`:''}${rows.length?chart(rows.slice(0,12))+stats(rows)+(rows.length>12?`<p class="own-few">The chart shows the 12 latest of ${rows.length} rows. The indicators use all rows.</p>`:''):`<p class="own-few">No ${seg.id==='office'?'office':'warehouse'} data from Mazeasy yet.</p>`}${edit?form():''}`;
  }
  host.addEventListener('submit',e=>{e.preventDefault();const v=O.clean(Object.fromEntries(new FormData(e.target)));
    if(v.error){host.querySelector('.own-msg').textContent=`Could not add: ${v.error}.`;return}
    mine=[v.row,...mine];demo=false;msg=O.save(mine)?`Added ${v.row.building}.`:'Added, but the browser does not allow saving. Download the CSV before you close this page.';render()});
  host.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.own==='demo'){demo=!demo;render()}
    if(b.dataset.own==='export'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([O.csv(mine)],{type:'text/csv;charset=utf-8'}));a.download='mazeasy-market-data.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
    if(b.dataset.del){const [r]=mine.splice(+b.dataset.del,1);O.save(mine);msg=`Deleted ${r.building}.`;render()}});
  host.addEventListener('change',async e=>{if(e.target.type!=='file'||!e.target.files[0])return;const p=O.parse(await e.target.files[0].text()),has=new Set(mine.map(r=>JSON.stringify(r))),add=p.rows.filter(r=>!has.has(JSON.stringify(r)));
    mine=[...add,...mine];O.save(mine);demo=false;msg=`Imported ${add.length} rows.${p.rows.length>add.length?` Skipped ${p.rows.length-add.length} duplicate rows.`:''}${p.errors.length?' Not imported: '+p.errors.slice(0,5).join('; ')+'.':''}`;render()});
  O.shared().then(r=>{shared=r.rows;warn=r.errors;render()});
  return {render,edit(on){edit=on;if(!on)demo=false;render()}};
};
