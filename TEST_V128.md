# V12.8.0 – Kiểm thử bản chốt cơ chế may mắn và sân đấu

Chạy `npm run dev` ngay trong thư mục giải nén có `package.json` và mở http://localhost:5173.

1. **Âm thanh**: Ấn ♫ hai lần để tắt rồi bật cả nhạc nền lẫn hiệu ứng; không làm thay đổi thanh âm lượng đã chọn. Vào ⚙ CÀI ĐẶT để thay đổi hai loại riêng biệt.
2. **Reroll**: Trong một hiệp, giá lần lượt 2 → 3 → 4 → 5 → 7 → 9 → 12 → 16... vàng. Khi bấm CHUẨN BỊ HIỆP TIẾP sau kết quả, Shop trở về 2 vàng. Không cho reroll khi đang đánh.
3. **Rơi cầu**: Thắng một hiệp có 10% khả năng rơi **một** trong ba loại cầu, chọn đều nhau. Mỗi cầu có 80% bậc I, 20% bậc II. Nếu được quà, khung kết quả thông báo và kho nhận một vật phẩm mới. Thua hiệp không rơi cầu.
4. **Cầu Tướng**: Nhấp vào cầu trong kho để nhận một trong 30 tướng. Bậc I ra 0 sao; bậc II ra 1 sao. Cầu biến mất sau khi dùng, tướng mới xuất hiện trong doanh trại.
5. **Cầu Trang Bị**: Nhấp cầu bậc I để nhận ngẫu nhiên món cấp 1, bậc II món cấp 2. Trang bị mới xuất hiện trong kho; cầu biến mất.
6. **Cầu Thăng Sao**: Ở giai đoạn chuẩn bị, kéo cầu bậc I lên tướng 0 sao **đang trên sân** → 1 sao. Cầu bậc II chỉ kéo lên tướng 1 sao trên sân → 2 sao. Chạm cầu rồi bấm vào tướng cũng được. Thử dùng sai sao, vào tướng địch, vào ô trống hoặc trong giao tranh: không mất cầu.
7. **Lưu tiến trình**: Cầu chưa dùng phải giữ nguyên khi tải lại trang, cùng các tướng và đồ đã nhận.
8. **Nền và tượng**: Nền thành trì nổi, 16×16 ô còn nguyên. Tượng 3D cố định ở bốn ô trung tâm; tướng vẫn di chuyển, đánh và dùng chiêu xuyên qua được. Không có collider hay vùng cấm mới.
9. **Hiệu năng**: Nút chuyển HIGH 40 → ULTRA 60 → SUPER 100. Trên màn 60 Hz không thể thấy 100 FPS thật; muốn dùng SUPER cần màn hình tần số quét cao và máy đủ mạnh.
10. **Hồi quy**: `npm test`, `npm run build`; kiểm tra 30 tướng, 5 linh thú, 95 trang bị, 65 công thức và 21 file âm đã duyệt vẫn giữ nguyên.
