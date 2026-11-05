# Eternal Legion V13.8.2 — sửa nút sang ải PvP hai người

## Cách cập nhật

1. Tắt `npm run dev` trong VS Code bằng **Ctrl+C**.
2. Giải nén bản vá vào **thư mục gốc** Eternal Legion V13.8.1, chọn ghi đè các tệp cùng tên.
3. Chạy `npm run dev`, mở lại `http://localhost:5173` trên hai hồ sơ Chrome và nhấn **Ctrl+F5** để tải lại.
4. **Không cần chạy lại SQL**, không cần đăng nhập, không cần sửa `supabase-config.js`. Giữ dữ liệu PvP đang có.

## Sửa PvP

- Sau mỗi trận, **cả chủ phòng và khách** đều có nút `SẴN SÀNG SANG ẢI` trong **PHÒNG PVP**.
- Nhấn một lần sẽ khóa xác nhận của **chính người đó**; màn hình thông báo **chờ đối thủ**. Cả hai xác nhận xong, máy chủ tự chuyển cả phòng sang ải sau.
- Nút sang ải trong đấu trường nhận trạng thái kết quả từ máy chủ, không dựa đơn thuần vào tiến độ phát lại của một máy.
- Chỉ thay đổi thao tác PvP; không sửa đấu trường, quân, trang bị, kinh tế, chế độ khác hoặc database.

## Hai Chrome trông khác kích thước

Ảnh bạn gửi cho thấy mọi thành phần trên Chrome khách (chữ, Shop, panel, nút) nhỏ đồng loạt khoảng 25%. Đây là dấu hiệu rất rõ của **mức Zoom khác nhau giữa hai hồ sơ trình duyệt**, không phải sai kích thước bản đồ 16×16. Chrome khách còn bật **thanh dấu trang**, chiếm thêm một ít chiều cao.

- Trên **từng Chrome**, mở `localhost:5173`, bấm **Ctrl+0** (số không) để trở về Zoom 100%; hoặc mở menu dấu ba chấm → Zoom → 100%.
- Muốn hai cửa sổ có cùng chiều cao hữu dụng: bấm **Ctrl+Shift+B** để bật/tắt thanh dấu trang giống nhau.
- Để so sánh chính xác, đặt cả hai ở cùng kích thước cửa sổ và cùng Zoom.

Không áp dụng CSS `zoom` ép riêng từng người: trang web không được phép thay đổi mức Zoom của Chrome và điều đó sẽ làm giao diện trên máy khác không chuẩn.

## Thử PvP nhanh

1. Hai người vào cùng phòng, cùng khóa đội hình; đợi kết quả chiến đấu.
2. Người khách mở **PHÒNG PVP** và nhấn **SẴN SÀNG SANG ẢI**. Máy khách phải hiện **ĐÃ SẴN SÀNG · CHỜ ĐỐI THỦ**.
3. Chủ phòng nhấn nút tương tự. Cả hai máy phải chuyển sang ải kế tiếp.
4. Thử lại theo thứ tự ngược: **chủ nhấn trước, khách nhấn sau**.

Không đưa khóa `service_role` hay `sb_secret_` vào bất kỳ file JavaScript nào phía trình duyệt.
