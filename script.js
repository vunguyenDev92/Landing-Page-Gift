const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const revealElements = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add('is-visible'));
}

const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav__links');
const heroImage = document.querySelector('[data-parallax] img');
let scrollTicking = false;

function updateScrollEffects() {
  header.classList.toggle('is-scrolled', window.scrollY > 12);
  if (heroImage && !prefersReducedMotion && window.innerWidth > 760) {
    const rect = heroImage.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      heroImage.style.translate = `0 ${Math.round(Math.max(-22, Math.min(22, -rect.top * 0.045)))}px`;
    }
  }
  scrollTicking = false;
}

window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    window.requestAnimationFrame(updateScrollEffects);
    scrollTicking = true;
  }
}, { passive: true });
updateScrollEffects();

function closeMenu() {
  navLinks.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Mở menu');
}

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  navLinks.classList.toggle('is-open', !isOpen);
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Mở menu' : 'Đóng menu');
});
navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 760) closeMenu();
});

const filterButtons = [...document.querySelectorAll('[data-filter]')];
const products = [...document.querySelectorAll('.product')];
filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const category = button.dataset.filter;
    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    products.forEach((product) => {
      product.hidden = category !== 'all' && product.dataset.category !== category;
    });
  });
});

const productDetails = {
  birthday: {
    title: 'Mùa Vui', category: 'THIỆP SINH NHẬT', image: '/assets/thiep-sinh-nhat.jpg',
    alt: 'Thiệp Mùa Vui màu đất nung trang trí hoa giấy nổi',
    description: 'Sắc đất nung ấm áp và những cánh hoa giấy nổi mang đến một lời chúc sinh nhật thật tươi. Một cách giản dị để nói: hôm nay là ngày đặc biệt vì có bạn.',
    occasion: 'Sinh nhật của bạn bè, người thân hoặc một người bạn muốn làm họ bất ngờ.'
  },
  thanks: {
    title: 'Điều Dịu Dàng', category: 'THIỆP CẢM ƠN', image: '/assets/thiep-cam-on.jpg',
    alt: 'Thiệp Điều Dịu Dàng màu kem với hoa khô và dấu sáp',
    description: 'Hoa khô và dấu sáp nhỏ giữ lại cảm giác tinh tế, yên bình. Dành cho một lời cảm ơn chân thành mà bạn muốn người nhận có thể cất giữ.',
    occasion: 'Lời cảm ơn dành cho thầy cô, bạn bè, đồng nghiệp hoặc gia đình.'
  },
  love: {
    title: 'Chỉ Vì Thương', category: 'THIỆP YÊU THƯƠNG', image: '/assets/thiep-tinh-yeu.jpg',
    alt: 'Thiệp Chỉ Vì Thương màu xanh lá với trái tim giấy',
    description: 'Một tấm thiệp dành cho những lời thương không cần chờ dịp. Chỉ cần bạn nghĩ đến ai đó, đó đã là một lý do đủ đẹp để gửi đi.',
    occasion: 'Người yêu, bạn thân, gia đình hoặc chính bạn.'
  }
};

const dialog = document.querySelector('#product-dialog');
const dialogClose = document.querySelector('#dialog-close');
let lastFocusedElement;
document.querySelectorAll('[data-product]').forEach((button) => {
  button.addEventListener('click', () => {
    const detail = productDetails[button.dataset.product];
    lastFocusedElement = button;
    document.querySelector('#dialog-image').src = detail.image;
    document.querySelector('#dialog-image').alt = detail.alt;
    document.querySelector('#dialog-category').textContent = detail.category;
    document.querySelector('#dialog-title').textContent = detail.title;
    document.querySelector('#dialog-description').textContent = detail.description;
    document.querySelector('#dialog-occasion').textContent = detail.occasion;
    dialog.showModal();
    document.body.classList.add('dialog-open');
    dialogClose.focus();
  });
});
dialogClose.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  lastFocusedElement?.focus();
});
document.querySelector('#dialog-action').addEventListener('click', () => dialog.close());

const wishInput = document.querySelector('#wish-input');
const wishPreview = document.querySelector('#wish-preview');
const wishCount = document.querySelector('#wish-count');
const copyButton = document.querySelector('#copy-wish');
const copyStatus = document.querySelector('#copy-status');
const defaultWish = wishPreview.textContent;
wishInput.addEventListener('input', () => {
  wishPreview.textContent = wishInput.value.trim() || defaultWish;
  wishCount.textContent = String(wishInput.value.length);
  copyStatus.textContent = '';
});

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const helper = document.createElement('textarea');
  helper.value = text;
  helper.style.position = 'fixed';
  helper.style.opacity = '0';
  document.body.appendChild(helper);
  helper.select();
  const copied = document.execCommand('copy');
  helper.remove();
  if (!copied) throw new Error('Copy failed');
}

copyButton.addEventListener('click', async () => {
  const text = wishInput.value.trim();
  if (!text) {
    wishInput.focus();
    copyStatus.textContent = 'Hãy viết lời chúc của bạn trước nhé.';
    return;
  }
  try {
    await copyText(text);
    copyStatus.textContent = 'Đã sao chép lời chúc của bạn ♡';
  } catch {
    copyStatus.textContent = 'Chưa sao chép được. Bạn có thể chọn và sao chép trực tiếp lời chúc.';
  }
});

document.querySelector('#year').textContent = new Date().getFullYear();

function safeImageUrl(value) {
  if (typeof value !== 'string') return null;
  const url = value.trim();
  if (/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(url)) return url;
  if (/^\/assets\/[\w./-]+$/i.test(url)) return url;
  try {
    const parsed = new URL(url);
    return ['https:', 'http:'].includes(parsed.protocol) ? parsed.href : null;
  } catch { return null; }
}

function safeContactUrl(value, type) {
  if (typeof value !== 'string') return null;
  const clean = value.trim();
  if (!clean) return null;
  if (type === 'phone') return /^\+?[\d\s().-]{7,20}$/.test(clean) ? `tel:${clean.replace(/[^\d+]/g, '')}` : null;
  if (type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) ? `mailto:${clean}` : null;
  try {
    const url = new URL(clean);
    return url.protocol === 'https:' ? url.href : null;
  } catch { return null; }
}

function applySiteConfig(config) {
  if (!config || typeof config !== 'object') return;
  const brandName = typeof config.brandName === 'string' ? config.brandName.trim().slice(0, 60) : '';
  const tagline = typeof config.brandTagline === 'string' ? config.brandTagline.trim().slice(0, 80) : '';
  if (brandName) {
    document.querySelectorAll('.brand > span:last-child').forEach((element) => { element.firstChild.nodeValue = brandName; });
    document.querySelector('#footer-brand').textContent = brandName;
    document.title = `${brandName} — Thiệp handmade gửi lời thương`;
    document.querySelector('meta[property="og:title"]').content = document.title;
  }
  if (tagline) document.querySelectorAll('.brand small').forEach((element) => { element.textContent = tagline; });
  const heroUrl = safeImageUrl(config.heroImage);
  if (heroUrl) document.querySelector('.hero__image-wrap img').src = heroUrl;
  for (const key of ['birthday', 'thanks', 'love']) {
    const custom = config.products?.[key];
    if (!custom || typeof custom !== 'object') continue;
    const element = document.querySelector(`.product[data-category="${key}"]`);
    if (typeof custom.name === 'string' && custom.name.trim()) {
      const name = custom.name.trim().slice(0, 80);
      element.querySelector('h3').textContent = name;
      element.querySelector('.product__image-button').setAttribute('aria-label', `Xem chi tiết thiệp ${name}`);
      productDetails[key].title = name;
    }
    if (typeof custom.description === 'string' && custom.description.trim()) {
      const description = custom.description.trim().slice(0, 250);
      element.querySelector('.product__description').textContent = description;
      productDetails[key].description = description;
    }
    const imageUrl = safeImageUrl(custom.image);
    if (imageUrl) {
      element.querySelector('img').src = imageUrl;
      productDetails[key].image = imageUrl;
    }
  }
  const contact = config.contact || {};
  const methods = [
    ['Zalo', safeContactUrl(contact.zaloUrl, 'url')],
    ['Instagram', safeContactUrl(contact.instagramUrl, 'url')],
    ['Điện thoại', safeContactUrl(contact.phone, 'phone')],
    ['Email', safeContactUrl(contact.email, 'email')]
  ].filter(([, url]) => url);
  const container = document.querySelector('#contact-methods');
  container.replaceChildren();
  if (methods.length) {
    methods.forEach(([label, url]) => {
      const link = document.createElement('a');
      link.href = url;
      link.textContent = label;
      if (url.startsWith('https:')) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      container.appendChild(link);
    });
    container.hidden = false;
    const primary = document.querySelector('#contact-link');
    primary.href = methods[0][1];
    primary.hidden = false;
    if (primary.href.startsWith('https:')) { primary.target = '_blank'; primary.rel = 'noopener noreferrer'; }
  }
}

async function loadSiteConfig() {
  try {
    const response = await fetch('/site-config.json', { cache: 'no-store' });
    if (!response.ok) return;
    let config = await response.json();
    if (new URLSearchParams(location.search).get('preview') === '1') {
      const draft = localStorage.getItem('card-site-draft');
      if (draft) config = JSON.parse(draft);
    }
    applySiteConfig(config);
  } catch (error) {
    console.warn('Không tải được cấu hình trang.', error);
  }
}
loadSiteConfig();
