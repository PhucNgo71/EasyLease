// Dữ liệu riêng của Mazeasy. Cách đọc CSV, tính toán và nhập liệu cho trang Phân tích thị trường.
// Nguồn hiện cho MỌI khách: OWN_DATA bên dưới, hoặc Google Sheet công bố dạng CSV (EASYLEASE_CONFIG.marketSheet trong config.js).
// Dòng nhập trên trang chỉ lưu ở trình duyệt đang dùng. Trang web là công khai: KHÔNG ghi tên khách thuê.
window.OWN_DATA=[];
window.OwnData=(()=>{
  const KEY='easylease-own-market-vnd';
  const COLS=[['segment','type','loai'],['building','building','toa_nha'],['grade','grade','hang'],['area','area','khu_vuc'],['size','size_m2','dien_tich_m2'],['ask','asking_rent_vnd','gia_chao_vnd'],['deal','signed_rent_vnd','gia_chot_vnd'],['fee','service_charge_vnd','phi_dich_vu_vnd'],['free','rent_free_months','thang_mien_phi'],['term','term_months','thoi_han_thang'],['status','status','trang_thai'],['date','confirmed_date','ngay_xac_nhan'],['note','note','ghi_chu']];
  const NUM=['size','ask','deal','fee','free','term'],MONEY=['ask','deal','fee'],today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
  const plain=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').trim();
  // Trả về {row} nếu hợp lệ, {error} nếu không: không đoán giá trị thiếu
  function clean(r){
    const o={};for(const [k] of COLS)o[k]=String(r[k]??'').trim();
    o.segment=/kho|warehouse/.test(plain(o.segment))?'warehouse':'office';
    o.grade=o.segment==='office'?o.grade.toUpperCase().replace(/^(HẠNG|GRADE)\s*/,'').charAt(0):'';
    o.area=/da nang|danang/.test(plain(o.area))?'danang':/ngoai|out/.test(plain(o.area))?'out':'center';
    o.status=/chot|deal|signed/.test(plain(o.status))?'deal':'open';
    const m=o.date.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);if(m)o.date=`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
    for(const k of NUM){if(o[k]===''){o[k]=null;continue}const t=o[k].replace(/\s|₫|đ$/g,''),n=Number(/^\d{1,3}([.,]\d{3})+$/.test(t)&&(MONEY.includes(k)||k==='size')?t.replace(/[.,]/g,''):t.replace(',','.'));if(!Number.isFinite(n)||n<0)return {error:`"${o[k]}" is not a valid number`};o[k]=n}
    if(!o.building)return {error:'building name missing'};
    if(o.segment==='office'&&!'ABC'.includes(o.grade||'?'))return {error:'grade must be A, B or C'};
    for(const k of MONEY)if(o[k]&&o[k]<1000)return {error:'enter rent in VND, e.g. 1,200,000'};
    if(!o.ask&&!o.deal)return {error:'asking or signed rent needed'};
    if(o.status==='deal'&&!o.deal)return {error:'a signed deal needs the signed rent'};
    if(!/^\d{4}-\d{2}-\d{2}$/.test(o.date)||isNaN(Date.parse(o.date)))return {error:'confirmation date missing'};
    if(o.date>today())return {error:'the confirmation date is in the future'};
    if(o.free!=null&&o.term&&o.free>=o.term)return {error:'rent-free months must be fewer than the lease term'};
    return {row:o};
  }
  function parse(text){
    const rows=[];let cell='',row=[],quoted=false;const t=text.replace(/^\uFEFF/,''),sep=(t.split('\n')[0].match(/;/g)||[]).length>(t.split('\n')[0].match(/,/g)||[]).length?';':',';
    for(let i=0;i<t.length;i++){const c=t[i];if(quoted){if(c==='"'){if(t[i+1]==='"'){cell+='"';i++}else quoted=false}else cell+=c}else if(c==='"')quoted=true;else if(c===sep){row.push(cell);cell=''}else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell=''}else if(c!=='\r')cell+=c}
    if(cell||row.length){row.push(cell);rows.push(row)}
    const head=(rows.shift()||[]).map(plain),map=COLS.map(([k,...h])=>[k,head.findIndex(x=>x===k||h.includes(x))]);
    if(map.find(([k])=>k==='building')[1]<0)return {rows:[],errors:['Column building not found. Please use the sample file.']};
    const good=[],errors=[];
    rows.forEach((r,i)=>{if(!r.some(x=>x.trim()))return;const v=clean(Object.fromEntries(map.map(([k,j])=>[k,j<0?'':r[j]])));v.row?good.push(v.row):errors.push(`Row ${i+2}: ${v.error}`)});
    return {rows:good,errors};
  }
  const LABEL={segment:{office:'office',warehouse:'warehouse'},area:{center:'CBD',out:'outside CBD',danang:'Da Nang'},status:{open:'vacant',deal:'signed'}};
  const csv=rows=>'\uFEFF'+[COLS.map(c=>c[1]),...rows.map(r=>COLS.map(([k])=>LABEL[k]?.[r[k]]??r[k]??''))].map(l=>l.map(v=>/[",\n]/.test(String(v))?`"${String(v).replace(/"/g,'""')}"`:v).join(',')).join('\r\n');
  const local=()=>{try{return (JSON.parse(localStorage.getItem(KEY))||[]).map(r=>clean(r).row).filter(Boolean)}catch{return []}};
  const save=rows=>{try{localStorage.setItem(KEY,JSON.stringify(rows));return true}catch{return false}};
  const median=a=>{if(!a.length)return null;const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
  const days=d=>Math.round((Date.parse(today())-Date.parse(d))/864e5);
  // Giá tính bằng VND/m²/tháng. Giá để so với báo cáo: giá chốt (nếu có) hoặc giá chào, cộng phí dịch vụ. Giá thực trả: trừ thêm tháng miễn phí.
  const allIn=(r,k)=>r[k]==null?null:r[k]+(r.fee||0);
  const effective=r=>{const p=r.deal??r.ask;return r.term?p*(r.term-(r.free||0))/r.term+(r.fee||0):null};
  // Chỉ để xem thử giao diện: tên và số bịa, không bao giờ được lưu
  const ago=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
  const demo=()=>[['Sample building 1','A','center',320,1200000,1100000,180000,3,36,'deal',9],['Sample building 2','A','center',850,1150000,null,210000,2,36,'open',4],['Sample building 3','B','center',210,710000,640000,130000,2,36,'deal',21],['Sample building 4','A','out',540,630000,550000,130000,4,60,'deal',33],['Sample building 5','B','center',160,660000,null,130000,1,24,'open',46]].map(([building,grade,area,size,ask,deal,fee,free,term,status,n])=>({segment:'office',building,grade,area,size,ask,deal,fee,free,term,status,date:ago(n),note:''}));
  async function shared(){
    const rows=window.OWN_DATA.map(r=>clean(r).row).filter(Boolean),url=window.EASYLEASE_CONFIG?.marketSheet;if(!url)return {rows,errors:[]};
    try{const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw 0;const p=parse(await r.text());return {rows:[...rows,...p.rows],errors:p.errors}}catch{return {rows,errors:['Could not read the Google Sheet. Check the published CSV link.']}}
  }
  return {COLS,clean,parse,csv,local,save,median,days,allIn,effective,demo,shared,today};
})();
