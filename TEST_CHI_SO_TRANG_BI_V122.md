# Test phiên bản V12.2 — 8 chỉ số và 95 trang bị

## Khung thông tin tướng

1. Mở game trong VS Code bằng `npm run dev` rồi chọn lần lượt các tướng ở doanh trại, chiến trường hoặc Cẩm nang.
2. Mỗi tướng phải có **HP / ATK / ARMOR / RNG / MS / AS / CR / CDR**. Mỗi dòng cùng cỡ chữ, canh đều, không bị tràn khung.
3. Mở Cẩm nang → Lính (30). Chỉ số nền sao 0 phải khớp bảng `BANG_CHI_SO_30_TUONG_95_TRANG_BI_V122.md`.

## Trang bị

1. Mở Cẩm nang → Trang bị (95) và xem đủ cấp 1–5; đối chiếu phần trang bị của bảng chi tiết.
2. Món có phạt (ví dụ Nỏ Răng Thép, Giáp Tấm Thống Soái) phải hiển thị `−8% AS` / `−8% MS`, **không phải** `+-8`.
3. Những món có mana cũ (Trượng Mộc Linh, Áo Choàng Dẫn Sét, Nhẫn Lam Ngọc) giờ phải hiển thị **CDR**, không có Mana Regen.
4. Mặc và tháo đồ, kiểm tra giá trị trong ô tướng thay đổi ngay: cung tăng AS; giáp tăng HP/ARMOR; nhẫn tăng CR; bùa tăng MS; trang bị CDR rút hồi chiêu.
5. Chọn cùng lúc 3 món và kiểm tra các dòng cộng/trừ không ghi `+0`, không tăng chỉ số nào nằm ngoài bộ 8 chỉ số.

## Chỉ số chiến đấu

- **AS:** thời gian mỗi đòn giảm khi tăng AS; khống chế giảm tốc đánh vẫn hoạt động.
- **MS:** lính chạy nhanh/chậm theo MS; băng, điện, làm chậm vẫn hoạt động.
- **CR:** khi đánh, tỷ lệ chí mạng tăng theo CR, sát thương chí mạng gấp 1,5 lần.
- **CDR:** ví dụ Hiền Giả Thời Gian 8 giây với 39% CDR thì hồi còn 4,88 giây; một nhát chém thường không bị giảm hồi bởi CDR.
- **RNG:** trang bị cộng % tầm đánh, tối đa 8 ô; không cộng nguyên 21 ô khi mặc đồ cấp 5.
- Đội hình 5 tướng + 5 linh thú phe xanh và 5 tướng phe đỏ giữ nguyên như bản duyệt V12.1.1. Lỗi khung trắng của Tư Tế Huyết Ấn vẫn phải không xuất hiện.

**Tự động:** `npm test` phải đạt đầy đủ, bao gồm tests/v122-unified-stats.test.cjs.
