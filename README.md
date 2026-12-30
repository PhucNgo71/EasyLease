# Mazeasy

Nền tảng demo hỗ trợ quyết định thuê bất động sản: thông tin có nguồn, lựa chọn mặt bằng, test-fit sơ bộ và ngân sách có công thức.

## Chạy tại máy

Cần Node.js 20 trở lên. Không có dependency cần cài đặt.

```sh
node server.cjs
```

Mở http://127.0.0.1:5173. Có thể dùng `npm start` và `npm run check` nếu máy có npm.

## Các luồng hiện có

- Văn phòng: brief → chọn tòa nhà → chọn mặt bằng mẫu → test-fit → budget → tải proposal HTML, có thể in thành PDF.
- Giao diện sáu bước có thể quay lại; khi đổi brief/mặt bằng, cần tính lại phương án trước khi tiếp tục. Có màn rà soát proposal và các thông tin landlord chưa xác minh.
- Bốn tòa nhà: The Hallmark, The METT, Deutsches Haus và The Nexus. Thông số và hình ảnh tham khảo có liên kết nguồn.
- Landlord/Rental: chỉnh diện tích và trạng thái giả lập, lưu trên trình duyệt của người dùng.
- Google Maps được nhúng trực tiếp; mô hình 3D riêng là hình khối minh họa, không trích xuất mesh hay tile từ Google.
- Coworking: thuê theo ngày/tháng/năm (hot desk, chỗ cố định, phòng riêng), chọn vị trí trên sơ đồ mặt bằng (chỗ ngồi hoặc cả phòng), chọn gói nội thất Basic/Medium/Nâng cao, xem chi phí tạm tính và gửi yêu cầu giữ chỗ. Giá mẫu nằm trong `dist/coworking-data.js`.
- Ưu tiên đàm phán: ở bước Proposal, khách chọn mức Bắt buộc/Ưu tiên/Linh hoạt cho 12 hạng mục ảnh hưởng giá thuê; kết quả đi kèm yêu cầu tư vấn và file proposal.
- Gửi yêu cầu cho Mazeasy: một form chung cho văn phòng, coworking và đặt lịch tham quan. Khai báo nơi nhận trong `dist/config.js` (`leadEndpoint`); để trống thì yêu cầu chỉ lưu trên trình duyệt.
- Bước Mặt bằng ghi rõ từng phương án có đáp ứng brief (số bàn, số phòng) hay không; bước Proposal cảnh báo nếu test-fit chưa đạt.
- Kho logistics: tạo và tải brief vận hành, theo dõi các thông tin cần xác minh. Chưa kết nối nguồn cung hoặc tính ngân sách công nghiệp.

## Giới hạn dữ liệu

Giá, tình trạng thuê và layout không phải dữ liệu được landlord xác nhận. Mặt bằng demo có lõi cố định 12%; test-fit dùng quy tắc hình học và không thay thế hồ sơ thiết kế hoặc kiểm tra kỹ thuật/PCCC. Chưa có backend, đăng nhập hay workflow gửi yêu cầu thực tế.

Budget văn phòng dùng JLL APAC 2026: mức TP.HCM 1.150 USD/m² dẫn lại từ VNA; mức APAC 1.550 USD/m² từ JLL. Nguồn, phạm vi và công thức được công khai trong ứng dụng. Hệ số chất lượng, dự phòng, tỷ giá và biên độ là giả định của công cụ. Không áp dụng benchmark office fit-out cho kho.

## Cấu trúc

- `dist/`: toàn bộ ứng dụng static, có thể host trực tiếp.
- `dist/visual.js`, `dist/visual.css`: hình đứng trước ở mọi bước (hình lớn đầu trang, kho, hạng hoàn thiện, ảnh trong proposal).
- `dist/market-data.js`, `dist/market.js`: trang Phân tích thị trường (`#bao-cao`), phần số chung của CBRE, JLL, Savills, Cushman & Wakefield. Cách thêm quý mới ghi ở đầu `market-data.js`.
- `dist/own-data.js`, `dist/own.js`: dữ liệu riêng của Mazeasy trên cùng trang. Team mở `#nhap-lieu` để nhập; muốn mọi khách thấy thì đặt `marketSheet` trong `config.js`.
- `dist/coworking-places.js`: địa điểm coworking thật (UPGen), dữ liệu và nguồn ở `COWORKING.places` trong `coworking-data.js`.
- `dist/coworking-motion.js`, `dist/coworking-motion.css`: chuyển động của tab Coworking.
- `dist/buildings.js`: danh mục tòa nhà và nguồn thông tin.
- `dist/flow.js`: brief, chọn tòa nhà, nhánh kho logistics.
- `dist/planner.js`: test-fit, budget và xuất proposal.
- `dist/config.js`: nơi nhận yêu cầu (leadEndpoint), email/hotline Mazeasy.
- `dist/coworking-data.js`, `dist/coworking.js`: bảng giá mẫu và tab Coworking.
- `dist/coworking-layout.js`: sơ đồ chỗ ngồi coworking theo Co-working Prototype Layout #12 (hot desk #9–#26, chỗ cố định #27–#38, phòng riêng 2 chỗ #1–#8; danh sách chỗ đã có người ở đầu file).
- `dist/lead.js`: form gửi yêu cầu chung.
- `dist/negotiation.js`: ưu tiên đàm phán giá thuê.
- `dist/fit-hint.js`: đánh giá mức đáp ứng brief của từng mặt bằng.
- `dist/features.css`: giao diện cho các phần trên.
- `dist/scene.js`: mô hình 3D minh họa trên Canvas.
- `dist/corporate.css`: giao diện navy–trắng Mazeasy.
- `server.cjs`: server preview cục bộ, không dùng cho production.

Ảnh và bản đồ thuộc các nhà cung cấp được dẫn nguồn; repository không bao gồm bản sao các ảnh đó. Không có API key cần thiết cho bản demo.

## Deploy trên Vercel

Import repository với framework `Other`, thư mục gốc repository và Output Directory `dist`. Không cần install hoặc build; `vercel.json` đã khai báo các thiết lập này. Bản demo chỉ phục vụ static files và không cần biến môi trường.

Không đưa `.env`, `.env.local` hoặc cấu hình Sites nội bộ lên GitHub/Vercel. Module Agent đang được tạm gác và không có trong bản deploy này.

## Cảnh 3D tòa nhà

- Nguồn: `src/scene3d.js` (three.js, giấy phép MIT). Bản chạy: `dist/scene3d.js`, không sửa trực tiếp.
- Sau khi sửa nguồn: `npm install` (lần đầu) rồi `npm run build:scene`, commit cả hai file. Vercel vẫn chỉ phục vụ thư mục `dist`, không cần build.
- Kiểu dáng từng tòa nằm trong `STYLE`, số tầng và kích thước lấy từ `dist/buildings.js`. Hình dáng là minh họa.
- `dist/scene.js` là cảnh 2D cũ, chỉ dùng khi trình duyệt không hỗ trợ WebGL.

## Danh sách tòa nhà hạng A

- `dist/visual.js`, `dist/visual.css`: hình đứng trước ở mọi bước (hình lớn đầu trang, kho, hạng hoàn thiện, ảnh trong proposal).
- `dist/coworking-motion.js`, `dist/coworking-motion.css`: chuyển động của tab Coworking.
- `dist/buildings.js`: 4 tòa ban đầu, 32 tòa TP.HCM bổ sung và 10 tòa Đà Nẵng (6 tòa có nguồn CBRE). Các tòa bổ sung (`unverified`) chỉ có tên, địa chỉ, số tầng tham khảo. Trước khi chào khách cần xác nhận với tòa nhà.
- Vị trí và hình ảnh lấy trực tiếp từ Google Maps (bản đồ nhúng và liên kết), không lưu ảnh của Google trong repo.
- Muốn hiện ảnh chụp mặt tiền ngay trên thẻ thì cần khóa Google Maps Platform (Places Photos / Street View Static), có tính phí.

## Đường phố và phân hạng

- `src/streets.js`: mạng đường quanh từng cụm tòa nhà, số hóa gần đúng từ OpenStreetMap (© OpenStreetMap contributors, ODbL). Phải giữ dòng ghi nguồn trong cảnh 3D.
- `dist/grade.js`: hạng hoàn thiện A / A- / B+ / B- / C cho Test-fit và Budget. Hệ số và mô tả từng hạng nằm ở đầu file, là giả định cần chỉnh theo báo giá thật.
# Leasing guide

The guided checklist covers fire safety documentation, HVAC, peak occupancy and growth, parking, lunch, commuting and renewal. Answers stay in sessionStorage, scoped to each selected building. General operational needs carry forward to a newly selected building; fire safety document status is kept separate. Answers remain unverified customer statements. The checklist is included in exported proposals and can also be downloaded independently. No model, API key, external request or paid AI service is used.
