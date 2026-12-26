// Thị trường văn phòng theo quý: biểu đồ trước, nhận xét và nguồn sau. Dữ liệu: market-data.js.
(()=>{
  const M=window.MARKET,host=document.getElementById('flow-info');if(!M||!host)return;
  const vn=(n,d=1)=>n.toLocaleString('vi-VN',{minimumFractionDigits:d,maximumFractionDigits:d});
  const SERIES=[['a','Hạng A'],['b','Hạng B'],['all','Mọi hạng']];
  const CHARTS=[
    {id:'rent',title:'Giá thuê (USD/m²/tháng)',max:60,step:20,keys:{a:'a',b:'b',all:'all',out:'out'},f:v=>vn(v)},
    {id:'vac',title:'Tỷ lệ trống (%)',max:20,step:5,keys:{va:'a',vb:'b',vall:'all'},f:v=>vn(v)+'%'}];
  const LABEL={a:'Hạng A',b:'Hạng B',all:'Mọi hạng',out:'Hạng A ngoài trung tâm'};
  let q='latest';
  const latest=(f,keys)=>[...M.quarters].reverse().find(k=>f.data[k]&&keys.some(x=>f.data[k][x]!=null));
  const link=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const box=document.createElement('section');box.className='market';box.setAttribute('aria-labelledby','market-title');
  box.innerHTML=`<div class="market-head"><h2 id="market-title">Thị trường văn phòng TP.HCM</h2><div class="market-q" role="group" aria-label="Chọn quý">${[['latest','Mới nhất'],...M.quarters.map(k=>[k,k])].map(([v,t])=>`<button type="button" data-q="${v}">${t}</button>`).join('')}</div></div>
  <div class="market-legend">${SERIES.map(([k,t])=>`<span><i class="${k}"></i>${t}</span>`).join('')}<span><i class="out"></i>Hạng A ngoài trung tâm</span></div>
  <div class="market-charts">${CHARTS.map(c=>`<figure data-chart="${c.id}"><figcaption>${c.title}</figcaption>${M.firms.map(f=>`<div class="market-row" data-firm="${f.id}"><div class="market-firm"><b>${f.name}</b><small></small></div><div class="market-plot">${Array.from({length:c.max/c.step+1},(_,i)=>`<u style="left:${i*c.step/c.max*100}%"></u>`).join('')}${Object.entries(c.keys).map(([k,s])=>`<span class="market-dot ${s}" data-k="${k}" tabindex="0" hidden><em></em></span>`).join('')}<p hidden></p></div></div>`).join('')}<div class="market-row market-axis" aria-hidden="true"><div></div><div class="market-plot">${Array.from({length:c.max/c.step+1},(_,i)=>`<span style="left:${i*c.step/c.max*100}%">${i*c.step}</span>`).join('')}</div></div></figure>`).join('')}</div>
  <ul class="market-read"><li><b>Giá hạng A khoảng 48–53 USD/m²</b> tùy hãng. CBRE ghi tăng 1,3% trong Q3, Cushman ghi giảm 1,5%, nên chưa có xu hướng chung.</li><li><b>Hạng A còn trống khoảng 10–18%</b>, hạng B khoảng 8–13%. Tòa nào trống nhiều thì có thêm cơ sở để xin miễn tiền thuê lúc fit-out.</li><li><b>Ra khỏi trung tâm rẻ gần một nửa:</b> JLL ghi 26,0 so với 50,3 USD/m² cho hạng A.</li></ul>
  <section class="market-diff" aria-labelledby="market-diff-title"><h3 id="market-diff-title">Điểm khác nhau giữa các hãng</h3>${M.diffs.map(d=>`<article><div class="market-diff-head"><span class="${d.kind}">${d.kind==='conflict'?'Trái nhau':'Khác cách tính'}</span><h4>${d.title}</h4></div><ul>${d.says.map(([f,t])=>`<li><b>${f}</b> ${t}</li>`).join('')}</ul><div><p>${d.why}</p><p><b>Nên làm:</b> ${d.use}</p></div></article>`).join('')}</section>
  <p class="market-dn"><b>Đà Nẵng · ${M.daNang.q}</b>${M.daNang.items.map(([v,t])=>`<span><strong>${v}</strong> ${t}</span>`).join('')}<small>Nguồn: ${M.daNang.sources.map(([t,u])=>link(u,t)).join('; ')}</small></p>
  <details><summary>Bảng số liệu, cách tính và nguồn</summary><div class="market-table" tabindex="0" role="region" aria-label="Bảng số liệu thị trường"><table><thead><tr><th>Hãng</th><th>Quý</th><th>Giá hạng A</th><th>Giá hạng B</th><th>Giá mọi hạng</th><th>Trống A</th><th>Trống B</th><th>Trống mọi hạng</th><th>Ghi chú</th></tr></thead><tbody>${M.firms.map(f=>M.quarters.filter(k=>f.data[k]).reverse().map(k=>{const d=f.data[k],c=(v,p='')=>`<td>${v==null?'–':vn(v)+p}</td>`;return `<tr><th scope="row">${link(d.url,f.name)}</th><td>${k}</td>${c(d.a)}${c(d.b)}${c(d.all)}${c(d.va,'%')}${c(d.vb,'%')}${c(d.vall,'%')}<td>${[d.note,d.calc].filter(Boolean).join('. ')}</td></tr>`}).join('')).join('')}</tbody></table></div><ul class="market-basis">${M.firms.map(f=>`<li><b>${f.name}:</b> ${f.basis}.</li>`).join('')}</ul><p class="helper">Mỗi hãng chọn tòa nhà và tính giá khác nhau, nên không cộng hay lấy trung bình giữa các hãng. VND đổi theo ${M.fx.toLocaleString('vi-VN')} ₫/USD. Tỷ lệ trống = 100% trừ công suất nếu hãng chỉ công bố công suất. Từ Q3, CBRE nâng ngưỡng xếp hạng B lên 10.000 m² sàn, nên giá hạng B không so được với quý trước. Xem ngày ${M.checked}. Đây là số bình quân, không phải giá chào của từng tòa.</p></details>`;
  host.append(box);
  function draw(){
    box.querySelectorAll('[data-q]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.q===q)));
    CHARTS.forEach(c=>M.firms.forEach(f=>{
      const row=box.querySelector(`[data-chart=${c.id}] [data-firm=${f.id}]`),keys=Object.keys(c.keys),k=q==='latest'?latest(f,keys):q,d=f.data[k]||{};
      let any=false;
      keys.forEach(x=>{const dot=row.querySelector(`[data-k=${x}]`),v=d[x];dot.hidden=v==null;if(v==null)return;any=true;
        dot.style.left=v/c.max*100+'%';dot.querySelector('em').textContent=c.f(v);
        const t=`${f.name} · ${k} · ${LABEL[c.keys[x]]}: ${c.f(v)}${c.id==='rent'?' USD/m²/tháng':''}`;dot.dataset.tip=t;dot.setAttribute('aria-label',t);dot.setAttribute('role','img');dot.classList.toggle('flip',v/c.max>.6)});
      const tag=f.tag[c.id],how=typeof tag==='string'?tag:tag[k]||tag['*'];row.querySelector('small').innerHTML=any?`${k}<br>${how}`:'';
      const p=row.querySelector('p');p.hidden=any;p.textContent='Chưa thấy số công khai';
    }));
  }
  box.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b){q=b.dataset.q;draw()}});
  draw();
})();
