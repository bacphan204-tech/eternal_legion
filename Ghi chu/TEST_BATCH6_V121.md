# Kiểm thử V12.1 — Năm chủ thể triệu hồi và năm linh thú cuối

1. Giải nén ZIP, mở VS Code tại thư mục game, chạy `npm run dev`, truy cập `http://localhost:5173`. Hoặc mở bản HTML độc lập. Nhấn **TIẾN VÀO ĐẤU TRƯỜNG**.
2. Sân **XANH** mặc định có Thuần Thú, Pháp Sư Hư Không, Kết Giới Trùng, Ưng Sư và Kỹ Sư Cơ Giới. Ngay trong màn chuẩn bị phải có **5 linh thú nhỏ** đứng gần chủ nhân. Không cần mua, kéo thả.
3. Sân **ĐỎ** có 5 lính V12.0 đã duyệt để đối chiếu. Tổng bản xem trước: 5 chủ nhân + 5 linh thú xanh và 5 tướng đỏ. Điểm đội vẫn tính tướng chính, không tính thêm linh thú.
4. Bắt đầu giao chiến và kiểm tra từng cặp:

| Chủ nhân (6 tư thế) | Linh thú (4 tư thế) | Quan sát |
|---|---|---|
| Thuần Thú | Sói Trắng Non | Chủ nhân ra hiệu; sói chạy, cắn khi sát đối thủ, bị hạ thì gục/mờ. |
| Pháp Sư Hư Không | Hư Linh Nhãn | Chủ nhân tung chiêu tím; mắt bay, đổi nhịp lơ lửng, bắn tia tím và tắt dần. |
| Kết Giới Trùng | Linh Trùng Chiến | Chủ nhân phóng trùng; linh trùng bò, ngoạm, ngã, không bay. |
| Ưng Sư | Ưng Linh | Chủ nhân ra đòn lông vũ; chim vỗ cánh, bay, bắn mũi lông sáng rồi rơi. |
| Kỹ Sư Cơ Giới | Drone Bánh Răng | Chủ nhân dùng trượng; drone lơ lửng, xoay cánh quạt, bắn điện xanh và tắt. |

5. Mỗi đòn tầm xa phải bay từ điểm xuất phát tới mục tiêu rồi mới hiện hiệu ứng trúng đích và trừ máu. Sói và bọ chỉ cắn khi vào tầm; có thời gian lấy đà ngắn.
6. Kích thước hiệu ứng vẫn là **60%** của V11.9 gốc. Tránh đạn quá to, viền chữ nhật trắng, khung vuông và hiệu ứng che nhân vật.
7. Khi một linh thú hết máu, phải hiện tư thế chết và biến mất dần khoảng **1 giây**, không để thanh máu nổi trên xác. Khi tướng chính chết, dùng quy trình ngã/mờ **1,6 giây** cũ.
8. Kiểm tra tính đúng: 1 thú/tướng, tối đa 2 thú/tướng 5 sao, linh thú không chiếm ô triển khai quân chính và không xuất hiện trong cửa hàng.
9. Chạy `npm test` và `npm run build` để kiểm thử dữ liệu và đóng gói.

> Đây là bản xem trước 2.5D: chiêu được vẽ bằng sprite có cảm giác thể tích/khối 3D và chiếu trên canvas chiến thuật. Chưa phải mô hình hạt WebGL 3D thật. Bộ cơ chế kỹ năng/trang bị toàn cục vẫn cần cân bằng và kiểm thử game lâu dài.
