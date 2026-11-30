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

- Bìa dùng ảnh Nhà Quốc hội, cắt theo chiều dọc ở phần bên phải và ghi tác giả, giấy phép.
- Câu hỏi mở, đáp án và phản biện dùng Deep Burgundy để phân biệt nhịp tương tác.
- Dòng thời gian, so sánh, quan hệ hai chiều và các danh sách phương hướng có bố cục riêng theo logic nội dung.
- Dẫn chứng Sơn Hạ dùng bố cục hai cột, với ảnh nguyên trang 6 được phóng lớn bên trái và hai nhóm số liệu bên phải. 8.430 ngày công và 320 triệu đồng là phần huy động được báo cáo riêng với 5 công trình được giám sát và 3 nội dung kiến nghị được tiếp thu.
- Bốn khung có trang nguồn hoặc căn cứ pháp lý được liên kết trực tiếp khi cần đối chiếu. Tài liệu nguồn đầy đủ ở slide 16. Slide 11–12 dùng bảng đối chiếu và sơ đồ ba bước. Slide 17 dùng Deep Burgundy và Noto Serif để kết bài.

## Chuyển động

Reveal chuyển slide bằng fade. GSAP làm hiện tiêu đề, các mốc theo thứ tự, vẽ đường SVG và chuyển động nhẹ trên ảnh bìa. Animation được gắn với slide đang hiện và dọn trạng thái khi rời slide. Chế độ giảm chuyển động và bản PDF dùng trạng thái hoàn chỉnh.

## Hình ảnh

- [Nhà Quốc hội Việt Nam](https://commons.wikimedia.org/wiki/File:Vietnam_National_Assembly_Building.jpg), David Stanley, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Bản trình chiếu có cắt cúp và điều chỉnh tông bằng CSS.
- Ảnh nguyên trang 6 lấy từ báo cáo UBND xã Sơn Hạ. Nguồn gắn trực tiếp trên slide 09.
- Sơ đồ tuyến đường, dòng thời gian và quan hệ hai chiều được dựng bằng SVG. Các nút trình chiếu dùng biểu tượng Lucide cục bộ.

- Slide 02 dùng [ảnh đường nông thôn Điện Bàn, Quảng Nam](https://commons.wikimedia.org/wiki/File:Quang_Nam_Country_Road.JPG), Dragfyre, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Ảnh được cắt cúp và giảm bão hòa, có nhãn minh họa.
- Slide 03 dùng [ảnh hòm phiếu tại Bảo tàng Lịch sử quốc gia](https://www.vietnam.vn/en/cung-ngam-hom-phieu-duoc-dung-trong-cuoc-bau-cu-dau-tien-cach-day-80-nam), Minh Anh/Vietnam+.
- Slide 05 dùng [ảnh sinh viên Đại học Sư phạm Hà Nội trong ngày bầu cử](https://baochinhphu.vn/chum-anh-cu-tri-ca-nuoc-no-nuc-tham-gia-ngay-hoi-non-song-102260315090321241.htm), VGP/Thúy Hà.
