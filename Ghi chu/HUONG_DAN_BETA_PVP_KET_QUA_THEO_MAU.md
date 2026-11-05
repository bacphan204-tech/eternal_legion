# Eternal Legion — Bản thử nghiệm PvP phân thắng thua theo tướng sống/chết

**Lưu ý:** Đây là bản thử nghiệm thay đổi cả logic PvP và cơ sở dữ liệu. Chưa đổi số phiên bản chính thức của trò chơi. Chỉ chạy khi không có trận PvP nào đang diễn ra.

## 1. Cập nhật Supabase (bắt buộc)

1. Dừng máy chủ game (`Ctrl+C`) và đóng hai trang Chrome đang thử PvP.
2. Vào Supabase → SQL Editor → New query.
3. Mở tệp `supabase/migrations/20261105_eternal_legion_pvp_hp_consensus.sql` trong VS Code.
4. Sao chép **toàn bộ nội dung** tệp đó vào SQL Editor và bấm **Run**. Đợi báo **Success**.
5. **Không cần chạy lại** các migration V13.8 cũ. Tệp mới chỉ nâng cấp một số cột và các hàm PvP có liên quan.

**Rất quan trọng:** Mã JavaScript mới yêu cầu migration này. Nếu chưa chạy SQL, trò chơi có thể không chuyển sang bước chiến đấu hoặc không ghi nhận kết quả.

## 2. Chép bản vá vào trò chơi

1. Giải nén ZIP bản vá vào **thư mục gốc** của Eternal Legion đang chạy (V13.8.2), chọn ghi đè các tệp cùng tên.
2. **Không thay đổi `supabase-config.js`**, không xóa thư mục đã dùng để phát triển game, không xóa localStorage.
3. Chạy lại `npm run dev`.
4. Mở hai Chrome và nhấn `Ctrl+F5` ở cả hai trình duyệt.

## 3. Luật PvP mới

- Khi cả hai **khóa đội hình**, máy chủ chuyển phòng sang trạng thái **battle**. Không lập tức quyết định thắng/thua bằng điểm sức mạnh.
- Hai máy mô phỏng cùng một trận đấu theo nhịp 40Hz và ngẫu nhiên cố định theo tướng, vị trí và phòng.
- Chỉ **tướng chính** được tính. Linh thú triệu hồi không giữ đội ở lại sau khi tất cả tướng chính chết.
- Nếu xanh còn tướng và đỏ không còn: xanh thắng. Ngược lại, đỏ thắng.
- Nếu hai bên cùng hết toàn bộ tướng chính: **hòa, không ai mất tim**.
- Nếu cả hai còn tướng chính, trận tiếp tục. **Không có luật tự xử thắng sau 12 giây hoặc xử theo HP tương đối khi quá giờ.** Sau 90 giây, cơ chế giảm máu từ từ vẫn tiếp diễn cho tới khi xuất hiện kết quả chết/hòa thật.
- Sau giao tranh, mỗi máy gửi số tướng chính còn sống của chính mình và đối thủ về Supabase.
- Supabase **chỉ ghi kết quả khi hai báo cáo khớp nhau**. Bên thua mất 1 tim; 0/10 tim là thua trận và bảng xếp hạng mới được cập nhật.
- Nếu hai máy báo khác bên thắng, trận được đánh dấu **lệch kết quả**: không ai mất tim, cả hai xác nhận để **đấu lại cùng ải**.
- Nếu hòa, cả hai xác nhận để sang ải tiếp theo; không ai mất tim.

## 4. Các ca thử quan trọng trên hai Chrome

1. Hai người mua tướng, khóa đội hình: phải **thấy hai bên bắt đầu đánh**, chưa hiển thị ai thắng.
2. Khi cả hai đội vẫn có tướng sống ở giây thứ 12, trận **vẫn tiếp tục**.
3. Khi một đội hết toàn bộ **tướng chính**, máy đó tạm hiện **ĐANG ĐỐI CHIẾU KẾT QUẢ**.
4. Khi cả hai máy hoàn tất và thống nhất bên thắng, mới hiện **THẮNG/THUA**; tim của bên thua giảm 1.
5. Người khách nhấn sang ải trước, chủ nhấn sau, kiểm tra cả hai đều sang ải. Lặp lại thứ tự ngược.
6. Thử một đội có triệu hồi: đội chỉ còn sói/mắt bay nhưng không có tướng chính **vẫn tính thua**.

## 5. Giới hạn chống gian lận của bản thử nghiệm

Đây là cơ chế **đồng thuận hai trình duyệt**: Supabase giữ đội hình và đối chiếu báo cáo, **chưa tự chạy toàn bộ 30 kỹ năng trên máy chủ**. Hai khách hàng ác ý phối hợp vẫn có thể tạo báo cáo giả. Vì vậy, **chưa coi bảng xếp hạng này là chống gian lận cấp production**. Muốn chống gian lận mạnh, cần mô phỏng sát thương và kỹ năng hoàn toàn ở máy chủ bằng một bộ máy chiến đấu độc lập.

## 6. Không thay đổi

- Không thêm tài khoản, email hay mật khẩu. Giữ nguyên tên chiến binh và danh tính cục bộ.
- Không chỉnh 30 tướng, 95 trang bị, 65 công thức, 5 linh thú, 256 ô, shop, kinh tế, đồ họa hoặc các chế độ chơi khác.
- Không thêm khóa `service_role` hoặc `sb_secret_` vào mã trình duyệt.
