# Landing-Page-Gift

Landing page thiệp handmade.

Trang giới thiệu thiệp tĩnh, không cần cài thư viện hoặc bước build. Mở tại thư mục gốc bằng một máy chủ web tĩnh, chẳng hạn `python3 -m http.server 4173`.

## Cập nhật nội dung

1. Mở `/settings.html` trên trang đã triển khai.
2. Điền tên thương hiệu, Zalo/Instagram/điện thoại/email, tên mẫu thiệp và ảnh. Ảnh từ thiết bị được nén và đưa vào tệp cấu hình xuất ra.
3. Bấm **Lưu bản xem trước** và **Mở bản xem trước** để kiểm tra. Bản xem trước chỉ hiện trong trình duyệt đang dùng.
4. Bấm **Tải tệp cấu hình**, thay [site-config.json](site-config.json) trong dự án bằng tệp vừa tải.
5. Triển khai lại dự án: `npx vercel@latest deploy --prod` sau khi đăng nhập Vercel. Nếu dự án được nối với Git, có thể commit và push tệp cấu hình để Vercel tự triển khai.

Các ảnh đang có là ảnh minh hoạ. Khi cập nhật sản phẩm thật, hãy thay ảnh và nội dung tương ứng. Không đưa mật khẩu hay thông tin bí mật vào `site-config.json` vì tệp này công khai trên website.

## Tệp chính

- `index.html`, `styles.css`, `script.js`: trang chính và tương tác.
- `settings.html`, `settings.css`, `settings.js`: giao diện cài đặt và xuất cấu hình.
- `site-config.json`: nội dung cần thay khi cập nhật thương hiệu, liên hệ và sản phẩm.
- `assets/`: ảnh minh hoạ.
