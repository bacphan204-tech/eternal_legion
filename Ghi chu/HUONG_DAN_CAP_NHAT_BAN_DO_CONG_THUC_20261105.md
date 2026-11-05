# Eternal Legion — Cập nhật bán đồ, bán tướng và công thức ghép

Gói ZIP này cập nhật các file của bản mobile/reset trước đó **và** ba tính năng mới. Giữ nguyên art, 30 tướng, 95 trang bị, 65 công thức, cân bằng đánh và đồng bộ PvP.

## Ba tính năng mới

1. **Kéo thả để bán:** Khi đang CHUẨN BỊ, kéo tướng từ Doanh trại hoặc sân đấu, hoặc kéo trang bị từ Kho / ô đang mặc vào khung **SHOP** để bán. Khung Shop phát sáng và hiện nhắc **THẢ ĐỂ BÁN**. Tiền thu về = **75% giá mua/giá cấp hiện tại, làm tròn số nguyên gần nhất**. Tướng 4–5 sao và đồ cấp 4–5 cần xác nhận. Bán tướng sẽ tự trả toàn bộ đồ đang mặc về Kho. Không bán khi đang chiến đấu hoặc đã khóa đội hình PvP. Cầu may mắn không phải trang bị và vẫn dùng theo chức năng cũ.
2. **Gợi ý ngắn:** Rê chuột hoặc dùng bàn phím chọn Shop, tướng trong Doanh trại, Kho, ô đồ đang mặc, Rèn, Hợp nhất, mở ô, đổi Shop và Thu hồi để xem hướng dẫn nhỏ. Chạm đồ để mặc, chạm đồ đang mặc để tháo. Nhấp đúp tướng trên sân để thu hồi như trước.
3. **Xem công thức ngay tại Shop:** Chọn một trang bị. Mô tả được rút ngắn; phía dưới có hình món đang xem + nguyên liệu ghép → món cấp tiếp theo. Bấm dải icon hoặc **Xem công thức** để thấy đầy đủ các công thức sử dụng món đó.

**Lưu ý PvP:** Tiền bán được trừ vào vàng tiêu ròng khi gửi ngân sách lên Supabase; tiến trình nâng Shop vẫn tính theo tổng vàng thực đã tiêu. Không cần thêm SQL cho chức năng bán đồ.

## Cách cập nhật trên Windows

1. Giải nén ZIP trực tiếp vào **thư mục gốc mã nguồn Eternal Legion đang mở bằng VS Code**, chọn ghi đè các file cùng tên; không giải nén thành thư mục con. Các thư mục art và audio cũ được giữ nguyên.
2. Nếu chưa áp dụng bản cập nhật mobile/reset trước đó, chạy **một lần** file `supabase/migrations/20261105_eternal_legion_pvp_profile_reset.sql` trong Supabase SQL Editor. **Không chạy lại cả năm migration cũ.** Nếu đã chạy rồi, bỏ qua bước này.
3. Trong Terminal VS Code tại thư mục mã nguồn đã liên kết với GitHub `bacphan204-tech/eternal_legion`, chạy:

   ```powershell
   npm test
   npm run build
   git status
   git add -A
   git commit -m "Add 75-percent resale, hover tips and item recipes"
   git push origin main
   ```

Vercel đã kết nối nhánh `main` nên sẽ tự cập nhật. Vào Vercel và chờ Production Deployment báo **Ready**; mở web trên điện thoại và máy tính, làm mới trang.

## Kiểm tra thực tế

- Bán tướng 0 sao từ Doanh trại; vàng phải tăng theo 75% giá và tướng biến mất. Mua tướng mới để tiếp tục.
- Bán tướng đang trên sân, có mặc đồ: tướng biến mất và đồ trở lại Kho.
- Nhấp vào đồ trong Kho để mặc; nhấp đồ đã mặc để tháo; kéo chính món đó vào Shop để bán.
- Kiểm tra số lẻ: mua giá 5 vàng thì bán được 4, mua giá 9 thì bán được 7.
- Thử kéo mà **không thả vào Shop**: không được mất món/tướng.
- Trong giao tranh hoặc sau khi khóa đội PvP: không được bán.
- Chọn vật phẩm có công thức, bấm dải icon để xem nguyên liệu và sản phẩm nâng cấp.
- Rê chuột lên các vị trí cần thiết: hướng dẫn nhỏ chỉ hiện khi cần; không che màn hình liên tục.
- Thử hai máy PvP, mua → bán → mua rồi sẵn sàng cùng lúc, kiểm tra không báo lỗi ngân sách.

File log, cache và `dist/` sinh ra tự động đã được loại khỏi Git bằng `.gitignore`. Không xóa các thư mục `assets`, `audio-preview-v126`, `tests`, hoặc migration SQL.
