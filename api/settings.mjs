import { createHash, timingSafeEqual } from 'node:crypto';
import { createSession, validSession, SESSION_COOKIE, SESSION_DURATION_MS } from '../lib/settings-auth.mjs';

const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const failedAttempts = new Map();
const SETTINGS_HTML = "<!doctype html>\n<html lang=\"vi\">\n  <head>\n    <meta charset=\"UTF-8\" />\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n    <meta name=\"robots\" content=\"noindex,nofollow\" />\n    <meta name=\"theme-color\" content=\"#f7f1e8\" />\n    <title>Cài đặt nội dung — Littlewish Cards</title>\n    <link rel=\"icon\" href=\"/favicon.svg\" type=\"image/svg+xml\" />\n    <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />\n    <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />\n    <link href=\"https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap\" rel=\"stylesheet\" />\n    <link rel=\"stylesheet\" href=\"/styles.css\" />\n    <link rel=\"stylesheet\" href=\"/settings.css\" />\n    <script src=\"/settings.js\" defer></script>\n  </head>\n  <body class=\"settings-page\">\n    <header class=\"settings-header\"><div class=\"shell settings-header__inner\"><a href=\"/\" class=\"brand\"><span class=\"brand__mark\" aria-hidden=\"true\">✉</span><span>Littlewish Cards<small>content settings</small></span></a><a class=\"settings-back\" href=\"/\">Về trang chủ</a></div></header>\n    <main class=\"settings-main shell\">\n      <div class=\"settings-intro\"><p class=\"kicker\">DÀNH CHO CHỦ TRANG</p><h1>Cài đặt <em>nội dung.</em></h1><p>Điền thông tin thương hiệu, kênh liên hệ và ảnh sản phẩm. Xem thử nội dung trước khi bấm Đăng thay đổi để cập nhật website công khai.</p></div>\n      <div class=\"settings-layout\">\n        <form id=\"settings-form\" class=\"settings-form\">\n          <section class=\"settings-card\" aria-labelledby=\"brand-settings\"><div class=\"settings-card__head\"><span>01</span><h2 id=\"brand-settings\">Thương hiệu & ngôn ngữ</h2></div><div class=\"settings-fields\"><label>Tên thương hiệu<input name=\"brandName\" maxlength=\"60\" required placeholder=\"Ví dụ: Littlewish Cards\" /></label><label>Dòng giới thiệu ngắn<input name=\"brandTagline\" maxlength=\"80\" placeholder=\"Ví dụ: handmade with love\" /></label><label>Ngôn ngữ hiển thị của trang<select name=\"language\"><option value=\"vi\">Tiếng Việt</option><option value=\"en\">English</option></select></label></div><p class=\"settings-help settings-help--after\">Bạn chọn ngôn ngữ hiển thị cho khách ở đây. Tên và mô tả tiếng Anh của từng mẫu có thể nhập ở phần bên dưới.</p></section>\n          <section class=\"settings-card\" aria-labelledby=\"contact-settings\"><div class=\"settings-card__head\"><span>02</span><h2 id=\"contact-settings\">Kênh liên hệ</h2></div><p class=\"settings-help\">Chỉ những kênh bạn điền mới hiện trên trang. Nút liên hệ sẽ ưu tiên Zalo, rồi Instagram, điện thoại và email.</p><div class=\"settings-fields settings-fields--two\"><label>Đường dẫn Zalo<input name=\"contact.zaloUrl\" type=\"url\" placeholder=\"https://zalo.me/...\" /></label><label>Đường dẫn Instagram<input name=\"contact.instagramUrl\" type=\"url\" placeholder=\"https://instagram.com/...\" /></label><label>Số điện thoại<input name=\"contact.phone\" type=\"tel\" placeholder=\"Ví dụ: 0912 345 678\" /></label><label>Email<input name=\"contact.email\" type=\"email\" placeholder=\"ten@domain.com\" /></label></div></section>\n          <section class=\"settings-card\" aria-labelledby=\"image-settings\"><div class=\"settings-card__head\"><span>03</span><h2 id=\"image-settings\">Ảnh & mẫu thiệp</h2></div><p class=\"settings-help\">Chọn ảnh từ thiết bị hoặc dán đường dẫn ảnh. Ảnh tải lên sẽ được nén và lưu trong tệp cấu hình khi xuất.</p><div class=\"settings-product\"><h3>Ảnh lớn đầu trang</h3><div class=\"settings-image-row\"><img data-image-preview=\"heroImage\" src=\"/assets/hero.jpg\" alt=\"Xem trước ảnh đầu trang\" /><div><label>Đường dẫn ảnh<input name=\"heroImage\" type=\"text\" placeholder=\"/assets/hero.jpg hoặc https://...\" /></label><label class=\"file-input\">Chọn ảnh từ thiết bị<input type=\"file\" accept=\"image/png,image/jpeg,image/webp\" data-file-for=\"heroImage\" /></label></div></div></div>\n            <div class=\"settings-product\"><h3>Thiệp sinh nhật</h3><div class=\"settings-image-row\"><img data-image-preview=\"products.birthday.image\" src=\"/assets/thiep-sinh-nhat.jpg\" alt=\"Xem trước thiệp sinh nhật\" /><div><label>Tên mẫu (VI)<input name=\"products.birthday.name\" maxlength=\"80\" /></label><label>Mô tả ngắn (VI)<input name=\"products.birthday.description\" maxlength=\"250\" /></label><label>Tên mẫu (EN)<input name=\"products.birthday.nameEn\" maxlength=\"80\" /></label><label>Mô tả ngắn (EN)<input name=\"products.birthday.descriptionEn\" maxlength=\"250\" /></label><label>Đường dẫn ảnh<input name=\"products.birthday.image\" type=\"text\" /></label><label class=\"file-input\">Chọn ảnh từ thiết bị<input type=\"file\" accept=\"image/png,image/jpeg,image/webp\" data-file-for=\"products.birthday.image\" /></label></div></div></div>\n            <div class=\"settings-product\"><h3>Thiệp cảm ơn</h3><div class=\"settings-image-row\"><img data-image-preview=\"products.thanks.image\" src=\"/assets/thiep-cam-on.jpg\" alt=\"Xem trước thiệp cảm ơn\" /><div><label>Tên mẫu (VI)<input name=\"products.thanks.name\" maxlength=\"80\" /></label><label>Mô tả ngắn (VI)<input name=\"products.thanks.description\" maxlength=\"250\" /></label><label>Tên mẫu (EN)<input name=\"products.thanks.nameEn\" maxlength=\"80\" /></label><label>Mô tả ngắn (EN)<input name=\"products.thanks.descriptionEn\" maxlength=\"250\" /></label><label>Đường dẫn ảnh<input name=\"products.thanks.image\" type=\"text\" /></label><label class=\"file-input\">Chọn ảnh từ thiết bị<input type=\"file\" accept=\"image/png,image/jpeg,image/webp\" data-file-for=\"products.thanks.image\" /></label></div></div></div>\n            <div class=\"settings-product\"><h3>Thiệp yêu thương</h3><div class=\"settings-image-row\"><img data-image-preview=\"products.love.image\" src=\"/assets/thiep-tinh-yeu.jpg\" alt=\"Xem trước thiệp yêu thương\" /><div><label>Tên mẫu (VI)<input name=\"products.love.name\" maxlength=\"80\" /></label><label>Mô tả ngắn (VI)<input name=\"products.love.description\" maxlength=\"250\" /></label><label>Tên mẫu (EN)<input name=\"products.love.nameEn\" maxlength=\"80\" /></label><label>Mô tả ngắn (EN)<input name=\"products.love.descriptionEn\" maxlength=\"250\" /></label><label>Đường dẫn ảnh<input name=\"products.love.image\" type=\"text\" /></label><label class=\"file-input\">Chọn ảnh từ thiết bị<input type=\"file\" accept=\"image/png,image/jpeg,image/webp\" data-file-for=\"products.love.image\" /></label></div></div></div>\n          </section>\n          <div class=\"settings-actions\"><button class=\"button button--primary\" type=\"submit\">Đăng thay đổi <span aria-hidden=\"true\">✳</span></button><button class=\"button button--outline\" type=\"button\" id=\"save-preview\">Lưu bản xem trước</button><a class=\"button button--outline\" href=\"/?preview=1\" target=\"_blank\" rel=\"noopener\">Mở bản xem trước</a><button class=\"button button--outline\" type=\"button\" id=\"export-config\">Tải tệp cấu hình</button></div><p id=\"settings-status\" class=\"settings-status\" role=\"status\" aria-live=\"polite\"></p>\n        </form>\n        <aside class=\"settings-aside\"><div class=\"settings-guide\"><span class=\"settings-guide__flower\" aria-hidden=\"true\">✳</span><h2>Cách đưa thay đổi lên trang</h2><ol><li>Điền thông tin và chọn ảnh. Có thể bấm <strong>Lưu bản xem trước</strong> để kiểm tra trước.</li><li>Bấm <strong>Mở bản xem trước</strong> để kiểm tra nội dung và ảnh.</li><li>Bấm <strong>Đăng thay đổi</strong> để cập nhật website công khai.</li></ol><p>Bản xem trước chỉ lưu trên trình duyệt này. Khi bấm Đăng thay đổi, dữ liệu và ảnh được lưu lên Supabase. Mã truy cập không được lưu trong trang.</p><button type=\"button\" id=\"reset-draft\">Bỏ bản xem trước đã lưu</button></div></aside>\n      </div>\n    </main>\n  </body>\n</html>\n";

const LOGIN_HTML = `<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex,nofollow" />
    <meta name="theme-color" content="#f7f1e8" />
    <title>Nhập mã cài đặt — Littlewish Cards</title>
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="/styles.css" />
    <link rel="stylesheet" href="/settings.css" />
  </head>
  <body class="settings-page">
    <header class="settings-header"><div class="shell settings-header__inner"><a href="/" class="brand"><span>Littlewish Cards<small>handmade with love</small></span></a><a class="settings-back" href="/">Về trang chủ</a></div></header>
    <main class="settings-login shell">
      <p class="kicker">DÀNH CHO CHỦ TRANG</p>
      <h1>Nhập mã để mở<br /><em>cài đặt nội dung.</em></h1>
      <p>Chỉ chủ trang mới có thể xem và chỉnh sửa hình ảnh, thông tin thiệp.</p>
      <form method="post" action="/settings" class="settings-login__form">
        <label for="owner-code">Mã truy cập</label>
        <input id="owner-code" name="code" type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="current-password" required autofocus />
        <!-- LOGIN_ERROR -->
        <button class="button button--primary" type="submit">Mở cài đặt</button>
      </form>
    </main>
  </body>
</html>`;

const SETTINGS_WITH_LOGOUT = SETTINGS_HTML.replace(
  '<a class="settings-back" href="/">Về trang chủ</a>',
  '<div class="settings-header__actions"><a class="settings-back" href="/">Về trang chủ</a><form method="post" action="/settings"><input type="hidden" name="action" value="logout" /><button class="settings-logout" type="submit">Đăng xuất</button></form></div>'
);

function sameHash(actual, expected) {
  const actualBuffer = Buffer.from(actual, 'hex');
  const expectedBuffer = Buffer.from(expected, 'hex');
  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}

function loginPage(message = '') {
  const error = message ? `<p class="settings-login__error" role="alert">${message}</p>` : '';
  return LOGIN_HTML.replace('<!-- LOGIN_ERROR -->', error);
}

async function formFields(request) {
  if (request.body && typeof request.body === 'object' && !Buffer.isBuffer(request.body)) return request.body;
  if (typeof request.body === 'string' || Buffer.isBuffer(request.body)) {
    return Object.fromEntries(new URLSearchParams(String(request.body)));
  }
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > 1024) throw new Error('Form too large');
    chunks.push(chunk);
  }
  return Object.fromEntries(new URLSearchParams(Buffer.concat(chunks).toString('utf8')));
}

function clientKey(request) {
  return String(request.headers['x-forwarded-for'] || request.socket?.remoteAddress || 'unknown').split(',')[0].trim().slice(0, 128);
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'private, no-store');
  response.setHeader('X-Robots-Tag', 'noindex, nofollow');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('Vary', 'Cookie');
  response.setHeader('Content-Type', 'text/html; charset=utf-8');

  const code = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!code || !secret) return response.status(503).send('Trang cài đặt chưa được cấu hình.');

  if (request.method === 'GET' || request.method === 'HEAD') {
    const html = validSession(request, secret) ? SETTINGS_WITH_LOGOUT : loginPage();
    return response.status(200).send(request.method === 'HEAD' ? '' : html);
  }
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'GET, HEAD, POST');
    return response.status(405).end();
  }
  if (!String(request.headers['content-type'] || '').startsWith('application/x-www-form-urlencoded')) {
    return response.status(415).send('Biểu mẫu không hợp lệ.');
  }

  let fields;
  try { fields = await formFields(request); }
  catch { return response.status(413).send('Biểu mẫu quá lớn.'); }
  if (fields.action === 'logout') {
    response.setHeader('Set-Cookie', `${SESSION_COOKIE}=; Path=/settings; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
    response.setHeader('Location', '/settings');
    return response.status(303).end();
  }

  const key = clientKey(request);
  const now = Date.now();
  const attempts = failedAttempts.get(key);
  const state = attempts && attempts.expires > now ? attempts : { count: 0, expires: now + ATTEMPT_WINDOW_MS };
  if (state.count >= MAX_ATTEMPTS) return response.status(429).send(loginPage('Bạn đã thử quá nhiều lần. Hãy thử lại sau 15 phút.'));

  const submittedCode = typeof fields.code === 'string' ? fields.code : '';
  const actualHash = createHash('sha256').update(submittedCode).digest('hex');
  const expectedHash = createHash('sha256').update(code).digest('hex');
  if (!/^\d{6}$/.test(submittedCode) || !sameHash(actualHash, expectedHash)) {
    state.count += 1;
    failedAttempts.set(key, state);
    return response.status(401).send(loginPage('Mã chưa đúng. Vui lòng thử lại.'));
  }

  failedAttempts.delete(key);
  response.setHeader('Set-Cookie', `${SESSION_COOKIE}=${createSession(secret)}; Path=/settings; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DURATION_MS / 1000}`);
  response.setHeader('Location', '/settings');
  return response.status(303).end();
}
