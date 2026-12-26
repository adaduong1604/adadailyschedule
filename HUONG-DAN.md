# Góc Nhỏ Planner

Mở lên là trang chủ, từ đó vào Lịch task, Wishlist, Tâm trạng, Thu chi.
File Xuất gồm dữ liệu của cả bốn phần; không gồm ảnh/video nền và nhạc.

## 1. Dùng ngay (web)
Nhấp đúp `index.html` (Chrome hoặc Edge), bấm **Bật thông báo** rồi chọn Cho phép.
Giữ tab mở thì mới được nhắc.

## 2. App desktop (nên dùng, nhắc cả khi đã đóng cửa sổ)
Cài Node.js bản LTS, mở terminal trong thư mục này:

    npm install
    npm start          # chạy thử
    npm run dist       # đóng gói (Windows: .exe portable trong thư mục dist)

Đóng cửa sổ thì app thu xuống khay hệ thống. Chuột phải icon khay để bật **Khởi động cùng máy** hoặc Thoát.

## 3. Hình nền desktop động
- Windows: cài **Lively Wallpaper** (miễn phí), Add Wallpaper, chọn `index.html`.
- macOS: dùng **Plash**, thêm đường dẫn tới `index.html`.

Để ẩn thanh công cụ, bấm **Hình nền** hoặc thêm `#wallpaper` vào cuối đường dẫn.

Lưu ý: hình nền chỉ để xem, thông báo hệ thống thường không chạy ở đó, hãy mở app desktop song song.
Hình nền, web và app lưu dữ liệu riêng: sửa lịch trong app, **Cài đặt → Xuất file**, rồi **Nhập file** ở nơi kia.

## Nhạc nền
Bấm viên thuốc ♫ góc dưới bên phải, bấm ▶ để chọn một hoặc nhiều file mp3. Tên bài, ca sĩ, ảnh bìa được đọc từ file nếu có.

## Wishlist và theo dõi giá
- **App desktop:** dán link, bấm **Chọn phân loại**, chọn màu/size trong cửa sổ hiện ra rồi đóng lại. App kiểm tra lại đúng phân loại đó khoảng 12 giờ một lần.
- **Web:** kéo nút **Lưu vào Góc Nhỏ** lên thanh dấu trang. Mở trang sản phẩm, bấm dấu trang, quay lại dán vào ô link. Lặp lại để ghi giá mới.
- Trên web: **chọn đủ phân loại trước** khi bấm dấu trang. Mỗi phân loại là một món riêng.
- Lịch sử giá chỉ tính từ ngày bạn thêm món. Nếu giá hoặc phân loại đọc sai, bấm **Sửa**.

## Cách nhắc việc
Mỗi task được nhắc trước N phút, lúc bắt đầu và lúc kết thúc. Máy đang tắt hoặc ngủ quá 5 phút thì bỏ qua lần nhắc đó.
Kiểm tra chế độ Focus / Do Not Disturb của máy nếu không thấy thông báo.
