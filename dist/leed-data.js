// Tòa nhà văn phòng có chứng nhận LEED ở TP.HCM. Cấp, điểm và ngày tổng hợp từ nguồn công khai; danh bạ USGBC chưa đối chiếu hết (xem ghi chú từng tòa).
// id: trùng BUILDINGS nếu tòa có trong app. date: YYYY-MM-DD, YYYY hoặc null. type: chỉ ghi khi nguồn nói rõ. pts: null = nguồn không nêu điểm.
window.LEED=(()=>{
const L20=['Saigon Office, list of 20 buildings','https://saigonoffice.com.vn/cac-toa-nha-dat-tieu-chuan-leed-tai-tphcm.html'],L16=['Saigon Office, District 1 list','https://saigonoffice.com.vn/toa-nha-van-phong-dat-chung-nhan-xanh-tai-quan-1-tp-hcm.html'],SC=['Saigon Centre','https://office.saigoncentre.com.vn/awards'];
const P='Platinum',G='Gold',OM='Building operations (O+M)',BD='Design and construction (BD+C)';
const rows=[
// id, tên, địa chỉ (tòa ngoài app), cấp, điểm, phiên bản, ngày cấp, loại, chứng nhận khác, nguồn, ghi chú
['vietcombank',0,0,P,85,'v4.1','2024-08-30',OM,'WELL Gold',L20],
['deutsches',0,0,P,84,'v2009','2017-11-23',BD,'WELL Platinum, DGNB Gold',L20,'Also holds a Platinum operations certificate from 2024.'],
[0,'Etown 6','364 Cong Hoa, former Tan Binh',P,83,'v4','2024-09-15',0,0,L20],
['me-linh',0,0,P,81,'v4.1','2024-01-18',0,'WELL Gold, Green Mark Platinum',L20],
['mplaza',0,0,P,80,'v4.1','2023-12-15',OM,0,L20],
['saigon-centre-1',0,0,P,null,'v4.1','2025-12-15',OM,'Green Mark Gold',SC],
['ab',0,0,P,null,'v4.1','2025-12-04',0,0,L16],
['saigon-centre-2',0,0,P,null,'v4.1','2025-11-19',OM,'Green Mark Gold',SC],
['saigon-tower',0,0,P,null,'v4.1','2025',OM,'I-REC',['Office Saigon','https://www.officesaigon.vn/toa-nha-saigon-tower.html'],'Certification date: one source says 30 Sep, another 30 Nov 2025.'],
['daikin',0,0,P,null,'v4','2025',BD,'WELL Platinum, LOTUS Platinum',['Nikken Sekkei','https://www.nikken.jp/en/news/press_release/2026_03_12.html'],'Year based on the announcement.'],
[0,'Centre Point','106 Nguyen Van Troi, former Phu Nhuan',P,null,0,null,0,0,['Savills','https://vn.savills.com.vn/services/leasing/office/ho-chi-minh/centre-point.aspx']],
[0,'Manulife Plaza','75 Hoang Van Thai, former District 7',G,79,'v4.1','2024-02-25',0,0,L20],
[0,'Etown Central','11 Doan Van Bo, former District 4',G,71,'v2009','2018-03-21',0,0,L20],
[0,'Metro 5 Building','648 Cach Mang Thang 8, former District 3',G,67,'v2009','2017-05-09',0,0,L20],
[0,'ResGreen Tower','7A Thoai Ngoc Hau, former Tan Phu',G,66,'v2009','2021-01-27',0,0,L20],
[0,'President Place','93 Nguyen Du, former District 1',G,64,'v2009','2012-12-05',0,0,L20],
['merit',0,0,G,63,'v4','2024-09-15',0,0,L20],
[0,'Techcombank Saigon Tower','23 Le Duan, former District 1',G,63,'v4','2024-01-23',0,0,L20],
['pmh-tower',0,0,G,63,'v2009','2021-08-25',0,0,L20],
['nexus',0,0,G,61,'v4','2024-06-10',0,'WELL Silver, EDGE',L20],
['friendship',0,0,G,61,'v4','2020-09-01',0,'WELL Gold',L20],
['riverfront',0,0,G,60,'v4','2024-06-12',0,'WELL Core',L20,'Points taken from the entry "The NEXUS Tower 2", which has the same address and certification date.'],
[0,'Newtecons Tower','96 Phan Dang Luu, former Phu Nhuan',G,60,'v4','2022-01-25',BD,0,['USGBC','https://www.usgbc.org/projects/newtecons-tower?view=overview'],'Points from Saigon Office.'],
['marina-ifc',0,0,G,null,'v4','2025-06-05',0,'WELL Gold',L16],
[0,'The Metropolitan','235 Dong Khoi, former District 1',G,null,'v4','2024-05-13',0,0,L16],
['kross',0,0,G,null,0,null,0,'WELL',['The Kross','https://thekross.com.vn/the-kross-grade-a-office/']],
[0,'OfficeHaus','32 Tan Thang, former Tan Phu',G,null,0,null,0,0,['Savills','https://vn.savills.com.vn/services/leasing/office/ho-chi-minh/officehaus.aspx']],
[0,'OneHub Saigon (BP1)','Lot C1-2, D1 Street, Saigon Hi-Tech Park','Silver',51,'v2009','2019-10-10',0,0,L20,'It is unclear whether BP1 is the Tower 2 in the building list.'],
['mapletree',0,0,'Certified',45,'v4','2017-11-21',0,0,L20],
[0,'3 Bees Tower','281 Nguyen Van Troi, former Phu Nhuan','Certified',41,'v4','2020-10-21',0,0,L20]
];
const day=d=>!d?'date not known':d.length===4?'certified in '+d:'certified '+enDate(d);
const list=rows.map(([id,name,address,level,pts,version,date,type,more,source,note])=>{const b=id&&BUILDINGS.find(v=>v.id===id);
  const r={id:b?id:null,name:b?b.name:name,address:b?b.address.replace(', TP.HCM',''):address,level,pts,version,date,day:day(date),type,more,source,note};
  if(b){b.leed=r;b.cert=[`LEED ${level}`,...(more?more.split(', '):[])].join(' · ')}return r});
return {checked:'29 Dec 2026',list,levels:[['Platinum',80,110],['Gold',60,79],['Silver',50,59],['Certified',40,49]]};
})();
