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
  zones:[['all','Tất cả khu vực'],['saigon','Trung tâm · Quận 1 cũ'],['quan-10','Quận 10 cũ'],['tan-binh','Tân Bình cũ'],['quan-7','Phú Mỹ Hưng · Quận 7 cũ'],['thu-thiem','Thủ Thiêm']],
  // Địa điểm THẬT, tổng hợp từ nguồn công khai ngày 23/12/2026. Không phải chào thuê của đơn vị vận hành.
  // status: 'listed' = còn thấy rao cho thuê khi kiểm tra; 'ask' = chỉ thấy ở nguồn cũ hoặc các nguồn trái nhau, phải hỏi lại.
  // price: giá tham khảo công khai, [mức, nguồn, link]. up-gen.com không cập nhật tin từ 07/2020 nên giá trên đó có thể đã cũ.
  places:[
    {id:'upgen-bach-khoa',brand:'UPGen',name:'Bách Khoa',zone:'quan-10',address:'268 Lý Thường Kiệt, Diên Hồng, TP.HCM',at:'Trong khuôn viên ĐH Bách Khoa',status:'listed',
      plans:['Hot desk','Bàn cố định','Phòng riêng','Phòng họp 2–10 người'],prices:[['từ 2.000.000 ₫/tháng','up-gen.com','https://www.up-gen.com/location/vietnam/bach-khoa-hcm'],['từ 2.500.000 ₫/chỗ/tháng','Maison Office','https://maisonoffice.vn/en/serviced-office/ho-chi-minh/up-coworking-bkhcm/']],
      perks:['Ra vào 24/7','Wifi','Nước, cà phê, trà','Pantry','Nhận thư','In ấn, gửi xe: tính phí'],source:'https://www.up-gen.com/location/vietnam/bach-khoa-hcm'},
    {id:'upgen-cong-hoa',brand:'UPGen',name:'Cộng Hòa Garden',zone:'tan-binh',address:'20 Cộng Hòa, Bảy Hiền, TP.HCM',at:'Tầng 3 · cách sân bay Tân Sơn Nhất khoảng 10 phút xe',status:'listed',
      plans:['Phòng riêng 4–10 người','Phòng họp'],prices:[['từ 4.000.000 ₫/chỗ/tháng','Maison Office','https://maisonoffice.vn/en/serviced-office/ho-chi-minh/up-coworking-cong-hoa/']],
      perks:['Lễ tân','Wifi','Trà, cà phê','Pantry','In, scan, photocopy'],source:'https://www.up-gen.com/location/vietnam/cong-hoa-garden'},
    {id:'upgen-ham-nghi',brand:'UPGen',name:'Hàm Nghi',zone:'saigon',address:'87 Hàm Nghi, Quận 1 cũ, TP.HCM',at:'Tòa nhà 8 tầng',status:'ask',
      plans:['Hot desk','Bàn cố định','Phòng riêng','Phòng họp 5–12 người'],prices:[],perks:['Ra vào 24/7','Wifi','Nước, cà phê, trà','Pantry','In ấn, gửi xe: tính phí'],source:'https://www.up-gen.com/location/vietnam/ham-nghi'},
    {id:'upgen-five-star',brand:'UPGen',name:'Five Star Tower',zone:'saigon',address:'28 Bis Mạc Đĩnh Chi, Sài Gòn, TP.HCM',at:'Tầng 1–16',status:'ask',warn:'Có nguồn từng ghi chi nhánh này đã ngừng.',
      plans:['Hot desk','Bàn cố định','Phòng riêng','Phòng họp 5–12 người'],prices:[['khoảng 5–7 triệu ₫/người/tháng','Office Saigon','https://www.officesaigon.vn/coworking-space-hcm.html']],perks:['Ra vào 24/7','Wifi','Nước, cà phê, trà','Pantry','In ấn, gửi xe: tính phí'],source:'https://www.up-gen.com/location/vietnam/five-star-tower'},
    {id:'upgen-viettel',brand:'UPGen',name:'Viettel Complex',zone:'quan-10',address:'285 Cách Mạng Tháng Tám, Hòa Hưng, TP.HCM',at:'Tầng 3, 20–22 và 27',status:'ask',
      plans:['Văn phòng trọn gói theo nhóm'],prices:[['khoảng 5–7 triệu ₫/người/tháng','Office Saigon','https://www.officesaigon.vn/coworking-space-hcm.html']],perks:[],source:'https://www.up-gen.com/location/vietnam/viettel-complex'},
    {id:'upgen-president',brand:'UPGen',name:'President Place',zone:'saigon',address:'93 Nguyễn Du, Sài Gòn, TP.HCM',at:'Tầng 9',status:'ask',
      plans:['Văn phòng trọn gói theo nhóm'],prices:[['310 USD/người/tháng · cọc 3 tháng','Office Saigon','https://www.officesaigon.vn/cho-thue-van-phong-tron-goi-upgen-president-place-quan-1.html']],perks:['Lễ tân','Wifi','Pantry','Bàn ghế'],source:'https://www.up-gen.com/location/vietnam/president-place'},
    {id:'upgen-riverbank',brand:'UPGen',name:'Le Méridien · Riverbank',zone:'saigon',address:'3C Tôn Đức Thắng, Sài Gòn, TP.HCM',at:'Nhìn ra sông Sài Gòn',status:'ask',warn:'Có nguồn từng ghi chi nhánh này đã ngừng.',
      plans:['Văn phòng trọn gói theo nhóm'],prices:[['khoảng 5–7 triệu ₫/người/tháng','Office Saigon','https://www.officesaigon.vn/coworking-space-hcm.html']],perks:[],source:'https://www.up-gen.com/location/vietnam/le-meridien'},
    {id:'upgen-paragon',brand:'UPGen',name:'Saigon Paragon',zone:'quan-7',address:'3 Nguyễn Lương Bằng, Quận 7 cũ, TP.HCM',at:'Tầng 5 · Phú Mỹ Hưng',status:'ask',
      plans:['Văn phòng trọn gói theo nhóm'],prices:[],perks:[],source:'https://www.up-gen.com/location/vietnam/paragon'}
  ]
};
