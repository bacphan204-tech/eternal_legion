# Eternal Legion V12.4.0 — Kịch bản test

## Khởi chạy

1. Giải nén tệp ZIP. Mở **thư mục chứa `package.json`** trong VS Code.
2. Chạy `npm run dev`. Truy cập `http://localhost:5173`.
3. Trang duyệt 50 mẫu âm: `http://localhost:5173/audio-review.html`, hoặc vào game → biểu tượng ⚙ → **NGHE THỬ 50 ÂM THANH**.
4. Chạy `npm test` để kiểm tra các tính năng nền tảng; `npm run build` để tạo thư mục tĩnh triển khai.

## Màn hình chính

- Kiểm tra khung **LIÊN HỆ HỖ TRỢ & HỢP TÁC**: Nguyễn Hoàng, Zalo và gọi số **0343049766**, soạn email đến **bacphan204@gmail.com**.
- Xem chữ ký H cách điệu màu vàng ở góc phải bên dưới, bên dưới bảng xếp hạng. Một chu kỳ 5 giây: khoảng 3 giây vẽ và 2 giây giữ.
- Nhập tên 2–20 ký tự, vào đấu trường, mua tướng và đồ, tải lại trang. Tên, vàng, đội hình, kho và round phải được giữ trên **cùng trình duyệt**.
- Tên sau khi xác nhận không chỉnh trực tiếp được. Bấm dấu hỏi cạnh ô tên để đọc lý do.
- Bấm **CÀI LẠI** góc trên phải rồi *Hủy* xem dữ liệu còn nguyên; sau đó chấp nhận để xóa dữ liệu và nhập tên mới.

> Chưa có máy chủ: không dùng tên để tìm hồ sơ trên thiết bị khác; không có kiểm tra trùng tên toàn cầu; bảng xếp hạng chỉ là minh họa.

## Thanh trên & cẩm nang

- Trong đấu trường không còn các nút Ngọc, Linh Thú và Gallery riêng; vẫn thấy số vàng, Endless cường hóa, Cẩm nang, Hướng dẫn ?, ECO, ♫ và ⚙.
- Cẩm nang mở các tab: **30 tướng**, **5 linh thú**, **95 trang bị**, **65 công thức**; bấm từng linh thú xem ảnh, chủ nhân, kiểu bay/chạy và tỷ lệ chỉ số.
- Kiểm tra dấu tiếng Việt trong cẩm nang và menu cài đặt.
- Nút ? hướng dẫn shop, làm mới, mua đồ, kéo tướng, nhấp đôi rút về, hợp nhất, ba ô mặc/tháo đồ, rèn, chiến đấu và lưu hồ sơ.

## Cài đặt và chiến đấu

- Vào một trận **Endless** đang diễn ra, bấm ⚙ → **TẠM DỪNG**. Dừng 3–5 giây: HP/vị trí của các đơn vị phải không thay đổi. Bấm ⚙ → **TIẾP TỤC** cho trận chạy lại.
- Chuyển **Private Demo (PvP)**: nút tạm dừng bị vô hiệu hóa. PvP thực tế và ghép phòng sẽ hoàn thiện sau; không nên xem bản này là PvP trực tuyến.
- Cài đặt → **VỀ MÀN HÌNH CHÍNH**, vào lại để tiếp tục. Cài đặt → **CHƠI LẠI TỪ ĐẦU** hiển thị xác nhận, reset về hiệp 1, giữ tên.
- Chờ trận kết thúc: khung **CHIẾN THẮNG** hoặc **THẤT BẠI** có họa tiết, viền và chữ rõ hơn.

## Phòng duyệt âm thanh

- Đủ **50** mẫu và mã `UI-01...12`, `BATTLE-01...06`, `SKILL-01...30`, `MUSIC-01...02`.
- Các file âm được phát trực tiếp từ thư mục `audio-preview-v124` và không cần Internet.
- Âm nền **120 giây** có lặp; thử chỉnh riêng volume SFX (mặc định 88%) và MUSIC (mặc định 16%).
- Bấm NGHE ở hai mẫu liên tiếp: mẫu trước phải dừng. Bấm DUYỆT từng mẫu; tải lại trang duyệt vẫn giữ lựa chọn.
- Bấm SAO CHÉP MÃ ĐÃ DUYỆT để gửi các mã cho người phát triển. **Chưa áp dụng các mẫu chưa được duyệt vào game.**

## Ranh giới phiên bản

- Giữ nguyên ảnh/tư thế 30 tướng, 5 linh thú, VFX 3D 60%, 95 trang bị và 65 công thức đã duyệt.
- Năm chế độ trong menu vẫn sử dụng đấu trường thử nghiệm. **Logic hoàn chỉnh của mỗi chế độ, máy chủ lưu hồ sơ và bảng xếp hạng sẽ được thực hiện sau.**
