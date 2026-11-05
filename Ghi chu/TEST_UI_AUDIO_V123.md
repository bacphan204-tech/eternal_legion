# Eternal Legion V12.3.0 — Kiểm tra bố cục và âm thanh

1. Giải nén ZIP vào thư mục mới. `package.json` phải nằm ngay trong thư mục đang mở. Chạy `npm run dev`, truy cập `http://localhost:5173`.
2. Nhấn **TIẾN VÀO ĐẤU TRƯỜNG** để cho phép trình duyệt phát âm thanh. Nghe nhạc nền nhẹ ở giai đoạn chuẩn bị.
3. So sánh ba cột với bản đã duyệt: **kích thước cột không đổi**, hình tướng và icon đồ được thu nhỏ nhưng không bị mất góc, mất đầu hoặc nền vuông.
4. Kiểm tra nút **HỢP NHẤT** trong hàng tiêu đề doanh trại, bộ đếm **SÂN 5/8**, hướng dẫn ngắn bên dưới; không còn thanh lệnh dài bên dưới sân đấu.
5. Chọn một tướng, kiểm tra đủ tám chỉ số **HP, ATK, ARMOR, RNG, MS, AS, CR, CDR** và trang bị mặc. Doanh trại phải nằm bên dưới bảng này, không che chỉ số.
6. Trong SHOP: chọn để xem và mua một tướng/món đồ. Nghe tiếng mua vàng; bấm làm mới để nghe tiếng đổi hàng. Bấm vào đồ trong kho để mặc và vào ô đồ trên tướng để tháo.
7. Mua hai tướng giống loại, cùng sao; hợp nhất để nghe hiệu ứng nâng cấp. Mua đúng nguyên liệu và rèn để nghe tiếng kim loại và phép thuật.
8. Nhấn **BẮT ĐẦU GIAO CHIẾN**. Kiểm tra nền chuyển sang nhịp chiến đấu; nghe tấn công cận chiến, đòn xa, pháp thuật, chữa trị, triệu hồi và kết thúc thắng/thua.
9. Bấm **♫** để tắt tất cả âm thanh; bấm lại để bật. Tắt/bật nhiều lần không phát chồng nhiều bản nhạc. Các trình duyệt chặn tự phát: chỉ kích hoạt khi nhấn vào trò chơi.
10. Xác nhận 30 tướng, 5 linh thú, 95 trang bị, 65 công thức, VFX đã duyệt vẫn nguyên vẹn. Không kiểm tra bốn chế độ trong bản này — thực hiện ở bản sau.

### Kiểm tra kỹ thuật

Chạy `npm test` và `npm run build`. Không gửi HTML standalone; chỉ gửi một ZIP dự án có `package.json` ở gốc.
