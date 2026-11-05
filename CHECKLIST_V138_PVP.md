# CHECKLIST DUYỆT ETERNAL LEGION V13.8

Trạng thái: **Mã và kiểm thử cục bộ đã thực hiện; kiểm thử thực tế hai tài khoản cần cấu hình Supabase của chủ dự án.** Đánh dấu các mục môi trường thật sau khi đã tự thử trên hai trình duyệt/máy.

## A. Ba chế độ đã khóa

- [x] Không sửa logic AI, đường tăng độ khó, vàng và phần thưởng Endless/PvE/Boss.
- [x] Chế độ cũ bắt đầu hành trình mới bằng 30 vàng, 2 tướng ngẫu nhiên.
- [x] Giữ bảng xếp hạng cục bộ và profile solo; PvP không tự ghi đè hồ sơ solo.
- [x] Giữ tài nguyên tranh, sprite, VFX, SFX và ảnh nền nguyên bản V13.7.
- [x] Trang giới thiệu có lớp hiển thị cao hơn thanh topbar, xử lý lỗi tràn từ hình gửi.
- [ ] Xác nhận trực quan ở đúng độ phân giải trình duyệt của người dùng.

## B. Tài khoản / Supabase

- [x] Có cấu hình URL + publishable key riêng; không nhúng secret key.
- [x] Đăng ký / đăng nhập email và làm mới phiên đăng nhập.
- [x] Có tên chiến binh 2–20 ký tự duy nhất và bảng xếp hạng theo điểm.
- [x] SQL bật RLS và khóa các RPC/phòng đấu theo tài khoản thành viên.
- [ ] Chủ dự án đã chạy SQL migration trên Supabase.
- [ ] Đã đăng ký và xác nhận email thành công cho hai tài khoản khác nhau.
- [ ] Đã xem được BXH với dữ liệu từ Supabase thật.

## C. Trận PvP

- [x] Có tạo phòng riêng, mã mời 8 ký tự, hai vị trí chủ/khách.
- [x] Hai bên cùng vàng khởi đầu 30 và nhận cùng phần thưởng khi sang ải.
- [x] Mỗi bên 10 tim; kết quả ải và trừ tim do giao dịch Supabase quyết định.
- [x] Chỉ sau khi hai bên khóa đội mới có kết quả; cả hai đồng ý mới sang ải kế.
- [x] Chặn AUTO WIN, NEXT WAVE, reset ải, pause trong PvP.
- [x] Rời giữa trận được máy chủ xử thua, tự ghi +25/-20 vào BXH.
- [x] Đội hình dùng 30 tướng/95 trang bị, 0–5 sao và 8 ô sân xanh.
- [x] Có phát lại trận và hiện số tim/kết quả theo máy chủ.
- [ ] Đã thử trên hai máy cùng lúc, vượt ít nhất 3 ải và kiểm tra hai bộ đếm tim.
- [ ] Đã thử hết 10 tim và xác minh hai tài khoản nhận đúng điểm/xếp hạng.
- [ ] Đã thử người chơi rời giữa trận, mất mạng và tải lại trang.

## D. Build / vận hành

- [x] Có nguồn `supabase/migrations/20261104_eternal_legion_pvp.sql` và hướng dẫn cấu hình.
- [x] Có bản mã source/PATCH phù hợp VS Code, Vercel output `dist`.
- [ ] Đã đẩy website lên Vercel với Supabase URL + publishable key thật.
- [ ] Đã xác nhận không có secret key/service_role trong bản được công khai.

## Các giới hạn cố ý trong bản BETA

1. Kết quả dựa trên sức mạnh đội hình hợp lệ tính bởi PostgreSQL, có dao động ±3%; hình chiến đấu trên client là **phát lại minh họa**, chưa tính từng khung đánh ở máy chủ.
2. Chống gian lận mua bán chỉ gồm catalog/slot/sao và ngân sách tổng; chưa có sổ giao dịch vàng đã xác minh phía máy chủ.
3. Có phòng qua mã mời, **chưa** có tìm trận tự động, đồng bộ trận bằng Realtime Broadcast, tài khoản xã hội, chơi xếp hạng đấu giải hoặc timeout AFK.
4. Chưa kiểm thử thực tế trên Supabase vì chủ dự án chưa cung cấp URL/key/đã chạy migration.
