// Mạng đường quanh các tòa nhà, số hóa gần đúng (±5–10 m) từ OpenStreetMap ngày 22/12/2026.
// © OpenStreetMap contributors, giấy phép ODbL: https://www.openstreetmap.org/copyright
// Tọa độ theo điểm ảnh bản đồ (x sang Đông, y xuống Nam). k = số đơn vị cảnh 3D cho 1 điểm ảnh.
// Đường: tên | cấp (a trục chính, b đường lớn, c đường nội khu) | các điểm. Điểm mốc: tên | x,y.
const parse=s=>s.trim().split('\n').map(l=>{const [name,cls,pts]=l.split('|').map(t=>t.trim());return {name,cls,pts:pts.split(' ').map(p=>p.split(',').map(Number))}});
const marks=s=>s.trim().split('\n').map(l=>{const [name,p]=l.split('|').map(t=>t.trim());return {name,p:p.split(',').map(Number)}});
const poly=s=>s.split(' ').map(p=>p.split(',').map(Number));
export const MAPS={
bason:{k:3,roads:parse(`
Lê Duẩn|a|-10,820 55,745 160,632 290,490 470,285 655,95
Tôn Đức Thắng|a|360,165 470,275 600,410 665,458 780,570 900,685 915,740 905,830 880,920 862,1000
Cầu Ba Son|b|900,685 960,728 1040,770 1250,880
Hai Bà Trưng|a|0,505 60,550 155,630 290,745 405,850 520,965 560,1000
Nguyễn Hữu Cảnh|a|780,520 880,430 935,355 990,240 1010,150 1040,90
Nguyễn Bỉnh Khiêm|b|660,90 780,200 925,335
Nguyễn Du|c|530,330 440,425 358,520 335,600 298,740
Lê Văn Hưu|c|228,555 325,640
Nguyễn Văn Chiêm|c|0,670 85,590
Nguyễn Văn Bình|c|110,760 205,680
Công xã Paris|c|85,745 190,845
Lý Tự Trọng|c|400,845 490,745 595,640 700,515
Lê Thánh Tôn|c|400,995 520,850 610,745 745,572
Chu Mạnh Trinh|c|470,470 560,550 640,600 720,665
Nguyễn Trung Ngạn|c|565,560 655,465
Nguyễn Siêu|c|600,990 750,830 850,725
Ngô Văn Năm|c|840,720 915,765
Thi Sách|c|570,870 640,940
Đồng Khởi|c|190,845 290,970`),
 water:[poly('1040,500 995,600 955,735 930,850 895,1000 880,1120 1330,1120 1390,500')],boats:poly('1230,480 1150,760 1090,1100'),river:['Sông Sài Gòn',1075,880],
 parks:[poly('672,100 928,322 985,225 1005,90'),poly('0,760 45,735 75,790 20,850')],
 marks:marks(`Nhà thờ Đức Bà|105,795\nThảo Cầm Viên|850,170\nGa metro Ba Son|955,615`)},
nguyenhue:{k:3,roads:parse(`
Nguyễn Huệ|b|440,335 485,395 575,490 690,583 865,745
Đồng Khởi|c|390,165 480,260 555,325 640,405 750,505 870,630
Lê Lợi|b|150,745 235,655 350,560 425,470 480,385 590,270
Pasteur|b|120,130 275,255 330,380 390,530 440,650 505,800 575,990
Nam Kỳ Khởi Nghĩa|b|0,160 105,270 205,365 250,470 300,600 340,700 385,800 450,940 470,1000
Lê Thánh Tôn|c|195,540 260,450 340,365 440,240 555,115
Lý Tự Trọng|c|40,530 100,460 200,360 275,265 370,170
Hàm Nghi|a|200,805 330,815 510,815 700,830 870,845
Tôn Đức Thắng|a|980,80 925,270 905,400 895,560 885,680 870,845
Hai Bà Trưng|b|520,80 650,200 760,300 850,370
Huỳnh Thúc Kháng|c|215,765 360,755 480,680 625,550
Ngô Đức Kế|c|655,740 750,635 830,545 880,480
Hải Triều|c|715,800 735,760 780,712
Hồ Huấn Nghiệp|c|770,500 850,440
Hồ Tùng Mậu|c|640,640 700,800 760,960`),
 water:[poly('1000,80 960,280 935,420 925,620 910,800 900,1000 1320,1000 1400,80')],boats:poly('1150,60 1080,450 1040,1000'),river:['Sông Sài Gòn',1010,560],
 parks:[poly('0,80 0,150 110,265 125,205 45,130')],
 marks:marks(`Nhà hát Thành phố|600,268\nChợ Bến Thành|105,675\nCông trường Mê Linh|868,405\nBến Bạch Đằng|948,430\nUBND Thành phố|392,292`)},
thuthiem:{k:3,roads:parse(`
Trần Bạch Đằng|a|1040,110 880,185 740,270 640,365 580,450 525,540 480,660 455,780 445,990
Cầu Ba Son|b|-300,40 0,200 245,330
Đường R12|b|245,330 440,455 530,505 660,570 800,640
Tố Hữu|b|1040,440 915,510 830,590 775,700 745,850 755,990
Nguyễn Thiện Thành|c|130,980 140,780 170,620 180,480 240,320
Nguyễn Thiện Thành|c|245,318 370,365 480,240 615,130 720,265
Đường N12|c|190,495 310,540 470,600 620,655 770,710
Đường N11|c|485,250 610,360 720,450 850,565
Đường D6|c|540,310 460,430 400,560 365,690
Đường D1|c|790,375 700,460 640,560 580,720
Đường D10|c|855,430 770,520 710,620 680,690`),
 water:[poly('15,80 -40,300 -120,600 -160,1000 100,1000 120,800 150,640 172,470 232,300 330,180 370,80')],boats:poly('190,60 60,420 -20,1000'),river:['Sông Sài Gòn',60,420],
 parks:[poly('385,90 600,90 600,120 470,235 372,350 260,300 340,185'),poly('500,245 620,140 710,265 610,350')],
 marks:marks(`Công viên bờ sông Sài Gòn|385,235\nVườn hoa hướng dương|215,560`)},
quan3:{k:3,roads:parse(`
Hai Bà Trưng|a|70,130 235,260 400,400 600,570 710,650 810,740 950,860 1040,950
Võ Thị Sáu|a|0,500 60,440 240,255 420,80
Điện Biên Phủ|a|0,790 130,670 215,585 310,490 410,385 560,230 700,80
Nguyễn Đình Chiểu|b|-233,1472 -83,1302 122,1087 227,977 330,855 420,775 510,665 620,560 700,470 780,385 950,205 1040,110
Nguyễn Thị Minh Khai|a|107,1512 277,1302 387,1192 512,1057 640,920 700,850 810,735 955,575 1040,485
Nguyễn Văn Thủ|c|510,470 600,380 670,305 830,145
Phùng Khắc Khoan|c|500,305 600,395 700,480 790,565
Mạc Đĩnh Chi|c|560,205 670,305 775,395 880,500 955,575 1040,660
Đinh Tiên Hoàng|a|800,80 950,205 1040,285
Trần Cao Vân|b|650,710 710,650 790,570
Võ Văn Tần|b|-63,1512 57,1372 217,1192 337,1052 440,950 510,880 570,805
Phạm Ngọc Thạch|c|160,350 305,485 470,630 560,715
Phạm Ngọc Thạch|c|640,800 715,870
Pasteur|b|0,400 60,450 210,595 330,700 420,790 520,885 637,992
Nam Kỳ Khởi Nghĩa|b|0,560 130,670 240,770 330,860 422,950 512,1052 667,1182
Lê Quý Đôn|c|22,782 117,872 227,972 337,1067 420,1157
Trần Quốc Thảo|c|12,982 122,1087 217,1187 270,1250
Lê Duẩn|a|880,930 1000,800 1040,755`),
 water:[],parks:[poly('275,250 400,112 548,228 410,355'),poly('350,860 425,800 508,885 428,945'),poly('430,1155 515,1075 665,1200 665,1420 420,1420 415,1290')],
 marks:marks(`Hồ Con Rùa|605,760\nCông viên Lê Văn Tám|415,235\nDinh Độc Lập|562,1287`)},
lelai:{k:3,roads:parse(`
Lê Lai|b|345,415 480,365 620,300 800,235 1040,150
Phạm Ngũ Lão|b|290,545 480,480 700,395 850,330 1040,255
Nguyễn Trãi|b|730,125 560,230 420,330 310,440 262,560 230,680 170,870 80,990
Cống Quỳnh|b|0,435 130,490 262,560 390,620 450,720 500,800
Trần Hưng Đạo|a|500,960 640,780 760,640 930,440 1040,330
Nguyễn Thị Nghĩa|a|730,125 780,200 860,330 930,440
Nguyễn Thái Học|a|930,440 1040,620
Nguyễn Cư Trinh|c|130,940 310,880 500,790 640,735
Nguyễn Thị Minh Khai|a|0,310 165,135 210,80
Phạm Hồng Thái|a|740,120 1040,145`),
 water:[],parks:[poly('440,400 800,255 835,325 480,465'),poly('848,235 1040,170 1040,238 868,305')],
 marks:marks(`Công viên 23 Tháng 9|640,350\nVòng xoay Phù Đổng|728,112`)},
phumyhung:{k:3,roads:parse(`
Nguyễn Lương Bằng|b|215,110 340,280 385,350 440,460 530,600 600,740 680,870 760,990
Nguyễn Văn Linh|a|0,480 150,430 270,360 350,270 420,120 435,80
Nguyễn Khắc Viện|c|270,420 330,520 400,630 480,770 570,915
Tôn Dật Tiên|b|75,560 120,620 200,670 300,695 345,760 350,860 310,910
Hoàng Văn Thái|c|130,640 240,590 420,490
Hoàng Văn Thái|c|470,455 650,350 830,240
Bertrand Russell|c|370,650 480,580
Đường Morison|c|410,740 540,680
Phạm Thiều|c|440,850 600,770
Đường số 8|c|510,545 700,435 790,385
Tân Trào|c|530,595 700,510 880,410 960,370
Raymondienne|c|635,745 740,680 870,600 1000,530
Trần Văn Trà|c|475,975 670,870 790,790 890,720
Đường D Bắc|c|545,405 625,535 700,660
Đường C Bắc|c|700,440 860,700 960,835
Đường B Bắc|c|740,290 890,530 975,660
Tân Phú|b|785,130 890,300 1010,500`),
 water:[poly('60,585 110,640 190,690 285,715 325,770 330,850 285,900 230,935 170,900 120,790 60,660 0,560')],river:['Hồ Bán Nguyệt',250,800],
 parks:[poly('425,645 520,590 555,670 455,725'),poly('530,850 610,785 675,875 585,925'),poly('0,600 60,680 130,860 60,960 0,960')],
 marks:marks(`SECC|490,320\nCrescent Mall|215,545`)},
congnghecao:{k:3.4,roads:parse(`
Xa lộ Hà Nội|a|0,705 310,520 545,390 830,215 1040,95
Đường D1|b|380,500 430,580 500,630 720,680 830,760 1040,985
Vành đai phía Đông|c|640,360 800,410 960,570
Đường N1|c|720,490 750,570 730,665
Đường D3|c|540,430 605,540 590,640
Đường D2|c|390,715 450,700 600,715 720,780 890,930
Man Thiện|c|345,930 375,800 400,730`),
 water:[],parks:[poly('335,540 380,515 420,585 350,605')],
 marks:marks(`Ga metro Khu Công nghệ cao|425,440`)},
namsaigon:{k:3,roads:parse(`
Nguyễn Văn Linh|a|-200,610 0,600 450,590 1040,565
Nguyễn Văn Linh|a|-200,675 0,665 450,655 1040,640
Nguyễn Đổng Chi|c|600,80 612,215 690,245 670,350 640,450 560,530 520,585
Nguyễn Hữu Thọ|a|175,480 190,650 230,990
Phạm Văn Nghị|c|768,80 775,560 785,900
Bùi Bằng Đoàn|c|935,80 945,560
Nguyễn Đức Cảnh|c|950,660 958,990
Hà Huy Tập|c|450,845 1040,820
Phạm Thái Bường|c|460,745 900,740
Đường số 14|c|350,440 520,405
Lê Văn Lương|b|75,680 0,880`),
 water:[poly('120,1100 200,950 330,892 520,887 700,930 1040,960 1040,1100')],river:['Tắc Bà Phố',560,960],parks:[],marks:[]},
bachdang:{k:3,roads:parse(`
Bạch Đằng|b|760,80 775,230 815,420 850,600 865,680 855,830 845,990
Trần Phú|a|685,80 708,250 730,450 745,590 755,720 748,880 735,990
Quang Trung|b|0,385 350,315 530,275 700,240 772,228
Lê Duẩn|a|-10,710 250,665 480,635 730,605 858,582
Cầu Sông Hàn|b|858,582 960,570 1040,555 1400,500
Hải Phòng|c|0,575 230,545 470,515
Nguyễn Chí Thanh|c|405,80 440,300 475,530 485,640 480,900 470,990
Lê Lợi|c|350,130 385,330 410,560 425,700 410,900
Nguyễn Thị Minh Khai|c|215,480 245,640 275,800 305,940
Ngô Gia Tự|c|70,575 105,720 135,860 160,980
Hùng Vương|c|130,980 270,945 410,912 735,912 848,910
Phan Đình Phùng|c|495,730 650,742 845,760
Yên Bái|c|632,625 645,760 640,905
Pasteur|c|140,815 270,780 420,745`),
 water:[poly('805,80 800,250 840,420 872,590 880,700 872,990 1190,990 1190,80')],boats:poly('990,60 1010,500 1030,1000'),river:['Sông Hàn',985,330],
 parks:[poly('10,800 85,780 105,870 25,890')],
 marks:marks(`Chợ Hàn|782,950\nThành Điện Hải|540,165\nTrung tâm Hành chính|640,112\nSân vận động Chi Lăng|45,835`)},
nguyenvanlinh:{k:3,roads:parse(`
Nguyễn Văn Linh|a|-10,818 210,775 440,735 600,712 755,703 1040,685
Ông Ích Khiêm|b|480,80 525,240 590,380 670,540 755,703
Hoàng Diệu|b|755,703 760,990
Hàm Nghi|b|160,480 185,650 208,775
Lê Đình Lý|b|208,775 225,870 240,990
Hùng Vương|c|345,102 480,80 640,58
Đỗ Quang|c|260,590 290,755 305,870
Triệu Nữ Vương|c|660,80 700,260 725,460 752,700
Nguyễn Trãi|c|580,315 720,305 840,300
Đoàn Thị Điểm|c|660,165 830,140
Huỳnh Thúc Kháng|c|875,697 865,990
Đào Duy Anh|c|85,880 218,860`),
 water:[],parks:[poly('780,722 870,715 880,755 800,762')],marks:marks(`Đình làng Phước Ninh|836,740`)},
quangtruong:{k:3,roads:parse(`
30 Tháng 4|a|0,660 170,645 350,620 550,598
30 Tháng 4|c|560,695 700,685
30 Tháng 4|c|545,520 690,510
2 Tháng 9|a|625,80 660,300 685,500 705,680 730,880 745,990
Núi Thành|b|485,80 515,300 540,520 560,740 585,990
Bạch Đằng|b|785,80 810,300 835,500 850,710
Lê Thanh Nghị|b|155,480 175,650 190,840 215,990
Phan Đăng Lưu|b|215,1000 380,960 560,920 730,890 1040,850
Ỷ Lan Nguyên Phi|c|0,610 140,580 460,545
Nguyễn Sơn Trà|c|505,268 640,250
Hàn Thuyên|c|0,752 140,735 470,690`),
 water:[poly('860,80 905,170 925,290 1000,200 1040,250 1200,250 1200,80')],river:['Sông Hàn',985,150],
 parks:[poly('570,535 660,528 680,675 580,682'),poly('715,520 805,515 825,680 730,690')],
 marks:marks(`Quảng trường 29 Tháng 3|622,605\nĐài tưởng niệm Liệt sĩ|783,590\nCông viên Châu Á|945,372`)}
};
// Vị trí tòa nhà trên bản đồ: cụm, điểm, đường mặt tiền
export const PLACES=Object.fromEntries(`
hallmark thuthiem 503,440 Trần Bạch Đằng
mett thuthiem 553,370 Trần Bạch Đằng
opusk thuthiem 462,522 Trần Bạch Đằng
galleria thuthiem 450,345 Nguyễn Thiện Thành
deutsches bason 252,592 Lê Duẩn
mplaza bason 203,642 Lê Duẩn
friendship bason 285,563 Lê Duẩn
saigon-tower bason 320,528 Lê Duẩn
diamond bason 45,692 Lê Duẩn
marina-ifc bason 935,545 Tôn Đức Thắng
nexus bason 800,815 Tôn Đức Thắng
riverfront bason 855,835 Tôn Đức Thắng
kross bason 842,758 Tôn Đức Thắng
sonatus bason 690,712 Lê Thánh Tôn
vincom bason 355,940 Lê Thánh Tôn
bitexco nguyenhue 690,768 Hải Triều
vietcombank nguyenhue 800,372 Hai Bà Trưng
me-linh nguyenhue 850,560 Ngô Đức Kế
times-square nguyenhue 795,620 Nguyễn Huệ
sunwah nguyenhue 575,560 Nguyễn Huệ
saigon-centre-1 nguyenhue 370,585 Lê Lợi
saigon-centre-2 nguyenhue 345,640 Nam Kỳ Khởi Nghĩa
lim-3 quan3 873,335 Nguyễn Đình Chiểu
parc quan3 325,125 Võ Thị Sáu
merit quan3 665,935 Nguyễn Thị Minh Khai
centec quan3 740,757 Nguyễn Thị Minh Khai
daikin quan3 592,680 Phạm Ngọc Thạch
pearl-5 quan3 347,1132 Lê Quý Đôn
ab lelai 838,195 Lê Lai
lancaster lelai 150,770 Nguyễn Trãi
pmh-tower phumyhung 295,526 Nguyễn Khắc Viện
uoa phumyhung 776,425 Tân Trào
cobi phumyhung 697,355 Hoàng Văn Thái
hongfu phumyhung 604,461 Đường số 8
1hub-2 congnghecao 530,530 Đường D1
mapletree namsaigon 440,490 Nguyễn Văn Linh
dn-indochina bachdang 808,772 Bạch Đằng
dn-software-park bachdang 575,205 Quang Trung
dn-crystal bachdang 22,625 Hải Phòng
dn-vinh-trung nguyenvanlinh 425,135 Hùng Vương
dn-post-office nguyenvanlinh 590,752 Nguyễn Văn Linh
dn-phi-long nguyenvanlinh 652,672 Nguyễn Văn Linh
dn-shb nguyenvanlinh 975,655 Nguyễn Văn Linh
dn-thanh-loi nguyenvanlinh 262,845 Lê Đình Lý
dn-pvfc quangtruong 437,583 30 Tháng 4
dn-viettel quangtruong 625,440 2 Tháng 9
`.trim().split('\n').map(l=>{const [id,map,p,...f]=l.split(' ');return [id,{map,p:p.split(',').map(Number),front:f.join(' ')}]}));
