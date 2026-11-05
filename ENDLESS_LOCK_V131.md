# MỐC CHỐT: ENDLESS V13.1

**Trạng thái:** ENDLESS ĐÃ HOÀN THÀNH VỀ CHỨC NĂNG. Từ đây ưu tiên phát triển PvE, Boss và PvP. Chỉ sửa Endless khi cần khắc phục lỗi thực tế hoặc tinh chỉnh cân bằng sau khi ba chế độ khác được xây xong.

## Hợp đồng gameplay đã chốt

1. Không có ải cuối. Người chơi và AI cùng tăng sức mạnh theo ải.
2. Mỗi lượt chơi mới khởi đầu **2 tướng / 2 ô ra sân**, giới hạn mở khóa **8 ô**. Không tự mở miễn phí; phải trả vàng theo giá mở từng ô.
3. AI bắt đầu **2 tướng**, tăng quân tại các mốc ải 4/8/13/21/35/55, tối đa 8.
4. Thắng: nhận vàng; có **10%** cơ hội nhận một trong ba loại cầu. Sau thắng mới sang ải tiếp theo.
5. Thua: nhận **56%** phần vàng của trận thắng tương ứng; không có cầu; **không sang ải mới** và thử lại **đúng đội hình AI**. Thua cộng dồn đủ 10 lần thì kết thúc lượt Endless.
6. Kỷ lục lưu **ải cao nhất đã đến** trên bảng xếp hạng cục bộ, kỷ lục test mang nhãn TEST. Xếp hạng nhiều người dùng cần server trong giai đoạn sau.
7. Giữ 15 ô Shop: 9 tướng + 6 trang bị, 5 cấp Shop, nâng cấp bằng vàng 1.000 / 10.000 / 50.000 / 100.000. Lên Shop cấp 5 có cơ hội bán tướng 5 sao và trang bị cấp 5.
8. Hệ thống 30 tướng, 5 linh thú, 95 trang bị, 65 công thức rèn, ghép sao 0–5, 3 slot trang bị, cường hóa Endless từ ải 8 vẫn hoạt động.
9. Giữ nguyên toàn bộ đồ họa V12 đã chốt: đấu trường đá 16×16, tượng, cờ, đuốc và lửa animation, ảnh nhân vật, hiệu ứng, âm nhạc/SFX.
10. Giữ nút **NEXT WAVE / AUTO WIN** trong các bản đang phát triển để kiểm tra vàng, cầu và sức mạnh AI. Khi đưa lên bản chính thức có thể chuyển hai nút sang chế độ lập trình viên, nhưng không được làm ảnh hưởng lượt chơi thật.

## Quy tắc sửa các chế độ khác

- PvE, Boss, PvP đều phải **mở từ 2 ô ra trận**, tối đa 8. Cách thanh toán có thể dùng lại logic slot của V13.1, song mỗi mode cần tiến trình riêng và được thiết kế, kiểm thử riêng.
- Không dùng logic cộng vàng/tiến ải của Endless cho PvP hay Boss nếu chưa có thiết kế mode tương ứng.
- Không sửa trực tiếp file ảnh/âm thanh V12, công thức rèn hoặc luật cơ bản khi xây mode mới.
- Mỗi thay đổi phải chạy `npm test`, `npm run build` và thử lại thắng/thua, lưu hồ sơ, Shop/slot, tỷ lệ cầu.

**Chi tiết tỷ lệ Shop, giá và quy trình test:** `TEST_V131_SHOP_SLOTS.md`.
# Bổ sung khóa Endless V13.2

Các nguyên tắc đã khóa trong Endless giữ nguyên, nhưng hai thông số kinh tế được thay bằng V13.2: Shop tự nâng theo tổng vàng đã tiêu (không trả phí nâng Shop), và giá mở các ô thứ 3–8 là 80/180/450/900/3.000/5.000 vàng. Nội dung V13.1 bên dưới chỉ có giá trị lịch sử khi có số liệu khác.

