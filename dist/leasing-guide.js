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
  const $ = id => document.getElementById(id);
  const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const total = stops.reduce((sum,s)=>sum+s.items.length,0);
  let building=null, records={};
  const context=()=>building?.name || 'Hướng dẫn chung';
  const key=()=> 'mazeasy-visit-v1-'+(building?.id || 'general');
  const checked=(stop,i)=>records[stop.id]?.done?.[i]===true;
  const note=stop=>records[stop.id]?.note || '';
  const count=()=>stops.reduce((n,s)=>n+s.items.filter((_,i)=>checked(s,i)).length,0);
  const disclaimer='Dấu tích ghi nhận những gì bạn đã xem. Các thông số kỹ thuật và điều kiện an toàn cần được xác minh riêng.';

  const button=document.createElement('button');
  button.type='button';
  button.className='guide-fab';
  button.innerHTML='<span aria-hidden="true">✳</span> Maze guide';
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-label','Maze guide · Hướng dẫn xem tòa nhà');
  document.body.append(button);
  const launch=document.createElement('section');
  launch.className='guide-intro';
  launch.innerHTML=`<div><span class="eyebrow">MAZE · OFFICE WALKTHROUGH</span>
    <h3>Vào tòa nhà, bạn cần để ý gì?</h3>
    <p>Đi thử một ngày làm việc, từ lúc gửi xe đến khi rời văn phòng sau giờ làm.</p></div>
    <button type="button" class="outline">Xem hướng dẫn <span aria-hidden="true">↗</span></button>`;
  document.querySelector('#flow-info>.intake-grid')?.after(launch);

  const dialog=document.createElement('dialog');
  dialog.id='leasing-guide';
  dialog.lang='vi';
  dialog.setAttribute('aria-labelledby','guide-title');
  dialog.innerHTML=`<div class="guide-head"><div>
    <div class="guide-kicker">MAZE <span aria-hidden="true">/</span> <span id="guide-context"></span></div>
    <h2 id="guide-title">Vào tòa nhà, bạn cần để ý gì?</h2>
    <p>Thử đi theo lộ trình của một nhân viên. Bạn có thể đánh dấu hoặc ghi chú ở bất kỳ mục nào.</p>
    </div><button type="button" class="guide-close" aria-label="Đóng hướng dẫn" autofocus>×</button></div>
    <div class="guide-stops"></div>
    <p class="guide-limit">${disclaimer}</p>
    <div class="guide-footer">
      <div><strong id="guide-count" role="status"></strong>
      <progress aria-label="Tiến độ xem tòa nhà" max="${total}" value="0"></progress>
      <small id="guide-storage"></small></div>
      <div class="guide-tools">
        <button type="button" class="guide-done">Đóng</button>
        <button type="button" class="guide-download">Tải checklist ↓</button>
      </div>
    </div>`;
  document.body.append(dialog);
  const review=$('proposal-review')?.querySelector('.review-checklist');
  const box=document.createElement('section');
  box.className='guide-proposal';
  box.id='guide-proposal';
  box.innerHTML='<h3>Maze · Ghi chú khảo sát tòa nhà</h3><p></p><button type="button" class="outline">Xem hướng dẫn và ghi chú ↗</button>';
  review?.before(box);

  const memory=new Map();
  let stored=true;
  function progress(){
    const n=count();
    $('guide-count').textContent='Đã xem '+n+'/'+total+' điểm';
    dialog.querySelector('progress').value=n;
    $('guide-storage').textContent=stored?'Tự lưu trong phiên này':'Chỉ giữ khi trang còn mở';
    box.querySelector('p').textContent=context()+' · '+$('guide-count').textContent;
  }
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
    $('guide-context').textContent=context();
    const list=dialog.querySelector('.guide-stops');
    list.replaceChildren();
    stops.forEach((stop,n)=>{
      const card=document.createElement('section');
      card.className='guide-stop';
      card.innerHTML=`<h3><span>${String(n+1).padStart(2,'0')}</span>${stop.name}</h3>`;
      stop.items.forEach((text,i)=>{
        const label=document.createElement('label'), input=document.createElement('input');
        input.type='checkbox';
        input.checked=checked(stop,i);
        input.onchange=()=>{
          const entry=records[stop.id]??={};
          (entry.done??=[])[i]=input.checked;
          save();
        };
        label.append(input,document.createTextNode(text));
        card.append(label);
      });
      const details=document.createElement('details');
      details.innerHTML='<summary>Ghi chú</summary><textarea rows="3" maxlength="600" placeholder="Điều bạn nhận thấy tại đây…"></textarea>';
      const area=details.querySelector('textarea');
      area.setAttribute('aria-label','Ghi chú · '+stop.name);
      area.value=note(stop);
      details.open=!!area.value;
      area.oninput=()=>{
        (records[stop.id]??={}).note=area.value;
        save();
      };
      card.append(details);
      list.append(card);
    });
    progress();
  }

  function reportHTML(){
    const rows=stops.map(stop=>{
      const items=stop.items.map((text,i)=>'<p>'+(checked(stop,i)?'☑':'☐')+' '+text+'</p>').join('');
      const notes=note(stop).trim();
      return '<article><h3>'+stop.name+'</h3>'+items+(notes?'<p style="white-space:pre-wrap;overflow-wrap:anywhere"><b>Ghi chú</b> · '+escape(notes)+'</p>':'')+'</article>';
    }).join('');
    return '<section lang="vi"><h2>Maze · '+escape(context())+'</h2><p>Đã xem '+count()+'/'+total+' điểm. '+disclaimer+'</p>'+rows+'</section>';
  }
  window.leasingGuideHTML=reportHTML;
  dialog.querySelector('.guide-download').onclick=()=>{
    const html=`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Mazeasy · Khảo sát tòa nhà</title>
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
    dialog.scrollTop=0;
  }
  for (const close of dialog.querySelectorAll('.guide-close,.guide-done')) close.onclick=()=>dialog.close();
  for(const launchButton of [button,launch.querySelector('button'),box.querySelector('button')]) launchButton.onclick=open;
  window.addEventListener('easylease-building-selected',()=>selectBuilding(window.currentBuilding));
  for(const id of ['office-sector','warehouse-sector','coworking-sector']) $(id)?.addEventListener('click',()=>selectBuilding(null));
  selectBuilding(null);
  if(new URLSearchParams(location.search).get('view')==='maze') open();
})();
