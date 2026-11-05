# Eternal Legion V13.8.1 — Bản vá PvP không email / mật khẩu

## Mục tiêu đã chốt

- Người chơi đặt tên **một lần** ở màn hình mở game. Tên đó được lưu trong `localStorage` cùng tiến trình Endless/PvE/Boss và không có nút đổi tên.
- Khi vào PvP, trò chơi tạo hoặc làm mới **phiên nhận diện ẩn danh** bằng Supabase Auth ở hậu trường. Người chơi không cần đăng ký, nhập email, mật khẩu hay đăng xuất.
- Bảng xếp hạng chỉ hiển thị tên và thành tích. Máy chủ dùng UUID ẩn để phân biệt người chơi; hai thiết bị có thể trùng tên hiển thị.
- Các nút reset/đổi tên tự phục vụ trên màn hình chính được thay bằng hướng dẫn liên hệ nhà sản xuất.
- Không thay đổi quân, trang bị, chiến đấu, vàng và logic ba chế độ solo đã duyệt.

## 1. Cài bản vá vào V13.8 hiện có

1. Dừng game trong PowerShell bằng `Ctrl + C`.
2. Giải nén ZIP `Eternal_Legion_V13_8_1_PvP_KHONG_DANG_NHAP_PATCH.zip` ngay vào **thư mục gốc** `Eternal_Legion_V13_8_PvP_Supabase` đang có `index.html` và `app.js`, cho phép thay thế các tệp trùng tên.
3. **Không xóa hoặc thay thế** `supabase-config.js` đã điền URL/Publishable Key. ZIP vá không chứa tệp này.
4. Khởi động lại bằng `npm run dev`; tải lại trình duyệt bằng `Ctrl + F5`.

## 2. Cập nhật máy chủ Supabase (bắt buộc)

1. Supabase Dashboard → **Authentication → Sign In / Providers** → bật **Anonymous Sign-Ins** và lưu. Đây là tính năng xác thực tự động ở nền, không tạo biểu mẫu đăng nhập. Tránh bật CAPTCHA trước khi game hỗ trợ nhập CAPTCHA.
2. Vào **SQL Editor → New query**.
3. Mở `supabase/migrations/20261105_eternal_legion_device_identity.sql`, sao chép **toàn bộ** nội dung và bấm Run. File này được thiết kế chạy **sau** SQL V13.8 gồm 5 phần trước đó.
4. Kiểm tra thông báo `Success`. File này cấp SELECT có giới hạn cho những bảng công khai, giữ bảng phòng riêng tư, đồng thời khóa tên ở phía server.

Không cần chạy lại năm phần SQL cũ và không cần tạo Supabase project mới.

## 3. Thử PvP hai người

1. Máy A vào `http://localhost:5173`, nhập tên lần đầu ở màn hình mở game nếu chưa có, rồi chọn PVP ONLINE.
2. Game tự nhận diện người chơi. Nếu thấy thông báo `Anonymous sign-ins are disabled`, quay lại Supabase bật mục ở bước 2.
3. Máy A tạo phòng và sao chép mã 8 ký tự.
4. Máy B cần mở game bằng **một trình duyệt/hồ sơ trình duyệt riêng** và từ máy có thể truy cập game qua URL được triển khai (ví dụ Vercel). `localhost` trên máy B không trỏ về máy A.
5. Máy B nhập tên của họ một lần và nhập mã phòng. Cả hai chuẩn bị đội hình, bấm SẴN SÀNG; hệ thống đối kháng 10 tim và điểm BXH giữ nguyên logic V13.8 beta.

## 4. Quy tắc khóa tên và mất dữ liệu

- Tên trong hồ sơ cục bộ bị khóa và không có chức năng đổi tên/đăng xuất trong giao diện.
- Token ẩn danh được cất trong bộ nhớ trình duyệt. **Không xóa dữ liệu website, xóa token hoặc đổi sang trình duyệt/máy khác** nếu muốn tiếp tục dùng cùng danh tính PvP.
- Nếu bộ nhớ trình duyệt bị xóa, việc biết tên **không đủ** để chứng minh sở hữu hay khôi phục phiên cũ. Hãy liên hệ nhà sản xuất (đường Zalo/Email có trên màn hình chính). Khôi phục chưa phải chức năng tự động; tạo danh tính mới không chuyển tiến trình cũ.
- Không có cơ chế bảo đảm tuyệt đối ngăn người chơi cố tình xóa dữ liệu để tạo danh tính mới trên cùng máy. Việc hạn chế hành vi này sẽ cần biện pháp phía server ở một bản sau.

## 5. Lưu ý Supabase Free

- Supabase Free có thể tự tạm dừng sau khoảng **7 ngày ít hoạt động**. Chuyển sang nhận diện ẩn danh **không** loại bỏ giới hạn này; nhà sản xuất có thể cần mở lại dự án trong Supabase Dashboard hoặc chọn gói không tự tạm dừng.
- Tính năng Anonymous Sign-Ins tạo bản ghi Auth trên server. Trước khi phát hành rộng rãi nên bổ sung biện pháp chống tạo hàng loạt danh tính và xác thực toàn bộ giao dịch chiến đấu phía máy chủ.
- Không đưa `sb_secret_`, service_role hoặc mật khẩu database vào frontend.

## 6. Kiểm thử bản vá

```bash
npm test
npm run build
```

Mã nguồn được kiểm tra 196/196 bài test. Bản vá chưa được kiểm thử kết nối thực tế với hai trình duyệt trên Supabase của bạn cho đến khi Anonymous Sign-Ins được bật và SQL cập nhật được chạy.
