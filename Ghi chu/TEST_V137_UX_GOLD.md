# Eternal Legion V13.7 — Checklist giao diện và vàng

## Giao diện

- Vào game, nhập tên và chọn TIẾN VÀO ĐẤU TRƯỜNG. Bảng chế độ mở ra với dòng CHỌN CHẾ ĐỘ ĐỂ CHƠI nhấp nháy.
- Kiểm tra 4 mục: Endless / PvE / Boss lựa chọn được, PvP xám và khóa. Chọn mỗi chế độ và xác nhận tên hiển thị đúng trên thanh đầu.
- Bấm `?` cạnh chữ ENDLESS/PVE/BOSS ở phần ẢI; phải thấy đúng luật chơi, số lần thua, cúp và checkpoint Boss.
- Vào CÀI ĐẶT → CHƠI LẠI TỪ ẢI 1: xuất hiện hộp trong phong cách Eternal Legion. Bấm HỦY BỎ: không thay đổi đội hình; bấm CHƠI LẠI: trở về ải 1.
- Tại màn hình vào game, bấm CÀI LẠI; phải có hộp cảnh báo trong game, bấm HỦY BỎ thì hồ sơ còn nguyên; chỉ bấm XÓA TOÀN BỘ mới xóa localStorage.
- Các nút NEXT WAVE, AUTO WIN, thử hiệu ứng, phòng âm thanh vẫn có mặt.

## Kinh tế

- Vào Endless, PvE, Boss **bằng lượt chơi mới**: cả 3 đều là 30 vàng, 2 tướng, 2/8 ô ra sân.
- Xác minh tiền thắng và thua: vàng thưởng = 70% mức V13.6 (chênh một ít do làm tròn). PvE dùng cùng hàm vàng như Endless; Boss chỉ nhận vàng khi thắng.
- Chuyển qua lại các chế độ đang mở: vàng, đội hình và Shop giữ riêng cho từng chế độ.
- Kiểm tra Shop tự lên cấp theo vàng *đã tiêu*, chi phí mở ô thứ 7/8, trang bị, rơi cầu, mức độ khó AI và các kỹ năng: vẫn như V13.6.
- Nếu đang có hồ sơ lưu từ V13.6 thì giá trị vàng hiện có phải được giữ nguyên; chơi lại từ ải 1 để áp dụng mức khởi đầu 30 vàng.

## Kiểm thử tự động

```bash
npm test
npm run build
```

Hai lệnh trên kiểm tra cả hệ thống cũ và những thay đổi V13.7. PvP kết nối Supabase để bước triển khai tiếp theo.
