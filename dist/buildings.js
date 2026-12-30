const BUILDINGS=[
{id:'hallmark',name:'The Hallmark',district:'thu-thiem',zone:'Thu Thiem',address:'15 Tran Bach Dang, An Khanh, HCMC',levels:30,floorplate:'1,600–2,300',ceiling:'2.75',cert:'Green Mark Gold',source:'https://www.savills.com.vn/services/leasing/office/ho-chi-minh/the-hallmark.aspx',sourceName:'Savills Vietnam',description:'A Grade A office building within The Metropole Thu Thiem, at the foot of Ba Son Bridge.',model:{height:218.4,width:126,depth:84,podium:32,chamfer:6},units:[{floor:10,area:150},{floor:18,area:320},{floor:26,area:1600}]},
{id:'mett',name:'The METT',district:'thu-thiem',zone:'Thu Thiem',address:'15 Tran Bach Dang, An Khanh, HCMC',levels:22,floorplate:'1,159–1,621',ceiling:'2.75*',cert:'Green Mark Gold',source:'https://the-mett.com/the-building/',sourceName:'The METT · Building specifications',description:'Offices within The Metropole Thu Thiem. The 2.75 m ceiling height applies to typical floors; some floors differ, see the source.',model:{height:173,width:134,depth:78,podium:25,chamfer:2},units:[{floor:8,area:180},{floor:15,area:450},{floor:20,area:1159}]},
{id:'deutsches',name:'Deutsches Haus',district:'saigon',zone:'CBD · Le Duan',address:'33 Le Duan, Saigon Ward, HCMC',levels:25,floorplate:'~1,500',ceiling:'2.75',cert:'LEED Platinum · DGNB Gold',source:'https://www.savills.com.vn/services/leasing/office/ho-chi-minh/deutsches-haus.aspx',sourceName:'Savills Vietnam',description:'A Grade A+ office building at the corner of Le Duan and Le Van Huu, with a double-skin facade and a sustainability focus.',model:{height:196,width:118,depth:91,podium:22,chamfer:0},units:[{floor:9,area:200},{floor:16,area:500},{floor:23,area:1500}]},
{id:'nexus',name:'The Nexus',district:'saigon',zone:'CBD · Ton Duc Thang',address:'3A–3B Ton Duc Thang, Saigon Ward, HCMC',levels:35,floorplate:'~1,248',ceiling:'2.7',cert:'LEED Gold · WELL Silver',source:'https://www.cushmanwakefield.com/en/vietnam/properties/for-lease/office/district-1/ho-chi-minh-city/3a-3b-ton-duc-thang/international-standard-grade-a-vertical-office-community-the-nexus-l',sourceName:'Cushman & Wakefield',description:'A Grade A office building on Ton Duc Thang. Floor count follows the leasing party; the area options in this demo are simulated.',model:{height:246,width:110,depth:81,podium:24,chamfer:4},units:[{floor:12,area:160},{floor:20,area:400},{floor:32,area:1248}]}
];
// ---- Tòa nhà hạng A bổ sung ----
// Vị trí và hình ảnh: mở trực tiếp từ Google Maps theo tên + địa chỉ (q). Danh sách tên, địa chỉ, số tầng
// tổng hợp từ thông tin công khai ngày 22/12/2026, CHƯA xác minh với chủ tòa nhà. floors=0: chưa có số tầng tin cậy
// (mô hình 3D dùng số tầng giả định). Diện tích sàn, trần, chứng nhận, giá thuê: để "cần xác nhận".
const DISTRICTS=[['all','All'],['saigon','CBD · former District 1'],['thu-thiem','Thu Thiem'],['quan-3','Former District 3'],['quan-7','Phu My Hung · former District 7'],['thu-duc','Saigon Hi-Tech Park'],['da-nang','Da Nang']];
[
// id, tên, khu, địa chỉ, số tầng (0 = chưa rõ), bối cảnh 3D
['marina-ifc','Saigon Marina IFC','saigon','2 Ton Duc Thang, Saigon Ward, HCMC',55,'river-front'],
['bitexco','Bitexco Financial Tower','saigon','2 Hai Trieu, Saigon Ward, HCMC',68,'river-front'],
['vietcombank','Vietcombank Tower','saigon','5 Me Linh Square, Saigon Ward, HCMC',35,'river-front'],
['kross','The Kross','saigon','3A–3B Ton Duc Thang, Saigon Ward, HCMC',0,'river-front'],
['riverfront','Riverfront Financial Centre','saigon','3A–3B Ton Duc Thang, Saigon Ward, HCMC',25,'river-front'],
['times-square','Saigon Times Square','saigon','22–36 Nguyen Hue, Saigon Ward, HCMC',39,'city'],
['saigon-centre-2','Saigon Centre Tower 2','saigon','92–94 Nam Ky Khoi Nghia, Saigon Ward, HCMC',0,'city'],
['saigon-centre-1','Saigon Centre Tower 1','saigon','65 Le Loi, Saigon Ward, HCMC',0,'city'],
['me-linh','Me Linh Point Tower','saigon','2 Ngo Duc Ke, Saigon Ward, HCMC',22,'river-front'],
['sunwah','Sunwah Tower','saigon','115 Nguyen Hue, Saigon Ward, HCMC',22,'city'],
['friendship','Friendship Tower','saigon','31 Le Duan, Saigon Ward, HCMC',21,'boulevard'],
['mplaza','mPlaza Saigon','saigon','39 Le Duan, Saigon Ward, HCMC',0,'boulevard'],
['saigon-tower','Saigon Tower','saigon','29 Le Duan, Saigon Ward, HCMC',18,'boulevard'],
['diamond','Diamond Plaza','saigon','34 Le Duan, Saigon Ward, HCMC',0,'boulevard'],
['vincom','Vincom Center Tower','saigon','72 Le Thanh Ton, Saigon Ward, HCMC',0,'city'],
['sonatus','Sonatus Building','saigon','15 Le Thanh Ton, Saigon Ward, HCMC',23,'city'],
['lim-3','Lim Tower 3','saigon','29A Nguyen Dinh Chieu, Tan Dinh, HCMC',26,'city'],
['parc','Parc Tower','saigon','72 Vo Thi Sau, Tan Dinh, HCMC',21,'city'],
['merit','ThaiSquare The Merit','saigon','43–45–47 Nguyen Thi Minh Khai, Saigon Ward, HCMC',19,'city'],
['ab','AB Tower','saigon','76A Le Lai, Ben Thanh, HCMC',25,'boulevard'],
['lancaster','Lancaster Legacy','saigon','230 Nguyen Trai, Cau Ong Lanh, HCMC',0,'city'],
['opusk','The OpusK','thu-thiem','Lot 1-14, Song Viet complex, An Khanh, HCMC',30,'river-left'],
['galleria','The Galleria Residence','thu-thiem','20 Nguyen Thien Thanh, An Khanh, HCMC',0,'river-left'],
['centec','Centec Tower','quan-3','72–74 Nguyen Thi Minh Khai, Xuan Hoa, HCMC',25,'city'],
['daikin','Daikin Tower','quan-3','10 Quoc Te Square, Xuan Hoa, HCMC',0,'boulevard'],
['pearl-5','Pearl 5 Tower','quan-3','5 Le Quy Don, Xuan Hoa, HCMC',0,'city'],
['pmh-tower','Phu My Hung Tower','quan-7','101 Ton Dat Tien, Tan My, HCMC',24,'boulevard'],
['mapletree','Mapletree Business Centre','quan-7','1060 Nguyen Van Linh, Tan Hung, HCMC',0,'boulevard'],
['uoa','UOA Tower','quan-7','6 Tan Trao, Tan My, HCMC',23,'boulevard'],
['cobi','Cobi Tower 1–2','quan-7','69 Hoang Van Thai, Tan My, HCMC',0,'city'],
['hongfu','HongFu Plaza','quan-7','Lot C6B, South City new urban area, Tan My, HCMC',18,'boulevard'],
['1hub-2','Saigon 1Hub Tower 2','thu-duc','Lot C1-2, D1 Street, Saigon Hi-Tech Park, Tang Nhon Phu, HCMC',0,'boulevard']
].forEach(([id,name,district,address,floors,ctx],i)=>{
  const levels=floors||[18,20,16,22][i%4],n=levels-4,at=k=>Math.min(levels-1,Math.max(6,5+Math.round(n*k)));
  BUILDINGS.push({id,name,district,address,levels,levelsKnown:!!floors,ctx,unverified:true,grade:'A',
    zone:district==='saigon'?'CBD · '+address.split(',')[0].replace(/^[\dA-Z–\-]+\s(?=\D)/,''):DISTRICTS.find(d=>d[0]===district)[1],
    floorplate:null,ceiling:null,cert:null,description:`A Grade A office building at ${address}.`,
    model:{height:Math.round(Math.min(340,n*8)),width:96+(i*37)%44,depth:70+(i*23)%28,podium:20+(i*7)%12,chamfer:(i%3)*4},
    units:[{floor:at(.25),area:160},{floor:at(.55),area:400},{floor:at(.85),area:1000}]});
});
// The Kross: có thông số từ CBRE
Object.assign(BUILDINGS.find(b=>b.id==='kross'),{levels:36,levelsKnown:true,unverified:false,floorplate:'985–1,028',source:'https://www.cbrevietnam.com/properties/office-for-lease/ho-chi-minh/district-1/the-kross',sourceName:'CBRE Vietnam',model:{height:246,width:112,depth:84,podium:24,chamfer:0},units:[{floor:12,area:160},{floor:21,area:400},{floor:31,area:985}]});
// ---- Đà Nẵng ---- (nguồn CBRE Việt Nam, xem ngày 22/12/2026; các tòa không có nguồn thì để chưa xác minh)
const CBRE_DN='https://www.cbrevietnam.com/properties/office-for-lease/da-nang/';
[
// id, tên, địa chỉ, số tầng (0 = chưa rõ), sàn, trần, trang CBRE, hạng, ghi chú
['indochina','Indochina Riverside Towers','74 Bach Dang, Hai Chau, Da Nang',12,'665.8','2.65','indochina-riverside-towers',null,'A 12-storey office block in a residential and retail complex overlooking the Han River.'],
['viettel','Viettel TechHub Da Nang','2 Thang 9 Street, Hoa Cuong, Da Nang',18,'1,285','2.7','viettel-techhub-danang','A','Completion expected in Q2 2027. No street number yet; the position on the model is a placeholder on 2 Thang 9 Street.'],
['crystal','Crystal Tower','65 Hai Phong, Hai Chau, Da Nang',26,'1,600','2.6','crystal-tower',null,'Completed in 2020, near the junction of Hai Phong and Ngo Gia Tu. Google Maps has no place under this name, so the current name needs confirming.'],
['pvfc','PVFC Building (PVcomBank)','2, 30 Thang 4 Street, Hoa Cuong, Da Nang',15,null,null,'pvfc-building',null,'15 office floors, completed in 2010.'],
['vinh-trung','Vinh Trung Plaza','Hung Vuong, Thanh Khe, Da Nang',13,'725','3.2','vinh-trung-plaza',null,'A retail and office complex, completed in 2008.'],
['post-office','Post Office Building','155 Nguyen Van Linh, Thanh Khe, Da Nang',11,null,null,'post-office',null,'Total leasable area of 14,449 m² according to CBRE.'],
['software-park','Da Nang Software Park','2 Quang Trung, Hai Chau, Da Nang',0,null,null,null,null,'A concentrated IT park, suited to software companies.'],
['phi-long','Phi Long Building','52 Nguyen Van Linh, Hai Chau, Da Nang',0,null,null,null,null,'An office building on Nguyen Van Linh.'],
['shb','SHB Da Nang Building','6 Nguyen Van Linh, Hai Chau, Da Nang',0,null,null,null,null,'An office building near the start of Nguyen Van Linh, on the Han River side.'],
['thanh-loi','Thanh Loi Building','3 Le Dinh Ly, Thanh Khe, Da Nang',0,null,null,null,null,'An office building near the junction of Nguyen Van Linh and Le Dinh Ly.']
].forEach(([id,name,address,floors,floorplate,ceiling,page,grade,description],i)=>{
  const levels=floors||[14,16,12,15][i%4],n=levels-4,at=k=>Math.min(levels-1,Math.max(6,5+Math.round(n*k))),full=floorplate?Math.floor(Number(floorplate.replace('.','').replace(',','.'))):700;
  BUILDINGS.push({id:'dn-'+id,name,district:'da-nang',city:'da-nang',zone:'Da Nang · '+address.split(',').at(-2).trim(),address,levels,levelsKnown:!!floors,unverified:!page,grade,floorplate,ceiling,cert:null,description,placeApprox:id==='viettel',
    source:page&&CBRE_DN+page,sourceName:page&&'CBRE Vietnam',model:{height:Math.max(76,Math.round(n*9)),width:92+(i*29)%36,depth:68+(i*17)%22,podium:20+(i*5)%9,chamfer:(i%3)*4},
    units:[{floor:at(.15),area:150},{floor:at(.5),area:300},{floor:at(.85),area:full}]});
});
// Địa chỉ theo lô không tìm được trên Google Maps: dùng tên địa điểm của Google
const MAP_NAME={opusk:'The Opusk, Luong Dinh Cua, Thu Thiem','1hub-2':'OneHub Saigon, D1 Street, Saigon Hi-Tech Park','dn-crystal':'65 Hai Phong, Hai Chau, Da Nang','dn-viettel':'2 Thang 9 Street, Hoa Cuong, Da Nang','dn-post-office':'155 Nguyen Van Linh, Thanh Khe, Da Nang','dn-pvfc':'PVcomBank, 2, 30 Thang 4 Street, Da Nang','dn-shb':'SHB, 06 Nguyen Van Linh, Da Nang','dn-software-park':'Software Park, 02 Quang Trung, Da Nang'};
const mapQuery=b=>encodeURIComponent(MAP_NAME[b.id]||b.name+', '+b.address.replace(/–/g,'-'));
const mapLink=b=>'https://www.google.com/maps/search/?api=1&query='+mapQuery(b);
const mapEmbed=(b,type='k')=>'https://maps.google.com/maps?q='+mapQuery(b)+'&hl=en&t='+type+'&z=18&output=embed';
window.currentBuilding=BUILDINGS[0];
