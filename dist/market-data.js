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
return {checked:'26/12/2026',fx:26250,quarters:['Q1/2026','Q2/2026','Q3/2026'],
  segments:[
  {id:'office',name:'Văn phòng TP.HCM',
    charts:[
      {id:'rent',title:'Giá thuê (nghìn ₫/m²/tháng)',unit:'vnd',max:1600,step:400,keys:{a:['a','Hạng A'],b:['b','Hạng B'],all:['all','Mọi hạng'],out:['out','Hạng A ngoài trung tâm']}},
      {id:'vac',title:'Tỷ lệ trống (%)',unit:'%',max:20,step:5,keys:{va:['a','Hạng A'],vb:['b','Hạng B'],vall:['all','Mọi hạng']}}],
    metrics:[['a','Giá hạng A'],['b','Giá hạng B'],['all','Giá mọi hạng'],['va','Trống hạng A','%'],['vb','Trống hạng B','%'],['vall','Trống mọi hạng','%']],
    firms:[
      {id:'cbre',name:'CBRE',tag:{rent:'không ghi gộp/net',vac:'hạng A, B'},basis:'Không ghi là giá gộp hay net',scope:'Hạng A và B. Từ Q3, hạng B phải từ 10.000 m² sàn',data:{
        'Q1/2026':{va:16.6,vb:11.9,calc:'Tỷ lệ trống suy ra từ mức thay đổi công bố ở Q2',url:U.cbre2},
        'Q2/2026':{a:47.2,va:16.7,vb:12.5,calc:'Giá hạng A suy ra từ mức tăng 1,3% công bố ở Q3',url:U.cbre2},
        'Q3/2026':{a:47.8,b:29.9,note:'Hạng A +1,3%, hạng B −0,4% theo quý',url:U.cbre3}}},
      {id:'jll',name:'JLL',tag:{rent:'giá thực trả',vac:'chỉ trung tâm'},basis:'Giá thực trả, đã trừ ưu đãi',scope:'Chỉ hạng A, 663.600 m². Tỷ lệ trống chỉ tính khu trung tâm',data:{
        'Q1/2026':{va:18.8,calc:'Tỷ lệ trống suy ra từ mức giảm 1,2 điểm công bố ở Q2',url:U.jll2},
        'Q2/2026':{a:50.3,out:26,va:17.6,note:'Trung tâm 50,3 USD; ngoài trung tâm 26,0 USD',url:U.jll2}}},
      {id:'cw',name:'Cushman & Wakefield',tag:{rent:'gộp phí dịch vụ',vac:'hạng A, B'},basis:'Giá chào, gồm phí dịch vụ, chưa VAT',scope:'Hạng A và B, khoảng 1,75 triệu m²',data:{
        'Q1/2026':{a:53.5,b:33.5,va:11.7,vb:9.1,note:'Hạng A +1,3%, hạng B −1,3% theo quý',url:U.cw1},
        'Q2/2026':{a:53.2,b:33.3,va:10.2,vb:8.7,url:U.cw2},
        'Q3/2026':{a:1377/26.25,b:870/26.25,va:10.2,vb:8,note:'1.377.000 và 870.000 ₫/m²; hạng A −1,5%, hạng B −0,3% theo quý',url:U.cw3}}},
      {id:'savills',name:'Savills',tag:{rent:'gộp hạng A, B, C',vac:'gộp hạng A, B, C'},basis:'Trung bình mọi hạng. Số do báo chí dẫn lại',scope:'Hạng A, B và C, gần 3 triệu m²',data:{
        'Q1/2026':{all:900/26.25,vall:12,note:'Khoảng 900.000 ₫/m²; công suất 88%',url:U.p1},
        'Q2/2026':{all:870/26.25,vall:12,note:'870.000 ₫/m²; công suất 88%',url:U.p2},
        'Q3/2026':{all:870/26.25,vall:10,note:'870.000 ₫/m²; công suất gần 90%',url:U.p3}}}],
    news:['<b>Giá hạng A:</b> CBRE ghi tăng 1,3%, Cushman ghi giảm 1,5%.','<b>Công suất:</b> Cushman ghi hạng A tăng 0,3 điểm, hạng B tăng 0,5 điểm.','<b>Nhu cầu:</b> Savills ghi diện tích thuê giảm, Cushman ghi thuê thêm ròng 7.597 m².'],
    same:'Không có tòa mới. Savills vẫn ghi giá trung bình 870.000 ₫/m².',
    // kind: 'conflict' = trái nhau, báo cáo không giải thích; 'method' = khác cách tính
    diffs:[
      {kind:'conflict',title:'Giá hạng A đang tăng hay giảm?',says:[['CBRE','tăng 1,3% trong Q3'],['Cushman','giảm 1,5% trong Q3']],why:'Các báo cáo không giải thích. Nhiều khả năng do mỗi hãng theo dõi một nhóm tòa nhà khác nhau.',use:'Đừng dựa vào xu hướng chung. Xin lịch sử giá chào của đúng tòa đang xem.'},
      {kind:'conflict',title:'Khách thuê thêm hay trả bớt mặt bằng?',says:[['Savills','diện tích thuê giảm trong Q3'],['Cushman','thuê thêm ròng 7.597 m² trong Q3']],why:'Savills tính cả hạng C, tổng gần 3 triệu m². Cushman chỉ tính hạng A và B, khoảng 1,75 triệu m².',use:'Hỏi landlord diện tích trống thực tế và ngày trống.'},
      {kind:'method',title:'Giá hạng A: 1,25 – 1,32 – 1,38 triệu ₫',says:[['CBRE','1,25 triệu; không ghi gộp hay net'],['JLL','1,32 triệu; giá thực trả, trung tâm, Q2'],['Cushman','1,38 triệu; giá chào, gồm phí dịch vụ']],why:'Khác khu vực, khác quý và khác khoản đã tính vào giá.',use:'Khi so với báo giá, đưa về cùng cách tính: đã gồm phí dịch vụ, VAT và thời gian miễn tiền thuê chưa.'},
      {kind:'method',title:'Hạng A còn trống 10% hay 17%?',says:[['Cushman','10,2%; Q3'],['CBRE','16,7%; Q2'],['JLL','17,6%; trung tâm, Q2']],why:'Khác quý và khác nhóm tòa nhà. Trong cùng Q2, Cushman vẫn thấp hơn CBRE 6,5 điểm.',use:'Đọc như một khoảng 10–18%, không lấy số giữa.'},
      {kind:'method',title:'Giá hạng B: 785 hay 870 nghìn ₫?',says:[['CBRE','785 nghìn'],['Cushman','870 nghìn; gồm phí dịch vụ']],why:'Từ Q3, CBRE chỉ xếp hạng B cho tòa từ 10.000 m² sàn trở lên.',use:'Không so giá hạng B của CBRE ở Q3 với các quý trước.'}],
    extra:{title:'Văn phòng Đà Nẵng · Q1/2026',items:[['~340 nghìn ₫/m²/tháng','giá thuê trung bình (13 USD)'],['~420 nghìn ₫/m²/tháng','khu trung tâm (16 USD)'],['18,6%','tỷ lệ trống']],
      sources:[['CBRE',U.cbreDn],['tỷ lệ trống: CBRE, Diễn đàn Doanh nghiệp dẫn lại','https://diendandoanhnghiep.vn/tiem-nang-thi-truong-van-phong-da-nang-10177723.html']]},
    notes:'Từ Q3, CBRE nâng ngưỡng xếp hạng B lên 10.000 m² sàn, nên giá hạng B không so được với quý trước. Trang web Cushman ghi giá Q3 là "net", nhưng bản PDF ghi rõ giá gồm phí dịch vụ và chưa VAT; ở đây theo bản PDF.'},
  {id:'warehouse',name:'Kho xây sẵn phía Nam',
    charts:[
      {id:'rent',title:'Giá thuê (nghìn ₫/m²/tháng)',unit:'vnd',max:200,step:50,keys:{r:['a','Kho xây sẵn']}},
      {id:'vac',title:'Tỷ lệ trống (%)',unit:'%',max:25,step:5,keys:{v:['a','Kho xây sẵn']}}],
    metrics:[['r','Giá thuê'],['v','Tỷ lệ trống','%']],
    firms:[
      {id:'cbre',name:'CBRE',tag:{rent:'không ghi gộp/net',vac:'phía Nam'},basis:'Không ghi là giá gộp hay net',scope:'Phía Nam, không ghi rõ tỉnh nào',data:{
        'Q2/2026':{r:5,v:20,note:'Công suất 80%',url:U.cbre2},
        'Q3/2026':{v:20,note:'Công suất 80%; trang không nêu giá',url:U.cbre3}}},
      {id:'jll',name:'JLL',tag:{rent:'giá chào gộp',vac:'kho hiện đại'},basis:'Giá chào gộp. Số do Real Estate Asia dẫn lại',scope:'Chỉ kho hiện đại, khoảng 2,5 triệu m²',data:{
        'Q2/2026':{r:5.1,v:14.3,note:'Giá gốc 5,07 USD',calc:'Tỷ lệ trống suy ra từ mức giảm 1,3 điểm công bố ở Q3',url:U.jllW2},
        'Q3/2026':{r:5.1,v:13,note:'Giá từng kho từ 3,0 đến 6,8 USD',url:U.jllW3}}},
      {id:'cw',name:'Cushman & Wakefield',tag:{rent:'gồm phí quản lý',vac:'3 tỉnh phía Nam'},basis:'Giá chào, gồm phí quản lý, chưa VAT',scope:'TP.HCM, Đồng Nai, Tây Ninh; khoảng 6,7 triệu m²',data:{
        'Q2/2026':{r:4.6,v:8.4,note:'Công suất 91,6% theo bản Q2; bản Q3 ngầm điều chỉnh thành 93,1%',url:U.cwW2},
        'Q3/2026':{r:124.2/26.25,v:6.3,note:'124.200 ₫/m². Công suất TP.HCM 99,1%, Đồng Nai 91,5%, Tây Ninh 84,9%',url:U.cwW3}}},
      {id:'savills',name:'Savills',tag:{rent:'',vac:''},basis:'Chưa thấy số kho phía Nam được công khai',scope:'Báo cáo riêng cho khu công nghiệp: Industrial Insider',data:{}}],
    news:['<b>Kho trống ít hơn:</b> JLL ghi giảm 1,3 điểm, Cushman ghi giảm 0,6 điểm.','<b>TP.HCM gần kín:</b> Cushman ghi 99,1% đã có khách. Tây Ninh còn trống khoảng 15%.','<b>Sắp có thêm:</b> JLL chờ khoảng 136.000 m² trong Q4, chủ yếu ở Đồng Nai và Bình Dương cũ.'],
    same:'Giá gần như đi ngang. CBRE vẫn ghi công suất 80%.',
    diffs:[
      {kind:'method',title:'Kho còn trống 6%, 13% hay 20%?',says:[['Cushman','6,3%'],['JLL','13,0%'],['CBRE','20%']],why:'Cùng Q3 nhưng khác nhóm kho. Cushman tính 6,7 triệu m², JLL chỉ tính 2,5 triệu m² kho hiện đại, CBRE không ghi phạm vi.',use:'Tìm kho hiện đại thì xem JLL trước. Cần kho ở TP.HCM thì xem số riêng từng tỉnh của Cushman.'},
      {kind:'conflict',title:'Tỷ lệ trống giảm hay đứng yên?',says:[['JLL','giảm 1,3 điểm trong Q3'],['Cushman','giảm 0,6 điểm trong Q3'],['CBRE','20% ở cả Q2 và Q3']],why:'CBRE chỉ nêu số tròn và không giải thích, nên thay đổi nhỏ có thể không hiện ra.',use:'Hỏi trực tiếp khu công nghiệp số m² còn trống theo khu vực cần thuê.'},
      {kind:'method',title:'Giá kho: 124 hay 134 nghìn ₫?',says:[['Cushman','124 nghìn; gồm phí quản lý'],['JLL','134 nghìn; giá chào gộp']],why:'JLL chỉ tính kho hiện đại. Cushman tính cả nhóm kho rộng hơn.',use:'Hỏi rõ giá đã gồm phí quản lý và VAT chưa. Giá từng kho theo JLL chênh từ 79 đến 179 nghìn ₫.'}],
    notes:'Mục "Ready-built warehouse" trên trang web Q3 của Cushman đang lặp lại số của nhà xưởng, nên số kho ở đây lấy từ bản PDF.'}],
  // access: 'open' đọc ngay | 'pdf' có PDF tải ngay | 'form' phải đăng ký | 'press' báo chí dẫn lại
  reports:[
    {firm:'cbre',q:'Q3/2026',seg:['office','warehouse'],title:'Ho Chi Minh City Figures Q3 2026',date:'16/11/2026',access:'pdf',what:'Văn phòng, bán lẻ, nhà ở, khu công nghiệp',url:U.cbre3},
    {firm:'cw',q:'Q3/2026',seg:['office'],title:'HCMC Office MarketBeat Q3 2026',access:'pdf',what:'Giá và công suất hạng A, B; nguồn cung 2026–2030',url:U.cw3},
    {firm:'cw',q:'Q3/2026',seg:['warehouse'],title:'Southern Industrial MarketBeat Q3 2026',access:'pdf',what:'Đất khu công nghiệp, nhà xưởng, kho theo từng tỉnh',url:U.cwW3},
    {firm:'savills',q:'Q3/2026',seg:['office'],title:'Viet Nam Real Estate Market Brief Q3/2026',date:'15/10/2026',access:'form',what:'Trang tóm tắt không có số giá; bản đầy đủ phải đăng ký',url:U.sav3},
    {firm:'savills',q:'Q3/2026',seg:['office'],title:'BNEWS dẫn số Savills Q3/2026',access:'press',what:'Giá trung bình và công suất văn phòng TP.HCM',url:U.p3},
    {firm:'jll',q:'Q3/2026',seg:['warehouse'],title:'Real Estate Asia dẫn số JLL Q3/2026',date:'16/12/2026',access:'press',what:'Kho xây sẵn phía Nam: giá, tỷ lệ trống, nguồn cung Q4',url:U.jllW3},
    {firm:'savills',q:'2026',seg:['warehouse'],title:'Vietnam Industrial Insider 2026',date:'11/12/2026',access:'open',what:'Tổng quan khu công nghiệp cả nước; số giá nằm trong bản tải',url:U.savInd},
    {firm:'jll',q:'Q2/2026',seg:['office'],title:'Ho Chi Minh City Office Q2 2026',date:'14/08/2026',access:'open',what:'Hạng A: giá thực trả, tỷ lệ trống khu trung tâm',url:U.jll2},
    {firm:'cbre',q:'Q2/2026',seg:['office','warehouse'],title:'Ho Chi Minh City Figures Q2 2026',date:'12/08/2026',access:'pdf',what:'Tỷ lệ trống văn phòng; giá và công suất kho, nhà xưởng',url:U.cbre2},
    {firm:'cw',q:'Q2/2026',seg:['office'],title:'Thông cáo văn phòng TP.HCM Q2 2026',access:'open',what:'Giá và công suất hạng A, B',url:U.cw2},
    {firm:'cw',q:'Q2/2026',seg:['warehouse'],title:'Southern Industrial MarketBeat Q2 2026',access:'pdf',what:'Đất khu công nghiệp, nhà xưởng, kho',url:U.cwW2},
    {firm:'jll',q:'Q2/2026',seg:['warehouse'],title:'Real Estate Asia dẫn số JLL Q2/2026',date:'25/08/2026',access:'press',what:'Kho xây sẵn phía Nam: giá, diện tích thuê thêm',url:U.jllW2},
    {firm:'savills',q:'Q2/2026',seg:['office'],title:'Doanh nghiệp Hội nhập dẫn số Savills Q2/2026',access:'press',what:'Giá trung bình và công suất văn phòng TP.HCM',url:U.p2},
    {firm:'cw',q:'Q1/2026',seg:['office'],title:'HCMC MarketBeat Q1 2026',access:'pdf',what:'Giá và công suất hạng A, B',url:U.cw1},
    {firm:'savills',q:'Q1/2026',seg:['office'],title:'KL Marketing dẫn số Savills Q1/2026',access:'press',what:'Giá trung bình và công suất văn phòng TP.HCM',url:U.p1},
    {firm:'cbre',q:'Q1/2026',seg:['office'],title:'Thị trường bất động sản Đà Nẵng 2026',access:'open',what:'Văn phòng Đà Nẵng: giá trung bình và khu trung tâm',url:U.cbreDn}]
};})();
