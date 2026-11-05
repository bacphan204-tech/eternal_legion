# Eternal Legion V13.3 — Kiểm thử chế độ PvE 20 cúp

## Luật đã khóa cho bản PvE thử nghiệm

| Sự kiện | Kết quả |
| --- | --- |
| Thắng một trận | Nhận vàng, +1 cúp, có 10% cơ hội nhận quả cầu |
| Thắng đủ 20 trận | Đủ 20 cúp, đổi thành **1 huy chương**, kết thúc hành trình |
| Thua một trận | Nhận 56% vàng thắng, +1 lần thua, **không** mất cúp, **không** rơi cầu |
| Sau khi thua | Đánh lại đúng ải và đúng đội hình AI của ải đó |
| Thua cộng dồn 10 lần khi chưa đủ 20 cúp | Kết thúc lượt PvE, **không nhận huy chương** |
| Kết thúc PvE | Ghi thành tích vào bảng xếp hạng PvE cục bộ, có dấu TEST nếu dùng nút thử |

### Độ khó AI

- PvE ải 1: hệ số AI bằng **125%** hệ số Endless ải 1.
- PvE tăng hệ số tương đối thêm **1,5%/ải** so với Endless cùng ải.
- Tốc độ mở quân, tăng sao, trang bị AI khoảng **140% tiến độ Endless**.
- PvE bắt đầu **2 AI**, dần tăng nhiều tướng hơn và tối đa 8; trận thua không được bốc đội AI mới.
- Vàng thắng/thua, Shop, mở ô, cầu, rèn, hợp nhất và cường hóa vẫn theo V13.2.

## Bài kiểm thử 5–10 ải

1. Chọn `PvE · 20 cúp / 1 huy chương` từ thanh chọn chế độ phía trên. Ban đầu chỉ có 2 tướng, 2 ô, 120 vàng, Shop LV1, cúp 0/20 và thua 0/10.
2. Thử thua ải 1; nhận vàng, không nhận cúp, không rơi quả cầu. Bấm thử lại kiểm tra cùng đúng đội AI.
3. Thắng 5–10 ải bằng chiến đấu thật hoặc hai nút test. Quan sát cúp tăng sau mỗi trận thắng, ải tăng và đội AI phát triển nhanh hơn Endless.
4. Mua tướng, mở ô, nâng sao, trang bị, rèn, nâng Shop theo số vàng thực chi như V13.2.
5. Đổi sang Endless ở giai đoạn chuẩn bị; xác nhận đội hình, vàng và ải Endless cũ còn nguyên. Quay về PvE, vẫn còn cúp, vàng và đội PvE cũ.
6. Thử `NEXT WAVE` đến đủ 20 cúp: màn kết thúc hiển thị **1 huy chương**. Bấm tiếp `AUTO WIN` không được trả thưởng lần nữa.
7. Chọn bảng xếp hạng `PVE` ở trang chính: hiển thị tổng huy chương, cúp và nhãn `TEST` nếu sử dụng nút thử.
8. Muốn thử điều kiện hết 10 lần thua, vào **Cài đặt → Chơi lại PvE từ ải 1**, rồi thua mười lần. Không được cộng huy chương.

## Chạy tự động

```powershell
npm test
npm run build
```

Các bài test mới trong `tests/v133-pve.test.cjs` kiểm tra mức AI, 20 chiến thắng, 10 thất bại, vàng/cúp, chuyển mode, lưu lại tiến trình, và chống nhận thưởng hai lần. Các bài test Endless V13 trước vẫn được chạy nguyên vẹn.
