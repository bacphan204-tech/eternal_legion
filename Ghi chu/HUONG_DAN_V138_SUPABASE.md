# HƯỚNG DẪN CÀI ETERNAL LEGION V13.8 — PVP SUPABASE

## 1. Cài từ bản V13.7

- Có V13.7 rồi: giải nén `Eternal_Legion_V13_8_PvP_Supabase_PATCH.zip` vào **thư mục dự án V13.7** và cho phép ghi đè các tệp cùng tên. Không xóa `assets/`, thư mục âm thanh hay dữ liệu trình duyệt.
- Cài mới: giải nén bản `FULL_VSCode.zip`, mở thư mục `Eternal_Legion_V13_8_PvP_Supabase` trong VS Code.
- Chạy `npm run dev`; mở `http://localhost:5173`. Chế độ Endless/PvE/Boss vẫn dùng được ngay cả khi chưa nối Supabase.

## 2. Tạo Supabase

1. Mở dashboard Supabase, tạo project mới và đợi khởi tạo xong.
2. Vào **SQL Editor** → New query → dán **toàn bộ** nội dung `supabase/migrations/20261104_eternal_legion_pvp.sql` → Run. SQL tạo bảng hồ sơ, xếp hạng, catalog, phòng và các hàm xử lý có bảo vệ theo người dùng. Chỉ chạy migration trên **project của chính bạn**; nên thử project mới trước.
3. Vào **Authentication → Providers**, bật **Email**. Nếu bật xác nhận email, hai người chơi cần mở email xác nhận rồi mới đăng nhập; hãy cấu hình Site URL trong Authentication → URL Configuration cho domain chạy game. Đặt mật khẩu ít nhất 6 ký tự, tốt nhất theo chính sách bảo mật của dự án.
4. Vào **Project Settings / Connect / API Keys** (giao diện có thể thay đổi), lấy **Project URL** dạng `https://xxxx.supabase.co` và **Publishable key** (`sb_publishable_...`). **Không** đưa secret key, service_role hoặc mật khẩu cơ sở dữ liệu vào trình duyệt, mã nguồn, ZIP hoặc Vercel.
5. Mở `supabase-config.js`, điền đúng hai chuỗi **công khai**:

```js
window.EL_SUPABASE_CONFIG = Object.freeze({
  url: 'https://TEN-DU-AN.supabase.co',
  publishableKey: 'sb_publishable_KHOA_CONG_KHAI'
});
```

6. Chạy lại `npm run dev`, tải lại trang. Chọn **PVP ONLINE** trong menu chế độ. Nếu còn hiện “CHƯA KẾT NỐI MÁY CHỦ”, kiểm tra URL/key và tải mới trình duyệt.

## 3. Thử trên hai máy

1. Máy A đăng ký email A → xác nhận email (nếu cần) → đăng nhập → chọn tên chiến binh → **TẠO PHÒNG RIÊNG** → sao chép mã 8 ký tự.
2. Máy B đăng nhập **email B khác** → đặt tên → nhập mã → **VÀO PHÒNG**. Không dùng một tài khoản cho cả hai bên.
3. Mỗi máy có 30 vàng khởi đầu, **cùng một cặp hai tướng được bốc ngẫu nhiên theo mã phòng** để đảm bảo công bằng, 2 ô ra sân. Mua/sắp tướng, rồi **KHÓA ĐỘI HÌNH / SẴN SÀNG**. Chỉ khi cả hai sẵn sàng, máy chủ mới tính kết quả và cập nhật tim.
4. Xem phát lại giao tranh và kết quả. Cả hai bấm **SẴN SÀNG SANG ẢI** để sang ải tiếp theo với vàng thưởng bằng nhau. Đội hình mỗi người được giữ lại.
5. Đấu tới khi một người hết 10 tim. Bấm **PHÒNG PVP** để xem điểm và BXH. Thử rời trận: người rời bị xử thua, máy chủ ghi kết quả nếu phòng đã đủ hai người.

## 4. Build và Vercel

```bash
npm test
npm run build
```

Thư mục xuất bản là `dist/`. Trên Vercel chọn project tĩnh, Build Command `npm run build`, Output Directory `dist`. **Đảm bảo** tệp `supabase-config.js` trong `dist/` chứa project URL và publishable key hợp lệ. Không lưu secret key vào bất cứ file nào được build ra trình duyệt.

## 5. Nguyên tắc đồng bộ và giới hạn beta

- Phòng PvP cập nhật qua đọc trạng thái Supabase theo chu kỳ khoảng 1,25 giây (không phải WebSocket truyền từng khung đánh). Khóa và ghi điểm do RPC cơ sở dữ liệu thực hiện theo giao dịch; người chơi không được sửa trực tiếp tim/phòng.
- Mỗi bên có **10 tim**, mỗi ải có một người thắng. Số sao, loại tướng, slot trang bị được kiểm tra bằng catalog máy chủ; giới hạn ngân sách ngăn đội hình vượt số vàng tối đa có thể có. Hiện **chưa** xác thực đầy đủ lịch sử từng giao dịch mua/rèn, chưa mô phỏng từng đòn đánh ở server, chưa có hệ thống chống bỏ máy lâu/AFK, matchmaking ngẫu nhiên hay chống tài khoản phụ. **Không nên coi điểm beta là đấu giải bảo mật cao.**
- Điểm bắt đầu 1000; thắng cả trận +25, thua -20 (tối thiểu 0). Trận hòa không có.
- Hồ sơ Endless/PvE/Boss là cục bộ như bản V13.7; Supabase chỉ quản lý tài khoản, phòng, kết quả và BXH PvP. Mở phòng ở tab mới sẽ không chuyển hộ tiến trình solo lên máy chủ.
- Nếu tải lại trang giữa PvP, game thử khôi phục phòng và đội hình từ bộ nhớ tab (`sessionStorage`). Tắt/xóa dữ liệu tab, dùng máy khác giữa trận hoặc mất kết nối lâu có thể khiến trạng thái cục bộ không khôi phục hoàn toàn; nên kết thúc trận trước khi chuyển máy.

## 6. Khắc phục nhanh

| Thông báo | Kiểm tra |
| --- | --- |
| Chưa kết nối máy chủ | Project URL và Publishable key đúng, HTTPS và đuôi `.supabase.co` |
| Email chưa xác nhận | Mở thư xác nhận hoặc kiểm tra cấu hình Email provider/SMTP |
| 404 `el_pvp_create` / schema cache | Chạy migration SQL đầy đủ; chờ Supabase cập nhật schema cache rồi thử lại |
| Tên chiến binh đã tồn tại | Tên xếp hạng là duy nhất không phân biệt hoa thường, chọn tên khác |
| Phòng đã đủ người | Tạo phòng mới hoặc dùng đúng mã phòng chưa ghép người |
| Người chơi không được sang ải | Cả hai phải bấm xác nhận sang ải sau kết quả |

Không tự chạy SQL trên dự án đang chứa dữ liệu sản xuất nếu chưa kiểm tra schema/migration và sao lưu.
