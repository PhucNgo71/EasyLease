// Maze is a self-guided office visit. Keep observations local to each building.
(() => {
  'use strict';
  const stops = [
    {id:'arrival', name:'Đường vào tòa nhà', items:[
      'Đi thử vào giờ nhân viên đến làm. Để ý đoạn phải quay đầu, chỗ ùn xe và điểm đón trả.',
      'Đi bộ từ trạm xe hoặc điểm xuống xe đến sảnh. Xem lối đi có mái che và đường dốc không.'
    ]},
    {id:'parking', name:'Bãi xe', items:[
      'Bấm giờ từ lúc xếp hàng vào hầm đến khi tới sảnh thang máy.',
      'Tìm chỗ gửi xe cho khách và bãi thay thế khi hầm đầy. Ghi lại phí gửi xe và giờ đóng cửa.'
    ]},
    {id:'lobby', name:'Sảnh và thang máy', items:[
      'Thử đăng ký như một khách đến gặp đội dự án. Để ý thủ tục nhận thẻ và cách tìm đúng tầng.',
      'Đếm số lượt thang phải chờ vào giờ cao điểm. Đi tiếp từ thang máy đến cửa văn phòng.'
    ]},
    {id:'floor', name:'Không gian làm việc', items:[
      'Đứng gần cửa kính và khu vực giữa sàn. Để ý độ chói trên màn hình, nhiệt độ và tiếng ồn.',
      'Đi thử từ chỗ ngồi đến phòng họp và khu vệ sinh. Xem lối đi còn thoáng khi bố trí đủ bàn.'
    ]},
    {id:'network', name:'Internet và điện dự phòng', items:[
      'Nhờ kỹ thuật chỉ điểm cáp quang vào tầng và xác nhận đường truyền dự phòng có đi tuyến riêng.',
      'Xem vị trí đặt tủ mạng. Đối chiếu các ổ cắm và thiết bị được cấp điện dự phòng khi mất điện.'
    ]},
    {id:'exit', name:'Lối thoát hiểm và PCCC', items:[
      'Từ khu bàn làm việc và phòng họp, nhìn theo biển chỉ dẫn đến cửa thang thoát hiểm. Ghi lại chỗ khó thấy hoặc bị chắn.',
      'Đối chiếu sơ đồ thoát nạn trên tầng với vị trí dự kiến đặt vách ngăn. Nhờ kỹ thuật xem lại những điểm chưa rõ.'
    ]},
    {id:'lunch', name:'Giờ nghỉ trưa', items:[
      'Thử đi từ bàn làm việc đến quán ăn vào buổi trưa. Tính cả lúc chờ thang, gọi món và quay lại.',
      'Tìm chỗ nhận đồ giao, hâm nóng thức ăn và ngồi ăn cùng đồng nghiệp.'
    ]},
    {id:'afterhours', name:'Khi làm việc muộn', items:[
      'Đi thử lối ra sau giờ hành chính. Xác nhận thẻ còn dùng được ở sảnh, thang máy và hầm xe.',
      'Xem lịch chạy điều hòa và phí ngoài giờ. Với phòng máy, kiểm tra khả năng làm mát riêng khi hệ thống chung tắt.'
    ]}
  ];
  const english = [
    ['Getting there','Try the commute at your usual start time. Look for queues, U-turns and drop-off points.','Walk from the nearest stop to reception. Check for shelter and step-free access.'],
    ['Parking','Time the trip from the entrance queue to the lift lobby.','Locate visitor spaces and overflow parking. Note fees and closing times.'],
    ['Reception & lifts','Register as a visitor and follow the signs to the right floor.','Count how many lifts go by before you can board at peak time. Walk from the lift to the office.'],
    ['The workspace','Compare glare, temperature and noise by the windows and at the centre of the floor.','Walk from the desks to meeting rooms and toilets. Allow for aisles when all desks are occupied.'],
    ['Connectivity & backup power','Ask the engineer to show you the fibre entry point. Check whether the backup line takes a separate route.','Locate the network rack and check which sockets and devices have backup power.'],
    ['Fire safety & exits','Follow exit signs from the desks and meeting rooms to the escape stairs. Note anything obscured or blocked.','Compare the evacuation plan with the proposed partitions. Flag concerns for technical review.'],
    ['Lunch break','Walk to a lunch spot at noon. Include lift queues, ordering and the trip back.','Find the delivery point, pantry and shared seating.'],
    ['After hours','Try the route out after business hours. Confirm badge access to the lobby, lifts and car park.','Check cooling hours and overtime fees. Confirm independent cooling for server rooms when building systems shut down.']
  ];
  const paths = [
    'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2Zm5 13V8h3a3 3 0 1 1 0 6h-3',
    'M4 21V8h16v13M2 21h20M12 8v13M7 5l2-2 2 2m2-2 2 2 2-2',
    'M3 4h18v12H3zM12 16v4m-5 0h10',
    'M2 8q10-9 20 0M5 12q7-6.5 14 0M8.5 16q3.5-3.5 7 0M12 20h.01',
    'M14 8V3H4v18h10v-5m-4-4h12m-4-4 4 4-4 4',
    'M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 9h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2',
    'M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z'
  ];
  const icon=d=>`<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  let en=false, filter='all';
  try { en=sessionStorage.getItem('maze-visit-language')==='en'; } catch {}
  const tr=(vi,eng)=>en?eng:vi;
  const translated=()=>stops.map((s,i)=>en?{id:s.id,name:english[i][0],items:english[i].slice(1)}:s);
  const $ = id => document.getElementById(id);
  const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const total = stops.reduce((sum,s)=>sum+s.items.length,0);
  let building=null, records={};
  const context=()=>building?.name || tr('Hướng dẫn chung','General guide');
  const key=()=> 'mazeasy-visit-v1-'+(building?.id || 'general');
  const checked=(stop,i)=>records[stop.id]?.done?.[i]===true;
  const note=stop=>records[stop.id]?.note || '';
  const count=()=>stops.reduce((n,s)=>n+s.items.filter((_,i)=>checked(s,i)).length,0);
  const disclaimer=()=>tr('Dấu tích ghi nhận những gì bạn đã xem. Các thông số kỹ thuật và điều kiện an toàn cần được xác minh riêng.','Checkmarks record your observations. Technical specifications and safety conditions require separate verification.');

  const button=document.createElement('button');
  button.type='button';
  button.className='guide-fab';
  button.innerHTML='<span aria-hidden="true">✳</span> Maze Guide';
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-label','Maze Guide · Hướng dẫn xem tòa nhà');
  document.body.append(button);
  const launch=document.createElement('section');
  launch.className='guide-intro';
  launch.innerHTML=`<div><span class="eyebrow">MAZE GUIDE &nbsp; / &nbsp; EN + VI</span>
    <h3>What to look for on an office tour</h3>
    <p>Take a 16-point checklist on your visit, from the morning commute to after-hours cooling.</p></div>
    <button type="button" class="outline">Open Maze Guide <span aria-hidden="true">↗</span></button>`;
  document.querySelector('#flow-info>.intake-grid')?.after(launch);

  const dialog=document.createElement('dialog');
  dialog.id='leasing-guide';
  dialog.lang='vi';
  dialog.setAttribute('aria-labelledby','guide-title');
  dialog.innerHTML=`<div class="guide-view">
    <div class="guide-cover">
      <div class="guide-brand"><svg width="25" height="25" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21V8h14v13M9 8v13" fill="none" stroke="currentColor" stroke-width="3.2"/><path fill="#73b1ff" d="M18 1h5v5h-5Z"/></svg> Maze Guide</div>
      <h2 id="guide-title"></h2>
      <p id="guide-lead"></p>
      <span id="guide-context"></span>
    </div>
    <div class="guide-tools">
      <div class="guide-language" role="group" aria-label="Language">
        <button type="button" lang="vi" aria-label="Tiếng Việt">VI</button>
        <button type="button" lang="en" aria-label="English">EN</button>
      </div>
      <button type="button" class="guide-close" autofocus>${icon('M6 6l12 12M6 18 18 6')}</button>
    </div>
    <div class="guide-status">
      <div class="guide-meter"><strong id="guide-count" role="status"></strong>
        <progress max="${total}" value="0"></progress><small id="guide-storage"></small></div>
      <button type="button" class="guide-download"></button>
    </div>
    <div class="guide-filters" role="group">
      <button type="button" data-filter="all"></button>
      <button type="button" data-filter="todo"></button>
      <button type="button" data-filter="notes"></button>
    </div>
    <div class="guide-scroll" tabindex="0">
      <div class="guide-stops"></div><div class="guide-empty" hidden></div>
      <p class="guide-limit"></p>
    </div></div>`;
  document.body.append(dialog);
  const one=selector=>dialog.querySelector(selector);
  const all=selector=>dialog.querySelectorAll(selector);
  const review=$('proposal-review')?.querySelector('.review-checklist');
  const box=document.createElement('section');
  box.className='guide-proposal';
  box.id='guide-proposal';
  box.innerHTML='<h3>Maze Guide</h3><p></p><button type="button" class="outline">Open visit notes ↗</button>';
  review?.before(box);
  const memory=new Map();
  let stored=true;
  function progress(){
    const n=count();
    $('guide-count').textContent=tr('Đã xem '+n+' / '+total+' điểm',n+' of '+total+' checked');
    one('progress').value=n;
    $('guide-storage').textContent=stored?tr('Tự lưu trong phiên này','Saved for this session'):tr('Chỉ giữ khi trang còn mở','Saved until you leave this page');
    box.querySelector('p').textContent=context()+' · '+$('guide-count').textContent;
    const labels={all:tr('Tất cả','All'),todo:tr('Chưa xem','To check'),notes:tr('Ghi chú','Notes')};
    const numbers={all:total,todo:total-n,notes:stops.filter(s=>note(s).trim()).length};
    all('[data-filter]').forEach(b=>{
      const id=b.dataset.filter;
      b.innerHTML=labels[id]+' <span>'+numbers[id]+'</span>';
      b.setAttribute('aria-pressed',String(id===filter));
    });
  }
  function applyFilters(){
    let visible=0;
    all('.guide-stop').forEach((card,i)=>{
      const s=stops[i];
      const pending=s.items.some((_,j)=>!checked(s,j));
      card.hidden=filter==='todo'?!pending:filter==='notes'&&!note(s).trim();
      if(!card.hidden)visible++;
      card.querySelectorAll('label').forEach((l,j)=>l.hidden=filter==='todo'&&checked(s,j));
    });
    one('.guide-empty').hidden=visible!==0;
    one('.guide-empty').textContent=filter==='notes'?
      tr('Chọn “Tất cả” rồi nhấn biểu tượng bút để thêm ghi chú cho từng khu vực.','Choose All and use the pencil beside a section to add a note.'):
      tr('Bạn đã xem đủ 16 điểm. Tải checklist để giữ lại ghi chú.','All 16 points checked. Download the checklist to keep your notes.');
    progress();
  }
  function setFilter(id){
    filter=id;
    if(id==='notes') all('.guide-stop').forEach((card,i)=>{
      if(!note(stops[i]).trim()) return;
      card.querySelector('textarea').hidden=false;
      card.querySelector('.guide-pen').setAttribute('aria-expanded','true');
    });
    applyFilters();
    one('.guide-scroll').scrollTop=0;
  }
  all('[data-filter]').forEach(b=>b.onclick=()=>setFilter(b.dataset.filter));
  function save(){
    memory.set(key(),records);
    try { sessionStorage.setItem(key(),JSON.stringify(records));stored=true; }
    catch { stored=false; }
    progress();
  }
  function selectBuilding(b){
    building=b;
    stored=true;
    try { records=memory.get(key()) || JSON.parse(sessionStorage.getItem(key())) || {}; }
    catch { records=memory.get(key()) || {};stored=false; }
    filter='all';
    render();
  }
  function render(){
    dialog.lang=tr('vi','en');
    $('guide-title').innerHTML=tr('Khảo sát <br>văn phòng','Office <br>walkthrough');
    $('guide-lead').textContent=tr('Khi vào tòa nhà, bạn cần để ý gì? Đi thử một ngày làm việc từ bãi xe đến văn phòng.','Follow a day at the office, from the morning commute to the last lift home.');
    $('guide-context').innerHTML=icon(paths[0])+' '+escape(context());
    one('progress').setAttribute('aria-label',tr('Tiến độ khảo sát','Visit progress'));
    one('.guide-limit').textContent=disclaimer();
    one('.guide-close').setAttribute('aria-label',tr('Đóng hướng dẫn','Close guide'));
    one('.guide-filters').setAttribute('aria-label',tr('Lọc checklist','Filter checklist'));
    one('.guide-download').innerHTML=icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')+tr('Tải checklist','Download checklist');
    all('.guide-language button').forEach(b=>b.setAttribute('aria-pressed',String(dialog.lang===b.lang)));
    const list=one('.guide-stops');
    list.replaceChildren();
    translated().forEach((stop,n)=>{
      const card=document.createElement('section');
      card.className='guide-stop';
      card.innerHTML=`<div class="guide-row">
        <span class="guide-symbol">${icon(paths[n])}</span>
        <h3>${stop.name}</h3>
        <button type="button" class="guide-pen" aria-controls="visit-note-${n}">${icon('M15 5l4 4m-16 12 5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16z')}</button>
      </div>`;
      stop.items.forEach((text,i)=>{
        const label=document.createElement('label'), input=document.createElement('input');
        input.type='checkbox';
        input.checked=checked(stop,i);
        input.onchange=()=>{
          const entry=records[stop.id]??={};
          (entry.done??=[])[i]=input.checked;
          save();
          if(filter==='todo') applyFilters();
        };
        label.append(input,document.createTextNode(text));
        card.append(label);
      });
      const pen=card.querySelector('button');
      const area=document.createElement('textarea');
      const label=tr('Ghi chú','Notes')+' · '+stop.name;
      pen.title=label;
      pen.setAttribute('aria-label',label);
      area.setAttribute('aria-label',label);
      area.id='visit-note-'+n;
      area.rows=3;
      area.maxLength=600;
      area.placeholder=tr('Ghi lại điều bạn nhận thấy…','What stood out during your visit?');
      area.value=note(stop);
      function toggleNote(show){
        area.hidden=!show;
        pen.setAttribute('aria-expanded',String(show));
      }
      toggleNote(!!area.value);
      pen.classList.toggle('has-note',!!area.value.trim());
      pen.onclick=()=>{
        toggleNote(area.hidden);
        if(!area.hidden)area.focus();
        else if(filter==='notes'&&!area.value.trim())applyFilters();
      };
      area.oninput=()=>{
        (records[stop.id]??={}).note=area.value;
        pen.classList.toggle('has-note',!!area.value.trim());
        save();
      };
      card.append(area);
      list.append(card);
    });
    setFilter(filter);
  }
  all('.guide-language button').forEach(b=>b.onclick=()=>{
    if(dialog.lang===b.lang)return;
    en=b.lang==='en';
    try {sessionStorage.setItem('maze-visit-language',b.lang);} catch {}
    render();
  });

  function reportHTML(){
    const rows=translated().map(stop=>{
      const items=stop.items.map((text,i)=>'<p>'+(checked(stop,i)?'☑':'☐')+' '+text+'</p>').join('');
      const notes=note(stop).trim();
      return '<article><h3>'+stop.name+'</h3>'+items+(notes?'<p style="white-space:pre-wrap;overflow-wrap:anywhere"><b>'+tr('Ghi chú','Notes')+'</b> · '+escape(notes)+'</p>':'')+'</article>';
    }).join('');
    return '<section lang="'+dialog.lang+'"><h2>Maze Guide · '+escape(context())+'</h2><p>'+escape($('guide-count').textContent)+'. '+disclaimer()+'</p>'+rows+'</section>';
  }
  window.leasingGuideHTML=reportHTML;
  dialog.querySelector('.guide-download').onclick=()=>{
    const html=`<!doctype html><html lang="${dialog.lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Mazeasy · Maze Guide</title>
      <style>body{font:15px/1.55 Arial;color:#173456;max-width:800px;margin:32px auto;padding:0 18px}article{border-top:1px solid #d8e3f2;break-inside:avoid}h3{color:#164fc2}p{margin:10px 0}</style>
      ${reportHTML()}</html>`;
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
    a.download='Mazeasy-Visit-'+(building?.id||'Guide')+'.html';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  function open(){
    if (!dialog.open) dialog.showModal();
    setFilter('all');
  }
  one('.guide-close').onclick=()=>dialog.close();
  for(const launchButton of [button,launch.querySelector('button'),box.querySelector('button')]) launchButton.onclick=open;
  window.addEventListener('easylease-building-selected',()=>selectBuilding(window.currentBuilding));
  for(const id of ['office-sector','warehouse-sector','coworking-sector']) $(id)?.addEventListener('click',()=>selectBuilding(null));
  selectBuilding(null);
  if(new URLSearchParams(location.search).get('view')==='maze') open();
})();
