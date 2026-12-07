# Littlewish Cards

Landing page thiệp handmade.

Trang giới thiệu thiệp chạy trên Vercel. Nội dung đã xuất bản được đọc từ Supabase qua `/api/content`. Khi chưa cấu hình Supabase, trang khách vẫn đọc nội dung mặc định trong `site-config.json`.

## Cập nhật nội dung

1. Chọn **Cài đặt** trên menu hoặc **Cài đặt nội dung** ở chân trang, rồi nhập mã truy cập của chủ trang. Mã được kiểm tra ở phía máy chủ; khách có thể thấy liên kết nhưng không mở được phần chỉnh sửa.
2. Chọn ngôn ngữ mặc định (Tiếng Việt hoặc English), rồi điền tên thương hiệu, Zalo/Instagram/điện thoại/email, tên mẫu thiệp và ảnh. Khách có thể đổi VI/EN bằng nút trên thanh đầu trang. Ảnh từ thiết bị được nén trước khi đăng.
3. Bấm **Lưu bản xem trước** và **Mở bản xem trước** để kiểm tra. Bản xem trước chỉ hiện trong trình duyệt đang dùng.
4. Bấm **Đăng thay đổi**. Nội dung được lưu vào Supabase Database, ảnh mới được lưu vào Supabase Storage. Khách mở lại website sẽ thấy thay đổi mà không cần triển khai lại.
5. **Tải tệp cấu hình** chỉ dùng để lưu bản sao về máy khi cần.

Các ảnh đang có là ảnh minh hoạ. Khi cập nhật sản phẩm thật, hãy thay ảnh và nội dung tương ứng. Không đưa mật khẩu hay thông tin bí mật vào `site-config.json` vì tệp này công khai trên website.

## Kết nối Supabase lần đầu

1. Tạo một dự án Supabase, rồi dán và chạy [tệp SQL tạo bảng và kho ảnh](supabase/migrations/20261207000000_site_content.sql) trong Supabase SQL Editor. Nội dung mặc định tiếp tục lấy từ `site-config.json` cho đến lần đầu bấm **Đăng thay đổi**.
2. Trong Vercel Project Settings → Environment Variables, thêm `SUPABASE_URL` (Project URL) và `SUPABASE_SECRET_KEY` (Secret API key, bắt đầu bằng `sb_secret_`) cho Production. Chỉ lưu khóa bí mật ở Vercel, tuyệt đối không đưa vào mã nguồn hoặc trình duyệt.
3. Triển khai website một lần sau khi thêm biến môi trường. Từ đó, nút **Đăng thay đổi** sẽ cập nhật nội dung trực tiếp qua Supabase.

Trang khách đọc qua `/api/content`, còn trang Cài đặt đọc và đăng qua `/settings/content` để gửi cookie đăng nhập. Nếu chưa kết nối Supabase, chúng dùng `site-config.json` làm dữ liệu mặc định. Chức năng đăng thay đổi yêu cầu đăng nhập bằng mã chủ trang và Supabase đã được cấu hình. Ảnh tải lên giới hạn 2 MB mỗi ảnh sau nén; tổng dữ liệu một lần đăng giới hạn 4 MB.

Mã truy cập được so khớp ở Vercel Function qua biến môi trường bí mật `ADMIN_PASSWORD`. Phiên đăng nhập dùng biến bí mật `ADMIN_SESSION_SECRET` và hết hạn sau 8 giờ. Nếu muốn đổi mã, cập nhật `ADMIN_PASSWORD` trong Vercel Project Settings → Environment Variables, rồi triển khai lại. Đừng đặt mã hoặc bí mật phiên trong tệp Git.

## Tệp chính

- `index.html`, `styles.css`, `script.js`: trang chính và tương tác.
- `api/settings.mjs`, `settings.css`, `settings.js`: trang cài đặt có xác thực và nút đăng thay đổi.
- `api/content.mjs`: API đọc và ghi nội dung Supabase, đồng thời tải ảnh lên Supabase Storage.
- `site-config.json`: nội dung mặc định và bản dự phòng.
- `assets/`: ảnh minh hoạ.
