const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const ctx = {window:{}, document:{addEventListener(){}}};
const src = ['buildings','office-rates','office-quote']
  .map(file => fs.readFileSync(path.join(__dirname,'..','dist',file+'.js'),'utf8')).join('\n');
vm.runInNewContext(src+'\nthis.api = {BUILDINGS, OFFICE_RATES, OfficeQuote}',ctx);
const {BUILDINGS, OFFICE_RATES:rates, OfficeQuote:quote} = ctx.api;
assert.equal(BUILDINGS.length,Object.keys(rates).length);
let cases=0;
for (const b of BUILDINGS) {
  const r = rates[b.id];
  assert.ok(r && r.low>0 && r.high>=r.low && r.source,b.id);
  assert.ok(r.source==='Market reference' ? !r.url : r.url.startsWith('https://'),b.id);
  assert.doesNotMatch(JSON.stringify(r),/maison\s*office/i);
  for (const html of [quote.card(b),quote.proposal(b,320,0,26000)]) {
    assert.ok(html.includes(r.source));
    assert.equal(html.includes('<a href='),Boolean(r.url));
    assert.doesNotMatch(html,/maison\s*office|undefined/i);
  }
  assert.ok(['pending','included'].includes(r.service) || (Number.isFinite(r.service) && r.service>=0), b.id);
  for (const {area} of b.units) {
    assert.ok(area>=100 && area<=5000,b.id+' sample area '+area);
    for (const vat of [0,10]) {
      const result = quote.calculate(r,area,vat);
      assert.equal(result.partial,r.service==='pending');
      for (const [i,base] of [r.low,r.high].entries()) {
        const fee=Number.isFinite(r.service)?r.service:0;
        assert.ok(Math.abs(result.month[i]-area*(base+fee)*(1+vat/100))<.011,b.id);
        assert.ok(Math.abs(result.month[i]*12-result.year[i])<.001,b.id);
      }
      cases++;
    }
  }
}
for (const [id,expected] of [['dn-viettel',1285],['dn-crystal',1600],['dn-indochina',665]]) {
  assert.equal(BUILDINGS.find(b=>b.id===id).units[2].area,expected);
}
assert.equal(quote.calculate(rates.hallmark,320).month[0],17440);
assert.equal(quote.calculate(rates.hallmark,320,10).year[1],247104);
assert.equal(quote.calculate(rates['dn-indochina'],300).month[0],6600);
assert.equal(quote.calculate(rates['dn-viettel'],300).service,null);
assert.equal(quote.calculate(rates.hallmark,0),null);
console.log('Passed', cases, 'quote scenarios for', BUILDINGS.length, 'buildings');

const compare = (ids,area=320,vat=0) => quote.comparison(
  ids.map(id=>BUILDINGS.find(b=>b.id===id)),area,vat,26000);
const pair=['hallmark','mett'];
const trio=compare([...pair,'nexus']);
for (const text of ['320 m² per building','$17,440–$18,720','$15,776–$17,056',
  '$21,414.4–$23,014.4','−$1,664','+$4,134.4','$256,972.8–$276,172.8','453,440,000']) {
  assert.ok(trio.includes(text),text);
}
assert.doesNotMatch(trio,/maison\s*office|href=|Price reference|undefined/i);
const mixed=compare(['hallmark','dn-shb']);
assert.equal((mixed.match(/target="_blank"/g)||[]).length,1);
assert.ok(mixed.includes('Market reference') && mixed.includes('Sun Office'));
assert.ok(compare(pair,450,10).includes('−$2,574'));
assert.ok(compare(['hallmark','dn-viettel']).includes('Pending · excluded'));
assert.ok(compare(['dn-viettel','mett']).includes('Not comparable'));
assert.ok(compare(['dn-indochina','mett']).includes('Not comparable'));
assert.ok(compare(['dn-phi-long','mett']).includes('Included'));
for (const ids of [['hallmark'],['mett','mett'],[...pair,'nexus','ab']]) assert.equal(compare(ids),'');
for (const area of [0,-1,NaN,100001]) assert.equal(compare(pair,area),'');
console.log('Passed quote comparison checks');

const sample={low:10,high:20,service:2};
const costs=quote.projectLease(sample,100,10,{growth:10,fitRate:100,contingency:10,fitVat:10});
assert.equal(costs.fitOut,10648);
assert.deepEqual(Array.from(costs.years,y=>y[0]),[15840,17160,18612,20209.2,21966.12]);
assert.equal(costs.three[0],62260);
assert.equal(costs.five[0],104435.32);
assert.equal(costs.three[1],10648+1320*(22+24+26.2));
const flat=quote.projectLease(rates.hallmark,320,0,{growth:0});
assert.equal(flat.fitOut,356224);
assert.equal(flat.three[0],17440*36+356224);
assert.equal(flat.five[1],18720*60+356224);
assert.equal(quote.projectLease({...sample,service:'included'},100,0,{growth:10,fitRate:0}).three[0],39720);
assert.ok(trio.includes('3-year total') && trio.includes('5-year total') && trio.includes('$356,224'));
const custom=quote.comparison(pair.map(id=>BUILDINGS.find(b=>b.id===id)),320,0,26000,
  {terms:{hallmark:{growth:0,fitRate:0},mett:{growth:0,fitRate:100}},contingency:0});
assert.ok(custom.includes('$627,840–$673,920'));
assert.ok(custom.includes('−$31,744') && custom.includes('−$71,680'));
assert.equal((compare(['dn-viettel','mett']).match(/Not comparable/g)||[]).length,3);
for (const input of [{growth:-1},{growth:101},{growth:NaN},{fitRate:Infinity},{fitRate:-2},{contingency:41},{fitVat:21}]) {
  assert.equal(quote.projectLease(sample,100,0,input),null);
}
for (const r of Object.values(rates)) {
  for (const vat of [0,10]) {
    const p=quote.projectLease(r,320,vat);
    for (const [i,base] of [r.low,r.high].entries()) {
      let total=p.fitOut;
      for (let k=0;k<5;k++) {
        const fee=typeof r.service==='number'?r.service:0;
        const expected=320*(base*1.03**k+fee)*(1+vat/100)*12;
        assert.ok(Math.abs(p.years[k][i]-expected)<.14);
        total+=p.years[k][i];
        if (k===2 || k===4) assert.ok(Math.abs(total-(k===2?p.three:p.five)[i])<.001);
      }
    }
  }
}
console.log('Passed 3- and 5-year lease projections');
