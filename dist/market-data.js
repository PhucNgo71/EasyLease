// Thị trường văn phòng theo quý, tổng hợp từ CBRE, JLL, Savills, Cushman & Wakefield. Xem ngày 26/12/2026.
// Mỗi hãng tính giá và chọn tòa nhà khác nhau: KHÔNG lấy trung bình giữa các hãng.
// a/b/all = hạng A / hạng B / mọi hạng (USD/m²/tháng); out = hạng A ngoài trung tâm; va/vb/vall = tỷ lệ trống (%), = 100 − công suất nếu hãng công bố công suất.
// VND đổi sang USD theo 26.200 (tỷ giá Cushman ghi trong báo cáo Q1/2026). calc = số suy ra từ mức thay đổi hãng công bố.
// Thêm quý mới: thêm vào `quarters` rồi thêm một dòng vào `data` của từng hãng.
window.MARKET={checked:'26/12/2026',fx:26200,quarters:['Q1/2026','Q2/2026','Q3/2026'],
  firms:[
    {id:'cbre',name:'CBRE',tag:{rent:'không ghi gộp/net',vac:'hạng A, B'},basis:'Trang công bố không ghi giá gộp hay net',data:{
      'Q1/2026':{va:16.6,vb:11.9,calc:'Tỷ lệ trống suy ra từ mức thay đổi công bố ở Q2',url:'https://www.cbrevietnam.com/insights/figures/ho-chi-minh-city-figures-q2-2026'},
      'Q2/2026':{a:47.2,va:16.7,vb:12.5,calc:'Giá hạng A suy ra từ mức tăng 1,3% công bố ở Q3',url:'https://www.cbrevietnam.com/insights/figures/ho-chi-minh-city-figures-q2-2026'},
      'Q3/2026':{a:47.8,b:29.9,note:'Hạng A +1,3%, hạng B −0,4% theo quý',url:'https://www.cbre.co.th/insights/figures/ho-chi-minh-city-figures-q3-2026'}}},
    {id:'jll',name:'JLL',tag:{rent:'giá thực trả',vac:'chỉ trung tâm'},basis:'Giá thực trả sau ưu đãi, hạng A · tỷ lệ trống khu trung tâm',data:{
      'Q1/2026':{va:18.8,calc:'Tỷ lệ trống suy ra từ mức giảm 1,2 điểm công bố ở Q2',url:'https://research.jllapsites.com/appd-market-report/q2-2026-office-ho-chi-minh-city/'},
      'Q2/2026':{a:50.3,out:26,va:17.6,note:'Trung tâm 50,3 · ngoài trung tâm 26,0',url:'https://research.jllapsites.com/appd-market-report/q2-2026-office-ho-chi-minh-city/'}}},
    {id:'cw',name:'Cushman & Wakefield',tag:{rent:{'Q3/2026':'ghi là giá net','*':'gộp phí dịch vụ'},vac:'hạng A, B'},basis:'Q1–Q2: giá gộp phí dịch vụ, chưa VAT · Q3: trang ghi giá net, đổi từ VND',data:{
      'Q1/2026':{a:53.5,b:33.5,va:11.7,vb:9.1,note:'Hạng A +1,3%, hạng B −1,3% theo quý',url:'https://assets.cushmanwakefield.com/-/media/cw/marketbeat-pdfs/2026/q1/apac-and-gc/q1-2026-hcmc-marketbeat-en-260428.pdf?rev=cc92feb7aebb4bd7a1d624ce8ebda480'},
      'Q2/2026':{a:53.2,b:33.3,va:10.2,vb:8.7,url:'https://www.cushmanwakefield.com/en/vietnam/news/2026/09/ho-chi-minh-city-office-market-approaches-balance-as-flight-to-quality-continues-to-shape-demand'},
      'Q3/2026':{a:52.7,b:33.2,va:10.2,vb:8,note:'1,38 triệu và 870 nghìn ₫/m² · hạng A −1,5%, hạng B −0,3% theo quý',url:'https://www.cushmanwakefield.com/en/vietnam/insights/ho-chi-minh-city-marketbeat/office-marketbeat'}}},
    {id:'savills',name:'Savills',tag:{rent:'gộp hạng A, B, C',vac:'gộp hạng A, B, C'},basis:'Trung bình mọi hạng, đổi từ VND · số do báo chí dẫn lại',data:{
      'Q1/2026':{all:34.4,vall:12,note:'Khoảng 900 nghìn ₫/m² · công suất 88%',url:'https://klmarketing.vn/phan-tich-bao-cao-thi-truong-bat-dong-san-tphcm/'},
      'Q2/2026':{all:33.2,vall:12,note:'870 nghìn ₫/m² · công suất 88%',url:'https://doanhnghiephoinhap.vn/tphcm-khach-thue-van-phong-ngay-cang-yeu-cau-chung-chi-xanh-146124.html'},
      'Q3/2026':{all:33.2,vall:10,note:'870 nghìn ₫/m² · công suất gần 90%',url:'https://bnews.vn/bat-dong-san-tp-ho-chi-minh-nhu-cau-thuc-dan-dat-thi-truong/440973.html'}}}
  ],
  // Điểm khác nhau giữa các hãng. kind: 'conflict' = trái nhau, chưa rõ lý do; 'method' = khác cách tính.
  diffs:[
    {kind:'conflict',title:'Giá hạng A đang tăng hay giảm?',says:[['CBRE','tăng 1,3% trong Q3'],['Cushman','giảm 1,5% trong Q3']],why:'Các báo cáo không giải thích. Nhiều khả năng do mỗi hãng theo dõi một nhóm tòa nhà khác nhau.',use:'Đừng dựa vào xu hướng chung. Xin lịch sử giá chào của đúng tòa đang xem.'},
    {kind:'conflict',title:'Khách thuê thêm hay trả bớt mặt bằng?',says:[['Savills','diện tích thuê giảm ở mọi hạng trong Q3'],['Cushman','công suất tăng 0,4 điểm trong Q3']],why:'Savills tính cả hạng C, tổng gần 3 triệu m². Cushman chỉ tính hạng A và B, khoảng 1,75 triệu m². Riêng hạng A và B vẫn trái chiều.',use:'Hỏi landlord diện tích trống thực tế và ngày trống.'},
    {kind:'method',title:'Giá hạng A: 47,8 – 50,3 – 52,7 USD',says:[['CBRE','47,8 · không ghi gộp hay net'],['JLL','50,3 · giá thực trả, trung tâm, Q2'],['Cushman','52,7 · ghi là giá net, đổi từ VND']],why:'Khác khu vực, khác quý và khác khoản đã tính vào giá.',use:'Khi so với báo giá, đưa về cùng cách tính: đã gồm phí dịch vụ, VAT và thời gian miễn tiền thuê chưa.'},
    {kind:'method',title:'Hạng A còn trống 10% hay 17%?',says:[['Cushman','10,2% · Q3'],['CBRE','16,7% · Q2'],['JLL','17,6% · trung tâm, Q2']],why:'Khác quý và khác nhóm tòa nhà. Trong cùng Q2, Cushman vẫn thấp hơn CBRE 6,5 điểm.',use:'Đọc như một khoảng 10–18%, không lấy số giữa.'},
    {kind:'method',title:'Giá hạng B: 29,9 hay 33,2 USD?',says:[['CBRE','29,9'],['Cushman','33,2']],why:'Từ Q3, CBRE chỉ xếp hạng B cho tòa từ 10.000 m² sàn trở lên.',use:'Không so giá hạng B của CBRE ở Q3 với các quý trước.'}
  ],
  daNang:{q:'Q1/2026',items:[['13 USD/m²/tháng','giá thuê trung bình'],['~16 USD/m²/tháng','khu trung tâm'],['18,6%','tỷ lệ trống']],
    sources:[['CBRE','https://www.cbrevietnam.com/vi-vn/insights/figures/th%E1%BB%8B-tr%C6%B0%E1%BB%9Dng-b%E1%BA%A5t-%C4%91%E1%BB%99ng-s%E1%BA%A3n-%C4%91%C3%A0-n%E1%BA%B5ng-2026'],['tỷ lệ trống: CBRE, Diễn đàn Doanh nghiệp dẫn lại','https://diendandoanhnghiep.vn/tiem-nang-thi-truong-van-phong-da-nang-10177723.html']]}
};
