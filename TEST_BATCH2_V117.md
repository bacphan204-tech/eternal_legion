# Eternal Legion V11.7 — Checklist duyệt 5 lính đợt 2

## Khởi động

1. Mở file HTML độc lập hoặc thư mục dự án trong VS Code, chạy `npm run dev` rồi vào `http://localhost:5173`.
2. Bấm **TIẾN VÀO ĐẤU TRƯỜNG**. Sân phải có năm lính mới ở phía xanh và năm đối thủ tương ứng phía đỏ. Không cần mua và kéo thả.
3. Bấm **BẮT ĐẦU GIAO CHIẾN**, để tốc độ **1×**.

## Duyệt hoạt ảnh và hình chiêu

| Lính | Quan sát chính | Phán đoán Đạt/Chưa |
| --- | --- | --- |
| **Trường Thương Hộ Quân** | Có bước chân, lấy đà, đâm mũi thương xanh dài; đánh khi trong khoảng 2 ô; có thể choáng đối thủ đang di chuyển. | ☐ |
| **Cuồng Chiến Sĩ** | Di chuyển, giơ búa rìu lớn, bổ dọc; khi mất nhiều máu hiện ấn xanh tăng tốc đánh; chết ngã và mờ dần. | ☐ |
| **Băng Thuật Sư** | Đi bộ, nâng pháp trượng, phóng **mũi băng nhiều mặt cắt**, không phải quả cầu; có cơ hội làm chậm và đóng băng. | ☐ |
| **Luyện Dược Sư** | Có hoạt ảnh **ném bình độc cam** có nút, thân thủy tinh và chất lỏng; theo chu kỳ ném **bình hồi phục xanh** sang đồng minh để buff hút máu. | ☐ |
| **Người Giữ Rừng** | Đi bộ, giơ trượng cây, phóng hạt gai hình lá; định kỳ giơ gậy bảo hộ, lá xanh bay đến đồng minh để tạo khiên. | ☐ |

## Duyệt biểu tượng trạng thái

Khi đang chiến đấu, bấm **THỬ TRẠNG THÁI** nhiều lần. Mỗi lần là một trạng thái **6 giây** để dễ quan sát:

1. **Trúng độc:** giọt màu xanh nhỏ trên thanh máu phía đỏ.
2. **Đốt cháy:** đốm lửa màu cam nhỏ trên thanh máu.
3. **Đóng băng:** lớp vỏ băng mỏng trên nhân vật; lính không chạy/đánh trong thời gian đông cứng.
4. **Làm chậm:** ấn đỏ dưới chân; bước đi chậm lại.
5. **Giảm tốc đánh:** biểu tượng giảm tốc và nhịp đánh chậm.
6. **Điện giật:** tia sét xanh trên thanh máu.
7. **Tăng tốc đánh:** ấn xanh ngọc dưới chân.
8. **Tăng sát thương:** ấn xanh và hình mũi kiếm trên thanh máu.
9. **Hút máu:** hình tim hồng; lính hồi một phần máu khi đánh trúng.
10. **Hồi máu:** biểu tượng cộng xanh và con số hồi máu (+) khi còn thấp máu.
11. **Khiên:** vòng bán trong suốt quanh nhân vật và viền HP xanh; đòn đánh tiêu thụ khiên trước HP.

Hiệu ứng thật của kỹ năng chỉ xảy ra theo xác suất/hồi chiêu; nút test trực tiếp giúp kiểm chứng đồ họa khi kỹ năng chưa kích hoạt. Độc và lửa có thể tồn tại cùng nhau; nếu quá nhiều trạng thái, chỉ hiện tối đa bốn biểu tượng ưu tiên để không rối mắt. Chế độ test được giới hạn trong trận đang chạy.

## Khóa chất lượng

- Không đổi 5 atlas đã duyệt ở V11.6.
- Không thay 30 mẫu tranh gốc, 95 icon trang bị, 65 công thức, hệ AI giữ tầm.
- Chưa triển khai hoạt ảnh cho 20 lính còn lại trước khi nhóm này được duyệt.
- Thông số chưa cân bằng cuối; hiện ưu tiên **nhìn rõ** và **đúng bản sắc mỗi lính**.
