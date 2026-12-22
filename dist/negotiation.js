// Bước Proposal (văn phòng): khách xếp mức ưu tiên các hạng mục ảnh hưởng giá thuê,
// làm cơ sở để EasyLease đàm phán với tòa nhà. Gửi kèm yêu cầu tư vấn và đưa vào file proposal.
(()=>{
  const get=id=>document.getElementById(id);
  const FACTORS=[
    ['rent','Giá thuê cơ bản','Khoản lớn nhất. Muốn giá thấp hơn thường phải nhường ở tầng, view hoặc cam kết thuê dài hơn.'],
    ['service','Phí dịch vụ & điều hòa ngoài giờ','Chi phí cố định hằng tháng, thường tính riêng với giá thuê; cần hỏi rõ mức phí và cách tính ngoài giờ.'],
    ['rentfree','Miễn tiền thuê khi thi công','Thời gian miễn tiền thuê để fit-out; thường đàm phán được nhiều hơn khi thuê dài hạn hoặc diện tích lớn.'],
    ['term','Thời hạn thuê & quyền gia hạn','Thuê dài thường được giá tốt hơn; cần quyền gia hạn và trần tăng giá khi gia hạn.'],
    ['escalation','Mức tăng giá hằng năm','Mức tăng cố định mỗi năm làm tổng chi phí cả hợp đồng thay đổi đáng kể.'],
    ['deposit','Đặt cọc & kỳ thanh toán','Số tháng đặt cọc và thanh toán theo tháng/quý ảnh hưởng dòng tiền ban đầu.'],
    ['floor','Tầng & view','Tầng cao, view đẹp thường có giá cao hơn; linh hoạt ở mục này giúp giảm giá thuê.'],
    ['location','Hạng tòa nhà & vị trí','Hạng tòa và khu vực quyết định mặt bằng giá chung.'],
    ['parking','Chỗ đậu xe','Số chỗ ô tô/xe máy và phí gửi xe hằng tháng.'],
    ['fitout','Hỗ trợ fit-out & hiện trạng bàn giao','Chủ nhà hỗ trợ chi phí hoặc bàn giao sẵn trần, sàn, điều hòa giúp giảm ngân sách đầu tư.'],
    ['handover','Thời điểm bàn giao','Ngày nhận mặt bằng và thời gian thi công phải khớp kế hoạch chuyển văn phòng.'],
    ['signage','Biển hiệu & nhận diện','Quyền đặt logo ở sảnh, tầng hoặc mặt tiền tòa nhà.']
  ];
  const LEVELS=[['must','Bắt buộc'],['prefer','Ưu tiên'],['flex','Linh hoạt']];
  const state={};

  function build(){
    const review=get('proposal-review');if(!review||get('negotiation-panel'))return !!review;
    const panel=document.createElement('section');panel.id='negotiation-panel';panel.className='negotiation-panel';
    panel.innerHTML=`<div class="nego-head"><div><span class="eyebrow">ƯU TIÊN ĐÀM PHÁN · GỬI TÒA NHÀ</span><h3>Điều gì quan trọng nhất với bạn?</h3><p>Chọn mức ưu tiên cho các hạng mục ảnh hưởng trực tiếp đến giá thuê. EasyLease dùng danh sách này để làm rõ mục tiêu với bạn và trao đổi với tòa nhà.</p></div><span id="nego-count" class="source-pill">Chưa chọn hạng mục nào</span></div>
    <div class="nego-list">${FACTORS.map(([id,name,why])=>`<div class="nego-row" role="group" aria-labelledby="nego-${id}"><div><b id="nego-${id}">${name}</b><small>${why}</small></div><div class="nego-levels">${LEVELS.map(([lv,t])=>`<label><input type="radio" name="nego-${id}" value="${lv}"><span>${t}</span></label>`).join('')}</div></div>`).join('')}</div>`;
    const checklist=review.querySelector('.review-checklist');
    (checklist||review.querySelector('.stage-actions')).before(panel);
    panel.addEventListener('change',e=>{const m=e.target.name?.match(/^nego-(.+)$/);if(!m)return;state[m[1]]=e.target.value;count()});

    const actions=review.querySelector('.stage-actions');
    const send=document.createElement('button');send.id='review-send';send.type='button';send.className='outline';send.textContent='Gửi yêu cầu tư vấn cho EasyLease';
    actions.querySelector('#review-download')?.before(send);
    send.onclick=sendRequest;
    return true;
  }
  function count(){const n=Object.keys(state).length;get('nego-count').textContent=n?`Đã chọn ${n}/${FACTORS.length} hạng mục`:'Chưa chọn hạng mục nào'}

  function grouped(){return LEVELS.map(([lv,t])=>[t,FACTORS.filter(([id])=>state[id]===lv).map(([,n])=>n)]).filter(([,a])=>a.length)}

  window.negotiationPrioritiesHTML=()=>{
    const g=grouped();if(!g.length)return '';
    const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    return `<h2>Ưu tiên đàm phán với tòa nhà</h2><table>${g.map(([t,a])=>`<tr><td>${esc(t)}</td><td>${a.map(esc).join(', ')}</td></tr>`).join('')}</table>`;
  };

  function sendRequest(){
    const cards=[...document.querySelectorAll('#review-cards>div')].map(d=>`${d.querySelector('span')?.textContent}: ${d.querySelector('strong')?.textContent}`);
    const g=grouped();
    const lines=[...cards,...(g.length?g.map(([t,a])=>`${t}: ${a.join(', ')}`):['Ưu tiên đàm phán: chưa chọn'])];
    if(document.querySelector('.review-fit-warning'))lines.push('Lưu ý: test-fit chưa đáp ứng nhu cầu');
    openLead({type:'van-phong',title:'Gửi yêu cầu tư vấn thuê văn phòng.',lines,payload:{building:window.currentBuilding?.id,brief:window.leasingBrief||null,priorities:{...state}}});
  }

  const t=setInterval(()=>{if(build())clearInterval(t)},150);
  setTimeout(()=>clearInterval(t),10000);
})();
