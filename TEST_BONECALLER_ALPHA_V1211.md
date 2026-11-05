# Kiểm thử bản vá V12.1.1 — Tư Tế Huyết Ấn

**Chỉ sửa một lỗi:** khung nền trắng/xám mờ lộ ra quanh Tư Tế Huyết Ấn trong lúc di chuyển hoặc đánh phép.

1. Mở `Eternal_Legion_V12_1_1_Bonecaller_Alpha_Hotfix_Standalone.html` trong trình duyệt, hoặc dùng `npm run dev` trong dự án.
2. Xác nhận ở phe **đỏ** có Tư Tế Huyết Ấn (mặc áo choàng đỏ, cầm quyền trượng và có huyết phù bay quanh người).
3. Bấm **BẮT ĐẦU GIAO CHIẾN** và nhìn kỹ con này ngay lúc bước đi, chuẩn bị ra chiêu, phóng huyết phù, hồi tư thế và ngã.
4. Không được xuất hiện khung vuông trắng/xám phía sau bất kỳ tư thế nào. Nền bàn cờ vẫn phải hiện xuyên qua khoảng trống quanh nhân vật.
5. Xác nhận 5 tướng triệu hồi ở phe xanh, 5 linh thú và hiệu ứng kích thước 60% vẫn giữ nguyên như bản đã duyệt.

**Kiểm tra tự động:** `npm test` (có kiểm tra vùng alpha trống ở 6 ô và độ che phủ để ngăn khung mờ tái xuất hiện); `npm run build` và `npm run build:standalone`.

Không sửa bất kỳ trang bị nào trong hotfix này. Phần trang bị sẽ thực hiện ở giai đoạn kế tiếp sau khi bản vá được duyệt.
