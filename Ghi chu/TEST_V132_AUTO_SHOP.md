# Eternal Legion V13.2 — Kiểm thử Shop tự nâng và giá mở ô mới

## 1. Shop tự tăng cấp bằng tổng vàng đã tiêu

Không có nút trả phí nâng Shop nữa. Shop tự lên cấp khi **tổng số vàng đã chi tiêu trong lượt Endless hiện tại** chạm các mốc:

| Shop | Tổng vàng đã tiêu tối thiểu | Phí nâng riêng |
| --- | ---: | ---: |
| LV1 | 0 | Không |
| LV2 | 1.000 | Không |
| LV3 | 10.000 | Không |
| LV4 | 50.000 | Không |
| LV5 | 100.000 | Không |

- Mỗi lần mua tướng / mua đồ, làm mới Shop, rèn đồ, cường hóa quân hoặc trang bị, và mở ô chiến đấu đều cộng vào tổng chi.
- Nhận vàng khi thắng/thua hoặc dùng nút test không được tính là đã chi tiêu.
- Mốc là **tổng cộng**, không phải số vàng phải trả riêng cho từng cấp và không phải số dư đang giữ.
- Mỗi lần tăng cấp, Shop làm mới miễn phí đủ **15 món** theo bảng xác suất của cấp mới.
- Tổng đã chi, cấp Shop và số ô đã mở được lưu cùng hồ sơ người chơi.

## 2. Giá mở ô thứ 3–8

| Mở ô số | Vàng phải trả |
| ---: | ---: |
| 3 | 80 |
| 4 | 180 |
| 5 | 450 |
| 6 | 900 |
| 7 | 3.000 |
| 8 | 5.000 |

Tổng chi phí mở từ 2 đến 8 ô là **9.610 vàng** (trước đó là 15.970 vàng). Cứ mở một ô thì vàng chi cũng được cộng vào tiến trình lên cấp Shop.

## 3. Thử nhanh trong game

1. Chạy `npm run dev`, vào **Endless**. Shop hiển thị `LV 1/5`, thanh `0 / 1.000` và Doanh trại có nút mở ô thứ 3 giá **80**.
2. Dùng **NEXT WAVE** hoặc **AUTO WIN** để có vàng, rồi **mua tướng/trang bị, reroll, rèn hoặc mở ô**. Chỉ sau khi *tiêu* đủ 1.000 vàng, Shop mới tự lên LV2.
3. Kiểm tra khi lên cấp: kho Shop tự làm mới đủ 9 tướng + 6 đồ, không mất khoản vàng nào ngoài giao dịch vừa làm.
4. Tiếp tục chi đến 10.000 để đạt LV3, quan sát tướng 2–3 sao và trang bị cấp 2–3 xuất hiện mà không cần mua ghép liên tục từ cấp 1.
5. Đóng/mở trang chơi trên cùng máy: số ô, số vàng đã tiêu và Shop Level được giữ lại.
6. Vào Cài đặt → **Chơi lại Endless từ ải 1**: cấp Shop, vàng đã tiêu và số ô mở sẽ về mức ban đầu. Chú ý chỉ reset khi chủ động muốn chơi mới.

## 4. Những gì **không** sửa trong V13.2

Số lượng 30 tướng, 95 trang bị, 65 công thức, 2 tướng khởi đầu, AI tăng 2–8, 10 lần thua, xác suất rơi cầu 10% sau trận thắng, cơ chế ải lặp lại sau thua, bảng xếp hạng, UI chiến trường, chất liệu đá, cờ, lửa, toàn bộ tranh và 35 âm thanh vẫn như V13.1. Endless coi là chế độ đã chốt và các nút test vẫn để lại.

## 5. Chạy bộ test tự động

```powershell
npm test
npm run build
```

Nếu port 5173 đang bị chiếm:

```powershell
$env:PORT=5174
npm run dev
```
