const BUILDINGS=[
{id:'hallmark',name:'The Hallmark',district:'thu-thiem',zone:'Thủ Thiêm',address:'15 Trần Bạch Đằng, An Khánh, TP.HCM',levels:30,floorplate:'1.600–2.300',ceiling:'2,75',cert:'Green Mark Gold',source:'https://www.savills.com.vn/services/leasing/office/ho-chi-minh/the-hallmark.aspx',sourceName:'Savills Việt Nam',description:'Tòa nhà văn phòng hạng A trong khu phức hợp The Metropole Thủ Thiêm, tại cửa ngõ cầu Ba Son.',model:{height:218.4,width:126,depth:84,podium:32,chamfer:6},units:[{floor:10,area:150},{floor:18,area:320},{floor:26,area:1600}]},
{id:'mett',name:'The METT',district:'thu-thiem',zone:'Thủ Thiêm',address:'15 Trần Bạch Đằng, An Khánh, TP.HCM',levels:22,floorplate:'1.159–1.621',ceiling:'2,75*',cert:'Green Mark Gold',source:'https://the-mett.com/the-building/',sourceName:'The METT · Building specifications',description:'Văn phòng thuộc The Metropole Thủ Thiêm. Thông số trần 2,75 m áp dụng các tầng điển hình; có ngoại lệ theo tầng, xem nguồn.',model:{height:173,width:134,depth:78,podium:25,chamfer:2},units:[{floor:8,area:180},{floor:15,area:450},{floor:20,area:1159}]},
{id:'deutsches',name:'Deutsches Haus',district:'saigon',zone:'Trung tâm · Lê Duẩn',address:'33 Lê Duẩn, Sài Gòn, TP.HCM',levels:25,floorplate:'~1.500',ceiling:'2,75',cert:'LEED Platinum · DGNB Gold',source:'https://www.savills.com.vn/services/leasing/office/ho-chi-minh/deutsches-haus.aspx',sourceName:'Savills Việt Nam',description:'Tòa nhà văn phòng hạng A+ tại góc Lê Duẩn và Lê Văn Hưu, với mặt đứng hai lớp và định hướng bền vững.',model:{height:196,width:118,depth:91,podium:22,chamfer:0},units:[{floor:9,area:200},{floor:16,area:500},{floor:23,area:1500}]},
{id:'nexus',name:'The Nexus',district:'saigon',zone:'Trung tâm · Tôn Đức Thắng',address:'3A–3B Tôn Đức Thắng, Sài Gòn, TP.HCM',levels:35,floorplate:'~1.248',ceiling:'2,7',cert:'LEED Gold · WELL Silver',source:'https://www.cushmanwakefield.com/en/vietnam/properties/for-lease/office/district-1/ho-chi-minh-city/3a-3b-ton-duc-thang/international-standard-grade-a-vertical-office-community-the-nexus-l',sourceName:'Cushman & Wakefield',description:'Tòa nhà văn phòng hạng A tại Tôn Đức Thắng. Số tầng dùng theo thông tin đơn vị cho thuê; các phương án diện tích trong demo là giả lập.',model:{height:246,width:110,depth:81,podium:24,chamfer:4},units:[{floor:12,area:160},{floor:20,area:400},{floor:32,area:1248}]}
];
// ---- Tòa nhà hạng A bổ sung ----
// Vị trí và hình ảnh: mở trực tiếp từ Google Maps theo tên + địa chỉ (q). Danh sách tên, địa chỉ, số tầng
// tổng hợp từ thông tin công khai ngày 22/12/2026, CHƯA xác minh với chủ tòa nhà. floors=0: chưa có số tầng tin cậy
// (mô hình 3D dùng số tầng giả định). Diện tích sàn, trần, chứng nhận, giá thuê: để "cần xác nhận".
const DISTRICTS=[['all','Tất cả'],['saigon','Trung tâm · Quận 1 cũ'],['thu-thiem','Thủ Thiêm'],['quan-3','Quận 3 cũ'],['quan-7','Phú Mỹ Hưng · Quận 7 cũ'],['thu-duc','Khu Công nghệ cao'],['da-nang','Đà Nẵng']];
[
// id, tên, khu, địa chỉ, số tầng (0 = chưa rõ), bối cảnh 3D
['marina-ifc','Saigon Marina IFC','saigon','2 Tôn Đức Thắng, Sài Gòn, TP.HCM',55,'river-front'],
['bitexco','Bitexco Financial Tower','saigon','2 Hải Triều, Sài Gòn, TP.HCM',68,'river-front'],
['vietcombank','Vietcombank Tower','saigon','5 Công trường Mê Linh, Sài Gòn, TP.HCM',35,'river-front'],
['kross','The Kross','saigon','3A–3B Tôn Đức Thắng, Sài Gòn, TP.HCM',0,'river-front'],
['riverfront','Riverfront Financial Centre','saigon','3A–3B Tôn Đức Thắng, Sài Gòn, TP.HCM',25,'river-front'],
['times-square','Saigon Times Square','saigon','22–36 Nguyễn Huệ, Sài Gòn, TP.HCM',39,'city'],
['saigon-centre-2','Saigon Centre Tower 2','saigon','92–94 Nam Kỳ Khởi Nghĩa, Sài Gòn, TP.HCM',0,'city'],
['saigon-centre-1','Saigon Centre Tower 1','saigon','65 Lê Lợi, Sài Gòn, TP.HCM',0,'city'],
['me-linh','Mê Linh Point Tower','saigon','2 Ngô Đức Kế, Sài Gòn, TP.HCM',22,'river-front'],
['sunwah','Sunwah Tower','saigon','115 Nguyễn Huệ, Sài Gòn, TP.HCM',22,'city'],
['friendship','Friendship Tower','saigon','31 Lê Duẩn, Sài Gòn, TP.HCM',21,'boulevard'],
['mplaza','mPlaza Saigon','saigon','39 Lê Duẩn, Sài Gòn, TP.HCM',0,'boulevard'],
['saigon-tower','Saigon Tower','saigon','29 Lê Duẩn, Sài Gòn, TP.HCM',18,'boulevard'],
['diamond','Diamond Plaza','saigon','34 Lê Duẩn, Sài Gòn, TP.HCM',0,'boulevard'],
['vincom','Vincom Center Tower','saigon','72 Lê Thánh Tôn, Sài Gòn, TP.HCM',0,'city'],
['sonatus','Sonatus Building','saigon','15 Lê Thánh Tôn, Sài Gòn, TP.HCM',23,'city'],
['lim-3','Lim Tower 3','saigon','29A Nguyễn Đình Chiểu, Tân Định, TP.HCM',26,'city'],
['parc','Parc Tower','saigon','72 Võ Thị Sáu, Tân Định, TP.HCM',21,'city'],
['merit','ThaiSquare The Merit','saigon','43–45–47 Nguyễn Thị Minh Khai, Sài Gòn, TP.HCM',19,'city'],
['ab','AB Tower','saigon','76A Lê Lai, Bến Thành, TP.HCM',25,'boulevard'],
['lancaster','Lancaster Legacy','saigon','230 Nguyễn Trãi, Cầu Ông Lãnh, TP.HCM',0,'city'],
['opusk','The OpusK','thu-thiem','Lô 1-14, Khu phức hợp Sóng Việt, An Khánh, TP.HCM',30,'river-left'],
['galleria','The Galleria Residence','thu-thiem','20 Nguyễn Thiện Thành, An Khánh, TP.HCM',0,'river-left'],
['centec','Centec Tower','quan-3','72–74 Nguyễn Thị Minh Khai, Xuân Hòa, TP.HCM',25,'city'],
['daikin','Daikin Tower','quan-3','10 Công trường Quốc Tế, Xuân Hòa, TP.HCM',0,'boulevard'],
['pearl-5','Pearl 5 Tower','quan-3','5 Lê Quý Đôn, Xuân Hòa, TP.HCM',0,'city'],
['pmh-tower','Phú Mỹ Hưng Tower','quan-7','101 Tôn Dật Tiên, Tân Mỹ, TP.HCM',24,'boulevard'],
['mapletree','Mapletree Business Centre','quan-7','1060 Nguyễn Văn Linh, Tân Hưng, TP.HCM',0,'boulevard'],
['uoa','UOA Tower','quan-7','6 Tân Trào, Tân Mỹ, TP.HCM',23,'boulevard'],
['cobi','Cobi Tower 1–2','quan-7','69 Hoàng Văn Thái, Tân Mỹ, TP.HCM',0,'city'],
['hongfu','HongFu Plaza','quan-7','Lô C6B, Đô thị mới Nam Thành phố, Tân Mỹ, TP.HCM',18,'boulevard'],
['1hub-2','Saigon 1Hub Tower 2','thu-duc','Lô C1-2, đường D1, Khu Công nghệ cao, Tăng Nhơn Phú, TP.HCM',0,'boulevard']
].forEach(([id,name,district,address,floors,ctx],i)=>{
  const levels=floors||[18,20,16,22][i%4],n=levels-4,at=k=>Math.min(levels-1,Math.max(6,5+Math.round(n*k)));
  BUILDINGS.push({id,name,district,address,levels,levelsKnown:!!floors,ctx,unverified:true,grade:'A',
    zone:district==='saigon'?'Trung tâm · '+address.split(',')[0].replace(/^[\dA-Z–\-]+\s(?=\D)/,''):DISTRICTS.find(d=>d[0]===district)[1],
    floorplate:null,ceiling:null,cert:null,description:`Tòa nhà văn phòng hạng A tại ${address}.`,
    model:{height:Math.round(Math.min(340,n*8)),width:96+(i*37)%44,depth:70+(i*23)%28,podium:20+(i*7)%12,chamfer:(i%3)*4},
    units:[{floor:at(.25),area:160},{floor:at(.55),area:400},{floor:at(.85),area:1000}]});
});
// The Kross: có thông số từ CBRE
Object.assign(BUILDINGS.find(b=>b.id==='kross'),{levels:36,levelsKnown:true,unverified:false,floorplate:'985–1.028',source:'https://www.cbrevietnam.com/properties/office-for-lease/ho-chi-minh/district-1/the-kross',sourceName:'CBRE Việt Nam',model:{height:246,width:112,depth:84,podium:24,chamfer:0},units:[{floor:12,area:160},{floor:21,area:400},{floor:31,area:985}]});
// ---- Đà Nẵng ---- (nguồn CBRE Việt Nam, xem ngày 22/12/2026; các tòa không có nguồn thì để chưa xác minh)
const CBRE_DN='https://www.cbrevietnam.com/properties/office-for-lease/da-nang/';
[
// id, tên, địa chỉ, số tầng (0 = chưa rõ), sàn, trần, trang CBRE, hạng, ghi chú
['indochina','Indochina Riverside Towers','74 Bạch Đằng, Hải Châu, Đà Nẵng',12,'665,8','2,65','indochina-riverside-towers',null,'Khối văn phòng 12 tầng trong tổ hợp căn hộ, thương mại nhìn ra sông Hàn.'],
['viettel','Viettel TechHub Đà Nẵng','Đường 2 Tháng 9, Hòa Cường, Đà Nẵng',18,'1.285','2,7','viettel-techhub-danang','A','Dự kiến hoàn thành quý 2/2027. Chưa có số nhà, vị trí trên mô hình chỉ là đặt tạm trên đường 2 Tháng 9.'],
['crystal','Crystal Tower','65 Hải Phòng, Hải Châu, Đà Nẵng',26,'1.600','2,6','crystal-tower',null,'Hoàn thành năm 2020, gần giao lộ Hải Phòng và Ngô Gia Tự. Google Maps chưa có địa điểm mang tên này, cần xác nhận tên hiện tại.'],
['pvfc','PVFC Building (PVcomBank)','2 đường 30 Tháng 4, Hòa Cường, Đà Nẵng',15,null,null,'pvfc-building',null,'15 tầng văn phòng, hoàn thành năm 2010.'],
['vinh-trung','Vĩnh Trung Plaza','Hùng Vương, Thanh Khê, Đà Nẵng',13,'725','3,2','vinh-trung-plaza',null,'Tổ hợp thương mại và văn phòng, hoàn thành năm 2008.'],
['post-office','Tòa nhà Bưu điện','155 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng',11,null,null,'post-office',null,'Tổng diện tích cho thuê 14.449 m² theo CBRE.'],
['software-park','Công viên phần mềm Đà Nẵng','2 Quang Trung, Hải Châu, Đà Nẵng',0,null,null,null,null,'Khu công nghệ thông tin tập trung, phù hợp doanh nghiệp phần mềm.'],
['phi-long','Tòa nhà Phi Long','52 Nguyễn Văn Linh, Hải Châu, Đà Nẵng',0,null,null,null,null,'Tòa nhà văn phòng trên trục Nguyễn Văn Linh.'],
['shb','Tòa nhà SHB Đà Nẵng','6 Nguyễn Văn Linh, Hải Châu, Đà Nẵng',0,null,null,null,null,'Tòa nhà văn phòng gần đầu đường Nguyễn Văn Linh, phía sông Hàn.'],
['thanh-loi','Thành Lợi Building','3 Lê Đình Lý, Thanh Khê, Đà Nẵng',0,null,null,null,null,'Tòa nhà văn phòng gần giao lộ Nguyễn Văn Linh và Lê Đình Lý.']
].forEach(([id,name,address,floors,floorplate,ceiling,page,grade,description],i)=>{
  const levels=floors||[14,16,12,15][i%4],n=levels-4,at=k=>Math.min(levels-1,Math.max(6,5+Math.round(n*k))),full=floorplate?Math.floor(Number(floorplate.replace('.','').replace(',','.'))):700;
  BUILDINGS.push({id:'dn-'+id,name,district:'da-nang',city:'da-nang',zone:'Đà Nẵng · '+address.split(',').at(-2).trim(),address,levels,levelsKnown:!!floors,unverified:!page,grade,floorplate,ceiling,cert:null,description,placeApprox:id==='viettel',
    source:page&&CBRE_DN+page,sourceName:page&&'CBRE Việt Nam',model:{height:Math.max(76,Math.round(n*9)),width:92+(i*29)%36,depth:68+(i*17)%22,podium:20+(i*5)%9,chamfer:(i%3)*4},
    units:[{floor:at(.15),area:150},{floor:at(.5),area:300},{floor:at(.85),area:full}]});
});
// Địa chỉ theo lô không tìm được trên Google Maps: dùng tên địa điểm của Google
const MAP_NAME={opusk:'The Opusk, Lương Định Của, Thủ Thiêm','1hub-2':'OneHub Saigon, đường D1, Khu Công nghệ cao','dn-crystal':'65 Hải Phòng, Hải Châu, Đà Nẵng','dn-viettel':'Đường 2 Tháng 9, Hòa Cường, Đà Nẵng','dn-post-office':'155 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng','dn-pvfc':'PVcomBank, 2 đường 30 Tháng 4, Đà Nẵng','dn-shb':'SHB, 06 Nguyễn Văn Linh, Đà Nẵng','dn-software-park':'Công viên phần mềm 02 Quang Trung, Đà Nẵng'};
const mapQuery=b=>encodeURIComponent(MAP_NAME[b.id]||b.name+', '+b.address.replace(/–/g,'-'));
const mapLink=b=>'https://www.google.com/maps/search/?api=1&query='+mapQuery(b);
const mapEmbed=(b,type='k')=>'https://maps.google.com/maps?q='+mapQuery(b)+'&hl=vi&t='+type+'&z=18&output=embed';
window.currentBuilding=BUILDINGS[0];
