# Eternal Legion — Bản vá mobile và xóa hồ sơ (05/11/2026)

Bản ZIP này **chỉ chứa những file cần cập nhật**. Giữ nguyên toàn bộ hình ảnh, âm thanh, tướng, trang bị và cơ chế chiến đấu đã duyệt.

## Đã sửa

- Màn chào trên điện thoại chiếm toàn màn hình và cuộn riêng, không để lộ Shop/Doanh trại bên dưới.
- Có nút chọn Endless, PvE, Boss, PvP Online ngay ở màn chào mobile.
- Nút **Hỗ trợ hồ sơ** mở được cửa sổ trên PC và điện thoại.
- Cùng cửa sổ hỗ trợ có trong Cài đặt, kể cả Cài đặt PvP.
- Thêm nút **Xóa hồ sơ & chơi lại từ đầu** với bước xác nhận thứ hai.
- Xóa tên, tướng, đồ, vàng, tiến trình, âm thanh đã đặt, kỷ lục cục bộ; nếu đã chơi PvP thì xóa hồ sơ và điểm xếp hạng PvP của chính người bấm trên Supabase.
- Không cho xóa khi còn ở phòng PvP. Phải rời phòng trước; nếu đang đấu thì vẫn bị xử thua theo luật cũ.
- Không đổi thuật toán chiến đấu, số lượng tướng/đồ, vàng, cân bằng và đồng bộ PvP.

## Cập nhật trong VS Code (Windows)

1. **Làm Supabase trước:** Mở file `supabase/migrations/20261105_eternal_legion_pvp_profile_reset.sql` trong gói này, sao chép toàn bộ vào Supabase SQL Editor rồi bấm **Run** một lần. **Không cần chạy lại 5 file SQL cũ.**
2. Giải nén file ZIP vào **ngay thư mục gốc** `ETERNAL_LEGION_PVP_VERCEL_FULL_FINAL_30S_20261105` trên máy. Chọn **Replace existing files / Ghi đè**. Không giải nén thành thư mục con. File `.gitignore` phải có dấu chấm đầu tên.
3. Mở Terminal trong VS Code tại thư mục trên, chạy:

   ```powershell
   npm test
   npm run build
   git add -A
   git commit -m "Fix mobile home and profile reset"
   git push origin main
   ```

4. Vercel tự build lại từ repo GitHub. Chờ dự án `eternal_legion` báo **Ready**, rồi tải lại web trên điện thoại.

## Dọn những file sinh ra tự động (nếu còn đang được Git theo dõi)

File `.gitignore` đã loại `dist`, log và cache. Hai lệnh dưới đây chỉ bỏ tệp sinh ra tự động khỏi Git, **không xóa khỏi ổ máy**:

```powershell
git rm --cached --ignore-unmatch test-results-v123.log
git rm -r --cached --ignore-unmatch tools/__pycache__
git commit -m "Stop tracking generated test artifacts"
git push origin main
```

**Đừng xóa** `assets`, `audio-preview-v126`, file JavaScript của game, các migration SQL và thư mục `tests`.

## Checklist test sau deploy

1. Mobile: kéo từ đầu đến cuối màn chào, không thấy Shop/Doanh trại bên dưới.
2. Chọn từng chế độ Endless, PvE và Boss ở màn chào; chọn PvP mở sảnh phòng riêng.
3. Trên PC và mobile: bấm Hỗ trợ hồ sơ, đóng được cửa sổ; trong Cài đặt cũng mở được hỗ trợ.
4. **Chỉ dùng hồ sơ phụ để thử xóa:** bấm Xóa hồ sơ rồi Hủy một lần (dữ liệu phải giữ nguyên); xác nhận lần thứ hai thì trang tải lại, tên trống, bắt đầu 30 vàng.
5. Nếu hồ sơ phụ đã chơi PvP, rời phòng trước khi xóa, rồi kiểm tra tên cũ không còn trên bảng xếp hạng PvP.
6. Thử hai trình duyệt đối kháng 1× để bảo đảm PvP không bị ảnh hưởng.

Nếu chưa chạy SQL ở bước 1, thao tác xóa hồ sơ PvP sẽ báo lỗi **và giữ dữ liệu cũ**. Hãy chạy SQL rồi thử lại.
