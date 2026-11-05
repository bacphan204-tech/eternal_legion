# Test Eternal Legion V12.0 — 5 lính mới + VFX 3D thu nhỏ

## Cách mở

1. Mở tệp HTML standalone V12.0 trực tiếp, hoặc giải nén ZIP, chạy `npm run dev` trong thư mục game.
2. Nhấn **TIẾN VÀO ĐẤU TRƯỜNG** rồi **BẮT ĐẦU GIAO CHIẾN**; để tốc độ **1×**.
3. **Không mua, không kéo thả**: sân **XANH** có đủ năm lính mới; sân **ĐỎ** có đủ năm lính vừa duyệt V11.9.
4. Nên xem 10–25 giây đầu, nhấn reset để xem lại kỹ năng có hồi chiêu.

## Những gì cần duyệt trên sân XANH

| Lính | Cần quan sát | Kỹ năng đang chạy |
|---|---|---|
| **Du Hiệp Dẫn Đường** | Chân chạy hai nhịp, kéo cung; mũi tên vàng-xanh nhỏ, đầu thép rõ, bẫy thép/gai nhỏ dưới chân kẻ bị bắt | Tấn công 6 ô, đặt bẫy **trói 1,2 giây**, hồi 7 giây; mục tiêu vẫn được đánh nếu có địch trong tầm nhưng không được chạy khi đang trói |
| **Tư Tế Huyết Ấn** | Áo đỏ chuyển động, giơ trượng kim loại hồng ngọc; phi tiêu huyết ấn góc cạnh; hồi máu có phù hiệu hồng ngọc riêng | Đánh tầm 4, **hút 12% sát thương** về bản thân; chỉ thấy số hồi khi đang thiếu máu |
| **Kỵ Sĩ Lôi Đình** | Bước chân, lấy đà đưa thương điện dài ra phía trước, sét va chạm | Thương tầm 2, đòn xuyên tuyến 50% sang kẻ đứng sau mục tiêu đầu, hồi 6,5 giây nếu có mục tiêu thẳng hàng |
| **Ảnh Vũ Song Đao** | Chạy nhanh, lấy đà rồi chém chéo hai đoản đao tím, nhát phụ có va chạm riêng | Cận chiến 1 ô, **cứ 4 đòn chém thêm 55% sát thương**, có cơ hội chí mạng phụ |
| **Sa Mạc Song Đao** | Hai chân băng lên, quay người và quét hai đao đỏ-vàng, lốc bụi cát nhỏ | Cận chiến 1 ô, **cứ 4 đòn chém thêm 60%**, mạnh hơn nếu địch còn dưới 50% HP |

## Hiệu ứng trên sân ĐỎ — quan trọng nhất lần này

- **Hải Triều Pháp Sư:** làn sóng nước còn **60%** kích thước bản V11.9, vẫn có khối nước và chất liệu.
- **Thiên Ưng Xạ Thủ:** mũi tên nhỏ hơn, không biến thành chấm sáng vô hình.
- **Thạch Tượng Vệ Thần:** đấm đá/va chạm còn 60%, vẫn cảm nhận được sức nặng.
- **Thánh Viêm Chiến Sĩ:** búa lửa/va chạm thu 60%, không che cả thân đối thủ.
- **Kỳ Thủ Hiệp Ước:** hình bài và hào quang buff gọn hơn, hiệu lực tăng tốc đánh giữ nguyên.

Trong **cẩm nang hoặc mua một đơn vị cũ** có thể xem tiếp VFX nhỏ hơn của 5 lính V11.8: nỏ, pháo cơ giới, sét, đồng hồ cát, ảnh kiếm khách. Hình ảnh VFX 3D ở **tất cả 10 lính cũ** và **5 lính mới** áp dụng đúng một hệ số 0,6. VFX khác đời V11.6/V11.7 chưa đưa qua bộ tranh 3D mới nên không nằm trong yêu cầu thu nhỏ này.

## Kiểm tra lỗi

- Không được có ô vuông, nền trắng, nền mờ vuông xuất hiện trong lúc chuyển động (đặc biệt 0–7 giây đầu).
- Lính đánh xa phải dừng ở đúng tầm, không lao vào sát địch.
- Máu và sát thương trừ khi đạn **chạm mục tiêu**, không trừ ngay lúc giơ tay.
- Những buff/debuff biểu diễn ở dưới chân hoặc trên thanh máu không che hình lính.
- Khi chết: tư thế ngã còn khoảng 1,6 giây rồi mờ dần.
- Giữ thiết kế gốc 30 lính, 95 trang bị, 65 công thức; không triển khai nhóm chủ thể triệu hồi trong bản này.

**Phản hồi đơn giản:** (1) kích thước đạn VFX 60% có vừa chưa? (2) năm lính mới có ra đòn đúng nhận diện? (3) gặp khung vuông hoặc kỹ năng không kích hoạt không?
