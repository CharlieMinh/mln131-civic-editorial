# Vietnamese Civic Editorial

Thiết kế lấy chất liệu từ ấn phẩm học thuật và phim tài liệu. Mặt giấy ivory, chữ serif tương phản cao và nhịp chuyển chậm vừa phải tạo cảm giác triển lãm thể chế Việt Nam. Kịch bản Thẻ 1 và bản đồ Thẻ 2 là nguồn nội dung.

## Tokens

| Vai trò | Màu |
|---|---|
| Vietnamese Burgundy | #8C1D25 |
| Academic Ivory | #F6F2E9 |
| Institutional Black | #24221F |
| Heritage Gold | #B49A6C |
| Neutral Stone | #DAD3C7 |
| Deep Burgundy | #580F17 |

Canvas 1920 × 1080, tỷ lệ 16:9. Lề 88 px, khoảng cách lưới cơ bản 32 px. Các bố cục dùng phân vùng tương ứng lưới 12 cột như 7/5, 4/8, 6/6 và 3/3/3/3. Reveal.js co giãn nguyên canvas theo viewport.

Noto Serif dùng cho tiêu đề, mốc năm, số liệu và câu chuyển. Be Vietnam Pro dùng cho thân bài, chú thích, nhãn sơ đồ và nguồn. Hai bộ font có subset tiếng Việt lưu cục bộ. Heritage Gold dùng cho đường phân cách và đường nối. Các chữ trên nền sáng ưu tiên đen và burgundy.

## Bố cục theo nội dung

- Bìa dùng ảnh Nhà Quốc hội, cắt theo chiều dọc ở phần bên phải.
- Câu hỏi mở, đáp án và phản biện dùng Deep Burgundy để phân biệt nhịp tương tác.
- Dòng thời gian, so sánh, quan hệ hai chiều và các danh sách phương hướng có bố cục riêng theo logic nội dung.
- Dẫn chứng Sơn Hạ dùng bố cục hai cột, với ảnh màu có chú thích và liên kết mở nguyên trang 6 ở bên trái, hai nhóm số liệu ở bên phải. 8.430 ngày công và 320 triệu đồng là phần huy động được báo cáo riêng với 5 công trình được giám sát và 3 nội dung kiến nghị được tiếp thu.
- Dẫn chiếu học thuật và pháp lý nằm ở slide liên quan. Slide 11–12 dùng bảng đối chiếu và sơ đồ ba bước. Slide 17 dùng Deep Burgundy và Noto Serif để kết bài.

## Chuyển động

Reveal chuyển slide bằng fade. GSAP làm hiện tiêu đề, các mốc theo thứ tự, vẽ đường SVG và chuyển động nhẹ trên ảnh bìa. Animation được gắn với slide đang hiện và dọn trạng thái khi rời slide. Chế độ giảm chuyển động và bản PDF dùng trạng thái hoàn chỉnh.

## Slide trò chơi

Slide 18 dùng nền xanh đậm, điểm nhấn vàng và đường dẫn màu xanh sáng theo ảnh tham chiếu. Bố cục hướng dẫn và ví dụ dành cho màn hình 16:9. Nút mở liên kết ngoài trong tab mới sau khi nhóm cung cấp địa chỉ. Bản PDF giữ trang hướng dẫn.

## Hình ảnh

- Đặt ảnh màu và liên kết văn bản cạnh nội dung cần đối chiếu. Chú thích nêu chủ thể, địa điểm hoặc thời điểm đã xác minh và dẫn tới nguồn.
- Ảnh được trình bày bằng màu của bản công bố. Ảnh Điện Bàn được ghi là minh họa cho tình huống giả định. Các liên kết văn bản mở đúng trang PDF gốc.

- Slide 16, **Nguồn tư liệu và hình ảnh**, tập trung thông tin về tác giả, nguồn gốc, giấy phép và cách ảnh được xử lý. Hồ sơ chi tiết lưu trong [SOURCES.md](SOURCES.md).
- Dòng thời gian và quan hệ hai chiều được dựng bằng SVG. Các nút trình chiếu dùng biểu tượng Lucide cục bộ.
