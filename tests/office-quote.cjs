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
  assert.ok(r && r.low>0 && r.high>=r.low && r.url.startsWith('https://'),b.id);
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
