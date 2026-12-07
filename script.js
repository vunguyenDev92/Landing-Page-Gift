const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let uiLanguage = 'vi';
const wishLanguageKey = 'card-site-wish-language-switch';
const menuLabel = (open) => uiLanguage === 'en' ? (open ? 'Close menu' : 'Open menu') : (open ? 'Đóng menu' : 'Mở menu');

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
const languageToggle = document.querySelector('#language-toggle');
const navLinks = document.querySelector('.nav__links');
const heroImage = document.querySelector('[data-parallax] img');
let scrollTicking = false;

function updateLanguageToggle() {
  const switchToVietnamese = uiLanguage === 'en';
  languageToggle.textContent = switchToVietnamese ? 'VI' : 'EN';
  const label = switchToVietnamese ? 'Chuyển sang tiếng Việt' : 'Switch to English';
  languageToggle.setAttribute('aria-label', label);
  languageToggle.title = label;
}

languageToggle.addEventListener('click', () => {
  try { sessionStorage.setItem(wishLanguageKey, wishInput.value); } catch { /* The language switch still works without storage. */ }
  const url = new URL(window.location.href);
  url.searchParams.set('lang', uiLanguage === 'en' ? 'vi' : 'en');
  window.location.assign(url.href);
});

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
  menuToggle.setAttribute('aria-label', menuLabel(false));
}

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  navLinks.classList.toggle('is-open', !isOpen);
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', menuLabel(!isOpen));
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
let wishCount = document.querySelector('#wish-count');
const copyButton = document.querySelector('#copy-wish');
const copyStatus = document.querySelector('#copy-status');
let defaultWish = wishPreview.textContent;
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
    copyStatus.textContent = uiLanguage === 'en' ? 'Write your message first.' : 'Hãy viết lời chúc của bạn trước nhé.';
    return;
  }
  try {
    await copyText(text);
    copyStatus.textContent = uiLanguage === 'en' ? 'Your message has been copied ♡' : 'Đã sao chép lời chúc của bạn ♡';
  } catch {
    copyStatus.textContent = uiLanguage === 'en' ? 'Could not copy. Please select and copy your message directly.' : 'Chưa sao chép được. Bạn có thể chọn và sao chép trực tiếp lời chúc.';
  }
});

const instagramLink = document.querySelector('#instagram-link');
const shareStatus = document.querySelector('#share-status');
document.querySelector('#copy-instagram').addEventListener('click', async () => {
  try {
    await copyText(instagramLink.href);
    shareStatus.textContent = uiLanguage === 'en' ? 'Instagram link copied ♡' : 'Đã sao chép liên kết Instagram ♡';
  } catch {
    shareStatus.textContent = uiLanguage === 'en' ? 'Could not copy. Open Instagram and copy the link there.' : 'Chưa sao chép được. Bạn có thể mở Instagram rồi sao chép liên kết tại đó.';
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

function applyEnglish() {
  const html = {
    '.announcement': '<span class="announcement__flower" aria-hidden="true">✳</span> Every card is a little piece of love made by hand <span class="announcement__flower" aria-hidden="true">✳</span>',
    '.hero .eyebrow': '<span class="eyebrow__line"></span> HANDMADE GREETING CARDS <span class="eyebrow__line"></span>',
    '#hero-title': 'Handmade cards<br />for words<br /><em>of your own.</em>',
    '.hero__note': '<span class="hero__note-icon" aria-hidden="true">♡</span><span>Send a little card.<br /><strong>Keep a lovely memory.</strong></span>',
    '.hero__caption': '<span class="hero__caption-line"></span> A heartfelt little gesture',
    '.section-heading h2': 'Choose a card for the moment,<br /><em>then make it yours.</em>',
    '.story__quote': '“Some things are<br />more beautiful<br /><em>written down.</em>”',
    '#story-title': 'We make each card<br /><em>one at a time.</em>',
    '#process-title': 'How does a card<br /><em>come together?</em>',
    '#wish-title': 'Write your message<br /><em>in your own words.</em>',
    '#share-title': 'See more cards<br /><em>on Instagram.</em>',
    '.wish__prompt': '<span aria-hidden="true">✳</span><p>You do not need perfect words.<br /><strong>Just words that are yours.</strong></p>',
    '#wish-hint': 'Up to 180 characters <span id="wish-count">0</span>/180',
    '#closing-title': 'Found a card you like?<br /><em>Send us a message.</em>'
  };
  const text = {
    '.skip-link': 'Skip to content',
    '.nav__links a[href="#bo-suu-tap"]': 'Collection',
    '.nav__links a[href="#cau-chuyen"]': 'Our story',
    '.nav__links a[href="#cach-lam"]': 'How it is made',
    '.nav__links a[href="/settings"]': 'Settings',
    '.nav__cta': 'Write a message',
    '.hero__copy > p': 'Choose a card for a birthday, a thank you or an ordinary day. To order, send us a message on Instagram.',
    '.hero__actions .button': 'See the cards',
    '.hero__actions .text-link': 'Read our story',
    '.scroll-cue > span:first-child': 'SCROLL TO EXPLORE',
    '.section-heading .kicker': 'THE CARDS',
    '.section-heading > p': 'Birthday, thank you or an ordinary day — choose a card you like and add your own message.',
    '[data-filter="all"]': 'All 03',
    '[data-filter="birthday"]': 'Birthday',
    '[data-filter="thanks"]': 'Thank you',
    '[data-filter="love"]': 'With love',
    '.product[data-category="birthday"] .product__badge': 'BIRTHDAY',
    '.product[data-category="thanks"] .product__badge': 'THANK YOU',
    '.product[data-category="love"] .product__badge': 'WITH LOVE',
    '.product[data-category="birthday"] .product__info p': '01 / A HAPPY DAY',
    '.product[data-category="thanks"] .product__info p': '02 / A LITTLE GRATITUDE',
    '.product[data-category="love"] .product__info p': '03 / A LOVING NOTE',
    '.collection__footnote': 'Photos and card names are examples. Replace them with your own products.',
    '.story__copy .kicker': 'THE STORY OF LITTLEWISH CARDS',
    '.story__copy > p:nth-of-type(2)': 'A handmade card need not be as perfect as a printed one. A slightly uneven cut, a flower placed by hand, the texture of paper — those details make it feel made for one person.',
    '.story__copy > p:nth-of-type(3)': 'We believe words stay with us longer when we can hold them. So each design begins with a simple question: “How will the person receiving it smile?”',
    '.story__copy .text-link': 'See how a card comes to life',
    '.process__head .kicker': 'HOW WE MAKE THE CARDS',
    '.process__grid article:nth-child(1) h3': 'Choose the paper',
    '.process__grid article:nth-child(1) p': 'Warm, textured paper makes every touch feel a little more personal.',
    '.process__grid article:nth-child(2) h3': 'Place every detail',
    '.process__grid article:nth-child(2) p': 'Flowers, leaves, folds and colors come together with care.',
    '.process__grid article:nth-child(3) h3': 'Add your words',
    '.process__grid article:nth-child(3) p': 'The most meaningful part is what only you can say.',
    '.wish__copy .kicker': 'WRITE A MESSAGE',
    '.wish__copy > p:not(.kicker)': 'Write a few lines for someone on your mind. Your words will appear on the card, ready to copy and share.',
    '.wish__card-top': 'for someone special',
    '.wish__card-bottom': 'with all my love ♡',
    '.wish__form label': 'Your message',
    '#copy-wish': 'Copy your message',
    '.share__copy .kicker': 'FOLLOW & SHARE',
    '.share__copy > p:not(.kicker):not(.share__status)': 'Visit us on Instagram to see more cards, save ideas and message us about a card made just for you.',
    '#instagram-link': 'View Instagram',
    '#copy-instagram': 'Copy Instagram link',
    '.share__card-label': 'SCAN TO VISIT',
    '.share__card-note': 'Or tap View Instagram',
    '.closing__inner > p': 'NEED A CARD?',
    '#contact-link': 'Ask about a card',
    '.closing__actions a[href="#bo-suu-tap"]': 'Explore the collection',
    '.footer__top > p': 'Words of love, kept on paper.\nA sample showcase for handmade greeting cards.',
    '.footer__back': 'Back to top',
    '.footer__settings': 'Content settings',
    '.footer__bottom > span:last-child': 'Made with care ♡',
    '.dialog-detail > span': 'Suggested for',
    '#dialog-action': 'Write a message'
  };
  Object.entries(html).forEach(([selector, value]) => { const element = document.querySelector(selector); if (element) element.innerHTML = value; });
  Object.entries(text).forEach(([selector, value]) => { const element = document.querySelector(selector); if (element) element.textContent = value; });
  document.querySelectorAll('.ribbon__track span').forEach((element, index) => {
    element.textContent = ['MADE BY HAND', 'SENT WITH LOVE', 'MEMORIES TO KEEP'][index % 3];
  });
  document.querySelectorAll('.product__view').forEach((element) => { element.textContent = 'View card'; });
  document.querySelector('#wish-input').placeholder = 'Write something you would like to say...';
  defaultWish = 'May your days be gentle, and may you always know how loved you are.';
  if (!wishInput.value.trim()) wishPreview.textContent = defaultWish;
  wishCount = document.querySelector('#wish-count');
  wishCount.textContent = String(wishInput.value.length);
  document.querySelector('.menu-toggle').setAttribute('aria-label', menuLabel(false));
  document.querySelector('.filters').setAttribute('aria-label', 'Filter cards by occasion');
  document.querySelector('.nav').setAttribute('aria-label', 'Main navigation');
  document.querySelector('#dialog-close').setAttribute('aria-label', 'Close card details');
  document.querySelector('.hero__image-wrap img').alt = 'Handmade greeting cards with dried flowers and ribbon on warm linen';
  document.querySelector('.brand').setAttribute('aria-label', 'Back to top');
  document.documentElement.lang = 'en';
  document.querySelector('meta[name="description"]').content = 'Discover thoughtful handmade greeting cards for the words you want someone to keep.';
  document.querySelector('meta[property="og:description"]').content = 'A little card, a lot of love.';
  Object.assign(productDetails.birthday, { title: 'A Happy Day', category: 'BIRTHDAY CARD', description: 'A warm terracotta card with layered paper blooms to brighten someone’s birthday.', occasion: 'Birthdays for friends, family or someone you want to surprise.', alt: 'Terracotta birthday card with handmade paper flowers' });
  Object.assign(productDetails.thanks, { title: 'A Gentle Thank You', category: 'THANK YOU CARD', description: 'Pressed flowers and a little wax seal make a quiet, heartfelt thank you.', occasion: 'Thanking teachers, friends, colleagues or family.', alt: 'Cream thank you card with dried flowers and a wax seal' });
  Object.assign(productDetails.love, { title: 'Just Because', category: 'WITH LOVE CARD', description: 'A card for love that needs no special occasion. Thinking of someone is reason enough.', occasion: 'A partner, dear friend, family member or yourself.', alt: 'Forest green card with a handmade paper heart' });
}

function applySiteConfig(config) {
  if (!config || typeof config !== 'object') return;
  const requestedLanguage = new URLSearchParams(location.search).get('lang');
  uiLanguage = ['vi', 'en'].includes(requestedLanguage) ? requestedLanguage : (config.language === 'en' ? 'en' : 'vi');
  if (uiLanguage === 'en') applyEnglish();
  updateLanguageToggle();
  const brandName = typeof config.brandName === 'string' ? config.brandName.trim().slice(0, 60) : '';
  const tagline = typeof config.brandTagline === 'string' ? config.brandTagline.trim().slice(0, 80) : '';
  if (brandName) {
    document.querySelectorAll('.brand > span:last-child').forEach((element) => { element.firstChild.nodeValue = brandName; });
    document.querySelector('#footer-brand').textContent = brandName;
    document.title = `${brandName} — ${uiLanguage === 'en' ? 'Handmade greeting cards' : 'Thiệp handmade gửi lời thương'}`;
    document.querySelector('meta[property="og:title"]').content = document.title;
    document.querySelector('.story__copy .kicker').textContent = uiLanguage === 'en' ? `THE STORY OF ${brandName.toUpperCase()}` : `CÂU CHUYỆN CỦA ${brandName.toUpperCase()}`;
  }
  if (tagline) document.querySelectorAll('.brand small').forEach((element) => { element.textContent = tagline; });
  const heroUrl = safeImageUrl(config.heroImage);
  if (heroUrl) document.querySelector('.hero__image-wrap img').src = heroUrl;
  for (const key of ['birthday', 'thanks', 'love']) {
    const custom = config.products?.[key];
    if (!custom || typeof custom !== 'object') continue;
    const element = document.querySelector(`.product[data-category="${key}"]`);
    const selectedName = uiLanguage === 'en' ? (custom.nameEn || custom.name) : custom.name;
    const selectedDescription = uiLanguage === 'en' ? (custom.descriptionEn || custom.description) : custom.description;
    if (typeof selectedName === 'string' && selectedName.trim()) {
      const name = selectedName.trim().slice(0, 80);
      element.querySelector('h3').textContent = name;
      element.querySelector('.product__image-button').setAttribute('aria-label', uiLanguage === 'en' ? `View ${name} card details` : `Xem chi tiết thiệp ${name}`);
      productDetails[key].title = name;
    }
    if (typeof selectedDescription === 'string' && selectedDescription.trim()) {
      const description = selectedDescription.trim().slice(0, 250);
      element.querySelector('.product__description').textContent = description;
      productDetails[key].description = description;
    }
    const imageUrl = safeImageUrl(custom.image);
    if (imageUrl) {
      element.querySelector('img').src = imageUrl;
      if (uiLanguage === 'en') element.querySelector('img').alt = `${productDetails[key].title} handmade greeting card`;
      productDetails[key].image = imageUrl;
    }
  }
  const contact = config.contact || {};
  const instagramUrl = safeContactUrl(contact.instagramUrl, 'url');
  if (instagramUrl) {
    instagramLink.href = instagramUrl;
    const profile = new URL(instagramUrl);
    const handle = profile.hostname.endsWith('instagram.com') ? profile.pathname.split('/').filter(Boolean)[0] : '';
    if (handle) document.querySelector('#instagram-handle').textContent = `@${handle}`;
    const qrMatches = ['instagram.com', 'www.instagram.com'].includes(profile.hostname) && handle?.toLowerCase() === 'littlewish_cards';
    document.querySelector('.share__qr-frame').hidden = !qrMatches;
    document.querySelector('.share__card-label').textContent = qrMatches
      ? (uiLanguage === 'en' ? 'SCAN TO VISIT' : 'QUÉT MÃ ĐỂ GHÉ THĂM')
      : (uiLanguage === 'en' ? 'FIND US ON INSTAGRAM' : 'TÌM TỤI MÌNH TRÊN INSTAGRAM');
  }
  const methods = [
    ['Zalo', safeContactUrl(contact.zaloUrl, 'url')],
    ['Instagram', instagramUrl],
    [uiLanguage === 'en' ? 'Phone' : 'Điện thoại', safeContactUrl(contact.phone, 'phone')],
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
    let response = await fetch('/api/content', { cache: 'no-store' });
    if (!response.ok) response = await fetch('/site-config.json', { cache: 'no-store' });
    if (!response.ok) { applySiteConfig({}); return; }
    let config = await response.json();
    if (new URLSearchParams(location.search).get('preview') === '1') {
      const draft = localStorage.getItem('card-site-draft');
      if (draft) config = JSON.parse(draft);
    }
    applySiteConfig(config);
  } catch (error) {
    console.warn('Không tải được cấu hình trang.', error);
    applySiteConfig({});
  }
}
loadSiteConfig().then(() => {
  try {
    const savedWish = sessionStorage.getItem(wishLanguageKey);
    if (savedWish !== null) {
      wishInput.value = savedWish;
      wishInput.dispatchEvent(new Event('input'));
      sessionStorage.removeItem(wishLanguageKey);
    }
  } catch { /* Storage may be unavailable in private browsing. */ }
});
