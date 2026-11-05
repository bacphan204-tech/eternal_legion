# Eternal Legion V13.0 — Kịch bản thử Endless (LỊCH SỬ)

**Đây là bảng thử của V13.0, giữ lại để so sánh.** Trong bản V13.1, AI bắt đầu với **2 tướng**, tăng lên 3/4/5/6/7/8 theo ải 4/8/13/21/35/55; người chơi cũng bắt đầu **2 tướng / 2 ô ra trận** rồi phải mua thêm ô bằng vàng. Tỷ lệ Shop, giá nâng Shop và giá mở ô hiện hành xem `TEST_V131_SHOP_SLOTS.md`. Các số quân AI trong bảng cũ bên dưới không còn áp dụng cho V13.1.

## Luật chính

1. Endless không có ải cuối. Mỗi trận thắng mở ải kế tiếp, chỉ khi bấm tiếp tục mới tăng số ải.
2. Thua được vàng nhưng không nhận quả cầu. Khi thử lại, số ải và đội AI (loại lính, sao, đồ, vị trí, hệ số độ khó) không thay đổi.
3. Thua 10 lần **tổng cộng trong một hành trình**, kết thúc ngay ở lần thua thứ 10; lưu tên và ải cao nhất đã chạm đến trong bảng xếp hạng cục bộ.
4. Mỗi chiến thắng có 10% cơ hội rơi **một** quả cầu. Ba loại đồng xác suất; bậc I 80% và bậc II 20%. Thua không rơi cầu.
5. Reroll theo giá cũ 2,3,4,5,7,... trong cùng ải; thua rồi đánh lại vẫn là cùng ải nên không reset. Khi thắng sang ải mới mới về 2 vàng.
6. Cường hóa Endless mở tại ải 8: nhánh quân và trang bị riêng, +10% mỗi lần, giá bắt đầu 85 vàng rồi tăng 22% mỗi lần mua. Không mua khi đang giao tranh.

## Bảng cân bằng sơ bộ

Tỷ lệ sức mạnh AI dưới đây là hệ số cho chỉ số cơ bản; số sao và đồ tăng riêng ở các mốc sau. Đây là **giá trị thiết kế**, chưa phải kết quả tỷ lệ thắng thực chiến.

| Ải | Số lính AI | Hệ số chỉ số AI | Vàng thắng | Vàng thua | Đồ/lính AI |
|---:|---:|---:|---:|---:|---|
| 1 | 3 | 0,69× | 51 | 29 | Chưa có đồ |
| 2 | 3 | 0,72× | 63 | 35 | Chưa có đồ |
| 3 | 4 | 0,75× | 75 | 42 | Chưa có đồ |
| 4 | 4 | 0,77× | 87 | 49 | Chưa có đồ |
| 5 | 4 | 0,80× | 100 | 56 | 1 đồ bậc I/lính |
| 6 | 5 | 0,83× | 112 | 63 | 1 đồ bậc I/lính |
| 7 | 5 | 0,87× | 125 | 70 | 1 đồ bậc I/lính |
| 8 | 5 | 0,90× | 138 | 77 | Mở cường hóa cho người chơi |
| 9 | 6 | 0,93× | 151 | 85 | 2 đồ bậc I/lính |
| 10 | 6 | 0,96× | 164 | 92 | 2 đồ bậc I/lính |
| 20 | 8 | 1,34× | 300 | 168 | Có sao và đồ bậc II |
| 50 | 8 | 2,95× | 732 | 410 | Đồ bậc IV, tới 4 sao |

Vàng từ 10 trận thắng liên tiếp, cộng với 120 vàng khởi đầu: **1.186 vàng**, trước khi mua hàng hoặc reroll. Con số này đủ để thử mua nhiều lính, nhiều món cấp I và tạo một số nhánh hợp nhất; giá bán và lối chơi cần được điều chỉnh tiếp sau khi người chơi thử thực chiến.

## Test nhanh 5–10 ải

1. Chạy `npm run dev`, vào **Endless Expedition**.
2. Bấm **NEXT WAVE** 5 lần để đến ải 6. Mỗi lần có thưởng thắng và 10% cơ hội rơi cầu. Mở Shop để mua tướng, trang bị và thử ghép.
3. Bấm **AUTO WIN** tại ải 6 để kiểm tra bảng kết quả; khi bấm tiếp tục mới sang ải 7.
4. Thử chiến đấu thật ở ải 7–10, mua thêm đồ/tướng và xem hiệu quả tăng sức mạnh.
5. Ở ải 8, mở nút ✧+ để mua nâng quân/trang bị nếu đủ vàng.
6. Muốn thử thua, để đội hình yếu trước AI ở ải sau; sau thất bại phải vẫn thấy cùng số ải, cùng quân AI, vàng tăng, không có cầu.
7. Khi tổng cộng thua 10 lần, game khóa hành trình, lưu ải cuối vào bảng xếp hạng ở màn đầu.

**Chú ý xác suất:** sau 10 trận thắng, xác suất không rơi quả cầu nào vẫn là 0,9^10 ≈ **34,9%**. Đây không phải lỗi. Các nút thử nhanh không âm thầm tăng tỷ lệ rơi cầu.

## Kiểm tra tự động

- `npm test`: 154 kiểm thử (khi chốt V13.0), bao gồm các khóa mỹ thuật V12 và luật Endless V13.
- `npm run build`: tạo `dist/` với `endless-v13.js` và toàn bộ tài nguyên ảnh/OGG.
- Kiểm tra hồi quy quan trọng: tải lại trang sau khi vừa thắng không thể nhận lại vàng/cầu của ải đã thắng; hồ sơ lưu bước chuyển sang ải kế.

**Chưa làm trong V13.0:** đồng bộ bảng xếp hạng toàn cầu, PvE/PvP/Boss, tinh chỉnh số sát thương nổi, điều chỉnh giá trang bị theo tỷ lệ thắng thực tế. Các phần này được giữ cho bản sau.
