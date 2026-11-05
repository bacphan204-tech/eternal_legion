# Eternal Legion V11.5.0 — Hướng dẫn duyệt 5 hoạt ảnh mẫu

## Cách mở

- Dễ nhất: mở tệp `Eternal_Legion_V11_5_0_Five_Hero_Motion_Standalone.html` đi kèm tệp ZIP. Không cần cài thêm gì.
- Hoặc giải nén ZIP, mở thư mục trong VS Code, chạy `npm run dev`, truy cập `http://localhost:5173`.

## Test ngay trên năm lính đang có sẵn ở sân

1. Không mua thêm lính hay trang bị. Để tốc độ `1×`, bấm **BẮT ĐẦU GIAO CHIẾN**.
2. **Hộ Vệ Khiên Thành:** bước chân thay phiên, giơ khiên, đẩy khiên. Khi trúng địch có lực va màu vàng ngắn.
3. **Kiếm Binh Vệ Quốc:** nâng kiếm, chém xiên, hạ kiếm. Khi trúng địch hiện vệt lưỡi chém chứ không phải một quả cầu.
4. **Cung Thủ Tinh Lâm:** kéo dây cung với mũi tên trên dây, thả dây. Vật thể bay có thân tên, đầu tên và lông tên; xuyên vào mục tiêu.
5. **Pháp Sư Hỏa Ấn:** giơ trượng rồi phóng lửa. Đạn là cầu lửa có lõi vàng, đuôi cam; tiếp xúc có vòng lửa nhỏ. Không phủ những quầng sáng lan khắp sân.
6. **Tế Sư Bình Minh:** khi đánh, giơ trượng phóng tinh thể tím nhạt; khi chữa trị, nâng/hạ trượng và đưa hạt xanh đến đồng đội. Để buộc cho hồi máu xảy ra rõ ràng, **bấm `✚ THỬ HEAL` khi giao tranh đang chạy**. Một đồng đội sẽ được giảm HP thử nghiệm, Tế Sư hồi máu thật khi hạt xanh chạm đích, dưới chân đồng đội có một vầng xanh nhỏ.
7. **Cái chết:** quan sát một trong năm lính hết HP. Nhân vật ngã xuống trong khung hình riêng rồi mờ dần khoảng 1,6 giây.

## Khi phản hồi, chỉ cần nói tên lính và vấn đề

Ví dụ: `Cung Thủ: tư thế kéo cung đẹp nhưng tên chưa rõ`, `Tế Sư: vòng xanh chưa nổi bật`, `Kiếm Binh: chém hơi nhanh`, `Hộ Vệ: ngã chưa tự nhiên`.

## Giới hạn của mẫu

- 5 lính mặc định có 6 tư thế mỗi lính, được vẽ mới theo mẫu gốc đã duyệt. Tranh nhân vật gốc và trang bị không thay đổi.
- 25 lính còn lại chưa có hoạt ảnh mới.
- Chưa triển khai đầy đủ 30 kỹ năng, toàn bộ nội tại trang bị, âm thanh đặc thù, hay bốn mode hoàn chỉnh. Đây là **bản duyệt chuyển động và hiệu ứng**, không phải thành phẩm cuối.
- Tầm đánh, AI giữ tầm, sát thương, hệ hồi máu M1 được giữ. Thêm độ trễ ngắn để hành động khớp thời điểm gây sát thương/hồi máu.
