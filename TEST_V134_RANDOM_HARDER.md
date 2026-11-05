# Kiểm tra Eternal Legion V13.4 — Tướng ngẫu nhiên và PvE khó hơn

1. Chạy `npm run dev` và mở game. Kiểm tra màn hình chào ghi **V13.4**.
2. Vào chế độ PvE mới: có đúng **2 tướng, 2 ô**. Trong **Cài đặt**, chọn **Chơi lại PvE từ ải 1**: hai tướng phải khác cặp vừa chơi. Lặp lại vài lần để thấy nhiều loại tướng.
3. Đánh PvE ải 1. AI cũng bắt đầu **2 tướng**, nhưng loại tướng đỏ không cố định; vào lượt PvE mới sẽ đổi đội hình.
4. Dùng nút **AUTO WIN / NEXT WAVE** thử qua ải 5, 10, 16, 20. Kiểm tra đối thủ thay đổi loại tướng, quân số, sao và trang bị. Một số ải có tướng nhiều sao và đồng đội ít sao.
5. Khi thua, vẫn nhận vàng, không nhận cúp/cầu; **màn không nhảy**. Vào đánh lại: đội tướng, sao và trang bị AI của ải đó **giữ nguyên**.
6. PvE có sức mạnh AI nền **cao hơn 35% so với PvE V13.3**, trong khi độ lớn đội hình và tiến trình nâng sao vẫn tăng theo ải. Tổng sức mạnh AI bốc ngẫu nhiên được cân đối trong biên độ an toàn.
7. Chuyển sang Endless: AI vẫn giữ luật/độ khó V13.3. Chuyển lại PvE: đội hình PvE đang chơi không bị đổi. Tải lại trang: cả hai đội và vàng vẫn còn.
8. Đủ 20 trận thắng có 20 cúp → 1 huy chương; thua tích lũy 10 trận kết thúc không có huy chương. Nút test và các chế độ Boss, PvP còn nguyên.
9. Chạy `npm test` và `npm run build` để rà soát tự động.

## Khóa phạm vi chỉnh sửa

Chỉ sửa `app.js` (chọn hai tướng khi bắt đầu lượt chơi mới), `pve-v133.js` (AI PvE và cân bằng ngân sách sức mạnh), metadata/kiểm thử/tài liệu. Không sửa bất kỳ file trong `assets/`, tranh, âm thanh, cờ, mặt đá, sprite, bản đồ và engine chiến đấu Endless.
