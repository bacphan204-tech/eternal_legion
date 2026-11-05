# Kiểm tra Eternal Legion V12.6 — 2 kênh âm thanh và chữ ký H

1. Mở thư mục có `package.json`, chạy `npm run dev`, mở `http://localhost:5173`.
2. Trên màn chính, kiểm tra khung liên hệ vẫn nhỏ, số điện thoại không bị in to trên nút. Chữ ký phía dưới góc phải phải là H thư pháp vàng với nét uốn và họa tiết huyền thuật, không còn dòng Nguyễn Hoàng.
3. Quan sát chữ H trong **5 giây**: 3 giây đầu vẽ dần từng nét, 2 giây sau đứng yên, rồi lặp. Dùng chế độ giảm chuyển động (nếu có) để xem hình tĩnh đầy đủ.
4. Nhập tên và nhấn **TIẾN VÀO ĐẤU TRƯỜNG**. Nhạc nền bắt đầu tự phát sau nhấn. Mở ♫ ở thanh trên: mặc định nhạc 22%, SFX 68%.
5. Thử từng kênh: nhạc tắt/SFX mở, nhạc mở/SFX tắt, cả hai mở, cả hai tắt. Kéo nhạc 0% và 100%, SFX 0% và 100%, sau đó về mức ưa thích. Đóng mở ⚙ kiểm tra thanh vẫn đồng bộ. F5 kiểm tra thiết lập vẫn được lưu.
6. Để game mở hơn 5 phút và nghe nhạc **MUSIC-MENU** chuyển mềm sang **MUSIC-BATTLE**; 5 phút kế tiếp chuyển về MUSIC-MENU. Mỗi bản dài 120 giây nên tự lặp bên trong 5 phút. Thời gian là thời gian thật của trình duyệt, không bị ảnh hưởng bởi tốc độ 1×/2× và vào/ra trận.
7. Thử mua, đổi shop, mặc đồ, rèn, hợp nhất, triển khai/thu hồi và giao chiến. Âm SFX riêng nổi hơn nhạc nền, không bị nhiều âm cùng loại chen quá dày.
8. Mở `http://localhost:5173/audio-review.html`: 21 mục cũ được đánh dấu duyệt sẵn; các mục có dòng **ĐÃ LÀM LẠI · CHỜ NGHE DUYỆT** là 14 mã mới. Nghe và chỉ chọn duyệt lại khi ưng. Bản nhạc và 19 mã SFX đã chốt giữ nguyên gốc V12.5.

Mẹo: Trình duyệt chỉ phát nhạc sau tương tác của người dùng; cần mở tab không tắt tiếng và đảm bảo loa máy tính đang bật. Hai kênh đều đặt 0% sẽ không nghe thấy gì dù công tắc còn bật.

Tự động: `npm test` và `npm run build`.
