# Tài sản hình ảnh V12.8 — Eternal Legion

Cả hai hình mới đều được tạo riêng cho phiên bản này bằng công cụ tạo ảnh tích hợp. Các file nằm trong `assets/` và đã được kết nối với `app.js`; không lấy từ thư viện bên ngoài.

## `assets/arena_guardian_statue.png`

**Mục đích:** tượng trang trí 3D trên bốn ô trung tâm, nền trong suốt, không có collider.

**Prompt sản xuất:**

> Premium stylized 3D fantasy tactical game monument statue for the exact middle 2×2 diamond tiles of a 16×16 isometric board. Ancient carved stone guardian with wing-like shoulder reliefs, broad angular armor, lowered ceremonial sword, massive hexagonal shield, noble crowned helmet. Weathered ivory limestone, antique bronze-gold inlays, small turquoise crystal cores and moss in joints. High-quality hand-painted PBR fantasy hero model, crisp detail, real material depth, not flat and not plastic. Compact four-sided isometric diamond pedestal, three-quarter elevated camera, warm sunlight, realistic shadow, entire centered object visible. Transparent alpha background. No other scenery, no UI, no words, no watermark, non-animated.

## `assets/arena_heavenly_backdrop.png`

**Mục đích:** nền cảnh thiên nhiên và thành trì phía sau bảng chiến đấu 16×16.

**Prompt sản xuất:**

> Wide cinematic 16:9 fantasy videogame arena environment background. Majestic floating fortress high above a turquoise cloud sea at golden-blue twilight, enormous carved ancient cliffs on both sides, distant medieval stone citadel, slender waterfalls from suspended islands, warm sunset grazing limestone and bronze architecture, mountains in mist, atmospheric volumetric lighting, sapphire and teal shadows, subtle gold rune architecture. Detailed AAA stylized hand-painted 3D/PBR fantasy strategy environment, intricate but clear. Skyline occupies the upper half; middle shows depth and landscape, lower half is atmospheric and unobtrusive for an isometric tile grid to be drawn over it. No tile grid, no board, no statues, no characters, no text, no UI, no watermark. Full opaque image.

Các tài sản được vẽ đúng **một lần** vào lớp nền đệm của canvas. Đường đi, vùng triển khai, đánh mục tiêu và cơ chế kỹ năng tiếp tục sử dụng lưới 16×16 gốc.
