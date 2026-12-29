// Tòa nhà văn phòng có chứng nhận LEED ở TP.HCM. Cấp, điểm và ngày tổng hợp từ nguồn công khai; danh bạ USGBC chưa đối chiếu hết (xem ghi chú từng tòa).
// id: trùng BUILDINGS nếu tòa có trong app. date: YYYY-MM-DD, YYYY hoặc null. type: chỉ ghi khi nguồn nói rõ. pts: null = nguồn không nêu điểm.
window.LEED=(()=>{
const L20=['Saigon Office, danh sách 20 tòa','https://saigonoffice.com.vn/cac-toa-nha-dat-tieu-chuan-leed-tai-tphcm.html'],L16=['Saigon Office, danh sách Quận 1','https://saigonoffice.com.vn/toa-nha-van-phong-dat-chung-nhan-xanh-tai-quan-1-tp-hcm.html'],SC=['Saigon Centre','https://office.saigoncentre.com.vn/awards'];
const P='Platinum',G='Gold',OM='Vận hành tòa nhà (O+M)',BD='Thiết kế và xây dựng (BD+C)';
const rows=[
// id, tên, địa chỉ (tòa ngoài app), cấp, điểm, phiên bản, ngày cấp, loại, chứng nhận khác, nguồn, ghi chú
['vietcombank',0,0,P,85,'v4.1','2024-08-30',OM,'WELL Gold',L20],
['deutsches',0,0,P,84,'v2009','2017-11-23',BD,'WELL Platinum, DGNB Gold',L20,'Có thêm chứng nhận vận hành Platinum năm 2024.'],
[0,'Etown 6','364 Cộng Hòa, Tân Bình cũ',P,83,'v4','2024-09-15',0,0,L20],
['me-linh',0,0,P,81,'v4.1','2024-01-18',0,'WELL Gold, Green Mark Platinum',L20],
['mplaza',0,0,P,80,'v4.1','2023-12-15',OM,0,L20],
['saigon-centre-1',0,0,P,null,'v4.1','2025-12-15',OM,'Green Mark Gold',SC],
['ab',0,0,P,null,'v4.1','2025-12-04',0,0,L16],
['saigon-centre-2',0,0,P,null,'v4.1','2025-11-19',OM,'Green Mark Gold',SC],
['saigon-tower',0,0,P,null,'v4.1','2025',OM,'I-REC',['Office Saigon','https://www.officesaigon.vn/toa-nha-saigon-tower.html'],'Ngày cấp: nguồn ghi 30/9, nguồn khác ghi 30/11/2025.'],
['daikin',0,0,P,null,'v4','2025',BD,'WELL Platinum, LOTUS Platinum',['Nikken Sekkei','https://www.nikken.jp/en/news/press_release/2026_03_12.html'],'Năm theo thời điểm công bố.'],
[0,'Centre Point','106 Nguyễn Văn Trỗi, Phú Nhuận cũ',P,null,0,null,0,0,['Savills','https://vn.savills.com.vn/services/leasing/office/ho-chi-minh/centre-point.aspx']],
[0,'Manulife Plaza','75 Hoàng Văn Thái, Quận 7 cũ',G,79,'v4.1','2024-02-25',0,0,L20],
[0,'Etown Central','11 Đoàn Văn Bơ, Quận 4 cũ',G,71,'v2009','2018-03-21',0,0,L20],
[0,'Metro 5 Building','648 Cách Mạng Tháng 8, Quận 3 cũ',G,67,'v2009','2017-05-09',0,0,L20],
[0,'ResGreen Tower','7A Thoại Ngọc Hầu, Tân Phú cũ',G,66,'v2009','2021-01-27',0,0,L20],
[0,'President Place','93 Nguyễn Du, Quận 1 cũ',G,64,'v2009','2012-12-05',0,0,L20],
['merit',0,0,G,63,'v4','2024-09-15',0,0,L20],
[0,'Techcombank Saigon Tower','23 Lê Duẩn, Quận 1 cũ',G,63,'v4','2024-01-23',0,0,L20],
['pmh-tower',0,0,G,63,'v2009','2021-08-25',0,0,L20],
['nexus',0,0,G,61,'v4','2024-06-10',0,'WELL Silver, EDGE',L20],
['friendship',0,0,G,61,'v4','2020-09-01',0,'WELL Gold',L20],
['riverfront',0,0,G,60,'v4','2024-06-12',0,'WELL Core',L20,'Điểm lấy từ dòng "The NEXUS Tower 2", vì trùng địa chỉ và ngày cấp.'],
[0,'Newtecons Tower','96 Phan Đăng Lưu, Phú Nhuận cũ',G,60,'v4','2022-01-25',BD,0,['USGBC','https://www.usgbc.org/projects/newtecons-tower?view=overview'],'Điểm theo Saigon Office.'],
['marina-ifc',0,0,G,null,'v4','2025-06-05',0,'WELL Gold',L16],
[0,'The Metropolitan','235 Đồng Khởi, Quận 1 cũ',G,null,'v4','2024-05-13',0,0,L16],
['kross',0,0,G,null,0,null,0,'WELL',['The Kross','https://thekross.com.vn/the-kross-grade-a-office/']],
[0,'OfficeHaus','32 Tân Thắng, Tân Phú cũ',G,null,0,null,0,0,['Savills','https://vn.savills.com.vn/services/leasing/office/ho-chi-minh/officehaus.aspx']],
[0,'OneHub Saigon (BP1)','Lô C1-2, đường D1, Khu Công nghệ cao','Silver',51,'v2009','2019-10-10',0,0,L20,'Chưa rõ BP1 có phải Tower 2 trong danh sách tòa nhà hay không.'],
['mapletree',0,0,'Certified',45,'v4','2017-11-21',0,0,L20],
[0,'3 Bees Tower','281 Nguyễn Văn Trỗi, Phú Nhuận cũ','Certified',41,'v4','2020-10-21',0,0,L20]
];
const day=d=>!d?'chưa rõ ngày cấp':d.length===4?'năm '+d:'cấp '+d.split('-').reverse().map(Number).join('/');
const list=rows.map(([id,name,address,level,pts,version,date,type,more,source,note])=>{const b=id&&BUILDINGS.find(v=>v.id===id);
  const r={id:b?id:null,name:b?b.name:name,address:b?b.address.replace(', TP.HCM',''):address,level,pts,version,date,day:day(date),type,more,source,note};
  if(b){b.leed=r;b.cert=[`LEED ${level}`,...(more?more.split(', '):[])].join(' · ')}return r});
return {checked:'29/12/2026',list,levels:[['Platinum',80,110],['Gold',60,79],['Silver',50,59],['Certified',40,49]]};
})();
