// Bảng giá coworking MẪU (VND). Thay bằng giá thật khi có. Mọi con số ở đây là giả định để demo.
window.COWORKING={
  vatRate:0.08, // VAT giả định
  // Giá mỗi chỗ ngồi. year = giá tháng × 12 × (1 - yearDiscount)
  plans:[
    {id:'hot',name:'Hot desk',desc:'Any free seat in the shared area',day:250000,month:2500000,furniture:false},
    {id:'fixed',name:'Dedicated desk',desc:'Your own fixed desk with a locker',day:350000,month:3500000,furniture:true},
    {id:'private',name:'Private room',desc:'A 2-desk cluster with its own partitions, priced per seat',day:550000,month:5200000,furniture:true,minSeats:2}
  ],
  yearDiscount:0.15,
  // Phụ phí nội thất mỗi chỗ. day = phụ phí theo ngày, month = theo tháng
  furniture:[
    {id:'basic',name:'Basic',day:0,month:0,items:['1.2 m desk','Basic ergonomic chair','Mobile pedestal']},
    {id:'medium',name:'Medium',day:40000,month:600000,items:['Single-motor sit-stand desk','Mid-range ergonomic chair','24-inch monitor','Mobile pedestal']},
    {id:'advanced',name:'Premium',day:90000,month:1400000,items:['Dual-motor sit-stand desk','High-end ergonomic chair','27-inch monitor on an arm','Desk lamp, footrest, locker']}
  ],
  zones:[['all','All areas'],['saigon','CBD · former District 1'],['quan-10','Former District 10'],['tan-binh','Former Tan Binh'],['quan-7','Phu My Hung · former District 7'],['thu-thiem','Thu Thiem']],
  // Địa điểm THẬT, tổng hợp từ nguồn công khai ngày 23/12/2026. Không phải chào thuê của đơn vị vận hành.
  // status: 'listed' = còn thấy rao cho thuê khi kiểm tra; 'ask' = chỉ thấy ở nguồn cũ hoặc các nguồn trái nhau, phải hỏi lại.
  // price: giá tham khảo công khai, [mức, nguồn, link]. up-gen.com không cập nhật tin từ 07/2020 nên giá trên đó có thể đã cũ.
  places:[
    {id:'upgen-bach-khoa',brand:'UPGen',name:'Bach Khoa',zone:'quan-10',address:'268 Ly Thuong Kiet, Dien Hong, HCMC',at:'On the Bach Khoa University campus',status:'listed',
      plans:['Hot desk','Dedicated desk','Private rooms','Meeting rooms for 2–10'],prices:[['from 2,000,000 ₫/month','up-gen.com','https://www.up-gen.com/location/vietnam/bach-khoa-hcm']],
      perks:['24/7 access','Wifi','Water, coffee, tea','Pantry','Mail handling','Printing and parking: extra charge'],source:'https://www.up-gen.com/location/vietnam/bach-khoa-hcm'},
    {id:'upgen-cong-hoa',brand:'UPGen',name:'Cong Hoa Garden',zone:'tan-binh',address:'20 Cong Hoa, Bay Hien, HCMC',at:'Floor 3',status:'ask',
      plans:['Serviced offices for teams'],prices:[],perks:[],source:'https://www.up-gen.com/location/vietnam/cong-hoa-garden'},
    {id:'upgen-ham-nghi',brand:'UPGen',name:'Ham Nghi',zone:'saigon',address:'87 Ham Nghi, former District 1, HCMC',at:'8-storey building',status:'ask',
      plans:['Hot desk','Dedicated desk','Private rooms','Meeting rooms for 5–12'],prices:[],perks:['24/7 access','Wifi','Water, coffee, tea','Pantry','Printing and parking: extra charge'],source:'https://www.up-gen.com/location/vietnam/ham-nghi'},
    {id:'upgen-five-star',brand:'UPGen',name:'Five Star Tower',zone:'saigon',address:'28 Bis Mac Dinh Chi, Saigon Ward, HCMC',at:'Floors 1–16',status:'ask',warn:'One source reported this branch as closed.',
      plans:['Hot desk','Dedicated desk','Private rooms','Meeting rooms for 5–12'],prices:[['about 5–7 million ₫/person/month','Office Saigon','https://www.officesaigon.vn/coworking-space-hcm.html']],perks:['24/7 access','Wifi','Water, coffee, tea','Pantry','Printing and parking: extra charge'],source:'https://www.up-gen.com/location/vietnam/five-star-tower'},
    {id:'upgen-viettel',brand:'UPGen',name:'Viettel Complex',zone:'quan-10',address:'285 Cach Mang Thang Tam, Hoa Hung, HCMC',at:'Floors 3, 20–22 and 27',status:'ask',
      plans:['Serviced offices for teams'],prices:[['about 5–7 million ₫/person/month','Office Saigon','https://www.officesaigon.vn/coworking-space-hcm.html']],perks:[],source:'https://www.up-gen.com/location/vietnam/viettel-complex'},
    {id:'upgen-president',brand:'UPGen',name:'President Place',zone:'saigon',address:'93 Nguyen Du, Saigon Ward, HCMC',at:'Floor 9',status:'ask',
      plans:['Serviced offices for teams'],prices:[['about 8.1 million ₫/person/month (converted from 310 USD) · 3-month deposit','Office Saigon','https://www.officesaigon.vn/cho-thue-van-phong-tron-goi-upgen-president-place-quan-1.html']],perks:['Reception','Wifi','Pantry','Furniture'],source:'https://www.up-gen.com/location/vietnam/president-place'},
    {id:'upgen-riverbank',brand:'UPGen',name:'Le Meridien · Riverbank',zone:'saigon',address:'3C Ton Duc Thang, Saigon Ward, HCMC',at:'Saigon River view',status:'ask',warn:'One source reported this branch as closed.',
      plans:['Serviced offices for teams'],prices:[['about 5–7 million ₫/person/month','Office Saigon','https://www.officesaigon.vn/coworking-space-hcm.html']],perks:[],source:'https://www.up-gen.com/location/vietnam/le-meridien'},
    {id:'upgen-paragon',brand:'UPGen',name:'Saigon Paragon',zone:'quan-7',address:'3 Nguyen Luong Bang, former District 7, HCMC',at:'Floor 5 · Phu My Hung',status:'ask',
      plans:['Serviced offices for teams'],prices:[],perks:[],source:'https://www.up-gen.com/location/vietnam/paragon'}
  ]
};
