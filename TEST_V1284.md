# V12.8.4 — Kiểm tra đấu trường đá và âm thanh

- [ ] Khung sân hình thoi 16×16 (256 ô), tượng giữa và bốn cờ vẫn nguyên vị trí và dáng vẻ V12.8.3.
- [ ] Mặt sàn thấy rõ đường rạn, đá bong, bề mặt xù xì; hai phe cùng họ màu xám đá và chỉ lệch sáng tối nhẹ.
- [ ] Có đường khắc rõ giữa hai phần sân; không thay đổi phạm vi cho phép thả tướng.
- [ ] Viền ngoài không còn phẳng: có mẻ cạnh, vết nứt; thân sàn chỉ hai lớp đá mỏng.
- [ ] Bốn bệ đá đứng đúng các ô góc (0,0), (0,15), (15,0), (15,15); footprint nằm gọn trong một ô.
- [ ] Ngọn lửa bùng cao rồi co lại, nhiều lưỡi lửa lệch nhịp, nhưng chân lửa đứng yên ở bát đá, không lắc nguyên ngọn sang trái phải.
- [ ] Hoạt ảnh cờ và ảnh trụ đá gốc không bị thay thế.
- [ ] Sau khi vào game bằng nút TIẾP TỤC, nhạc nền phát nhẹ, thử BUY/REROLL/HIT nghe được SFX.
- [ ] Thử tắt/bật cả hai kênh bằng nút nốt nhạc; trong CÀI ĐẶT hai thanh âm lượng hoạt động độc lập.
- [ ] Trong ZIP phải có đủ **35 file** `audio-preview-v126/*.ogg`, không chỉ ở `dist`.
- [ ] `npm test` và `npm run build` đều thành công.

Lưu ý: trình duyệt chỉ tự cho phép phát nhạc khi người chơi đã nhấn vào nút vào game; mở trang và chưa bấm sẽ không tự phát.
