// Cấu hình chung của EasyLease.
// leadEndpoint: địa chỉ nhận yêu cầu khách gửi (POST JSON). Để trống thì yêu cầu chỉ lưu trên trình duyệt (chế độ demo).
// Ví dụ sau này: Google Apps Script web app ghi vào Google Sheet, Power Automate ghi vào Excel trên SharePoint,
// hoặc một hàm serverless trên Vercel gửi email.
window.EASYLEASE_CONFIG={
  leadEndpoint:'',
  contactEmail:'',   // email EasyLease hiển thị cho khách khi chưa có leadEndpoint, ví dụ 'hello@easylease.vn'
  contactPhone:'',   // số điện thoại / Zalo, ví dụ '0901 234 567'
  // Dữ liệu thị trường của EasyLease: link Google Sheet công bố dạng CSV (Tệp > Chia sẻ > Công bố lên web > CSV). Ai cũng đọc được, không ghi tên khách thuê.
  marketSheet:''
};
