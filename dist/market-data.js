// Trang Phân tích thị trường, phần số chung: số liệu theo quý của CBRE, JLL, Savills, Cushman & Wakefield. Xem ngày 26/12/2026.
// Mỗi hãng tính giá và chọn tòa nhà khác nhau: KHÔNG lấy trung bình giữa các hãng.
// Văn phòng: a/b/all = giá hạng A / hạng B / mọi hạng (USD/m²/tháng); out = hạng A ngoài trung tâm; va/vb/vall = tỷ lệ trống (%).
// Kho: r = giá, v = tỷ lệ trống. Tỷ lệ trống = 100 − công suất nếu hãng chỉ công bố công suất.
// Trang hiện nghìn ₫ trước, USD để tham khảo. Đổi giữa VND và USD theo fx (tỷ giá Cushman ghi trong báo cáo Q3/2026). calc = số suy ra từ mức thay đổi hãng công bố.
// Thêm quý mới: thêm vào `quarters`, thêm một dòng `data` cho từng hãng, thêm báo cáo vào `reports`, rồi xem lại `news`, `same` và `diffs`.
window.MARKET=(()=>{
const U={
  cbre3:'https://www.cbrevietnam.com/insights/figures/ho-chi-minh-city-figures-q3-2026',
  cbre2:'https://www.cbrevietnam.com/insights/figures/ho-chi-minh-city-figures-q2-2026',
  cbreDn:'https://www.cbrevietnam.com/vi-vn/insights/figures/th%E1%BB%8B-tr%C6%B0%E1%BB%9Dng-b%E1%BA%A5t-%C4%91%E1%BB%99ng-s%E1%BA%A3n-%C4%91%C3%A0-n%E1%BA%B5ng-2026',
  jll2:'https://research.jllapsites.com/appd-market-report/q2-2026-office-ho-chi-minh-city/',
  jllW3:'https://realestateasia.com/industrial/news/southern-vietnam-see-nearly-136000sqm-new-warehouse-space-in-q4',
  jllW2:'https://realestateasia.com/industrial/news/southern-vietnam-leasable-logistics-stock-stable-25m-sqm',
  cw3:'https://assets.cushmanwakefield.com/-/media/cw/marketbeat-pdfs/2026/q3/apac-and-gc/hcmc-office-q3-2026-en.pdf?rev=e43da4ed2b244494bd76438a24844747',
  cw2:'https://www.cushmanwakefield.com/en/vietnam/news/2026/09/ho-chi-minh-city-office-market-approaches-balance-as-flight-to-quality-continues-to-shape-demand',
  cw1:'https://assets.cushmanwakefield.com/-/media/cw/marketbeat-pdfs/2026/q1/apac-and-gc/q1-2026-hcmc-marketbeat-en-260428.pdf?rev=cc92feb7aebb4bd7a1d624ce8ebda480',
  cwW3:'https://assets.cushmanwakefield.com/-/media/cw/marketbeat-pdfs/2026/q3/apac-and-gc/hcmc-industrial-q3-2026-en.pdf?rev=885a3b2109c843e0ac05c565cde3483c',
  cwW2:'https://assets.cushmanwakefield.com/-/media/cw/marketbeat-pdfs/2026/q2/apac-and-gc/hcmc-marketbeat-industrial-q2-2026---en.pdf?rev=130f404dbceb4f36840bbf5838bdedb2',
  sav3:'https://www.savills.com.vn/research_articles/226576/239332-0',
  savInd:'https://industrial.savills.com.vn/industrial-insider-2026-built-to-perform/',
  p1:'https://klmarketing.vn/phan-tich-bao-cao-thi-truong-bat-dong-san-tphcm/',
  p2:'https://doanhnghiephoinhap.vn/tphcm-khach-thue-van-phong-ngay-cang-yeu-cau-chung-chi-xanh-146124.html',
  p3:'https://bnews.vn/bat-dong-san-tp-ho-chi-minh-nhu-cau-thuc-dan-dat-thi-truong/440973.html'};
return {checked:'26 Dec 2026',fx:26250,quarters:['Q1/2026','Q2/2026','Q3/2026'],
  segments:[
  {id:'office',name:'HCMC offices',
    charts:[
      {id:'rent',title:'Rent (thousand ₫/m²/month)',unit:'vnd',max:1600,step:400,keys:{a:['a','Grade A'],b:['b','Grade B'],all:['all','All grades'],out:['out','Grade A outside the CBD']}},
      {id:'vac',title:'Vacancy (%)',unit:'%',max:20,step:5,keys:{va:['a','Grade A'],vb:['b','Grade B'],vall:['all','All grades']}}],
    metrics:[['a','Grade A rent'],['b','Grade B rent'],['all','All-grade rent'],['va','Grade A vacancy','%'],['vb','Grade B vacancy','%'],['vall','All-grade vacancy','%']],
    firms:[
      {id:'cbre',name:'CBRE',tag:{rent:'basis not stated',vac:'Grades A, B'},basis:'Does not say whether rent is gross or net',scope:'Grades A and B. From Q3, Grade B requires at least 10,000 m² of floor area',data:{
        'Q1/2026':{va:16.6,vb:11.9,calc:'Vacancy derived from the change published in Q2',url:U.cbre2},
        'Q2/2026':{a:47.2,va:16.7,vb:12.5,calc:'Grade A rent derived from the 1.3% increase published in Q3',url:U.cbre2},
        'Q3/2026':{a:47.8,b:29.9,note:'Grade A +1.3%, Grade B −0.4% quarter on quarter',url:U.cbre3}}},
      {id:'jll',name:'JLL',tag:{rent:'net effective',vac:'CBD only'},basis:'Net effective rent, after incentives',scope:'Grade A only, 663,600 m². Vacancy covers the CBD only',data:{
        'Q1/2026':{va:18.8,calc:'Vacancy derived from the 1.2-point drop published in Q2',url:U.jll2},
        'Q2/2026':{a:50.3,out:26,va:17.6,note:'CBD 50.3 USD; outside the CBD 26.0 USD',url:U.jll2}}},
      {id:'cw',name:'Cushman & Wakefield',tag:{rent:'incl. service',vac:'Grades A, B'},basis:'Asking rent, incl. service charge, excl. VAT',scope:'Grades A and B, about 1.75 million m²',data:{
        'Q1/2026':{a:53.5,b:33.5,va:11.7,vb:9.1,note:'Grade A +1.3%, Grade B −1.3% quarter on quarter',url:U.cw1},
        'Q2/2026':{a:53.2,b:33.3,va:10.2,vb:8.7,url:U.cw2},
        'Q3/2026':{a:1377/26.25,b:870/26.25,va:10.2,vb:8,note:'1,377,000 and 870,000 ₫/m²; Grade A −1.5%, Grade B −0.3% quarter on quarter',url:U.cw3}}},
      {id:'savills',name:'Savills',tag:{rent:'Grades A–C',vac:'Grades A–C'},basis:'Average of all grades. Figures quoted by the press',scope:'Grades A, B and C, nearly 3 million m²',data:{
        'Q1/2026':{all:900/26.25,vall:12,note:'About 900,000 ₫/m²; occupancy 88%',url:U.p1},
        'Q2/2026':{all:870/26.25,vall:12,note:'870,000 ₫/m²; occupancy 88%',url:U.p2},
        'Q3/2026':{all:870/26.25,vall:10,note:'870,000 ₫/m²; occupancy nearly 90%',url:U.p3}}}],
    news:['<b>Grade A rent:</b> CBRE reports +1.3%, Cushman reports −1.5%.','<b>Occupancy:</b> Cushman reports Grade A up 0.3 points and Grade B up 0.5 points.','<b>Demand:</b> Savills reports a drop in leased area, Cushman reports net take-up of 7,597 m².'],
    same:'No new buildings. Savills still reports an average rent of 870,000 ₫/m².',
    // kind: 'conflict' = trái nhau, báo cáo không giải thích; 'method' = khác cách tính
    diffs:[
      {kind:'conflict',title:'Is Grade A rent rising or falling?',says:[['CBRE','up 1.3% in Q3'],['Cushman','down 1.5% in Q3']],why:'The reports do not explain this. Most likely each firm tracks a different set of buildings.',use:'Do not rely on the overall trend. Ask for the asking-rent history of the building you are viewing.'},
      {kind:'conflict',title:'Are tenants taking more space or giving it back?',says:[['Savills','leased area fell in Q3'],['Cushman','net take-up of 7,597 m² in Q3']],why:'Savills includes Grade C, nearly 3 million m² in total. Cushman covers only Grades A and B, about 1.75 million m².',use:'Ask the landlord for the actual vacant area and when it became vacant.'},
      {kind:'method',title:'Grade A rent: 1.25 – 1.32 – 1.38 million ₫',says:[['CBRE','1.25 million; gross or net not stated'],['JLL','1.32 million; net effective, CBD, Q2'],['Cushman','1.38 million; asking rent, incl. service charge']],why:'Different areas, different quarters and different items included in the rent.',use:'When you compare quotes, bring them to the same basis: do they include service charge, VAT and rent-free time?'},
      {kind:'method',title:'Is Grade A vacancy 10% or 17%?',says:[['Cushman','10.2%; Q3'],['CBRE','16.7%; Q2'],['JLL','17.6%; CBD, Q2']],why:'Different quarters and different buildings. In the same Q2, Cushman was still 6.5 points below CBRE.',use:'Read it as a 10–18% range; do not take the midpoint.'},
      {kind:'method',title:'Grade B rent: 785 or 870 thousand ₫?',says:[['CBRE','785 thousand'],['Cushman','870 thousand; incl. service charge']],why:'From Q3, CBRE only counts buildings of 10,000 m² or more as Grade B.',use:'Do not compare CBRE’s Q3 Grade B rent with earlier quarters.'}],
    extra:{title:'Da Nang offices · Q1/2026',items:[['~340 thousand ₫/m²/month','average rent (13 USD)'],['~420 thousand ₫/m²/month','city centre (16 USD)'],['18.6%','vacancy']],
      sources:[['CBRE',U.cbreDn],['vacancy: CBRE, quoted by Dien dan Doanh nghiep','https://diendandoanhnghiep.vn/tiem-nang-thi-truong-van-phong-da-nang-10177723.html']]},
    notes:'From Q3, CBRE raised its Grade B threshold to 10,000 m² of floor area, so Grade B rent cannot be compared with earlier quarters. The Cushman website describes its Q3 rent as "net", but the PDF states that it includes service charge and excludes VAT; we follow the PDF.'},
  {id:'warehouse',name:'Southern warehouses',
    charts:[
      {id:'rent',title:'Rent (thousand ₫/m²/month)',unit:'vnd',max:200,step:50,keys:{r:['a','Ready-built warehouses']}},
      {id:'vac',title:'Vacancy (%)',unit:'%',max:25,step:5,keys:{v:['a','Ready-built warehouses']}}],
    metrics:[['r','Rent'],['v','Vacancy','%']],
    firms:[
      {id:'cbre',name:'CBRE',tag:{rent:'basis not stated',vac:'Southern region'},basis:'Does not say whether rent is gross or net',scope:'Southern region, provinces not specified',data:{
        'Q2/2026':{r:5,v:20,note:'Occupancy 80%',url:U.cbre2},
        'Q3/2026':{v:20,note:'Occupancy 80%; the page gives no rent',url:U.cbre3}}},
      {id:'jll',name:'JLL',tag:{rent:'gross asking',vac:'modern only'},basis:'Gross asking rent. Figures quoted by Real Estate Asia',scope:'Modern warehouses only, about 2.5 million m²',data:{
        'Q2/2026':{r:5.1,v:14.3,note:'Original figure 5.07 USD',calc:'Vacancy derived from the 1.3-point drop published in Q3',url:U.jllW2},
        'Q3/2026':{r:5.1,v:13,note:'Individual rents range from 3.0 to 6.8 USD',url:U.jllW3}}},
      {id:'cw',name:'Cushman & Wakefield',tag:{rent:'incl. mgmt fee',vac:'3 provinces'},basis:'Asking rent, incl. management fee, excl. VAT',scope:'HCMC, Dong Nai, Tay Ninh; about 6.7 million m²',data:{
        'Q2/2026':{r:4.6,v:8.4,note:'Occupancy 91.6% in the Q2 edition; the Q3 edition implies a revision to 93.1%',url:U.cwW2},
        'Q3/2026':{r:124.2/26.25,v:6.3,note:'124,200 ₫/m². Occupancy: HCMC 99.1%, Dong Nai 91.5%, Tay Ninh 84.9%',url:U.cwW3}}},
      {id:'savills',name:'Savills',tag:{rent:'',vac:''},basis:'No public figures found for southern warehouses',scope:'Separate industrial report: Industrial Insider',data:{}}],
    news:['<b>Fewer empty warehouses:</b> JLL reports a 1.3-point drop, Cushman a 0.6-point drop.','<b>HCMC is almost full:</b> Cushman reports 99.1% occupied. Tay Ninh still has about 15% vacant.','<b>More supply coming:</b> JLL expects about 136,000 m² in Q4, mostly in Dong Nai and former Binh Duong.'],
    same:'Rents are almost flat. CBRE still reports 80% occupancy.',
    diffs:[
      {kind:'method',title:'Is warehouse vacancy 6%, 13% or 20%?',says:[['Cushman','6.3%'],['JLL','13.0%'],['CBRE','20%']],why:'Same Q3, different sets of warehouses. Cushman covers 6.7 million m², JLL only 2.5 million m² of modern warehouses, and CBRE does not state its scope.',use:'For modern warehouses, start with JLL. For HCMC, use Cushman’s figures by province.'},
      {kind:'conflict',title:'Is vacancy falling or flat?',says:[['JLL','down 1.3 points in Q3'],['Cushman','down 0.6 points in Q3'],['CBRE','20% in both Q2 and Q3']],why:'CBRE gives only a round number without explanation, so small changes may not show.',use:'Ask the industrial park directly how many m² are vacant in the area you need.'},
      {kind:'method',title:'Warehouse rent: 124 or 134 thousand ₫?',says:[['Cushman','124 thousand; incl. management fee'],['JLL','134 thousand; gross asking rent']],why:'JLL covers modern warehouses only. Cushman covers a wider set.',use:'Ask whether the rent includes the management fee and VAT. JLL’s individual rents range from 79 to 179 thousand ₫.'}],
    notes:'The section "Ready-built warehouse" on Cushman’s Q3 web page repeats the ready-built factory figures, so the warehouse figures here come from the PDF.'}],
  // access: 'open' đọc ngay | 'pdf' có PDF tải ngay | 'form' phải đăng ký | 'press' báo chí dẫn lại
  reports:[
    {firm:'cbre',q:'Q3/2026',seg:['office','warehouse'],title:'Ho Chi Minh City Figures Q3 2026',date:'16 Nov 2026',access:'pdf',what:'Office, retail, residential, industrial',url:U.cbre3},
    {firm:'cw',q:'Q3/2026',seg:['office'],title:'HCMC Office MarketBeat Q3 2026',access:'pdf',what:'Grade A and B rent and occupancy; supply 2026–2030',url:U.cw3},
    {firm:'cw',q:'Q3/2026',seg:['warehouse'],title:'Southern Industrial MarketBeat Q3 2026',access:'pdf',what:'Industrial land, factories and warehouses by province',url:U.cwW3},
    {firm:'savills',q:'Q3/2026',seg:['office'],title:'Viet Nam Real Estate Market Brief Q3/2026',date:'15 Oct 2026',access:'form',what:'The summary page has no rent figures; the full report needs registration',url:U.sav3},
    {firm:'savills',q:'Q3/2026',seg:['office'],title:'BNEWS quoting Savills Q3/2026',access:'press',what:'Average rent and occupancy of HCMC offices',url:U.p3},
    {firm:'jll',q:'Q3/2026',seg:['warehouse'],title:'Real Estate Asia quoting JLL Q3/2026',date:'16 Dec 2026',access:'press',what:'Southern ready-built warehouses: rent, vacancy, Q4 supply',url:U.jllW3},
    {firm:'savills',q:'2026',seg:['warehouse'],title:'Vietnam Industrial Insider 2026',date:'11 Dec 2026',access:'open',what:'Nationwide industrial overview; rent figures are in the download',url:U.savInd},
    {firm:'jll',q:'Q2/2026',seg:['office'],title:'Ho Chi Minh City Office Q2 2026',date:'14 Aug 2026',access:'open',what:'Grade A: net effective rent, CBD vacancy',url:U.jll2},
    {firm:'cbre',q:'Q2/2026',seg:['office','warehouse'],title:'Ho Chi Minh City Figures Q2 2026',date:'12 Aug 2026',access:'pdf',what:'Office vacancy; warehouse and factory rent and occupancy',url:U.cbre2},
    {firm:'cw',q:'Q2/2026',seg:['office'],title:'HCMC office press release, Q2 2026',access:'open',what:'Grade A and B rent and occupancy',url:U.cw2},
    {firm:'cw',q:'Q2/2026',seg:['warehouse'],title:'Southern Industrial MarketBeat Q2 2026',access:'pdf',what:'Industrial land, factories, warehouses',url:U.cwW2},
    {firm:'jll',q:'Q2/2026',seg:['warehouse'],title:'Real Estate Asia quoting JLL Q2/2026',date:'25 Aug 2026',access:'press',what:'Southern ready-built warehouses: rent, net take-up',url:U.jllW2},
    {firm:'savills',q:'Q2/2026',seg:['office'],title:'Doanh nghiep Hoi nhap quoting Savills Q2/2026',access:'press',what:'Average rent and occupancy of HCMC offices',url:U.p2},
    {firm:'cw',q:'Q1/2026',seg:['office'],title:'HCMC MarketBeat Q1 2026',access:'pdf',what:'Grade A and B rent and occupancy',url:U.cw1},
    {firm:'savills',q:'Q1/2026',seg:['office'],title:'KL Marketing quoting Savills Q1/2026',access:'press',what:'Average rent and occupancy of HCMC offices',url:U.p1},
    {firm:'cbre',q:'Q1/2026',seg:['office'],title:'Da Nang real estate market 2026',access:'open',what:'Da Nang offices: average and city-centre rent',url:U.cbreDn}]
};})();
