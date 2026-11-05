# Eternal Legion — bản vá kinh tế & checkpoint 05/11/2026

## Những gì đã đổi

1. **Lượt mới:** Endless, PvE, Boss và PvP bắt đầu với **100 vàng**. Hồ sơ đang chơi giữ nguyên vàng và đội hình. Muốn nhận 100 vàng khởi đầu ở mode cũ, chọn **Cài đặt → Chơi lại** (chỉ khi bạn chủ động muốn reset lượt của mode đó).
2. **Thưởng vàng:** thắng ải 1–10 nhận **125%** số vàng thắng của bản trước, từ ải 11 trở đi nhận **120%**. Thua ải thường nhận **50%** thưởng thắng của ải đó (làm tròn). Giữ nguyên giới hạn số lần thua của Endless/PvE.
3. **Boss:** thua ở ải thường thì ở nguyên ải, nhận 50% vàng và thử lại. Mỗi chặng từ checkpoint (1–10, 11–20, 21–30…) cho phép thua tối đa **5 lần**; lần thua thứ **6** sẽ trả toàn bộ tài nguyên về mốc đầu chặng. Thua trực tiếp Boss ở ải 10/20/30… cũng trả về mốc đầu chặng. Huy hiệu/kỷ lục Boss vẫn giữ.
4. **Giá nâng sao tướng:** `giá sao sau = làm tròn(giá sao trước × 2,2)`; tính lặp từng sao (0 → 1 → 2 → 3 → 4 → 5).
5. **Giá trang bị cấp 2–5:** `giá món ghép = làm tròn((giá nguyên liệu A + giá nguyên liệu B) × 1,1)`. **Phí rèn** riêng giảm **20%** và được làm tròn. Giá được dùng thống nhất ở Shop, chế độ mua đồ và đồ mới ghép.
6. **Công thức khi rê chuột:** cả trang bị ở Kho và đang mặc đều hiển thị hình 2 nguyên liệu → thành phẩm, tên và phí rèn. Đồ cấp 5 báo đã tối đa.

## Cài đặt (PowerShell / VS Code)

1. Sao lưu project game đang chạy. Giải nén ZIP bản vá, **chép đè các file theo đúng đường dẫn** vào thư mục project hiện tại. Bản vá chỉ chứa các file chỉnh sửa, không có toàn bộ ảnh game.
2. **Quan trọng:** mở Supabase Dashboard → **SQL Editor** và chạy một lần nội dung file `supabase/migrations/20261105_eternal_legion_economy_v141.sql`. PvP xác thực ngân sách trên máy chủ; nếu chưa chạy SQL này, mức 100 vàng mới có thể bị báo không hợp lệ.
3. Tại thư mục game, kiểm tra:

   ```powershell
   npm test
   npm run build
   npm run dev
   ```

4. Khi xác nhận game chạy ổn, cập nhật GitHub/Vercel (nếu Vercel đã kết nối với repo `eternal_legion`):

   ```powershell
   git status
   git add app.js index.html pvp-v138.css shop-progression-v131.js endless-v13.js boss-v136.js ui-v137.js README.md HUONG_DAN_CAP_NHAT_KINH_TE_V141.md supabase/migrations/20261105_eternal_legion_economy_v141.sql tests/
   git commit -m "Balance gold, boss checkpoints and equipment prices"
   git push origin main
   ```

   Vercel sẽ tự build lại nếu project đã liên kết GitHub. Trước khi vào PvP mới, làm mới trang và chắc chắn cả hai máy đang chạy bản web mới.

## Kiểm tra nhanh sau khi cập nhật

- Chơi lượt mới Endless/PvE/Boss, nhìn thanh vàng đầu trận: **100**.
- Thử thắng/thua ải 1 và 11, so mức thưởng hiển thị (thua = 50% số thắng cùng ải).
- Boss: thua ải 4 thì vẫn ở ải 4; thua lần thứ 6 trong chặng 1–10 thì về ải 1; thua Boss ải 10 về ải 1.
- Chọn tướng sao 0/1/2 trong Shop; giá thay đổi tuần tự theo hệ số **2,2**. Rê chuột lên đồ trong Kho và đồ đang mặc để thấy công thức.
- Trong PvP, 2 người cùng bắt đầu **100 vàng**, có thể khóa đội hình và qua ải sau mà không gặp lỗi ngân sách.

Không thay đổi: 30 tướng, 95 trang bị, 65 công thức, 5 linh thú, 256 ô, AI, chỉ số chiến đấu, kỹ năng, animation, VFX, âm thanh, tỷ lệ rơi cầu và xếp hạng.
