# Kiểm thử V12.7.0 FINAL

1. Giải nén ZIP vào thư mục riêng; xác nhận `package.json` nằm ngay thư mục đó. Chạy `npm run dev`, truy cập `http://localhost:5173`.
2. Màn chính: quan sát chữ ký theo **mẫu Hoang đã gửi**, nét dài bên dưới và các nét nối được giữ nguyên. Từ 0–3 giây chữ ký hiện dần, từ 3–5 giây giữ nguyên rồi lặp. Không xuất hiện tên in ở dưới.
3. Di chuột lên nút **CALL**, nhìn thấy `0343049766`; lên **EMAIL**, nhìn thấy `bacphan204@gmail.com`; lên **ZALO** nhìn thấy số Zalo. Bấm EMAIL/CALL chỉ chuyển sang ứng dụng tương ứng nếu thiết bị đã cấu hình ứng dụng.
4. Vào đấu trường, bấm nút **ECO 30** luân phiên: **HIGH 40 → ULTRA 60 → ECO 30**. Kiểm tra chiến trường còn đầy đủ và thông tin FPS được cập nhật; không yêu cầu phần cứng yếu phải đạt đúng 60 FPS.
5. Thắng một hiệp và thua một hiệp: kiểm tra hai khung kết quả; tiếng Việt **CHIẾN THẮNG** / **THẤT BẠI** phải đứng gọn thành từ, không bị giãn dấu hay vỡ dòng.
6. Kiểm tra tiếp âm thanh nền/hiệu ứng, shop, doanh trại, xưởng rèn, trang bị và linh thú vẫn hoạt động theo bản V12.6.
7. Chạy `npm test` và `npm run build`. Không triển khai bốn chế độ riêng khi chưa duyệt bản chốt.
