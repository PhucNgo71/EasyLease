// Bảng giá coworking MẪU (VND). Thay bằng giá thật khi có. Mọi con số ở đây là giả định để demo.
window.COWORKING={
  vatRate:0.08, // VAT giả định
  // Giá mỗi chỗ ngồi. year = giá tháng × 12 × (1 - yearDiscount)
  plans:[
    {id:'hot',name:'Hot desk',desc:'Ngồi chỗ trống bất kỳ trong khu chung',day:250000,month:2500000,furniture:false},
    {id:'fixed',name:'Chỗ ngồi cố định',desc:'Bàn riêng cố định, có tủ khóa',day:350000,month:3500000,furniture:true},
    {id:'private',name:'Phòng riêng',desc:'Cụm 2 bàn có vách ngăn riêng, giá tính theo chỗ',day:550000,month:5200000,furniture:true,minSeats:2}
  ],
  yearDiscount:0.15,
  // Phụ phí nội thất mỗi chỗ. day = phụ phí theo ngày, month = theo tháng
  furniture:[
    {id:'basic',name:'Basic',day:0,month:0,items:['Bàn làm việc 1,2 m','Ghế công thái học cơ bản','Tủ hồ sơ di động']},
    {id:'medium',name:'Medium',day:40000,month:600000,items:['Bàn nâng hạ điện 1 motor','Ghế công thái học tầm trung','Màn hình 24"','Tủ hồ sơ di động']},
    {id:'advanced',name:'Nâng cao',day:90000,month:1400000,items:['Bàn nâng hạ điện 2 motor','Ghế công thái học cao cấp','Màn hình 27" + tay arm','Đèn bàn, kê chân, tủ khóa']}
  ],
  zones:[['all','Tất cả khu vực'],['thu-thiem','Thủ Thiêm'],['saigon','Trung tâm Sài Gòn']]
};
