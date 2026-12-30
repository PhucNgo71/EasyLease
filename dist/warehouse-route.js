// Port distances published for the parks, not gate-specific truck itineraries.
const WarehouseRoute = (() => {
  const parks = [
    ['VSIP I',28,70,'vsip-binh-duong-3',16.2],
    ['VSIP II',48,90,'vsip-ii-binh-duong-2'],
    ['VSIP III',50,90,'vsip-iii-binh-duong-4']
  ];
  const ports = [
    ['Cát Lái','Cảng Tân Cảng Cát Lái, TP Hồ Chí Minh'],
    ['Cái Mép','Cảng Quốc tế Tân Cảng Cái Mép TCIT, Phú Mỹ'],
    ['Bình Dương','Cảng Bình Dương, Bình Thắng, Dĩ An']
  ];
  const checks = [
    ['Truck hours & permits','Ask the carrier to check truck restrictions and permits for both legs at your planned times.'],
    ['Bridge & axle limits','Compare laden weight and axle loads with every road and bridge limit.'],
    ['Overhead clearance','Measure loaded vehicle height and check bridges, cables and the gate canopy.'],
    ['Last mile & gate','Survey narrow turns, gate width, gradients and queues on the final approach.'],
    ['Yard & dock access','Request a turning-path drawing and a witnessed reversing trial for the selected trailer.'],
    ['Terminal & booking','Confirm the shipping line accepts this terminal, container type and cut-off time.']
  ];
  function nearest(distances) {
    const known=distances.filter(d=>Number.isFinite(d) && d>0);
    if (known.length<2) return null;
    const km=Math.min(...known);
    return {km,names:ports.filter((_,i)=>distances[i]===km).map(p=>p[0]).join(' / '),count:known.length};
  }
  function assessment(values) {
    const issues=checks.filter((_,i)=>values[i]==='blocked');
    const pending=checks.filter((_,i)=>!['ok','blocked'].includes(values[i]));
    const title=issues.length?'Access conflict · review before leasing':pending.length?'Truck access unverified':'All checks reported clear · confirm with carrier';
    return {title,issues,pending};
  }
  function init() {
    const el=id=>document.getElementById(id);
    const form=el('warehouse-form'), origin=el('wh-location');
    const panel=document.createElement('section');
    panel.className='wh-route';
    panel.innerHTML=`<span class="eyebrow">PORT CONNECTIONS · SOUTHERN VIETNAM</span>
      <h3>Which port is closest?</h3>
      <label>Warehouse origin<select id="wh-park">${parks.map(([name],i)=>`<option value="${i}">${name} · Bình Dương (example)</option>`).join('')}<option value="">Custom · use preferred area above</option></select></label>
      <div id="wh-near" aria-live="polite"></div>
      <div class="wh-ports">${ports.map(([name],i)=>`<div>
        <label>${name} · km<input type="number" min="0.1" max="5000" step="0.1" id="wh-km-${i}" placeholder="Add km"></label>
        <a id="wh-map-${i}" target="_blank" rel="noopener noreferrer" aria-label="Map to ${name}">Map route ↗</a></div>`).join('')}</div>
      <p id="wh-source"></p>
      <p>Use one-way distances. Google Maps shows driving directions only. Confirm the exact truck gate and approved route with your carrier.</p>
      <h3>Can a container truck get in?</h3>
      <div class="wh-pair"><label>Destination<select id="wh-port">${ports.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
      <label>Container<select id="wh-trailer"><option>20 ft</option><option selected>40 ft</option><option>40 ft high cube</option><option>45 ft</option></select></label></div>
      <div id="wh-advice" aria-live="polite"></div>
      <details><summary>Review the 6 access checks</summary>
        ${checks.map(([name,tip],i)=>`<label>${name}<select id="wh-check-${i}"><option value="unknown">To verify</option><option value="ok">Confirmed by user</option><option value="blocked">Conflict</option></select><small>${tip}</small></label>`).join('')}
      </details>`;
    form.querySelector('button[type=submit]').before(panel);
    const park=el('wh-park'), port=el('wh-port'), truck=el('wh-trailer');
    const inputs=ports.map((_,i)=>el('wh-km-'+i)), answers=checks.map((_,i)=>el('wh-check-'+i));
    const selected=()=>park.value===''?null:parks[Number(park.value)];
    const chart=document.createElement('aside');
    chart.className='wh-chart';
    el('warehouse-intake').querySelector('.intake-intro').append(chart);
    const prompts=[
      'Check which gate connects to QL13 or ĐT743 and whether trucks can use it at your shift time.',
      'Confirm the freight exit from VSIP II. Ask the carrier for both peak and off-peak travel times.',
      'Ask which sections of the Ring Road 4 corridor and Mỹ Phước – Tân Vạn connection are open to your truck.'
    ];
    function render() {
      const ref=selected(), place=origin.value.trim();
      const distances=inputs.map(input=>input.validity.valid?input.valueAsNumber:NaN);
      const match=place && nearest(distances);
      el('wh-near').textContent=!place?'Enter a warehouse address above.':match?
        match.names+' · ~'+match.km+' km · shortest truck leg of '+match.count+' compared':
        'Add distances for at least two ports to compare.';
      const scale=Math.max(1,...distances.filter(Number.isFinite));
      const bars=ports.map(([name],i)=>{
        const km=distances[i], known=Number.isFinite(km);
        return `<div><span>${name}</span><b>${known?km+' km':'Pending'}</b></div>
          <div class="wh-track"><i style="width:${known?100*km/scale:0}%"></i></div>`;
      }).join('');
      chart.innerHTML=`<small>ONE-WAY DISTANCES</small><h3>${ref?ref[0]+' · Bình Dương':'Custom origin'}</h3>
        ${bars}<p>${ref?prompts[park.value]:'Check both the outbound route and the return leg with your carrier.'}</p>
        <a href="#warehouse-access">Review port access ↓</a>`;
      inputs.forEach((input,i)=>{
        const link=el('wh-map-'+i);
        link.hidden=!place;
        if (place) link.href='https://www.google.com/maps/dir/?api=1&travelmode=driving&origin='+encodeURIComponent(place)+'&destination='+encodeURIComponent(ports[i][1]+', Việt Nam');
        else link.removeAttribute('href');
      });
      el('wh-source').innerHTML=ref?`<a href="https://www.vsip.com.vn/du-an/${ref[3]}/" target="_blank" rel="noopener noreferrer">${ref[0]} distances ↗</a> · Cát Lái ${ref[1]} km, Cái Mép ${ref[2]} km. Park estimates only. Edited distances are yours.`:'Enter distances from the same warehouse gate using carrier data.';
      if (ref?.[4]) el('wh-source').innerHTML+=' <a href="https://jobsgo.vn/viec-lam-khu-cong-nghiep-vsip-i.html" target="_blank" rel="noopener noreferrer">Bình Dương · 16.2 km ↗</a> (JobsGO estimate via Mỹ Phước – Tân Vạn, verify with carrier).';
      el('wh-source').innerHTML+=' <a href="https://www.vpa.org.vn/binh-duong-port/" target="_blank" rel="noopener noreferrer">Bình Dương Port ↗</a> serves barges. Check transfer costs and sailing times before comparing it with a direct port delivery.';
      const {title,issues,pending}=assessment(answers.map(a=>a.value));
      const tip=issues[0]?.[1] || pending[0]?.[1] || 'Reconfirm the route and gate slot before dispatch.';
      const advice=el('wh-advice');
      advice.dataset.blocked=String(issues.length>0);
      advice.innerHTML=`<strong>${title}</strong><p>${ports[port.value][0]} · ${truck.value} · ${issues.length} conflict${issues.length===1?'':'s'} · ${pending.length} open</p><p>${tip}</p>`;
    }
    function clearChecks() {answers.forEach(a=>a.value='unknown');}
    function resetOrigin() {
      const ref=selected();
      if (ref) origin.value='KCN '+ref[0]+', Bình Dương, Việt Nam';
      inputs.forEach((input,i)=>input.value=ref?(i<2?ref[i+1]:ref[4]??''):'');
      port.value=ref?.[4]?'2':'0';
      clearChecks();
      render();
    }
    panel.id='warehouse-access';
    if (origin.value.trim()) park.value='';
    if (new URLSearchParams(location.search).get('view')==='warehouse') {
      el('warehouse-sector').click();
      requestAnimationFrame(()=>panel.scrollIntoView({block:'start',behavior:'instant'}));
    }
    resetOrigin();
    form.addEventListener('input',e=>{
      el('warehouse-result').hidden=true;
      if (e.target===origin) {
        park.value='';
        resetOrigin();
      } else if (e.target===park) {
        if (!selected()) {origin.value='';origin.focus();}
        resetOrigin();
      } else if (panel.contains(e.target)) {
        if ([port,truck,inputs[port.value]].includes(e.target)) clearChecks();
        render();
      }
    });
    form.addEventListener('submit',()=>{
      const report=document.createElement('section');
      report.className='wh-report';
      const title=document.createElement('h3');
      title.textContent='Port access · '+truck.value+' to '+ports[port.value][0];
      report.append(title,el('wh-near').cloneNode(true));
      inputs.forEach((input,i)=>{
        const line=document.createElement('p');
        line.textContent=ports[i][0]+' · '+(input.value?input.value+' km':'Distance pending')+' · ';
        line.append(el('wh-map-'+i).cloneNode(true));
        report.append(line);
      });
      report.append(el('wh-source').cloneNode(true),chart.querySelector('p').cloneNode(true),el('wh-advice').cloneNode(true));
      answers.forEach((answer,i)=>{
        const line=document.createElement('p');
        line.textContent=checks[i][0]+' — '+answer.selectedOptions[0].textContent+(answer.value==='ok'?'':'. '+checks[i][1]);
        report.append(line);
      });
      const caution=document.createElement('p');
      caution.textContent='Map links show general driving directions. Confirm gate, truck route, permitted hours and booking with your carrier.';
      report.append(caution);
      report.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));
      el('warehouse-summary').append(report);
    });
  }
  document.addEventListener('DOMContentLoaded',init);
  return {nearest,assessment};
})();
