const form = document.querySelector('#settings-form');
const status = document.querySelector('#settings-status');
let publishedConfig;
let currentConfig;

function getPath(object, path) {
  return path.split('.').reduce((value, segment) => value?.[segment], object);
}

function setPath(object, path, value) {
  const segments = path.split('.');
  const last = segments.pop();
  const parent = segments.reduce((value, segment) => (value[segment] ||= {}), object);
  parent[last] = value;
}

function setImagePreview(path, source) {
  const image = document.querySelector(`[data-image-preview="${path}"]`);
  if (image && source) image.src = source;
}

function populate(config) {
  form.querySelectorAll('[name]').forEach((input) => {
    const value = getPath(config, input.name) || '';
    if (typeof value === 'string' && value.startsWith('data:image/')) {
      input.dataset.imageData = value;
      input.value = '';
      input.placeholder = 'Ảnh đã chọn từ thiết bị';
    } else {
      input.dataset.imageData = '';
      input.value = value;
    }
    if (input.name === 'heroImage' || input.name.endsWith('.image')) setImagePreview(input.name, value);
  });
}

function collect() {
  const config = structuredClone(publishedConfig);
  form.querySelectorAll('[name]').forEach((input) => {
    setPath(config, input.name, input.dataset.imageData || input.value.trim());
  });
  return config;
}

async function load() {
  try {
    let response = await fetch('/settings/content', { cache: 'no-store' });
    if (response.status === 404 || response.status === 503) {
      response = await fetch('/site-config.json', { cache: 'no-store' });
    }
    if (!response.ok) throw new Error('Không tải được cấu hình');
    publishedConfig = await response.json();
    const draft = localStorage.getItem('card-site-draft');
    currentConfig = draft ? JSON.parse(draft) : structuredClone(publishedConfig);
    populate(currentConfig);
  } catch (error) {
    status.textContent = 'Không tải được tệp cấu hình. Vui lòng mở trang qua máy chủ web.';
    form.querySelectorAll('button').forEach((button) => { button.disabled = true; });
  }
}

function saveDraft(event) {
  event?.preventDefault();
  if (!publishedConfig || !form.reportValidity()) return false;
  currentConfig = collect();
  try {
    localStorage.setItem('card-site-draft', JSON.stringify(currentConfig));
    status.textContent = 'Đã lưu bản xem trước trên trình duyệt này. Bấm “Mở bản xem trước” để kiểm tra.';
    return true;
  } catch {
    status.textContent = 'Bộ nhớ trình duyệt đã đầy. Hãy dùng ảnh nhỏ hơn hoặc đường dẫn ảnh rồi thử lại.';
    return false;
  }
}

function resizeImage(file, maxSize) {
  return new Promise((resolve, reject) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { reject(new Error('Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.')); return; }
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext('2d');
      if (!context) { URL.revokeObjectURL(objectUrl); reject(new Error('Không xử lý được ảnh.')); return; }
      context.fillStyle = '#f7f1e8';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    image.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error('Không đọc được ảnh.')); };
    image.src = objectUrl;
  });
}

form.querySelectorAll('[data-file-for]').forEach((fileInput) => {
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const path = fileInput.dataset.fileFor;
    const textInput = [...form.querySelectorAll('input[name]')].find((input) => input.name === path);
    try {
      const data = await resizeImage(file, path === 'heroImage' ? 1600 : 1100);
      textInput.dataset.imageData = data;
      textInput.value = '';
      textInput.placeholder = `Đã chọn: ${file.name}`;
      setImagePreview(path, data);
      status.textContent = 'Ảnh đã sẵn sàng. Hãy lưu bản xem trước hoặc tải tệp cấu hình.';
    } catch (error) { status.textContent = error.message; }
  });
});

form.querySelectorAll('input[name$=".image"], input[name="heroImage"]').forEach((input) => {
  input.addEventListener('input', () => {
    input.dataset.imageData = '';
    if (input.value.trim()) setImagePreview(input.name, input.value.trim());
  });
});

async function publish(event) {
  event.preventDefault();
  if (!publishedConfig || !form.reportValidity()) return;
  const config = collect();
  const body = JSON.stringify(config);
  if (new Blob([body]).size > 4 * 1024 * 1024) {
    status.textContent = 'Ảnh đang quá lớn để đăng. Hãy chọn ảnh nhỏ hơn.';
    return;
  }
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  status.textContent = 'Đang đăng thay đổi lên website…';
  try {
    const response = await fetch('/settings/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body,
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Không đăng được thay đổi.');
    publishedConfig = result;
    currentConfig = structuredClone(result);
    localStorage.removeItem('card-site-draft');
    populate(currentConfig);
    status.textContent = 'Đã cập nhật website công khai. Khách mở lại trang sẽ thấy thay đổi mới.';
  } catch (error) {
    status.textContent = error.message || 'Không đăng được thay đổi. Vui lòng thử lại.';
  } finally {
    button.disabled = false;
  }
}

form.addEventListener('submit', publish);
document.querySelector('#save-preview').addEventListener('click', saveDraft);
document.querySelector('#export-config').addEventListener('click', () => {
  if (!publishedConfig || !form.reportValidity()) return;
  const config = collect();
  const blob = new Blob([JSON.stringify(config, null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'site-config.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = 'Đã tải bản sao site-config.json về máy.';
});
document.querySelector('#reset-draft').addEventListener('click', () => {
  localStorage.removeItem('card-site-draft');
  if (publishedConfig) populate(publishedConfig);
  status.textContent = 'Đã bỏ bản xem trước. Biểu mẫu trở về nội dung đang xuất bản.';
});
load();
