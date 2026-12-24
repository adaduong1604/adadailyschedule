# Noel Planner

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

## Cách nhắc việc
Mỗi task được nhắc trước N phút, lúc bắt đầu và lúc kết thúc. Máy đang tắt hoặc ngủ quá 5 phút thì bỏ qua lần nhắc đó.
Kiểm tra chế độ Focus / Do Not Disturb của máy nếu không thấy thông báo.
