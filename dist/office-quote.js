// The office quote uses the full sample area, independently of the test-fit core.
const OfficeQuote = (() => {
  const get = id => document.getElementById(id);
  const fmt = n => n.toLocaleString('en-US', {maximumFractionDigits:2});
  const dollars = n => '$' + fmt(n);
  const range = (pair, money=dollars) => pair[0] === pair[1] ? money(pair[0]) : pair.map(money).join('–');
  const rate = r => range([r.low, r.high]);
  const source = r => `<a href="${r.url}" target="_blank" rel="noopener noreferrer">${r.source} ↗</a>`;
  const fees = r => r.service === 'included' ? 'Service included' :
    r.service === 'pending' ? 'Service charge pending' : '+ ' + dollars(r.service) + ' service';
  const basis = r => r.average ? 'Reported average' : 'Asking rent';
  const note = b => OFFICE_NOTES[b.id] || '';
  const unknown = 'Ask the building for a rental quote.';
  const vatMode = new Map();
  const vatFor = b => vatMode.get(b.id) ?? 0;
  function calculate(r, area, vat = 0) {
    if (!r || !Number.isFinite(area) || area <= 0) return null;
    const cents = n => Math.round(n * 100);
    const base = [r.low, r.high].map(x => cents(x * area));
    const fee = typeof r.service === 'number' ? cents(r.service * area) : null;
    const before = base.map(x => x + (fee ?? 0));
    const tax = before.map(x => Math.round(x * vat / 100));
    const month = before.map((x,i) => x + tax[i]);
    const usd = pair => pair.map(x => x / 100);
    return {rent:usd(base), service:fee === null ? null : fee / 100,
      before:usd(before), tax:usd(tax), month:usd(month), year:usd(month.map(x=>x*12)),
      partial:r.service === 'pending'};
  }
  function card(b) {
    const r = OFFICE_RATES[b.id];
    if (!r) return '<div class="rent-rate">'+unknown+'</div>';
    return `<div class="rent-rate"><small>${basis(r)} · USD/m²/month</small>
      <strong>${rate(r)}</strong><span>${fees(r)} · ${r.average?'Check VAT':'Excl. VAT'}</span>
      <small>${source(r)} · ${OFFICE_REVIEWED}</small>
      ${note(b)?'<small>'+note(b)+'</small>':''}</div>`;
  }
  function compact(b,area) {
    const r = OFFICE_RATES[b.id], q = calculate(r,area);
    if (!q) return unknown;
    return `<span class="rent-month"><b>${range(q.before)} / mo</b><small>${q.partial?'Rent only':r.average?'Avg. incl. service':'Rent + service'} · ${r.average?'Check VAT':'Excl. VAT'}</small></span>`;
  }
  function quick(b,area,floor) {
    const r = OFFICE_RATES[b.id];
    if (!r) return unknown;
    return `<div class="rent-quick">${compact(b,area)}
      <button type="button" data-quote-area="${area}" data-quote-floor="${floor}">Quick quote ↗</button></div>`;
  }
  function breakdown(b,area,floor,vat,fx) {
    const r = OFFICE_RATES[b.id], q = calculate(r,area,vat);
    if (!q) return '<p>'+unknown+'</p>';
    const service = q.service === null ? (q.partial?'Pending · excluded':'Included') : dollars(q.service);
    const vatText = vat ? 'incl. assumed '+vat+'% VAT' : (r.average?'VAT unconfirmed':'excl. VAT');
    const rows = [
      [`${basis(r)} · ${fmt(area)} m² × ${rate(r)}`,range(q.rent)],
      [`Service charge${q.service!==null?' · '+dollars(r.service)+'/m²':''}`,service],
      ['Monthly subtotal',range(q.before)],
      [vat?'Assumed VAT · '+vat+'%':'VAT',vat?range(q.tax):'Not added'],
      [`Monthly ${q.partial?'rent only':'estimate'} · ${vatText}`,range(q.month)],
      ['12 months at the same rate',range(q.year)]
    ];
    const fxOK = Number.isFinite(fx) && fx >= 1000 && fx <= 100000;
    if (fxOK) rows.push(['Monthly · VND at '+fmt(fx)+' VND/USD',range(q.month,x=>fmt(Math.round(x*fx)))]);
    return `<section class="rent-breakdown">
      <h3>${b.name} · ${floor?'Floor '+floor+' · ':''}${fmt(area)} m²</h3>
      <p>${floor?'Sample floor':'Custom area'} · USD per month unless noted</p>
      <table><tbody>${rows.map(([k,v])=>`<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</tbody></table>
      ${q.partial?'<p class="rent-caution"><b>Partial estimate.</b> Service charge and any tax on it are excluded until confirmed.</p>':''}
      <p>${source(r)} · Checked ${OFFICE_REVIEWED}. ${note(b)}
      ${r.average?'The reported average includes service. Confirm VAT treatment before adding tax.':''}</p>
      <p>Planning estimate only. Confirm availability, chargeable area and terms with the landlord.
      Rates apply to the full area shown. VAT and exchange rates are assumptions.
      Excludes deposit, parking, utilities, overtime cooling, incentives and fit-out.</p>
    </section>`;
  }
  const fxValue = () => Number(get('cost-fx').value);
  const proposal = (b,area,floor,fx) => '<h2>Preliminary rental quote</h2>'+breakdown(b,area,floor,vatFor(b),fx);
  let chosen, popup;
  function updateWorkspace() {
    if (!chosen || chosen.b !== window.currentBuilding) return;
    const {b,area,floor} = chosen;
    const slot = get('workspace-rent'), r = OFFICE_RATES[b.id], vat = vatFor(b);
    if (!r) {slot.textContent=unknown;return;}
    const q = calculate(r,area,vat);
    slot.innerHTML = `<div><small>RENTAL ESTIMATE · ${fmt(area)} m²</small>
      <strong>${range(q.month)} / month</strong>
      <span>${q.partial?'Service pending':'Includes service'} · ${vat?'Incl. assumed '+vat+'% VAT':r.average?'VAT unconfirmed':'Excl. VAT'}</span></div>
      <div><small>12 MONTHS</small><strong>${range(q.year)}</strong><span>Fit-out separate</span></div>
      <button type="button" data-quote-area="${area}" data-quote-floor="${floor}">Quick quote ↗</button>`;
  }
  function setWorkspace(b,area,floor) {
    chosen = {b,area,floor};
    updateWorkspace();
  }
  // Shared with the standalone comparison. Never rank a partial price or
  // compare an asking range with a reported average as if they were alike.
  function comparison(buildings,area,vat,fx) {
    if (![2,3].includes(buildings.length) || new Set(buildings.map(b=>b.id)).size!==buildings.length ||
        !Number.isFinite(area) || area<1 || area>100000 || ![0,10].includes(vat)) return '';
    const cols = buildings.map(b=>{
      const r=OFFICE_RATES[b.id];
      return {b,r,q:calculate(r,area,vat)};
    });
    if (cols.some(c=>!c.q)) return '';
    const [first] = cols;
    const row = (label,show,cls='') => `<tr class="${cls}"><th scope="row">${label}</th>${cols.map((c,i)=>'<td>'+show(c,i)+'</td>').join('')}</tr>`;
    const gap = ({r,q},i) => {
      if (!i) return 'Reference';
      if (first.q.partial || q.partial || first.r.average || r.average) return 'Not comparable';
      const diff = Math.round(((q.month[0]+q.month[1])-(first.q.month[0]+first.q.month[1]))*50)/100;
      return diff===0 ? 'Same midpoint' : (diff<0?'−':'+')+dollars(Math.abs(diff));
    };
    const service = ({r,q})=>q.partial?'Pending · excluded':q.service===null?'Included':dollars(q.service)+' <small>('+dollars(r.service)+'/m²)</small>';
    const warning = cols.map(({b,q,r})=> {
      const info = [q.partial?'Rent only. Service charge and its VAT are missing.':'',r.average?'Reported average with service included. Confirm VAT treatment.':'',note(b)].filter(Boolean);
      return info.length ? '<p class="cmp-alert"><b>'+b.name+'</b> · '+info.join(' ')+'</p>' : '';
    }).join('');
    const showFX = Number.isFinite(fx)&&fx>=1000&&fx<=100000;
    return `<div class="cmp-sheet" style="--count:${cols.length}">
      <table>
      <caption>${fmt(area)} m² per building · USD · ${vat?'Assumed '+vat+'% VAT':'No VAT added'}</caption>
      <thead><tr><th scope="col">Office</th>${cols.map(({b,r,q},i)=>`<th scope="col"><small>${'ABC'[i]} · ${q.partial?'Rent only':basis(r)}</small>${b.name}</th>`).join('')}</tr></thead>
      <tbody>
      ${row('Rate / m² / month',({r})=>rate(r))}
      ${row('Monthly rent',({q})=>range(q.rent))}
      ${row('Monthly service',service)}
      ${row(vat?'Assumed VAT · '+vat+'%':'VAT',({q})=>vat?range(q.tax):'Not added')}
      ${row('Monthly estimate',({q})=>range(q.month)+(q.partial?'<small>Rent only</small>':''),'cmp-total')}
      ${row('12 months',({q})=>range(q.year))}
      ${row('Monthly midpoint vs A',gap,'cmp-gap')}
      ${showFX?row('Monthly · VND',({q})=>range(q.month,x=>fmt(Math.round(x*fx)))):''}
      ${row('Price source',({r})=>source(r))}
      </tbody></table>
      ${warning}
      <p>Midpoint differences use the average of each monthly range. A minus sign means lower than A. Differences are omitted for partial quotes and reported averages.</p>
      <p>Rates checked ${OFFICE_REVIEWED}. ${showFX?'Planning rate '+fmt(fx)+' VND/USD. ':''}12 months assumes unchanged rates. Confirm chargeable area, availability, VAT and final terms with each landlord. Excludes deposit, fit-out, incentives, parking, utilities and overtime cooling.</p>
    </div>`;
  }
  function initComparison() {
    const byId = new Map(BUILDINGS.filter(b=>OFFICE_RATES[b.id]).map(b=>[b.id,b]));
    const all = [...byId.values()];
    const group = DISTRICTS.filter(([id])=>id!=='all').map(([id,label])=>({
      label, options:all.filter(b=>b.district===id).sort((a,b)=>a.name.localeCompare(b.name))
    }));
    const dialog=document.createElement('dialog');
    dialog.id='compare-dialog';
    dialog.setAttribute('aria-labelledby','cmp-title');
    dialog.innerHTML = `<div class="rent-head"><div><small>MAZEASY / OFFICE LEASING</small>
      <h2 id="cmp-title">Compare quotes</h2></div><button type="button" aria-label="Close comparison">×</button></div>
      <div class="cmp-inputs">
        <label>Area per building (m²)<input id="cmp-size" type="number" min="1" max="100000" step="0.01" required></label>
        <label>VAT for all buildings<select id="cmp-vat"><option value="0">Do not add VAT</option><option value="10">Add 10% VAT</option></select></label>
        <button type="button" id="cmp-toggle">+ Add third building</button>
      </div>
      <div class="cmp-picks"></div>
      <div id="cmp-results" aria-live="polite"></div>
      <div class="cmp-actions"><span>Comparison only · Your floor and proposal stay unchanged.</span>
      <button id="cmp-save" type="button">Download comparison ↓</button></div>`;
    document.body.append(dialog);
    const size=get('cmp-size'), tax=get('cmp-vat'), toggle=get('cmp-toggle'), picks=dialog.querySelector('.cmp-picks');
    const result=get('cmp-results'), download=get('cmp-save');
    let selection=[], lastArea=320;
    function render() {
      const valid = size.validity.valid;
      const html = valid && comparison(selection.map(id=>byId.get(id)),size.valueAsNumber,Number(tax.value),fxValue());
      download.disabled=!html;
      result.innerHTML = html || '<p role="alert">Enter an area from 1 to 100,000 m² with up to two decimals.</p>';
      if (html) lastArea=size.valueAsNumber;
    }
    function syncOptions() {
      [...picks.querySelectorAll('select')].forEach((select,i)=>{
        for (const opt of select.options) opt.disabled=opt.value!==selection[i] && selection.includes(opt.value);
      });
      render();
    }
    function selectors() {
      picks.replaceChildren();
      selection.forEach((id,i)=>{
        const label=document.createElement('label');
        label.textContent=i===0?'A · Reference building':'Building '+'ABC'[i];
        const select=document.createElement('select');
        for (const {label,options} of group) {
          if (!options.length) continue;
          const optgroup=document.createElement('optgroup');
          optgroup.label=label;
          for (const b of options) optgroup.append(new Option(b.name,b.id));
          select.append(optgroup);
        }
        select.value=id;
        select.onchange=()=>{
          selection[i]=select.value;
          syncOptions();
        };
        label.append(select);
        picks.append(label);
      });
      toggle.textContent=selection.length===2?'+ Add third building':'− Remove building C';
      syncOptions();
    }
    function open(ids,area,vat) {
      selection=ids;
      size.value=area;
      tax.value=String(vat);
      selectors();
      dialog.showModal();
      dialog.scrollTop=0;
    }
    size.oninput=render;
    tax.onchange=render;
    toggle.onclick=()=>{
      if (selection.length===3) selection.pop();
      else {
        const a=byId.get(selection[0]);
        const available=all.filter(b=>!selection.includes(b.id));
        const next=available.find(b=>b.district===a.district) || available.find(b=>b.city===a.city) || available[0];
        selection.push(next.id);
      }
      selectors();
      if (selection.length===3) picks.querySelectorAll('select')[2].focus();
    };
    dialog.querySelector('.rent-head button').onclick=()=>dialog.close();
    const browse=get('show-all-buildings');
    const actions=document.createElement('div');
    actions.className='cmp-launch';
    browse.before(actions);
    const compare=document.createElement('button');
    compare.type='button';
    compare.textContent='Compare quotes';
    compare.className='cmp-open';
    actions.append(compare,browse);
    compare.onclick=()=>{
      const visible=[...get('building-cards').children].map(el=>el.dataset.building);
      const defaults=[...new Set([...visible,...byId.keys()])].slice(0,2);
      open(selection.length?selection:defaults,lastArea,Number(tax.value));
    };
    get('rent-compare').onclick=()=>{
      if (!get('rent-size').reportValidity()) return;
      const b=popup.b;
      const other=all.filter(x=>x.id!==b.id);
      const preferred=other.find(x=>x.district===b.district) || other.find(x=>x.city===b.city) || other[0];
      const ids=[...new Set([b.id,...selection,preferred.id])].slice(0,selection.length===3?3:2);
      open(ids,get('rent-size').valueAsNumber,Number(get('rent-vat').value));
    };
    download.onclick=()=>{
      if (!size.reportValidity() || download.disabled) return;
      const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
      <title>Mazeasy · Office comparison · ${fmt(size.valueAsNumber)} m²</title>
      <style>body{margin:36px auto;padding:0 20px;max-width:1120px;color:#122944;font:15px/1.45 Arial}button{float:right;padding:10px}b,a{color:#1658ce}table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}caption{text-align:left;padding-bottom:15px}th,td{text-align:left;padding:10px;border-bottom:1px solid #d6e0ee}thead th,.cmp-total{background:#eef4ff;color:#1452b8;font-weight:bold}thead small,td small{display:block}p{font-size:13px;color:#415774}.cmp-alert{color:#834616}@media screen{.cmp-sheet{overflow:auto}}@media print{body{margin:0;font-size:11px;padding:0}button{display:none}tr{break-inside:avoid}th,td{padding:7px}p{font-size:11px}}</style>
      <button onclick="window.print()">Print / Save PDF</button><b>mazeasy</b> · ${new Date().toLocaleDateString('en-GB')}
      <h1>Preliminary office comparison</h1>${result.innerHTML}</html>`;
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
      link.download='Mazeasy-Compare-'+selection.join('-')+'-'+size.valueAsNumber+'m2.html';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    };
  }
  function init() {
    const slot = document.createElement('section');
    slot.id = 'workspace-rent';
    document.querySelector('.workspace-grid').before(slot);
    const dialog = document.createElement('dialog');
    dialog.id = 'rent-dialog';
    dialog.setAttribute('aria-labelledby','rent-heading');
    dialog.innerHTML = `<div class="rent-head"><div><small>MAZEASY / OFFICE LEASING</small>
      <h2 id="rent-heading">Preliminary rental quote</h2></div>
      <button id="rent-compare" class="cmp-open" type="button">Compare quotes</button>
      <button type="button" aria-label="Close quote">×</button></div>
      <div class="rent-inputs"><label>Rental area (m²)<input id="rent-size" required type="number" min="1" max="100000" step="0.01"></label>
      <label>Rental VAT assumption<select id="rent-vat"><option value="0">Do not add VAT</option><option value="10">Add 10% VAT</option></select></label></div>
      <p>Custom area applies to this quote only. VAT choice applies to this building’s proposal.</p>
      <div id="rent-result" aria-live="polite"></div>
      <button type="button" id="rent-save" class="primary">Download quote (.html) ↓</button>
      <p>Open the downloaded file to print or save as PDF.</p>`;
    document.body.append(dialog);
    const size=get('rent-size'), vat=get('rent-vat'), result=get('rent-result'), save=get('rent-save');
    const refresh = () => {
      save.disabled = !size.validity.valid;
      if (save.disabled) {result.textContent='Enter an area from 1 to 100,000 m² with up to two decimals.';return;}
      const area = size.valueAsNumber;
      result.innerHTML = breakdown(popup.b,area,area===popup.area?popup.floor:null,Number(vat.value),fxValue());
    };
    size.oninput = refresh;
    vat.onchange = () => {
      vatMode.set(popup.b.id, Number(vat.value));
      refresh();
      updateWorkspace();
    };
    dialog.querySelector('[aria-label="Close quote"]').onclick = () => dialog.close();
    initComparison();
    document.addEventListener('click',e=>{
      const btn = e.target.closest('[data-quote-area]');
      if (!btn) return;
      popup = {b:window.currentBuilding, area:Number(btn.dataset.quoteArea), floor:Number(btn.dataset.quoteFloor)};
      size.value = popup.area;
      vat.value = String(vatFor(popup.b));
      refresh();
      dialog.showModal();
      dialog.scrollTop=0;
    });
    save.onclick = () => {
      if (!size.reportValidity()) return;
      const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mazeasy · ${popup.b.name} · Rental quote</title>
      <style>body{font:16px/1.6 Arial;color:#142e50;margin:5vw auto;padding:0 5vw;max-width:800px}h1{line-height:1.2}p{font-size:14px;color:#435773}a,b{color:#2055c8}table{border-collapse:collapse;width:100%}td{padding:12px 4px;border-bottom:1px solid #dae3ee}td:last-child{text-align:right;font-weight:bold}tr:nth-child(5){background:#eaf2ff}button{padding:10px 16px;float:right}@media print{button{display:none}}</style>
      <button onclick="window.print()">Print / Save PDF</button><b>mazeasy</b> · ${new Date().toLocaleDateString('en-GB')}
      <h1>Preliminary rental quote</h1><p>${popup.b.address}</p>${result.innerHTML}</html>`;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
      link.download = 'Mazeasy-'+popup.b.id+'-'+size.valueAsNumber+'m2-Rent.html';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    };
  }
  document.addEventListener('DOMContentLoaded',init);
  return {card, compact, quick, calculate, comparison, proposal, setWorkspace};
})();
