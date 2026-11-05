# ETERNAL LEGION V11.4.0 — BỘ NÃO CHIẾN ĐẤU 30 LÍNH

**Trạng thái: BẢN ĐỀ XUẤT ĐỂ DUYỆT, MỐC M1 ĐÃ TÍCH HỢP.** Tài liệu này không đánh dấu 30 kỹ năng hay 30 bộ hoạt ảnh là đã xong. Dữ liệu gốc 30 lính, 95 trang bị, 65 công thức rèn, 5 linh thú và toàn bộ art V11.3.2 được giữ nguyên.

## 1. Luật chiến đấu 16 × 16

1. Mỗi ô có tọa độ cột/hàng từ 0–15. Đo tầm đánh theo khoảng cách ô (Chebyshev): ô chéo kề bên cũng là 1 ô. Mục tiêu ở đúng rìa tầm đánh vẫn hợp lệ.
2. Một lính có **hai tầm riêng**: `attackRange` để gây sát thương và `supportRange` để hồi máu/buff. Tầm buff không tự cộng vào tầm đánh.
3. Lính cận chiến di chuyển đến khi có kẻ địch trong tầm 1–2 ô. Lính đánh xa dừng khi đã có mục tiêu trong tầm, không lao lên thêm chỉ để tìm mục tiêu ưa thích ở phía sau.
4. Ưu tiên mục tiêu được định nghĩa theo lính: gần nhất, thấp máu, giáp cao, tụ cụm hoặc tuyến sau. Nếu có bất cứ đối thủ hợp lệ trong tầm, AI chọn trong số đó trước khi cân nhắc đối thủ ngoài tầm.
5. Các tốc độ di chuyển bên dưới là ô/giây; tốc đánh tính thành giây/đòn (càng thấp càng nhanh). Mỗi lính có một định danh hiệu ứng tấn công khác nhau để nối vào sprite/VFX M3.
6. Đòn AoE 3×3: **ô trúng trực tiếp 100%**, các ô lân cận **50%** mặc định. Không áp dụng AoE cho toàn bộ pháp sư; chỉ lính được gắn kỹ năng đó mới có.
7. Sát thương theo thời gian, làm chậm, hút máu và khiên cần có giới hạn/điều kiện. Không có buff xếp chồng vô hạn. Từ mốc M2 sẽ quản lý tất cả bằng một bộ máy trạng thái và thời gian riêng.
8. Trang bị cộng các chỉ số nền vào thực thể khi bắt đầu giao chiến. Trong M1: HP, công, giáp, tốc đánh, tốc chạy, chí mạng và bonus tầm đánh đã được nối. **Quy ước tạm:** giá trị `range` trên item tính là phần trăm, cộng vào tầm cơ sở; giới hạn cao nhất 8 ô. Cần mày duyệt cách hiểu này trước cân bằng cuối.
9. 5 linh thú cũ tiếp tục được triệu hồi theo luật V10: 0–4 sao sinh một thú, 5 sao sinh hai thú. Không chiếm một trong tám ô triển khai, không mặc trang bị và không triệu hồi dây chuyền.
10. Buff hồi máu dừng ở phút 1:30; đòn kết thúc trận và Gold Overflow giữ logic V11.3.2, không chỉnh hệ kinh tế/4 mode trong M1.

## 2. Bảng thiết kế riêng cho đủ 30 lính

**Ký hiệu:** TĐ = tầm đánh; TH = tầm hỗ trợ; Nhịp = giây/đòn; Chạy = ô/giây. Các kỹ năng trong bảng là thiết kế mục tiêu. Một số hiệu ứng đơn giản đã chạy ở M1, phần còn lại chờ bộ thực thi M2.

| # | Lính | TĐ / TH | Nhịp / Chạy | Cách đánh & kỹ năng riêng |
|---:|---|:---:|:---:|---|
| 01 | Kiếm Binh Vệ Quốc | 1 / — | 1,45 / 1,05 | Chém kiếm cận chiến, đỡ 4 đòn rồi phản kích 75% công; lính nền công-thủ cân bằng. |
| 02 | Hộ Vệ Khiên Thành | 1 / — | 1,70 / 0,77 | Cụm khiên cực bền, đập khiên một mục tiêu; **không buff**, độ sống sót đến từ HP và giáp cao. |
| 03 | Trường Thương Hộ Quân | 2 / — | 1,78 / 0,88 | Đâm thương dài, xác suất 40% làm choáng kẻ đang xông đến 1 giây; hồi 5 giây. |
| 04 | Cuồng Chiến Sĩ | 1 / — | 1,32 / 1,25 | Hai rìu, mỗi 20% HP đã mất nhận +8% tốc đánh, tối đa +32%. |
| 05 | Cung Thủ Tinh Lâm | **7** / — | 1,37 / 1,15 | Kéo cung rõ ràng, mũi tên bay thật; mũi thứ ba +60% công, xuyên tiếp kẻ sau 35%. |
| 06 | Xạ Nỏ Phá Giáp | 6 / — | 1,90 / 0,87 | Nỏ nặng chậm, ưu tiên giáp cao; mỗi hit trừ 4 giáp trong 4 giây, tối đa 3 cộng dồn. |
| 07 | Thiên Ưng Xạ Thủ | **7** / — | 2,85 / 0,90 | Ngắm lâu, bắn xuyên chuẩn xác; +45% sát thương lên mục tiêu dưới 35% HP. |
| 08 | Pháo Thủ Cơ Giới | 6 / — | 2,45 / 0,72 | Đạn pháo vào ô chính 100%, 8 ô xung quanh 50%; nhịp chậm, mạnh trước đội hình dày. |
| 09 | Pháp Sư Hỏa Ấn | 5 / — | 1,76 / 0,96 | Hỏa cầu 3×3: 100% giữa, 50% rìa; cháy 1,5% HP/giây trong 3 giây. |
| 10 | Băng Thuật Sư | 5 / — | 1,95 / 0,92 | Một mục tiêu; 30% xác suất làm chậm 30% trong 2 giây. Không tự gây nổ AoE. |
| 11 | Lôi Triệu Sư | 5 / — | 2,10 / 0,84 | Sét xích tối đa 3 mục tiêu mỗi 7 giây, qua mỗi lần nảy giảm 25%. |
| 12 | Hư Không Thuật Sĩ | 5 / — | 2,55 / 0,91 | Đạn hư vô một mục tiêu; **đã sở hữu Hư Linh Nhãn**, không nhồi thêm debuff. |
| 13 | Tế Sư Bình Minh | 5 / **4** | 2,00 / 0,88 | Vừa bắn ánh sáng vừa hồi 75 HP mỗi 4 giây cho đồng minh có tỷ lệ HP thấp nhất trong 4 ô. |
| 14 | Kỳ Thủ Hiệp Ước | 1 / **3** | 1,80 / 0,92 | Đánh bằng cán cờ, hào quang trong 3 ô cho đồng minh +12% tốc đánh. |
| 15 | Người Giữ Rừng | 5 / **4** | 2,05 / 0,76 | Phóng hạt rễ phép; mỗi 5 giây bọc khiên 85 cho một đồng minh trong 4 ô. |
| 16 | Hiền Giả Thời Gian | 5 / **4** | 2,30 / 0,86 | Phóng mảnh cát thời gian; 8 giây/lần cho 2 đồng minh +20% tốc đánh trong 4 giây. |
| 17 | Ảnh Kiếm Khách | 1 / — | **1,20 / 1,65** | Sát thủ lướt bóng, ưu tiên tuyến sau; dịch chuyển mở trận và hồi 5 giây. |
| 18 | Du Hiệp Dẫn Đường | 6 / — | 1,40 / 1,48 | Bắn tên, đặt bẫy trói 1,2 giây mỗi 7 giây; cơ động hơn nỏ. |
| 19 | Luyện Dược Sư | 5 / **4** | 1,85 / 0,95 | Ném bình cam gây độc 1% HP mỗi 2 giây; bình xanh cho đồng minh +20% hút máu trong 5 giây, hồi buff 8 giây. |
| 20 | Kỹ Sư Cơ Quan | 5 / — | 2,10 / 0,75 | Bắn bu-lông cơ khí; giữ **Drone Bánh Răng V10**, không cộng thêm choáng/đốt. |
| 21 | Tư Tế Huyết Ấn | 4 / — | 2,25 / 0,83 | Phi tiêu huyết ấn; mỗi hit hút lại 12% sát thương gây ra. Không bổ sung linh thú thứ sáu. |
| 22 | Người Thuần Thú | 3 / — | 1,50 / 1,02 | Thổi còi, phóng nanh sói; giữ **Sói Trắng Non V10**, không thêm buff. |
| 23 | Thạch Tượng Vệ Thần | 1 / — | 2,35 / **0,50** | Đấm đá cực chậm, HP/giáp rất cao, không buff; buộc đối phương phải phá tuyến trước. |
| 24 | Chủ Bầy Linh Trùng | 4 / — | 1,80 / 1,00 | Phóng linh trùng vào kẻ địch; giữ **Linh Trùng Chiến V10**, không thêm hiệu ứng khác. |
| 25 | Kỵ Sĩ Lôi Đình | 2 / — | 1,65 / 1,12 | Thương điện xuyên tuyến, địch phụ trên đường nhận 50%, chiêu hồi 6,5 giây. |
| 26 | Ảnh Vũ Song Đao | 1 / — | **1,18 / 1,58** | Hai nhát cận chiến cực nhanh; mỗi 4 đòn kích nhát thứ hai 55% và +12% cơ hội chí mạng. |
| 27 | Ưng Sư Linh Vũ | 6 / — | 1,64 / 1,13 | Mũi tên lông chim; giữ **Ưng Linh V10**, không thêm mark đè sức mạnh. |
| 28 | Hải Triều Pháp Sư | 5 / — | 1,90 / 0,86 | Sóng nước 3×3: trung tâm 100%, vùng cạnh 50%, làm chậm nhẹ 15% trong 1,5 giây. |
| 29 | Thánh Viêm Chiến Sĩ | 1 / — | 1,79 / 0,80 | Búa thánh cận chiến; mỗi 3 đòn đánh lan sang 1 kẻ kề bên 50%, tự tạo khiên 10% HP (8 giây). |
| 30 | Sa Mạc Song Đao | 1 / — | 1,29 / 1,57 | Đôi đao cát lướt nhanh, nhát bổ sung 60% sau mỗi 4 đòn, +30% khi địch thấp máu. |

## 3. Mốc triển khai và tiêu chí nhận

| Mốc | Nội dung | Trạng thái |
|---|---|---|
| M1 | 30 profile, luật tầm đánh/giữ khoảng cách, ưu tiên mục tiêu, tầm buff độc lập, stat gear tốc đánh/tốc chạy/chí mạng/tầm | **Đã nối code và kiểm thử tự động** |
| M1a | Các hiệu ứng cơ bản trong chiến đấu: AoE chỉ với 3 mẫu pháo/hỏa/nước; slow Băng, độc Luyện Dược, hồi máu, khiên Rừng, haste Thời Gian, aura Cờ, hút máu Tư Tế | **Đã nối một phần, chờ kiểm tra chơi thực tế** |
| M2 | Bộ máy kỹ năng đúng trigger/cooldown/chance/duration, toàn bộ 30 kỹ năng và nội tại 95 item, test sát thương/buff/debuff | Chưa hoàn tất |
| M3 | 30 hiệu ứng ra chiêu riêng; mũi tên, bình thuốc hai màu, tia nước, côn trùng, bu-lông, 3×3 lan sát thương | Chưa làm |
| M4 | 30 bộ hoạt ảnh sprite: chạy thật có chân, đứng, ngắm/niệm, đánh, trúng đòn, chết; trạng thái hướng nhìn | Chưa làm |
| M5 | Âm thanh, tài nguyên VFX, giới hạn vật thể trên sân, profiler FPS / bộ stress test | Chưa làm |
| M6 | PvE / Endless / Boss / PvP thực sự, sau đó cân bằng AI và chỉ số theo thống kê | Chưa làm |

**Quy tắc duyệt:** Mỗi mốc phải có bản chạy, phép thử và bảng tình trạng rõ ràng. Chỉ khi mày duyệt mới khóa lại. Không tự ý sửa ảnh đã duyệt, không đổi 65 công thức rèn hoặc 5 luật triệu hồi khi làm kỹ năng.

### Những điểm cần duyệt trong mốc sau

- `range` của trang bị đang được hiểu là % tầm bắn và có giới hạn 8 ô; nếu muốn cộng ô trực tiếp thì phải thiết kế lại toàn bộ chỉ số range trên 95 món.
- Hiện tầm tính kiểu 8 hướng kề ô (Chebyshev); nếu mày thích tầm tròn theo Euclid thì map hành vi sẽ khác.
- M1 mới có di chuyển liên tục/giữ tầm, **chưa có animation riêng của chân**; phần đó cần sprite/rig chứ không thể giả bằng cách dịch nguyên tấm PNG.
- M1 chưa phải AI tránh vật cản phức tạp hoặc đường đi A*. Khi cần nhiều quân chen chúc, sẽ bổ sung điều hướng có phân luồng và test cụm quân trong M2/M4.

