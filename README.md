# Trình chiếu MLN131 — Vietnamese Civic Editorial

Bộ trình chiếu có 18 slide. Slide 11–12 làm rõ cách thực hiện quyền làm chủ qua hai tình huống, slide 13–14 ôn tập và slide 17 cảm ơn sau phần nhận xét và slide 18 mở trò chơi Giải mã manh mối. Slide 08 → 09 → 10 lần lượt là năm phương hướng phát huy dân chủ, dẫn chứng Sơn Hạ và bốn phương hướng hoàn thiện Nhà nước pháp quyền. TV3 dẫn mở bài, TV4 giữ giờ.

## Xem trực tuyến

[Mở bộ trình chiếu trên GitHub Pages](https://charlieminh.github.io/mln131-civic-editorial/).

## Trình chiếu offline

Giữ nguyên cấu trúc tệp. Từ thư mục dự án, chạy:

```powershell
node server.mjs
```

Mở [bộ trình chiếu](http://127.0.0.1:4173/#/bia) trong Edge hoặc Chrome. Tất cả CSS, JavaScript, font, icon và ảnh hiển thị đều nằm trong dự án. Máy chỉ cần Node.js để chạy máy chủ cục bộ. Việc mở tài liệu tham khảo bên ngoài cần Internet.

| Thao tác | Phím |
|---|---|
| Tiến hoặc lùi | Mũi tên phải hoặc trái |
| Tổng quan | Esc |
| Toàn màn hình | F hoặc nút Toàn màn hình |
| Cửa sổ người nói | S hoặc nút Chế độ người nói |
| Mở một slide cụ thể | Dùng địa chỉ có mã slide, ví dụ `/#/son-ha` |

Cửa sổ người nói có slide hiện tại, slide tiếp theo, ghi chú và đồng hồ. Nếu trình duyệt chặn cửa sổ mới, cho phép pop-up của localhost. Khi dùng hai màn hình, chuyển cửa sổ khán giả sang màn chiếu và giữ cửa sổ người nói trên laptop.

## Trò chơi trên slide 18

Bấm **Bắt đầu game**, đọc ba manh mối rồi chọn từ khóa bằng chuột hoặc phím 1–6. Mỗi câu hiện lời giải trước khi chuyển tiếp. Có thể chơi lại hoặc về hướng dẫn. Trò chơi chạy khi trình chiếu offline qua máy chủ cục bộ. Trang 18 của PDF có nút mở trò chơi trên web.

## Ghi chú khi duyệt slide

Bấm **Ghi chú** để mở ngăn của slide đang xem. Mở bằng **link phòng của nhóm** để dùng ghi chú chung. Mọi thiết bị mở cùng link sẽ thấy nội dung đã lưu cập nhật trong vài giây khi ngăn ghi chú đang mở. Bấm **Sao chép link phòng** để chia sẻ với người cần quyền xem và sửa. Nếu hai người sửa cùng một ghi chú, bản đang gõ được giữ lại và có thể dùng **Ghép hai bản**.

Trang trình chiếu thông thường hỗ trợ ghi chú cá nhân trong trình duyệt. Để đưa ghi chú cũ vào phòng, bấm **Tải ghi chú** ở trang thông thường, mở link phòng rồi chọn **Mở tệp ghi chú**. Nội dung từ tệp được thêm vào các slide tương ứng. Tệp JSON cũng có thể dùng để sao lưu.

Ngăn duyệt tự ẩn khi vào toàn màn hình. Bản PDF vẫn dành cho nội dung trình chiếu. Chế độ người nói giữ nguyên lời dẫn của nhóm.

## Xuất PDF

Bấm nút PDF trên thanh điều khiển để tải ngay bản 18 trang dùng offline. Sau khi sửa nội dung slide, chạy npm run qa với máy chủ đang hoạt động để tạo lại tệp tải xuống. Cũng có thể mở [bản in](http://127.0.0.1:4173/?print-pdf). Trong Chrome hoặc Edge, dùng Ctrl+P, chọn Save as PDF, bật Background graphics và tắt Headers and footers. Bản dự phòng đã xuất nằm tại `public-preview/MLN131-du-phong.pdf`.

## Tổ chức mã

- `index.html` chứa cấu trúc, nội dung và speaker notes.
- `src/tokens.css`, `typography.css`, `slides.css` và `print.css` chứa các lớp giao diện.
- `src/presentation.js` cấu hình Reveal và điều khiển. `src/motion.js` quản lý vòng đời GSAP.
- `src/slide-feedback-sync.js` đồng bộ ghi chú của link phòng với API trong `notes-backend/`. API chạy trên Vercel và lưu dữ liệu trong Blob riêng. Biến `NOTES_KEY_HASH` chứa SHA-256 của mã phòng. Khóa phòng được chia sẻ qua liên kết riêng của nhóm.
- `assets/` chứa các thư viện và tài nguyên cục bộ.
- `public-preview/contact-sheet.png` tổng hợp 18 slide.
- Bảng màu và chủ đích bố cục ở `DESIGN.md`. Nguồn tư liệu, ảnh và giấy phép ở [SOURCES.md](SOURCES.md) và slide 16.

## Chạy kiểm tra lại

Chạy máy chủ trước. Trong cửa sổ PowerShell thứ hai, dùng `npm ci` và `npm run qa`. Trình kiểm tra dùng Edge mặc định. Có thể đặt biến `PLAYWRIGHT_CHANNEL` thành `chrome` để thử với Chrome. Kết quả được ghi vào `public-preview/qa-results.json`.

Danh sách tên thành viên chưa có trong nguồn đã duyệt. Bìa hiển thị Nhóm 2 và có thể bổ sung tên khi nhóm cung cấp.
