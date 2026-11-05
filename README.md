# Eternal Legion — CẬP NHẬT KINH TẾ & CHECKPOINT (05/11/2026)

Bản cập nhật này giữ nguyên AI, kỹ năng, hình ảnh, âm thanh, chiến đấu và hệ thống dữ liệu hiện tại:

- Mỗi **lượt chơi mới** (Endless, PvE, Boss, PvP) bắt đầu với **100 vàng**. Lượt đang lưu giữ nguyên số vàng/đội hình cũ.
- Vàng thắng tăng **25%** trong ải **1–10**, tăng **20%** từ **ải 11** (so với bản cũ); thua ải thường nhận **50% tiền thắng của chính ải đó**. PvP vẫn chia vàng đồng đều, cộng cơ chế thưởng thua liên tiếp đã có.
- Chế độ Boss: chỉ thua Boss ở ải **10/20/30…** hoặc thua **lần thứ 6** trong cùng chặng thì quay về checkpoint **1/11/21…** và khôi phục tài nguyên đầu chặng. Thua ải thường từ lần 1–5 chỉ đánh lại ải đang chơi, nhận 50% vàng.
- Giá mua tướng **sao tiếp theo = làm tròn(giá sao hiện tại × 2,2)**. Giá trang bị ghép **cấp tiếp theo = làm tròn((giá hai nguyên liệu) × 1,1)**; giá rèn/ghép giảm **20%** (làm tròn).
- Rê chuột hoặc focus vào trang bị trong kho/đang mặc để xem icon nguyên liệu và công thức cấp kế tiếp.
- **Quan trọng với PvP:** chạy `supabase/migrations/20261105_eternal_legion_economy_v141.sql` trong Supabase SQL Editor trước khi cho người chơi vào phòng mới, vì ngân sách PvP được xác thực trên máy chủ. Sau đó cập nhật code website bằng file patch.

Lịch sử những phiên bản trước ở bên dưới chỉ dùng để tham khảo, không phản ánh mức vàng hiện tại.

---

# Lịch sử: Eternal Legion V13.8 — PVP SUPABASE + SỬA MÀN HÌNH CHÍNH

**V13.8 dựa trên V13.7 đã duyệt.** Endless, PvE và Boss giữ nguyên sức mạnh AI, vàng khởi đầu 30, quy tắc thưởng, bản đồ 256 ô, Shop, 30 tướng, 95 trang bị, 65 công thức, 5 linh thú, đồ họa và âm thanh. Không đặt lại tiến trình solo cũ.

1. **Lỗi trang chủ:** sửa thứ tự lớp hiển thị, trang giới thiệu che kín thanh game bên trong; không còn thanh mode, ải, vàng lộ ra ở trên ảnh chủ.
2. **PvP trực tuyến BETA:** Supabase Auth (email, mật khẩu, tên chiến binh); phòng riêng có mã 8 ký tự; hai người vào phòng trên hai trình duyệt/máy khác nhau. Mỗi bên có 10 tim, thua một ải mất 1 tim, hết tim sẽ tính thua cả trận.
3. **Kinh tế PvP:** hai người cùng bắt đầu 30 vàng, **cặp hai tướng đầu trận giống nhau trong cùng phòng** (bốc ngẫu nhiên theo mã phòng), mỗi ải tiếp theo nhận cùng một lượng vàng theo đường thưởng Endless đã chốt; tự mua, trang bị, hợp nhất và bố trí đội hình. Khi bấm SẴN SÀNG, đội hình bị khóa.
4. **Phân xử và BXH trên máy chủ:** RPC Supabase có khóa giao dịch, kiểm tra danh mục tướng/trang bị, ngân sách đội hình, tính điểm sức mạnh với độ lệch cố định nhỏ, trừ tim và ghi điểm xếp hạng. Trình duyệt phát lại cảnh chiến đấu theo kết quả máy chủ. **Đây là bản PvP beta dạng so sức mạnh đội hình, chưa phải mô phỏng mọi khung đánh theo thời gian thực từ máy chủ**, và chưa đủ hệ thống chống gian lận cấp độ giải đấu.
5. **Dữ liệu:** hành trình solo tiếp tục lưu cục bộ như cũ. Hồ sơ email, trận PvP và điểm xếp hạng lưu trong dự án Supabase của bạn. Bộ nguồn **không chứa URL/key Supabase của người dùng**, nên cần làm ba bước cấu hình ở tài liệu trước khi hai máy kết nối thật.

**Đọc để cài PvP:** `HUONG_DAN_V138_SUPABASE.md` (SQL, URL, publishable key, tài khoản, chạy Vercel).  
**Đọc để duyệt:** `CHECKLIST_V138_PVP.md` (đánh dấu kiểm thử, giới hạn beta).  
**Bản vá:** `Eternal_Legion_V13_8_PvP_Supabase_PATCH.zip` giải nén đè lên nguồn V13.7.  
**Bản đầy đủ:** `Eternal_Legion_V13_8_PvP_Supabase_FULL_VSCode.zip` mở thư mục trong VS Code.

---

# Lịch sử: Eternal Legion V13.7 — GIAO DIỆN CHẾ ĐỘ + KINH TẾ VÀNG

**V13.7 chốt lại giao diện và cân bằng kinh tế trước khi bắt đầu PvP.** Bản vá này dựa trên V13.6 đã duyệt; không thay đổi sức mạnh AI, tỉ lệ rơi cầu, đơn vị, vũ khí, hệ thống hợp nhất, Boss, các animation và âm thanh đã hoàn thiện.

- **Hộp xác nhận trong game:** khi chơi lại từ ải 1 hoặc xóa hồ sơ, giao diện hiện hộp xác nhận phù hợp phong cách Eternal Legion. Chỉ hành động khi bấm XÁC NHẬN / CHƠI LẠI; có nút HỦY BỎ.
- **Chọn chế độ rõ ràng:** góc trên bên trái mở bảng chọn Endless, PvE, Boss, PvP (PvP đang khóa). Lần đầu bấm TIẾN VÀO ĐẤU TRƯỜNG sẽ hiện bảng chọn kèm nhắc nhở. Có nút `?` cạnh nhãn ải để xem luật chế độ đang chơi.
- **Kinh tế:** màn chơi mới ở Endless/PvE/Boss bắt đầu với **30 vàng**, thay vì 120. Vàng thưởng sau trận thắng và sau trận thua của Endless/PvE đều giảm khoảng **30%**; Boss nhận vàng khi thắng và không nhận vàng khi thua, giữ đúng luật Boss trước đây.
- **Giữ dữ liệu:** người chơi đang có tiến trình sẽ không bị trừ vàng hoặc đặt lại đội hình. Để xem mức khởi đầu 30 vàng, dùng CÀI ĐẶT → CHƠI LẠI TỪ ẢI 1.
- **Giữ nút test:** NEXT WAVE, AUTO WIN và các công cụ kiểm tra không bị xóa; sẽ dọn khi bản phát hành cuối được duyệt.

**Cài bản vá:** giải nén `Eternal_Legion_V13_7_UX_Gold_PATCH.zip` **đè lên thư mục nguồn V13.6**. Nếu muốn cài tách biệt, dùng `Eternal_Legion_V13_7_UX_Gold_FULL_VSCode.zip`. Xem `HUONG_DAN_CAI_V137.txt` và `TEST_V137_UX_GOLD.md`.

---

# Lịch sử: Eternal Legion V13.6 — CHẾ ĐỘ BOSS VÔ TẬN

**V13.6 mở chế độ Boss thành chế độ chơi thứ ba.** Độ khó Endless/PvE V13.5 được giữ nguyên. Tất cả ảnh, sprite, animation, VFX, âm thanh, Shop, công thức, giá mở ô và vật phẩm hiện có được giữ nguyên.

- **Vô tận:** cứ **10 ải có một trùm**: ải 10, 20, 30, 40… Mỗi ải thường sử dụng đội AI ngẫu nhiên và đường cong phát triển như PvE, với sức mạnh AI mục tiêu **+10% so với PvE V13.5**.
- **Trùm khổng lồ:** chọn ngẫu nhiên một trong **30 tướng gốc**, kích thước sprite/animation gấp **3 lần**, được cộng chỉ số trực tiếp và một trong bốn hiệu ứng kỹ năng: choáng, độc, thiêu đốt, sóng xung kích. Có thêm 1–2 quân hộ vệ. Tổng ngân sách sức mạnh đội được cân bằng gần với PvE cùng ải ×1,10, dù loại trùm mạnh/yếu khác nhau.
- **Xoay vòng tướng trùm:** 30 lần gặp Boss đầu tiên không lặp cùng một tướng, sau đó xáo trộn đủ 30 tướng trong chu kỳ tiếp theo. Khi thua và đánh lại cùng ải, Boss vẫn là tướng cũ theo seed của hành trình.
- **Thắng Boss:** nhận **1 huy hiệu** và tiến sang ải kế, giữ nguyên vàng, tướng, sao, đồ, Shop và cường hóa. Mỗi lần hạ Boss tăng điểm bảng xếp hạng cục bộ. Cơ hội rơi cầu khi thắng vẫn 10%.
- **Thua bất kỳ ải:** không có vàng hoặc cầu; quay lại **đầu chặng 10 ải** với toàn bộ đội hình, trang bị, vàng, Shop và cường hóa đã lưu lúc bắt đầu chặng. Ví dụ thua ải 28 quay về **ải 21**. Huy hiệu và kỷ lục Boss tích lũy không bị xóa.
- **Chơi lại từ ải 1:** chọn **Cài đặt → Chơi lại BOSS từ ải 1** để thử một lượt Boss mới, không xóa huy hiệu hoặc kỷ lục trước đó.
- **Nút thử:** NEXT WAVE và AUTO WIN vẫn dùng được, thành tích được gắn nhãn TEST trong bảng xếp hạng.

**Bản vá V13.6:** giải nén đè các file trong `V13.6_PATCH.zip` lên **thư mục V13.5 đang chạy**. Có bản FULL nếu muốn mở một thư mục mới. Không xóa hồ sơ lưu trong trình duyệt. Xem `HUONG_DAN_CAI_V136.txt` và `TEST_V136_BOSS.md`.

---

## Nhật ký V13.5 (giữ nguyên trong V13.6)

**Theo yêu cầu cân bằng mới, V13.5 tăng riêng sức mạnh AI ở cả hai chế độ đã hoàn thành.** Không sửa hệ thống kinh tế, quân khởi đầu, đội AI ngẫu nhiên, phần thưởng, Shop, giới hạn 10 lần thua, điều kiện PvE 20 cúp, hình ảnh hay âm thanh.

- **Endless:** mọi ải có hệ số sức mạnh AI bằng **1,25 lần V13.4**. Đường cong phát triển, số tướng, sao, trang bị và lượng vàng không đổi.
- **PvE:** mọi ải có hệ số sức mạnh AI nền bằng **1,20 lần PvE V13.4**. Giữ cơ chế đội hình AI ngẫu nhiên, bù sức mạnh theo tổng đội và lặp đúng kẻ địch khi thua.
- **Tăng riêng biệt, không cộng dồn sai:** vì PvE trước đó lấy đường cong Endless làm gốc, V13.5 tách rõ đường cong Endless V13.4 để tránh vô tình tăng PvE lên **1,25 × 1,20 = 1,50 lần**. Mục tiêu đúng là Endless **+25%**, PvE **+20%** so với mỗi chế độ ở V13.4.

**Bản vá:** giải nén gói `V13.5_PATCH` đè vào thư mục **V13.4**, giữ nguyên `assets/` và dữ liệu lưu trên trình duyệt. Xem [HUONG_DAN_CAI_V135.txt](HUONG_DAN_CAI_V135.txt) và [TEST_V135_DIFFICULTY.md](TEST_V135_DIFFICULTY.md).

## Nhật ký V13.4 (giữ nguyên ở V13.5)

**V13.4 dựa đúng trên V13.3 đã chốt, chỉ đổi tướng đầu trận và cách PvE tạo/chỉnh sức mạnh đội AI.** Ảnh, animation, đấu trường, hiệu ứng lửa, âm thanh, rèn đồ, Shop, huy chương, thua 10 lần và nút test không thay đổi.

- **Hai tướng đầu trận ngẫu nhiên:** khi vào lần đầu hoặc bấm *Cài đặt → Chơi lại từ ải 1*, hệ thống chọn 1 tướng hàng trước + 1 tướng đánh xa từ danh sách hiện có, tổng giá gốc ở mức hợp lý. Không cố định Thuần Thú và Pháp Sư Hư Không nữa. Nếu chơi lại, cặp tướng sẽ khác cặp vừa chơi. **Vẫn bắt đầu 2 tướng, 2 ô**.
- **Không làm mất đội hình:** chuyển qua lại giữa Endless/PvE hoặc mở lại hồ sơ đang chơi không bốc tướng mới. Chỉ khi chủ động tạo lượt chơi mới mới bốc lại.
- **Đội AI PvE ngẫu nhiên:** mỗi lượt PvE có hạt giống riêng. Mỗi ải chọn các loại tướng khác nhau, không trùng loại trong cùng đội, và có đội hình thiên về một tướng nhiều sao kèm các tướng ít sao. Tổng ngân sách sao giữ nguyên so với nhịp phát triển cũ; hệ số điều chỉnh ±18–22% giúp tổng sức mạnh dự kiến ổn định dù bốc trúng loại tướng mạnh/yếu. **Nếu thua, cùng ải + cùng seed = đúng đội hình ấy**, không phải bốc địch mới.
- **PvE AI mạnh hơn 35% so với PvE V13.3:** ở mọi ải, hệ số sức mạnh nền mới bằng hệ số V13.3 nhân **1,35**, sau đó cân đối đội hình ngẫu nhiên. PvE khó hơn Endless ngay từ ải đầu. Tốc độ mở tướng/sao/đồ khoảng 1,4 lần Endless như cũ.
- **Endless khóa cân bằng:** không đổi số địch, độ khó AI, vàng, quả cầu, cửa hàng hay hệ thống thắng/thua Endless. Điểm chung duy nhất là **hai tướng khi bắt đầu một lượt Endless mới cũng ngẫu nhiên**.

**Cài đặt:** [HUONG_DAN_CAI_V134.txt](HUONG_DAN_CAI_V134.txt). **Kiểm tra:** [TEST_V134_RANDOM_HARDER.md](TEST_V134_RANDOM_HARDER.md).

## Nhật ký bản trước: V13.3 (giữ nguyên trong V13.4)

**V13.3 mở khóa PvE thành chế độ thứ hai có thể chơi được.** Endless V13.2 đã chốt, không tăng tốc AI hoặc cân lại kinh tế trong bản này. Boss và PvP vẫn khóa để làm sau.

- **PvE thắng 20 trận:** mỗi trận thắng +1 cúp. Đủ **20 cúp → 1 huy chương**, PvE kết thúc. Huy chương được cộng vào tổng của người chơi, giữ lại khi bắt đầu một lượt PvE khác.
- **PvE thua 10 lần:** thua cộng dồn qua toàn bộ lượt PvE. Nếu chưa có 20 cúp, lượt PvE kết thúc **không có huy chương**, dù trước đó đã có một số cúp. Thua không trừ cúp.
- **Thua trận:** vẫn được vàng (56% phần thưởng thắng), không có cúp và không rơi cầu. Trận sau lặp lại **chính ải đó** với cùng đội AI; không leo độ khó vì thua.
- **PvE khó hơn Endless:** sức mạnh AI từ ải 1 bằng **1,25 lần** Endless cùng ải; mỗi ải sau tăng thêm 1,5 điểm phần trăm trong hệ số tương đối. Tiến độ AI (tướng/sao/đồ) diễn ra ở tốc độ xấp xỉ **1,4 lần**; vẫn bắt đầu bằng 2 tướng, tối đa 8.
- **Kinh tế như Endless:** 120 vàng và 2 tướng/2 ô khi bắt đầu; Shop tự tăng 5 cấp dựa trên tổng vàng đã tiêu, cùng bảng giá mở ô 80/180/450/900/3.000/5.000; rèn đồ, hợp nhất, cường hóa từ ải 8, và 10% cơ hội nhận cầu sau mỗi trận thắng đều giữ nguyên.
- **Lưu riêng từng chế độ:** đội hình, vàng, lượt, số ô, Shop và đồ của Endless và PvE được lưu tách biệt. Chuyển chế độ từ màn chuẩn bị/đã kết thúc trận; không chuyển giữa lúc đang chiến đấu. PvE có bảng xếp hạng cục bộ theo tổng huy chương, sau đó cúp.
- **Nút test vẫn còn:** `NEXT WAVE`, `AUTO WIN`, `THỬ TRẠNG THÁI`, tăng tốc 2×. Kỷ lục dùng nút test được gắn nhãn TEST.

Hướng dẫn chạy, kiểm thử: [TEST_V133_PVE.md](TEST_V133_PVE.md). Hướng dẫn cài đặt bản vá: [HUONG_DAN_CAI_V133.txt](HUONG_DAN_CAI_V133.txt).

## Nhật ký bản trước: V13.2 (giữ nguyên trong V13.3)

**Đây là bản mới nhất.** Theo phản hồi về bản V13.1, Shop **tự tăng cấp hoàn toàn miễn phí** khi tổng số vàng người chơi đã *chi tiêu* trong Endless đạt mốc. Không phải tích trữ vàng trong túi, và cũng không phải bấm nút trả thêm tiền để nâng Shop.

| Tổng vàng đã tiêu từ đầu lượt Endless | Cấp Shop đạt được |
| ---: | :--- |
| 0–999 | LV1 — xác suất Shop gốc không đổi |
| 1.000–9.999 | LV2 |
| 10.000–49.999 | LV3 — chủ yếu tướng 2 sao / đồ cấp 2 |
| 50.000–99.999 | LV4 — chủ yếu tướng 3 sao / đồ cấp 3 |
| Từ 100.000 | LV5 — có thể bán tướng 5 sao / đồ cấp 5 |

- **Đếm tất cả vàng thực chi:** mua tướng, mua trang bị, làm mới Shop, rèn, cường hóa sau ải 8, mở ô. Vàng được thưởng, đang giữ trong túi, hoặc chưa tiêu không được tính.
- **Khi chạm mốc:** Shop lập tức nâng lên cấp mới và làm mới miễn phí 15 ô hàng hiện có (9 tướng + 6 trang bị), không trừ thêm vàng. Giao diện có thanh tiến độ tổng chi đến mốc tiếp theo.
- **Giá ô thứ 3–8 mới:** **80 / 180 / 450 / 900 / 3.000 / 5.000 vàng**. Số ô ban đầu vẫn là 2; tối đa là 8. AI, hệ thống thắng thua, quả cầu, bảng xếp hạng và các nút test Endless giữ nguyên.
- Hồ sơ V13.1/V13 cũ được giữ lại. Nếu hồ sơ cũ chưa có trường thống kê vàng đã tiêu, game khôi phục gần đúng từ vàng kiếm được và số dư, đồng thời bảo toàn cấp Shop đã có.

Hướng dẫn thử tính năng mới: [TEST_V132_AUTO_SHOP.md](TEST_V132_AUTO_SHOP.md). Hướng dẫn chép bản vá: [HUONG_DAN_CAI_V132.txt](HUONG_DAN_CAI_V132.txt).

## Nhật ký bản trước: V13.1 (đã thay thế cơ chế nâng cấp Shop bằng V13.2)

**Bản này hoàn thiện hai cơ chế kinh tế còn thiếu của Endless V13.0 và chốt Endless làm chế độ chơi đầu tiên.** Các nút test vẫn để nguyên; PvE, Boss và PvP sẽ được phát triển riêng sau. Toàn bộ tranh, animation, âm thanh, cây ghép tướng và 65 công thức rèn V12–V13 giữ nguyên.

- **Shop cấp 1–5:** trả lần lượt **1.000**, **10.000**, **50.000**, **100.000 vàng** để lên cấp tiếp theo. Nâng cấp sẽ làm mới miễn phí 15 ô Shop (9 tướng, 6 trang bị). Reroll bình thường giữ nguyên giá.
- **Tướng mua trong Shop** có thể có 0–5 sao tùy cấp Shop. Cấp 3: chủ yếu tướng 2 sao (70%), tướng 3 sao có 15%. Cấp 4: chủ yếu tướng 3 sao (70%), tướng 4 sao có 20%. Cấp 5: tướng 3/4/5 sao là 55%/30%/15%.
- **Trang bị Shop** tại cấp 3: cấp 1/2/3 là 5%/75%/20%; cấp 4: cấp 2/3/4 là 15%/70%/15%; cấp 5: cấp 3/4/5 là 55%/30%/15%. Cấp Shop 1 giữ nguyên xác suất 90% cấp 1, 10% cấp 2 của V13.0. Công thức rèn vẫn hoạt động.
- **Giá tướng nhiều sao** bằng giá tướng cơ bản nhân 2 mũ số sao, tương đương số bản sao phải ghép từ 0 sao. **Giá trang bị cấp 3–5** dựa trên nguyên liệu và phí rèn của cây công thức; ví dụ một kiếm cấp 3/4/5 là 98/264/628 vàng.
- **Đội hình ra sân:** mỗi lượt Endless mới chỉ có **2 tướng và 2 ô ra trận**. Nhấn nút **+ Ô** ở Doanh trại để trả vàng mở từng ô thứ 3 đến ô thứ 8. Giá: **120, 300, 750, 1.800, 4.000, 9.000 vàng**. Tướng dư được mua và giữ trong Doanh trại, nhưng không được kéo lên sân khi chưa mở ô.
- **AI cũng bắt đầu 2 tướng**: lên 3 ở ải 4, 4 ở ải 8, 5 ở ải 13, 6 ở ải 21, 7 ở ải 35, 8 ở ải 55. Vẫn tăng chỉ số, sao và đồ theo quy tắc Endless. Khi thua, đội AI của ải được lặp lại y nguyên.
- **Lưu dữ liệu:** Shop Level và số ô đã mở lưu vào hồ sơ. Hồ sơ V13 cũ đang chơi dở được giữ nguyên số tướng đang ra sân để không làm mất vị trí đã bố trí; muốn kiểm tra chế độ bắt đầu 2 tướng, chọn **Chơi lại Endless từ ải 1** trong Cài đặt.
- **Khóa tính năng Endless:** coi luồng Endless đã đầy đủ để chơi; chỉ tinh chỉnh cân bằng/lỗi sau khi hoàn thiện ba chế độ còn lại. Nút **NEXT WAVE** và **AUTO WIN** giữ lại để test, kết quả test gắn nhãn TEST.

Xem [TEST_V131_SHOP_SLOTS.md](TEST_V131_SHOP_SLOTS.md) để kiểm tra 5 cấp Shop, xác suất rơi hàng, giá mở ô và việc lưu lại tiến trình.
Các quy tắc không được vô tình thay đổi khi chuyển sang các mode sau đã được ghi trong [ENDLESS_LOCK_V131.md](ENDLESS_LOCK_V131.md).

## Chạy V13.1 trong VS Code

```powershell
npm run dev
```

Nếu cổng 5173 đang được dùng:

```powershell
$env:PORT=5174
npm run dev
```

Kiểm tra tự động bằng `npm test` và `npm run build`. Bảng xếp hạng Endless vẫn chỉ lưu trên trình duyệt, chưa có server đồng bộ toàn cầu.

---

# Lịch sử V13.0 — ENDLESS TEST

**Endless đã có vòng chơi thực sự.** Giữ nguyên toàn bộ mỹ thuật, nhân vật, trang bị, cờ, đấu trường và 35 âm thanh V12.8.4. Đồng thời giữ bản vá lửa cháy mượt đã chốt ở cuối V12. Các nội dung V12 phía dưới là lịch sử phát triển, không còn mô tả luật vòng đấu hiện tại.

- Thắng ải: nhận vàng ngay khi kết thúc; 10% cơ hội nhận một trong ba loại cầu; bấm chuẩn bị để sang ải tiếp theo.
- Thua ải: vẫn nhận vàng (56% vàng thắng); **không rơi cầu**; thử lại **đúng ải và đúng đội hình AI**. Độ khó không tăng cho tới khi thắng.
- Thua **10 lần cộng dồn**: kết thúc hành trình và ghi **ải cao nhất đã tới** vào bảng xếp hạng trên trình duyệt này. Không có giới hạn số ải được thiết kế trước.
- AI mạnh lên theo từng ải: số lượng 3→8, chỉ số tăng, sao và trang bị tăng dần; các ải đầu dễ hơn để người chơi tích lũy vàng.
- Người chơi tiếp tục tăng mạnh bằng lính, sao, trang bị; từ **ải 8** có thể mua cường hóa quân và trang bị bằng vàng, mỗi cấp +10% theo nhánh, chi phí tăng 22%.
- Trong bản chạy thử, hai nút **NEXT WAVE** và **AUTO WIN** giúp thử nhanh. Thưởng vàng và tỷ lệ cầu vẫn đúng luật. Dùng nút thử nhanh sẽ khiến kỷ lục được gắn nhãn **TEST**.
- Chỉ chế độ **Endless** được triển khai trong V13.0; PvE, PvP và Boss vẫn hiện trong lựa chọn nhưng chưa kích hoạt gameplay.
- Để xem cách chạy và bảng cân bằng 10 ải đầu, mở `TEST_V13_ENDLESS.md`.

## Cách chạy V13 trên VS Code

```powershell
npm run dev
```

Mở `http://localhost:5173`. Nếu máy vẫn đang chạy bản V12 chiếm cổng 5173, dùng PowerShell:

```powershell
$env:PORT=5174
npm run dev
```

Sau đó mở `http://localhost:5174`.

Để kiểm tra mã và đóng gói Vercel:

```powershell
npm test
npm run build
```

**Lưu ý:** Bảng xếp hạng V13 là dữ liệu **cục bộ trên trình duyệt**, chưa phải bảng xếp hạng toàn cầu có máy chủ. Tiến trình V12 lưu trên cùng trình duyệt sẽ được tiếp nhận vào V13; hãy sao lưu trước khi chơi hoặc reset.

---

# Lịch sử V12.8.4 — Đá Cổ Rạn Nứt, Lửa Bập Bùng, Khôi Phục Âm Thanh

**Chỉ tinh chỉnh mỹ thuật sàn đá, animation lửa và hoàn thiện gói âm thanh.** Giữ nguyên cảnh nền, bốn lá cờ xanh/đỏ, tượng trung tâm, bố cục hình thoi 16×16 ô và 30 tướng/95 trang bị/5 linh thú. Một ảnh vân đá slate-limestone nứt vỡ được phủ liên tục lên toàn sân, viền có sứt mẻ và vách đá rạn sâu. Hai phe sử dụng cùng chất đá, độ sáng chênh ít và có đường ranh giới mảnh. Bệ lửa đang duyệt giữ nguyên hình ảnh, thu gọn footprint trong đúng một ô góc; ngọn lửa nở/co theo chiều dọc với các lưỡi lửa khác pha, không lắc cả cụm sang ngang.

**Sửa lỗi mất tiếng do ZIP V12.8.3:** các file `audio-preview-v126/*.ogg` đã bị bỏ nhầm khi đóng gói, mặc dù mã âm thanh vẫn tham chiếu tới chúng. Bản V12.8.4 đóng gói đầy đủ 35 file OGG, gồm hai nền `MUSIC-MENU`, `MUSIC-BATTLE` và hiệu ứng. Đã bổ sung kiểm tra tự động thư mục âm thanh. Xem `TEST_V1284.md`.

## Lịch sử V12.8.3 — Sàn Đá Phong Sương & Đuốc Bốn Góc

**Bản sửa chính xác bốn vị trí người dùng đánh dấu.** Bốn đuốc đứng ngay trên bốn **ô góc ngoài cùng** của lưới 16×16: ô (0,0) phía xa nhỏ nhất, hai ô (0,15) và (15,0) ở hai bên kích thước vừa, ô (15,15) phía gần lớn nhất. Đuốc hoàn toàn là hoạt ảnh/trang trí, không tạo chướng ngại vật, không chặn chuột, tướng, đòn đánh hay đường đi. Giữ nguyên hình đuốc, chất lửa, hiệu ứng animation và cả bốn lá cờ đã được duyệt.

Đồng thời **đưa ảnh vân đá thật vào từng ô lát** thay vì chỉ tô gradient trơn. Màu hai phe là xám đá phong hóa ánh xanh than và đá cổ nâu đất trầm; vách đá cùng vật liệu, giữ hai lớp đá mỏng, vẫn nhận ra tất cả ô. Các hệ thống còn lại từ V12.8.2 giữ nguyên. Xem `TEST_V1283.md`.

## Lịch sử V12.8.2 — Đấu Trường Đá Cổ & Cờ Lửa Chuyển Động

**Chỉ thay mỹ thuật nền sân đấu; toàn bộ chiến đấu và các hệ thống V12.8.1 giữ nguyên.** Mặt sân tối hơn với hai sắc đá: xám than phong hóa và đá vôi nâu vàng sẫm, phủ chất liệu đá tự nhiên. Khối đấu trường giảm chiều dày từ 108 xuống 55 pixel (hai đường khối đá), bỏ cả bốn chân chống bị thừa. Hai cặp chiến kỳ xanh/đỏ giờ là ảnh 3D vẽ riêng với màu rực rỡ và hai huy hiệu khác hình (chim ưng bạc/sư tử vàng); vải có chuyển động phất phơ. Bốn đuốc là bệ đá thấp 3D, đặt cố định trên góc sàn và mép trước, có ngọn lửa thể tích bập bùng, ánh sáng và tàn lửa chuyển động. Bảo toàn cảnh nền, tượng hộ vệ, 16×16 ô, gameplay, phần thưởng, Shop, âm nhạc, ba mức FPS.

Xem `ART_ASSETS_V1282.md` cho các đạo cụ riêng, `TEST_V1282.md` cho kiểm tra mỹ thuật. Chạy `npm test` và `npm run build`.

## Lịch sử V12.8.1

**Bản V12.8.1 kế thừa nguyên vẹn tính năng của V12.8.0.** Chỉ thay đổi hàm vẽ nền sân đấu trong `app.js`: mặt sàn chia hai vùng xám xanh/xám tím nhạt, gạch đá có đường ron; thay ba tấm sàn nổi bằng một khối đá nguyên khối có độ dày, vân và mạch ghép; dựng lại bốn trụ chống, bốn đuốc và hai cặp cờ chiến với khối, ánh sáng, bóng đổ và nếp vải. Giữ nguyên ảnh nền lâu đài, tượng hộ vệ trung tâm, đội quân, logic chiến đấu, phần thưởng cầu, giá Shop, âm thanh, giao diện và ba mức FPS.

## Nền tảng V12.8.0 được giữ nguyên

**Bản tinh chỉnh bổ sung sau V12.7 trước khi xây dựng gameplay tách biệt cho bốn chế độ.** Giải nén ZIP, vào thư mục chứa `package.json`, chạy `npm run dev` và mở `http://localhost:5173`.

- **Âm thanh:** nút ♫ trên HUD chỉ bật/tắt đồng thời hai kênh. Trình trộn chi tiết nhạc nền/SFX, âm lượng riêng 0–100% vẫn nằm trong ⚙ Cài đặt. Bật lại giữ nguyên mức âm lượng đang chọn.
- **Reroll trong từng round:** lượt đầu 2 vàng, sau đó 3, 4, 5, 7, 9, 12, 16... vàng. Bấm chuẩn bị vòng tiếp theo sẽ đặt giá lại 2 vàng. Chưa cân bằng lại giá tướng/trang bị.
- **Phần thưởng 10% khi thắng:** mỗi round thắng có 10% cơ hội nhận **một cầu**. Ba loại cầu được chọn đều nhau (xấp xỉ 33,33% mỗi loại); mỗi loại có **80% bậc I và 20% bậc II**.
  - **Cầu Tướng:** bậc I tạo 1 tướng 0 sao; bậc II tạo 1 tướng 1 sao, ngẫu nhiên trong 30 tướng.
  - **Cầu Trang Bị:** bậc I tạo ngẫu nhiên 1 món cấp 1; bậc II tạo ngẫu nhiên 1 món cấp 2 từ danh sách 95 món.
  - **Cầu Thăng Sao:** bậc I chỉ nâng tướng **0→1 sao**, bậc II chỉ nâng **1→2 sao**. Kéo cầu vào tướng của mình đang trên sân, hoặc chọn cầu rồi nhấp vào tướng; cầu tiêu hao một lần, không dùng vào ô mặc đồ. Dùng sai đối tượng không mất cầu.
- **Sân đấu:** nền vương quốc nổi 3D phong cách stylized được làm mới, sàn đá và ánh sáng cải tiến; tượng hộ vệ cổ bằng đá khảm ngọc đặt cố định trên bốn ô trung tâm. Tượng chỉ là hình trang trí, **không cản đường đi, đòn đánh, mục tiêu hay kỹ năng**.
- **Chế độ hiệu năng:** chuyển thành **HIGH 40 / ULTRA 60 / SUPER 100**; mục tiêu SUPER 100 yêu cầu màn hình từ 100 Hz trở lên và phần cứng đáp ứng, không cam kết máy nào cũng đạt. ECO 30 đã bỏ.
- Giữ nguyên hình/animation 30 tướng, 5 linh thú, 95 trang bị, 65 công thức, 21 âm đã duyệt. Chưa triển khai riêng gameplay của bốn chế độ chơi ở bản này.

Xem `TEST_V128.md` để kiểm tra thủ công; chạy `npm test` và `npm run build` để kiểm thử tự động.

---

## Lịch sử V12.7

**Bản chốt trước giai đoạn làm bốn chế độ chơi.** Chạy `npm run dev` trong thư mục giải nén chứa `package.json`; mở `http://localhost:5173`.

- **Chữ ký thật:** dùng nguyên mẫu viết tay Hoang do Nguyễn Hoàng cung cấp (`assets/hoang_signature_reference.png`), cắt bỏ phần viền ảnh khỏi vùng hiển thị bằng SVG, làm nét vàng fantasy và chuyển động viết ra trong **3 giây**, giữ nguyên **2 giây**, sau đó lặp. Giữ khung nhỏ góc phải; không in tên dưới chữ ký.
- **Kết quả trận:** sửa hộp CHIẾN THẮNG/THẤT BẠI dùng phông có hỗ trợ tiếng Việt, không giãn từng chữ, giữ tương phản rõ và phân biệt màu thắng–thua.
- **Liên hệ:** di chuột hoặc dùng phím Tab vào **CALL** sẽ thấy `0343049766`; vào **EMAIL** sẽ thấy `bacphan204@gmail.com`; **ZALO** có số tương tự. Link vẫn là `tel:`, `mailto:` và Zalo. Máy tính cần có ứng dụng gọi điện/thư mặc định mới xử lý được các liên kết này.
- **Hiệu năng:** nút trên thanh trên chuyển giữa **ECO 30** (960×540, mục tiêu 30 FPS), **HIGH 40** (1280×720, mục tiêu 40 FPS), **ULTRA 60** (1440×810, mục tiêu 60 FPS). FPS thực tế phụ thuộc tốc độ máy, tải hiệu ứng và tần số màn hình.
- **Giữ nguyên** 21 mã âm đã duyệt, bộ trộn riêng nhạc nền/SFX, 30 tướng, 5 linh thú, 95 trang bị, gameplay, hình vẽ và hiệu ứng đã duyệt. **Chưa triển khai gameplay riêng bốn chế độ** ở bản chốt này.

Chạy `npm test` và `npm run build` để kiểm tra. Xem `TEST_V127.md` để rà soát bằng mắt trước khi khóa bản này.

---

## Lịch sử V12.6

**Phát hành duy nhất ZIP dự án VS Code.** Mở đúng thư mục có `package.json`, chạy `npm run dev`, truy cập `http://localhost:5173`. Phòng nghe tại `http://localhost:5173/audio-review.html`.

### Những thứ được giữ nguyên và mới bổ sung

- **Giữ nguyên tệp và nội dung 21 mã đã duyệt**: `ARROW_HIT, BOW, BUY, CANNON, DEPLOY, EQUIP, FIRE_BOOM, FORGE, HIT, ICE, LASER, LIGHTNING, MUSIC-BATTLE, MUSIC-MENU, RECALL, REROLL, SUMMON, SWORD, UNEQUIP, WATER, WINGS`. Cả hai bản nhạc nền dài 120 giây giữ **nguyên byte** so với V12.5.
- **Đã làm lại 14 mã còn lại**: `MERGE, START, VICTORY, DEFEAT, FIRE_CAST, SHADOW, POISON, HEAL, SHIELD, TIME, WOLF_BITE, WOLF_HOWL, DEATH, PET_FADE`. Dùng nhiều va chạm trầm/tiếng khí/nhịp trống và hợp âm mềm hơn, giảm sắc chói và cường độ so với vòng thử trước. Chúng là **bản thử mới chưa được người dùng duyệt**; âm thanh là phối tổng hợp, không giả vờ là foley thu thật.
- **Nhạc nền chạy trong game** sau khi bấm tiến vào đấu trường. Hai bản đã duyệt **luân phiên mỗi 300 giây**: A (5 phút) → B (5 phút) → A; bản nhạc 120 giây tự lặp trong khoảng 5 phút. Chuyển bài chéo nhẹ 1,2 giây. Không đổi bài chỉ vì vào/ra trận. Tự bật theo thiết lập mặc định; trình duyệt cần thao tác bấm để cho phép phát âm.
- **Hai kênh độc lập** tại nút ♫ và trong ⚙ Cài đặt: nhạc nền bật/tắt, âm lượng 0–100% (mặc định 22%); hiệu ứng bật/tắt, âm lượng 0–100% (mặc định 68%). Có thể bật riêng một trong hai hoặc tắt cả hai. Lưu lựa chọn trong `localStorage` của máy hiện tại.
- **Đã nối âm thanh vào game**: mua, đổi shop, mặc/tháo đồ, ra/về sân, rèn/hợp nhất, mở trận, đòn đánh, kỹ năng, tướng gục, thắng/thua. Tránh chồng âm quá nhiều trong giao tranh bằng giới hạn phát đồng thời và khoảng cách giữa hai lần phát cùng một mã.
- **Chữ ký H fantasy mới**: vẫn giữ kích thước khung góc phải (~148×76px), nhưng nét chữ H thư pháp với nét kéo, gạch nối và đuôi bút, nhánh cổ vật/ấn ma pháp, kim tuyến. Chữ ký vẽ 3 giây, giữ 2 giây. Không in tên người bên dưới.
- 30 tướng, 5 linh thú, 95 trang bị, 65 công thức, các hình vẽ và hiệu ứng 60% đã duyệt **không thay đổi**. Bốn chế độ chưa phát triển gameplay tách biệt ở phiên bản này.

**Kiểm tra:** Xem `TEST_V126.md`; chạy `npm test` và `npm run build`.

---

## Lịch sử V12.5

### Thu gọn màn chào và thiết kế lại âm thanh

**Chỉ gửi file ZIP mã nguồn VS Code**, không kèm một bản HTML độc lập. Giải nén và mở thư mục có `package.json`, chạy `npm run dev`, truy cập `http://localhost:5173`.

### Đúng các chỉnh sửa từ phản hồi mới nhất

- Thu khung **LIÊN HỆ HỖ TRỢ & HỢP TÁC** xuống khoảng 70%, co sát kích thước nội dung. Ba nút chỉ là **ZALO · CALL · EMAIL**; không in số điện thoại ngay trên nút, nhưng CALL vẫn gọi **0343049766** và EMAIL vẫn mở thư gửi tới **bacphan204@gmail.com**. Giữ tên liên hệ Nguyễn Hoàng.
- Thu khung **chữ ký H** còn khoảng **40%** bề rộng gốc, xếp gọn vào góc phải bên dưới. Đã vẽ lại thành nét H dễ nhận diện theo chất liệu ánh kim fantasy, đổi nét bút sau 3 giây và giữ 2 giây; **bỏ hẳn dòng chữ Nguyễn Hoàng dưới chữ ký**. Giữ tiêu đề nhỏ “Thiết kế & Sản xuất”.
- Xóa **Chaos** khỏi menu, còn đúng **4 lựa chọn**: Endless Expedition, PvE Trial, Boss, Private Demo. Nếu dữ liệu cũ lưu mode Chaos, sẽ đưa về Endless lúc mở lại. Phần gameplay riêng theo chế độ chưa triển khai ở phiên bản này.
- **Thay toàn bộ 50 mẫu V12.4:** bộ này có **35 mẫu** độc lập, đúng **một mẫu cho từng hành động** (8 hành động shop/doanh trại, 3 nhịp trận/kết quả, 22 chiêu và chuyển động, 2 nhạc nền). Không còn các phương án mua đồ A/B/C hay hợp nhất A/B.
- Âm mới được dựng đa lớp: tiếng tiền kim loại, lật shop, búa/đe và tia lửa, hai dòng phép hòa vào nhau, tiếng kiếm vút, cung bật dây, hỏa cầu nổ, lôi thuật, thủy triều, khiên, sói, chiêu triệu hồi và gục ngã. Đây là **bản phác phối âm tự tạo** chứ chưa phải tệp ghi âm chất lượng phòng thu; chưa gắn vào chiến đấu cho đến khi nghe duyệt.
- Hai bản **MUSIC-MENU** và **MUSIC-BATTLE** được viết lại thành nhạc hòa âm có dây, sáo / kèn, nhịp đàn gảy, trống, **đúng 120 giây**, không còn lớp nền gần im lặng. File nhạc kiểm tra có loudness trung bình khoảng **−16 dBFS**, nút nghe nhạc mặc định **32%** (khác 16% trước đó), hiệu ứng **88%**. Dùng **▶ 30s** để nghe đoạn giữa ngay lập tức.
- Phòng duyệt âm mới: `http://localhost:5173/audio-review.html`. Giữ chức năng nghe từng mẫu, tích duyệt, sao chép mã, nghe nhạc lặp. Không lấy lại đánh dấu từ bộ V12.4 bị từ chối.
- Không sửa 30 tướng, 5 linh thú, các sprite/animation đã duyệt, 95 trang bị, 65 công thức, tỉ lệ VFX hay HUD chiến đấu.

Xem `TEST_V125.md` để kiểm tra. Chạy `npm test` và `npm run build` để xác minh.

## Lịch sử V12.4.0

**Chỉ phát hành ZIP dự án VS Code, không phát hành HTML độc lập.** Giải nén, mở đúng thư mục chứa `package.json` trong VS Code, chạy `npm run dev`, sau đó mở `http://localhost:5173`.

### Điểm mới V12.4

- **Thông tin liên hệ đã xác nhận:** Nhà sản xuất **Nguyễn Hoàng**, Zalo/điện thoại **0343049766**, email **bacphan204@gmail.com**. Liên kết Zalo, gọi điện, soạn email hoạt động ngay trên màn hình chính.
- **Chữ ký động H cách điệu:** nét vàng phác trong **3 giây**, giữ **2 giây** rồi lặp; đặt dưới bảng xếp hạng, không che sân đấu. Giữ tên Nguyễn Hoàng bên dưới.
- **Hồ sơ:** nhập tên dài 2–20 ký tự trước khi chơi; lưu tên, hiệp, vàng, đội hình, sao và trang bị vào `localStorage`, tự động nạp khi trở lại cùng trình duyệt. Nút **CÀI LẠI** góc phải chỉ xóa khi người dùng xác nhận. Cài đặt có **CHƠI LẠI TỪ ĐẦU** giữ tên và khôi phục đội hình gốc.
- **Giới hạn hiện tại:** chưa có cơ sở dữ liệu / đăng nhập / mã định danh trên máy chủ. Vì vậy **chưa thể kiểm tra tên trùng toàn cầu, xếp hạng thật hoặc khôi phục liên thiết bị**. Bảng xếp hạng hiện chỉ là minh họa; chỉ có tên không đủ đảm bảo khôi phục tiến trình từ máy khác.
- **Giao diện:** bỏ nút Ngọc, Linh Thú và bộ sưu tập hình thừa trên thanh chính; giữ Cẩm nang, Dấu hỏi, ECO, Âm thanh, Cài đặt và cường hóa Endless. Cẩm nang bổ sung cả 5 linh thú và chi tiết quan hệ với chủ nhân, sửa font chữ Việt. Hướng dẫn mở rộng theo shop, doanh trại, hợp nhất, ra/vào sân, mặc/tháo, rèn đồ, âm thanh và hồ sơ.
- **Cài đặt:** về màn chính, tạm dừng/tiếp tục khi đang chiến đấu (không tạm dừng PvP), chơi lại từ hiệp 1, nghe duyệt âm thanh và xóa hồ sơ (có xác nhận). Màn thắng/thua có thiết kế ánh sáng/biểu tượng mới.
- **50 bản âm thanh thử độc lập** ở `http://localhost:5173/audio-review.html` (hoặc vào ⚙ → NGHE THỬ 50 ÂM THANH): **12 âm UI, 6 âm giao tranh/kết quả, 30 âm kỹ năng và 2 âm nền 120 giây**. Bấm NGHE, DUYỆT, sau đó SAO CHÉP MÃ ĐÃ DUYỆT để phản hồi. Hai âm nền mặc định 16%, hiệu ứng 88%; có chỉnh âm lượng trong phòng duyệt. Đây là phác thảo tổng hợp **để duyệt trước**, chưa thay thế âm chính của game.
- Phòng duyệt kèm nguồn tham khảo **Kenney UI/RPG/Impact (CC0)**, **OpenGameArt fantasy CC0** và **Sonniss GDC Game Audio Bundle** để so sánh, chọn nguồn và kiểm tra giấy phép trước khi dùng bản ghi bên ngoài.
- **Chưa làm gameplay đầy đủ của 4 chế độ:** giao diện chọn mode vẫn dùng luồng chiến đấu hiện tại; xử lý Endless/PvE/Boss/Chaos/PvP chi tiết sẽ làm ở giai đoạn kế tiếp.

Các bước kiểm tra: `TEST_V124.md`. Kiểm thử: `npm test` và `npm run build`.

## Lịch sử V12.3.0

**Bản V12.3.0 chỉ phát hành dưới dạng ZIP dự án VS Code.** File `package.json` ở ngay thư mục gốc sau giải nén. Mở thư mục đó trong VS Code, chạy `npm run dev`, sau đó truy cập `http://localhost:5173`.

- Giữ nguyên kích thước ba khu vực SHOP, DOANH TRẠI và KHO TRANG BỊ. Thu gọn hình chân dung/icon bên trong để dễ nhận diện.
- Nút **HỢP NHẤT** đặt ngay đầu DOANH TRẠI. Nút **RÈN TRANG BỊ** vẫn ở kho; bỏ thanh lệnh dưới cùng và dòng chú thích trùng lặp.
- Hiện rõ **SÂN 5/8**: tối đa tám tướng đang được triển khai, không giới hạn sức chứa doanh trại.
- Tối giản hướng dẫn ngay trên SHOP, DOANH TRẠI và KHO TRANG BỊ; giữ bảng tướng đủ tám thuộc tính.
- Hệ thống âm thanh WebAudio riêng: mua, đổi hàng, mặc/tháo đồ, rèn, hợp nhất, triển khai, kỹ năng nhiều hệ, thú triệu hồi, thắng/thua và nhạc nền chuyển theo chuẩn bị/chiến đấu. Bấm **♫** để tắt/mở; trình duyệt chỉ khởi động âm thanh sau khi người chơi nhấn vào game.
- Không sửa 30 bộ chuyển động và kỹ năng, 5 linh thú, 95 trang bị, 65 công thức hay VFX 3D 60% đã duyệt. **Bốn chế độ đấu trường đầy đủ để bản sau.**

Đối chiếu thử tay tại `TEST_UI_AUDIO_V123.md`; chạy `npm test` và `npm run build` để kiểm thử tự động và đầu ra triển khai.

## Lịch sử V12.2.0 — Chỉ số và trang bị

**Bản V12.2 dành cho kiểm tra trang bị và chỉ số; chỉ phát hành ZIP dự án.** Giải nén rồi mở thư mục dự án trong VS Code, chạy `npm run dev` (hoặc mở `index.html` nếu trình duyệt cho phép đọc tài nguyên cục bộ). Không phát hành standalone HTML riêng.

- **30 tướng** đều có 8 chỉ số thực sự dùng trong chiến đấu: **HP, ATK, ARMOR, RNG, MS, AS, CR, CDR**. AS tính theo đòn/giây; MS theo ô/giây; RNG theo ô.
- **95 trang bị** chỉ cộng/trừ 8 loại chỉ số trên; toàn bộ `manaGainPct` cũ được đổi thành `cooldownReductionPct` (CDR). Không có mana, hồi mana hoặc thanh mana.
- **CDR có hiệu lực:** giảm thời gian chờ của kỹ năng chủ động, hỗ trợ định kỳ, bẫy, sét xích, lá chắn, đóng băng có hồi chiêu, lướt có hồi chiêu; giới hạn 45%. Không làm tăng AS hoặc thay đổi số thú triệu hồi.
- **CR nền theo vai trò:** đã hiện trong tất cả 30 tướng. Trang bị CR cộng trực tiếp, giới hạn 75%. Chí mạng nhân 1,5 sát thương, giống cơ chế hiện có.
- **RNG trên đồ là phần trăm**, không cộng 3–21 ô trực tiếp. Tầm đánh thực tế tối đa 8 ô.
- **Hiển thị ngắn gọn:** ví dụ `+12% AS`, `−8% MS`, `+10 ATK`, `+15% CDR`; không còn `+-8`, `+0`, chữ dài và những thuộc tính ẩn trong khung tướng.
- **Toàn bộ ảnh 30 tướng, 95 trang bị, 5 linh thú, VFX 60% giữ nguyên.** Không thay vị trí mặc định của hai phe, công thức rèn, số sao hay chế độ.

**Bảng đầy đủ để đối chiếu:** [BANG_CHI_SO_30_TUONG_95_TRANG_BI_V122.md](BANG_CHI_SO_30_TUONG_95_TRANG_BI_V122.md) (30 tướng, 95 trang bị, 65 công thức). **Hướng dẫn test:** [TEST_CHI_SO_TRANG_BI_V122.md](TEST_CHI_SO_TRANG_BI_V122.md). Chạy `npm test` để kiểm tra tự động.

## Lịch sử V12.1.1

**V12.1.1 (hotfix duy nhất):** Đã xử lý lớp nền trắng/xám trong suốt bao trùm bộ ảnh 6 tư thế của Tư Tế Huyết Ấn (`assets/animations-v120/bonecaller.png`), vốn lộ ra dạng khung vuông khi đi và thi triển chiêu. Không thay cơ chế chiến đấu, kích thước hiệu ứng 60%, trang bị, các tướng còn lại hoặc 5 linh thú. Bản V12.1.0 gốc được giữ riêng.

**Chạy nhanh bản vá:** mở `Eternal_Legion_V12_1_1_Bonecaller_Alpha_Hotfix_Standalone.html` hoặc chạy `npm run dev` trong thư mục dự án. Xem `TEST_BONECALLER_ALPHA_V1211.md` để kiểm tra. Toàn bộ nội dung V12.1.0 được giữ dưới đây.

## Lịch sử V12.1.0

**Bản V12.1 để duyệt:** Phe **XANH** có sẵn 5 tướng triệu hồi mới: Thuần Thú (`beastkeeper`), Pháp Sư Hư Không (`void-arcanist`), Kết Giới Trùng (`swarm-binder`), Ưng Sư (`spirit-falconer`), Kỹ Sư Cơ Giới (`mechanist`). Mỗi tướng tự triệu hồi đúng một linh thú ở bên cạnh, không phải mua hoặc kéo thả. Phe **ĐỎ** có 5 tướng V12.0 đã duyệt: Du Hiệp Dẫn Đường, Tư Tế Huyết Ấn, Kỵ Sĩ Lôi Đình, Ảnh Vũ Song Đao, Sa Mạc Song Đao.

- **Năm tướng cuối:** mỗi người đủ 6 tư thế chân bước, lấy đà, thi triển, thu chiêu và ngã. Tranh đứng yên gốc được giữ nguyên.
- **Năm linh thú:** Sói Trắng Non chạy và cắn; Hư Linh Nhãn bay và phát tia tím; Linh Trùng bò, cắn và ngã; Ưng Linh bay, tung lông vũ; Drone Bánh Răng lơ lửng, phóng tia xanh rồi tắt. Mỗi linh thú có 4 tư thế, ẩn dần trong khoảng 1 giây khi hết máu.
- **VFX 3D đồng bộ:** hình khối riêng cho cả năm chủ nhân và năm linh thú; va chạm tính khi thực sự trúng đích, dùng kích thước VFX **60%** như V12.0.
- **Chạy nhanh:** mở `Eternal_Legion_V12_1_0_Final_Summoners_Standalone.html`, hoặc mở thư mục dự án trong VS Code rồi chạy `npm run dev`. Không phải mua lính để test. Xem `TEST_BATCH6_V121.md`.
- **Tiến độ hoạt ảnh:** 30/30 tướng và 5/5 linh thú. Vẫn giữ 95 trang bị, 65 công thức, mô hình chiêu mộ và tính sao/nâng cấp cũ.

## Lịch sử V12.0 (đã duyệt, giữ nguyên)

**Bản V12.0 để duyệt:** Phe **XANH** mặc định: Du Hiệp Dẫn Đường, Tư Tế Huyết Ấn, Kỵ Sĩ Lôi Đình, Ảnh Vũ Song Đao, Sa Mạc Song Đao. Phe **ĐỎ** mặc định: Thiên Ưng Xạ Thủ, Kỳ Thủ Hiệp Ước, Thạch Tượng Vệ Thần, Hải Triều Pháp Sư, Thánh Viêm Chiến Sĩ (đủ năm lính V11.9 vừa duyệt).

- **Kích thước:** Tất cả effect sprite 3D có khối từ V11.9 (bao gồm đạn pháo, làn sóng, mũi tên, đồng hồ cát buff, vụ nổ, va chạm) cùng effect sprite 3D đợt 5 áp dụng hệ số **0,60** từ một lớp vẽ chung; không giảm độ phân giải ảnh, không làm nhỏ nhân vật. Ấn Kỳ Thủ dưới chân cũng thu nhỏ tương ứng.
- **Năm bộ hoạt ảnh mới:** 6 frame đi chân trái/chân phải, chuẩn bị ra đòn, ra đòn, hồi tư thế và ngã cho từng lính. Tranh gốc đã duyệt và hai mươi atlas cũ không bị ghi đè. Riêng Tư Tế Huyết Ấn nằm trong nhóm lính thường (không nằm trong danh sách chủ thể triệu hồi V10).
- **Kỹ năng/VFX mới:** bẫy trói Du Hiệp 1,2s/7s; Tư Tế phóng huyết phù + hút máu 12%; thương điện đâm xuyên 50% trên đường thẳng/6,5s; Ảnh Vũ chém kép 55% mỗi 4 đòn; Sa Mạc chém kép 60% có điều kiện máu thấp. Mỗi đòn có hình 3D khác nhau, trong kích thước nhỏ gọn.
- **Chạy nhanh:** mở `Eternal_Legion_V12_0_0_Batch5_60pct_VFX_Standalone.html` hoặc giải nén ZIP, `npm run dev` (không cần mua/kéo/thả). Xem `TEST_BATCH5_V120.md`.
- **Tiến độ:** 25/30 lính có hoạt ảnh riêng. 5 chủ thể triệu hồi V10 (`void-arcanist`, `beastkeeper`, `mechanist`, `swarm-binder`, `spirit-falconer`) và năm thú triệu hồi để **đợt 6 cuối cùng**, như đã chốt. 30 lính, 95 trang bị, 65 công thức vẫn nguyên vẹn.

## Lịch sử V11.9 (giữ lại)

### Eternal Legion V11.9.0 — Đợt 4/6: 5 lính mới vs VFX 3D cho 5 lính V11.8

**Bản duyệt 2 nhóm cùng lúc.** Sân **XANH** có sẵn năm lính đợt 4 mới: Thiên Ưng Xạ Thủ (`falcon-sniper`), Kỳ Thủ Hiệp Ước (`standard-bearer`), Thạch Tượng Vệ Thần (`stone-golem`), Hải Triều Pháp Sư (`tide-sorceress`), Thánh Viêm Chiến Sĩ (`flame-templar`). Sân **ĐỎ** có sẵn năm lính V11.8: Xạ Nỏ Phá Giáp, Pháo Thủ Cơ Giới, Lôi Triệu Sư, Hiền Giả Thời Gian, Ảnh Kiếm Khách.

- **Chạy:** mở HTML `Eternal_Legion_V11_9_0_Batch4_3D_VFX_Standalone.html` hoặc giải nén ZIP và chạy `npm run dev` trong VS Code; không phải mua, kéo hoặc sắp lính.
- **20 lính có hoạt ảnh:** đợt 4 bổ sung 5 sprite atlas 6 tư thế, vẽ theo đúng năm hình lính đã duyệt, nền alpha trong suốt. Giữ nguyên mọi hoạt ảnh của 15 lính trước.
- **VFX cũ được đổi:** năm lính V11.8 ở phe đỏ dùng các tấm sprite khối 3D được vẽ riêng (mũi nỏ thép, vỏ đạn pháo kim loại-nẹp đồng, sét nhiều nhánh, đồng hồ cát thủy tinh/cơ khí, đoản đao tím), kèm va chạm tương ứng. Các hình có ánh sáng, thể tích và vật liệu, hiển thị như sprite volumetric trên canvas isometric; không chuyển engine sang WebGL 3D thật.
- **Năm kỹ năng đợt 4:** sniper kết liễu khi HP thấp; kỳ thủ +12% tốc đánh trong 3 ô; thạch tượng tank chịu đòn; hải triều gây 50% sát thương lan và chậm 15%/1.5 giây; thánh viêm quét kèm khiên. VFX tấn công cả năm cũng được vẽ bằng vật liệu/khối 3D.
- **Phần không đổi:** 30 mẫu lính, 95 trang bị, 65 công thức, bản đồ 16×16, 5 thú triệu hồi và sprite lính gốc.
- **Tiến độ:** 20/30 lính. Đợt 5 làm 5 lính thường còn lại; **đợt cuối** mới làm 5 chủ thể triệu hồi **cùng 5 con thú được triệu hồi**.

**Xem `TEST_BATCH4_V119.md` để biết cần quan sát gì ở từng phe.**

## Ghi chú lịch sử V11.8 — Xóa khung vuông và đợt 3

**Bản duyệt theo nhóm 5 lính.** Hai đợt đầu đã được chốt. Phiên bản này xử lý lỗi **khung vuông/trắng bật lên quanh lính lúc chiến đấu** bằng cách thay cả 10 atlas cũ và 5 atlas mới bằng ảnh 6 tư thế thật sự có kênh alpha trong suốt; 10 bộ gốc vẫn được lưu nguyên để truy xuất. Không vẽ đè một màu nền trùng chiến trường.

- **Để test:** mở `index.html` bằng `npm run dev`, hoặc dùng `Eternal_Legion_V11_8_0_Batch3_Motion_Transparency_Standalone.html`. Không cần mua/kéo lính: hai đội đều có sẵn năm lính đợt 3.
- **Năm lính đợt 3:** Xạ Nỏ Phá Giáp (tên sắt/phá giáp), Pháo Thủ Cơ Giới (đạn nổ lan), Lôi Triệu Sư (sét lan 3 mục tiêu), Hiền Giả Thời Gian (tăng tốc đánh/hình đồng hồ cát), Ảnh Kiếm Khách (lướt bóng/chém đoản đao). Mỗi lính có bộ 6 tư thế riêng, hiệu ứng tấn công riêng và tư thế chết.
- **Thao tác:** nhấn "TIẾN VÀO ĐẤU TRƯỜNG" → "BẮT ĐẦU GIAO CHIẾN" → tốc độ 1×. Để ý khung hình 0–10 giây, đường bay vật thể và kỹ năng. Nhấn "THỬ TRẠNG THÁI" để rà soát buff/debuff. Đọc `TEST_BATCH3_V118.md` để duyệt.
- **Tài sản khóa:** 30 tranh lính gốc, 95 ảnh trang bị, 65 công thức và 5 triệu hồi không bị sửa/xóa. Các atlas cũ cũng được giữ trong `assets/animations-v115`/`animations-v117`.
- **Tiến độ:** 15/30 lính có hoạt ảnh/VFX riêng; 10 lính thường còn lại làm thành 2 đợt × 5. **5 lính gọi thú và 5 thú triệu hồi phải để đợt cuối** — không đụng trong đợt 4/5.

### Ghi chú lịch sử V11.7 (giữ lại bên dưới)

Năm lính đợt 2 gồm Trường Thương Hộ Quân, Cuồng Chiến Sĩ, Băng Thuật Sư, Luyện Dược Sư và Người Giữ Rừng; hệ thống trạng thái trên thanh máu và ấn dưới chân đã triển khai. Khi test lại đợt này, có thể đưa lính ra sân thủ công.

### Ghi chú lịch sử V11.6 (giữ nguyên bên dưới)

**Bản để duyệt chất lượng VFX:** giữ nguyên 5 bộ hoạt ảnh nhân vật đã được đồng ý ở V11.5.0, bổ sung sáu hiệu ứng được vẽ độc lập với hình khối và màu vật liệu rõ hơn. Mũi tên đã phóng lớn, có đầu thép, lông và để lại hiệu ứng găm trúng ngắn. Hỏa cầu có lõi nóng/đuôi lửa; phép tấn công khác hạt hồi máu. Kiếm và khiên có tranh va chạm riêng.

- Mở **`VFX_Review.html`** trong ZIP để xem sáu hình được phóng lớn và kích thước thật. Hoặc dùng tệp `Eternal_Legion_V11_6_0_VFX_Review_Standalone.html` bên ngoài ZIP.
- Mở game và để tốc độ **1×**, quan sát hiệu ứng trong 5v5, bấm **THỬ HEAL** để xem hồi máu. Đọc `TEST_VFX_V116.md`.
- 30 lính, 95 trang bị, 65 công thức, 5 linh thú, AI giữ tầm và 5 bộ tranh chuyển động đã duyệt **không thay đổi**.

### Ghi chú lịch sử V11.5 (giữ lại bên dưới)

**Bản M2 để duyệt:** đã bổ sung 6 tư thế tranh độc lập cho từng lính trong năm lính mặc định, hệ điều khiển tư thế, đòn bắn riêng biệt và tư thế chết mờ trong 1,6 giây. Không đổi 30 tranh gốc đã duyệt, 95 trang bị hoặc 65 công thức. Đọc `TEST_5_LINH_M2.md` để kiểm thử từng lính. Các ghi chú M1 phía dưới là lịch sử giữ lại.

## Chạy game
Mở thư mục trong VS Code, chạy `npm run dev`, mở `http://localhost:5173`.
Không cần `npm install`. Chạy `npm test` để kiểm tra dữ liệu, các nguồn hình và AI tầm đánh. Dùng `npm run build` để tạo bản tĩnh `dist/`.

## Thay đổi M1 (bản đầu tiên để duyệt)
- **Giữ nguyên** 30 ảnh lính, 5 linh thú, 95 icon trang bị và 65 công thức rèn từ V11.3.2.
- Thêm `combat-profiles-v114.js`: đủ 30 kiểu tấn công, tầm đánh, tốc đánh, tốc chạy, tầm buff, ưu tiên mục tiêu và thiết kế kỹ năng riêng.
- Sử dụng bản đồ 16×16 thật để tính ô tấn công; lính cận chiến tiến tới, lính đánh xa dừng trong tầm; ưu tiên đối thủ đang trong tầm trước khi đuổi đối thủ khác.
- Healer buff tầm 4, tấn công tầm 5; cung thủ xa nhất 7; nỏ và các tay bắn tầm trung 6; trường thương 2; phần lớn cận chiến 1.
- Trang bị hiện cộng HP/Công/Giáp và đã nối thêm tốc đánh, tốc chạy, chí mạng, bonus range (tạm hiểu theo phần trăm và trần 8 ô) vào số liệu trận.
- Loại bỏ AoE/bỏng tự động áp cho mọi pháp sư và độc tự động áp cho mọi cung thủ. Chỉ kỹ năng được chỉ định mới có; một số buff/debuff đầu tiên đã có logic.
- Nút Cẩm nang lính hiển thị các thông số tầm đánh/tốc đánh/tầm buff mới.
- Kèm **`THIET_KE_CHIEN_DAU_30_LINH_V11_4.md`**: bảng 30 lính và lộ trình M2–M6.

## Chưa hoàn thành ở mức toàn game (không được gọi là thành phẩm)
- Chưa có Effect Executor đầy đủ cho tất cả trigger/chance/cooldown/stack của 30 kỹ năng và toàn bộ nội tại trang bị.
- Đã có bộ hoạt ảnh và chiêu riêng cho **30 tướng và 5 linh thú** ở V12.1; các đòn và tương tác chiến đấu còn cần giai đoạn cân bằng, kiểm thử sâu.
- Chưa có A* tránh vật cản phức tạp, stress test đông quân, âm thanh hoàn chỉnh hoặc 4 mode chạy server.
- Đây là **bản xem trước hoạt ảnh M2 đợt 6 (V12.1)**, chờ người dùng kiểm tra năm tướng triệu hồi và năm linh thú cuối cùng.

## Tài sản hình ảnh
Toàn bộ artwork và khóa file từ V11.3.2 giữ nguyên. M2 dùng 6 tư thế vẽ riêng cho từng lính trong `assets/animations-v115/`, không chỉ rung hoặc dịch nguyên một PNG. Khi đứng yên vẫn hiển thị hình đã duyệt ban đầu.
