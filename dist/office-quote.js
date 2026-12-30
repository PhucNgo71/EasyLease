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
  function init() {
    const slot = document.createElement('section');
    slot.id = 'workspace-rent';
    document.querySelector('.workspace-grid').before(slot);
    const dialog = document.createElement('dialog');
    dialog.id = 'rent-dialog';
    dialog.setAttribute('aria-labelledby','rent-heading');
    dialog.innerHTML = `<div class="rent-head"><div><small>MAZEASY / OFFICE LEASING</small>
      <h2 id="rent-heading">Preliminary rental quote</h2></div>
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
    dialog.querySelector('.rent-head button').onclick = () => dialog.close();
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
  return {card, compact, quick, calculate, proposal, setWorkspace};
})();
