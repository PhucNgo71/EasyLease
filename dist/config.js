// Cấu hình chung của Mazeasy.
// leadEndpoint: địa chỉ nhận yêu cầu khách gửi (POST JSON). Để trống thì yêu cầu chỉ lưu trên trình duyệt (chế độ demo).
// Ví dụ sau này: Google Apps Script web app ghi vào Google Sheet, Power Automate ghi vào Excel trên SharePoint,
// hoặc một hàm serverless trên Vercel gửi email.
// Ngày kiểu Anh: 2026-12-30 -> 30 Dec 2026; số nhiều: 1 room, 2 rooms
window.enDate=d=>new Date(String(d)+'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}).replace('Sept','Sep');
window.pl=(n,w)=>`${n} ${w}${Number(n)===1?'':'s'}`;
window.EASYLEASE_CONFIG={
  leadEndpoint:'',
  contactEmail:'',   // email Mazeasy hiển thị cho khách khi chưa có leadEndpoint, ví dụ 'ten@congty.com'
  contactPhone:'',   // số điện thoại / Zalo, ví dụ '0901 234 567'
  // Dữ liệu thị trường của Mazeasy: link Google Sheet công bố dạng CSV (Tệp > Chia sẻ > Công bố lên web > CSV). Ai cũng đọc được, không ghi tên khách thuê.
  marketSheet:''
};
