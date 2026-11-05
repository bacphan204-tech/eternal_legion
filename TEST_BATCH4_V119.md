# PHIẾU DUYỆT ETERNAL LEGION V11.9.0

## Test nhanh trong 5 phút

1. Chạy HTML trực tiếp, hoặc chạy `npm run dev` trong VS Code và vào `http://localhost:5173`.
2. Bấm **Tiến vào đấu trường**. Không cần mua hoặc kéo thả.
3. Nhìn đội hình: **XANH = 5 LÍNH MỚI V11.9**, **ĐỎ = 5 LÍNH CŨ V11.8 ĐÃ NÂNG VFX 3D**.
4. Giữ **1×**, bấm **Bắt đầu giao chiến** và nhìn toàn bộ đòn bay, chiêu hỗ trợ trong 10–20 giây đầu.
5. Bấm nút **Thử trạng thái** trong trận nếu cần kiểm tra dấu hiệu độc, bỏng, băng, làm chậm, tăng tốc, khiên.

## Phe XANH — 5 lính mới (kiểm tra từng con)

| Nhân vật | Điều cần quan sát | Duyệt |
|---|---|---|
| Thiên Ưng Xạ Thủ | Có bước chân, đưa cung lên kéo căng dây; tên dài có đầu nhọn và lông/ánh xanh bay đến mục tiêu; tầm 7 ô; mạnh hơn khi địch dưới 35% HP | [ ] |
| Kỳ Thủ Hiệp Ước | Áo choàng theo bước, bộ bài tím-vàng xoay theo người; lúc giao chiến có hình bài ma thuật nổi; đồng minh quanh 3 ô được +12% tốc đánh | [ ] |
| Thạch Tượng Vệ Thần | Chân khối đá bước chậm và nặng; co tay rồi đấm, hiệu ứng nắm đấm đá vỡ/chấn động mặt đất; tank nhiều giáp/máu, đánh chậm | [ ] |
| Hải Triều Pháp Sư | Nâng quyền trượng san hô; bắn **đợt sóng nước 3D có khối/foam/giọt nước**, mục tiêu sát cạnh chịu 50% sát thương và bị chậm 15%/1,5 giây | [ ] |
| Thánh Viêm Chiến Sĩ | Bước chân nặng, nâng búa trước khi bổ, hình búa lửa cong nhiều lớp có chiều sâu; mỗi đòn thứ ba lan sang 1 địch kề bên và có thể thêm khiên | [ ] |

## Phe ĐỎ — V11.8 giữ hoạt ảnh, nâng VFX có khối

| Nhân vật | Điều cần so với V11.8 cũ | Duyệt |
|---|---|---|
| Xạ Nỏ Phá Giáp | Mũi nỏ giờ là thép 3D có cạnh sắc, gỗ, đồng; va chạm là mũi tên xuyên tấm giáp vỡ | [ ] |
| Pháo Thủ Cơ Giới | **Đạn pháo là quả cầu sắt có nẹp đồng, mặt sáng/tối, lửa sau**, không còn hình phẳng; trúng mục tiêu có mảnh sắt/smoke nổ nhiều lớp | [ ] |
| Lôi Triệu Sư | Sét có lõi, nhánh plasma dày, ánh xanh đậm nhạt; khi nhảy sang mục tiêu khác vẫn giữ hình khối rõ | [ ] |
| Hiền Giả Thời Gian | **Chiêu buff là đồng hồ cát thủy tinh xanh, khung vàng và vòng bánh răng 3D**, không còn icon 2D; buff tăng 20% tốc đánh tới hai bạn trong 4 ô | [ ] |
| Ảnh Kiếm Khách | Chém kép bằng dao thép tím có độ sáng/tối, để lại vệt lướt bóng và nổ chạm rõ hơn | [ ] |

## Kiểm tra chung

- [ ] Không có khung vuông mờ/đậm phía sau các nhân vật khi hoạt ảnh 6 khung chạy.
- [ ] Hình đạn/chiêu nằm **trên đúng đường bay và đúng thời điểm gây sát thương**, không bay ra khi nhân vật chưa đánh hoặc bắn về phía khác.
- [ ] 3D-look VFX phải vẫn **phù hợp tranh nhân vật** (isometric fantasy), không giống biểu tượng giao diện phẳng.
- [ ] Hiệu ứng buff và debuff nhìn thấy được nhưng không che thanh máu hoặc lấp kín chiến trường.
- [ ] Nhân vật chết có tư thế ngã rồi mờ dần ~1,6 giây.
- [ ] Kết thúc trận và bắt đầu hiệp mới không lỗi.

## Ranh giới các đợt kế tiếp

- Đã có hoạt ảnh: **20/30** lính (bốn đợt x 5).
- Đợt tiếp theo (đợt 5): `pathfinder`, `bonecaller`, `sun-lancer`, `moon-duelist`, `night-reaper`.
- Đợt cuối (đợt 6): `void-arcanist`, `beastkeeper`, `mechanist`, `swarm-binder`, `spirit-falconer` **và hoạt ảnh cho 5 thú mà chúng triệu hồi**.

Core giữ nguyên: 30 lính, 95 trang bị, 65 công thức, bản đồ 16×16.
