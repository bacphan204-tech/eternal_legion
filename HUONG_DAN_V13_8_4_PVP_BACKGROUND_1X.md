# Eternal Legion V13.8.4 Beta — Vá PvP bị đứng hình và khóa 1×

## Nguyên nhân

Trong bản V13.8.3, tính toán chiến đấu vẫn nằm trong `requestAnimationFrame`.
Chrome có thể ngừng hoặc giảm mạnh việc gọi hàm này khi một tab/cửa sổ bị
che khuất hay đưa xuống nền. Máy đó không đi đến thời điểm hết tướng chính,
không gửi báo cáo lên Supabase, khiến máy còn lại chờ kết quả mãi.

Ngoài ra, nút `2×` chưa khóa ở PvP nên hai máy có thể chạy tốc độ khác nhau.

## Cài bản vá

1. Bản vá này dành cho **V13.8.3 PvP HP Beta** (đã chạy thành công file SQL
   `20261105_eternal_legion_pvp_hp_consensus.sql` trong Supabase).
2. Dừng `npm run dev` (`Ctrl+C`) và đóng cả hai trang game.
3. Giải nén ZIP vào **thư mục gốc** game, cho phép ghi đè file trùng tên.
4. **Không sửa `supabase-config.js`** hoặc xóa dữ liệu hồ sơ đã lưu.
5. Chạy lại `npm run dev`. Mở hai Chrome, nhấn `Ctrl+F5` ở cả hai.

**Không cần chạy thêm SQL** cho bản V13.8.4 này; dữ liệu phòng và bảng xếp hạng
giữ nguyên. Nên thử trong một phòng mới, khi cả hai thiết bị đã cập nhật cùng bản vá.

## Những gì đã sửa

- PvP mô phỏng chiến đấu bằng thời gian thực qua nhịp cố định 40Hz. Bộ đếm thời
  gian được xử lý bởi cả vòng vẽ hình lẫn bộ hẹn giờ chạy nền. Khi tab bị dừng
  vẽ trong một khoảng thời gian, mô phỏng tự tính bù các nhịp bị bỏ lỡ.
- Chỉ PvP bị **khóa 1×**: ẩn và vô hiệu hóa nút 1×/2×; tốc độ được đặt lại 1×
  khi vào phòng. Chơi đơn giữ nguyên chức năng 2× trước đó.
- Quay lại tab/cửa sổ game sẽ lập tức kiểm tra trạng thái phòng Supabase, không
  phải đợi lượt kiểm tra định kỳ kế tiếp.
- Giữ nguyên luật phân định theo tướng chính còn sống của V13.8.3: một bên chết
  hết là thua; cả hai chết hết là hòa; linh thú không giữ đội ở lại trận.
- Khi hai máy báo kết quả khác nhau, Supabase không tự xử thắng và cho đấu lại.

## Thử nghiệm hai Chrome

1. Mở hai hồ sơ Chrome, cùng `http://localhost:5173`, vào cùng phòng PvP.
2. Khóa đội hình hai bên. Cả hai phải bắt đầu giao tranh; không ai được báo
   thắng ngay khi các tướng chính vẫn còn sống.
3. Đưa một Chrome ra sau cửa sổ còn lại khoảng 20–40 giây. Khi quay lại, trận
   phải đã tiến triển (tướng di chuyển/mất máu, hoặc đang đối chiếu kết quả),
   không đứng im ở giây đầu.
4. Kiểm tra hai bên đều nhận kết quả và bên thua mất đúng một tim.
5. Kiểm tra ở PvP không có nút 2×; thoát PvP sang Endless/PvE/Boss, nút 1×/2×
   lại dùng được.

## Giới hạn của bản beta

Chrome hoặc hệ điều hành vẫn có thể **đóng băng hoàn toàn** mọi JavaScript của
tab trong một thời gian dài. Khi đó, thiết bị chỉ có thể tự tính bù khi tab
được đánh thức. Supabase hiện đối chiếu báo cáo từ **hai trình duyệt**, chưa
tự mô phỏng cả trận trên máy chủ. Muốn kết quả hoàn toàn không phụ thuộc việc
hai người mở tab, cần một máy chủ chạy engine chiến đấu độc lập.

Không đổi dữ liệu 30 tướng, 95 trang bị, 65 công thức, 256 ô hay các chế độ
chơi đơn. Không đưa secret/service-role key lên trình duyệt.
