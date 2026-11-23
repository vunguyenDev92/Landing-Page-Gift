# Landing-Page-Gift

Landing page thiệp handmade.

Trang giới thiệu thiệp tĩnh, không cần cài thư viện hoặc bước build. Mở tại thư mục gốc bằng một máy chủ web tĩnh, chẳng hạn `python3 -m http.server 4173`.

## Cập nhật nội dung

1. Mở `/settings` trên trang đã triển khai và đăng nhập bằng tài khoản chủ trang. Trang này không có liên kết trong giao diện công khai và được kiểm tra mật khẩu ở phía máy chủ. Mật khẩu ban đầu chỉ được gửi riêng cho chủ trang, không nằm trong mã nguồn.
2. Chọn ngôn ngữ hiển thị (Tiếng Việt hoặc English), rồi điền tên thương hiệu, Zalo/Instagram/điện thoại/email, tên mẫu thiệp và ảnh. Ảnh từ thiết bị được nén và đưa vào tệp cấu hình xuất ra.
3. Bấm **Lưu bản xem trước** và **Mở bản xem trước** để kiểm tra. Bản xem trước chỉ hiện trong trình duyệt đang dùng.
4. Bấm **Tải tệp cấu hình**, thay [site-config.json](site-config.json) trong dự án bằng tệp vừa tải.
5. Triển khai lại dự án: `npx vercel@latest deploy --prod` sau khi đăng nhập Vercel. Nếu dự án được nối với Git, có thể commit và push tệp cấu hình để Vercel tự triển khai.

Các ảnh đang có là ảnh minh hoạ. Khi cập nhật sản phẩm thật, hãy thay ảnh và nội dung tương ứng. Không đưa mật khẩu hay thông tin bí mật vào `site-config.json` vì tệp này công khai trên website.

Mật khẩu chủ trang được so khớp ở Vercel Function. Nếu muốn đổi mật khẩu sau khi nhận dự án Vercel, thêm biến môi trường bí mật `ADMIN_PASSWORD` trong Vercel Project Settings → Environment Variables, rồi triển khai lại. Biến này thay thế mật khẩu ban đầu. Tên đăng nhập là `owner`. Đừng đặt mật khẩu trong tệp Git.

## Tệp chính

- `index.html`, `styles.css`, `script.js`: trang chính và tương tác.
- `api/settings.mjs`, `settings.css`, `settings.js`: trang cài đặt có xác thực và chức năng xuất cấu hình.
- `site-config.json`: nội dung cần thay khi cập nhật thương hiệu, liên hệ và sản phẩm.
- `assets/`: ảnh minh hoạ.
