import { randomUUID } from 'node:crypto';
import { validSession } from '../lib/settings-auth.mjs';

const BUCKET = 'littlewish-images';
const IMAGE_FIELDS = [['heroImage'], ['products', 'birthday', 'image'], ['products', 'thanks', 'image'], ['products', 'love', 'image']];
const PRODUCT_KEYS = ['birthday', 'thanks', 'love'];
const MAX_BODY_BYTES = 4 * 1024 * 1024;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

function connection() {
  const rawUrl = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!rawUrl || !key) return null;
  const url = new URL(rawUrl);
  if (url.protocol !== 'https:') throw new Error('Invalid Supabase URL');
  const headers = { apikey: key };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;
  return { url: url.origin, headers };
}

async function supabaseRequest(db, path, options = {}) {
  const response = await fetch(`${db.url}${path}`, {
    ...options,
    headers: { ...db.headers, ...options.headers },
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Supabase request failed (${response.status})`);
  return response;
}

function text(value, limit) {
  if (typeof value !== 'string' || value.length > limit) throw new Error('Nội dung không hợp lệ.');
  return value.trim();
}

function image(value) {
  const source = text(value, MAX_BODY_BYTES);
  if (!source || source.startsWith('/assets/') && !source.includes('..')) return source;
  if (/^https:\/\/[^\s]+$/i.test(source)) return source;
  if (/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(source)) return source;
  throw new Error('Đường dẫn ảnh không hợp lệ.');
}

function link(value) {
  const url = text(value, 500);
  if (!url) return url;
  if (!/^https:\/\/[^\s]+$/i.test(url)) throw new Error('Đường dẫn liên hệ phải bắt đầu bằng https://');
  return url;
}

function normalizeConfig(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Nội dung không hợp lệ.');
  const products = {};
  for (const key of PRODUCT_KEYS) {
    const product = value.products?.[key];
    if (!product || typeof product !== 'object') throw new Error('Thiếu thông tin mẫu thiệp.');
    products[key] = {
      name: text(product.name, 80),
      description: text(product.description, 250),
      nameEn: text(product.nameEn, 80),
      descriptionEn: text(product.descriptionEn, 250),
      image: image(product.image),
    };
  }
  return {
    brandName: text(value.brandName, 60),
    brandTagline: text(value.brandTagline, 80),
    language: value.language === 'en' ? 'en' : 'vi',
    contact: {
      zaloUrl: link(value.contact?.zaloUrl),
      instagramUrl: link(value.contact?.instagramUrl),
      phone: text(value.contact?.phone, 40),
      email: text(value.contact?.email, 120),
    },
    heroImage: image(value.heroImage),
    products,
  };
}

async function readBody(request) {
  if (request.body && typeof request.body === 'object' && !Buffer.isBuffer(request.body)) {
    if (Buffer.byteLength(JSON.stringify(request.body)) > MAX_BODY_BYTES) throw new Error('Nội dung quá lớn.');
    return request.body;
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new Error('Nội dung quá lớn.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

async function uploadImages(db, config) {
  for (const field of IMAGE_FIELDS) {
    const parent = field.slice(0, -1).reduce((value, key) => value[key], config);
    const key = field.at(-1);
    const source = parent[key];
    if (!source.startsWith('data:image/')) continue;
    const match = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(source);
    const bytes = Buffer.from(match[2], 'base64');
    if (!bytes.length || bytes.length > MAX_IMAGE_BYTES) throw new Error('Ảnh quá lớn. Vui lòng chọn ảnh nhỏ hơn.');
    const extension = match[1] === 'jpeg' ? 'jpg' : match[1];
    const pathname = `${field.join('-')}/${randomUUID()}.${extension}`;
    await supabaseRequest(db, `/storage/v1/object/${BUCKET}/${pathname}`, {
      method: 'POST',
      headers: { 'Content-Type': `image/${match[1]}`, 'Cache-Control': 'max-age=31536000' },
      body: bytes,
    });
    parent[key] = `${db.url}/storage/v1/object/public/${BUCKET}/${pathname}`;
  }
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!['GET', 'PUT'].includes(request.method)) {
    response.setHeader('Allow', 'GET, PUT');
    return response.status(405).json({ error: 'Phương thức không được hỗ trợ.' });
  }
  if (request.method === 'PUT' && !validSession(request, process.env.ADMIN_SESSION_SECRET)) {
    return response.status(401).json({ error: 'Phiên đăng nhập đã hết hạn. Vui lòng nhập mã lại.' });
  }
  let db;
  try { db = connection(); }
  catch { return response.status(503).json({ error: 'Kết nối Supabase chưa hợp lệ.' }); }
  if (!db) return response.status(503).json({ error: 'Supabase chưa được kết nối.' });

  if (request.method === 'GET') {
    try {
      const result = await supabaseRequest(db, '/rest/v1/site_content?id=eq.main&select=config');
      const rows = await result.json();
      return rows[0]?.config
        ? response.status(200).json(rows[0].config)
        : response.status(404).json({ error: 'Chưa có nội dung đã xuất bản.' });
    } catch (error) {
      console.error('Supabase read failed:', error.message);
      return response.status(502).json({ error: 'Không tải được nội dung từ Supabase.' });
    }
  }

  if (!String(request.headers['content-type'] || '').startsWith('application/json')) {
    return response.status(415).json({ error: 'Dữ liệu gửi lên không hợp lệ.' });
  }
  let config;
  try { config = normalizeConfig(await readBody(request)); }
  catch (error) { return response.status(400).json({ error: error.message || 'Nội dung không hợp lệ.' }); }
  try {
    await uploadImages(db, config);
    const result = await supabaseRequest(db, '/rest/v1/site_content?on_conflict=id', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify([{ id: 'main', config, updated_at: new Date().toISOString() }]),
    });
    const rows = await result.json();
    return response.status(200).json(rows[0]?.config || config);
  } catch (error) {
    console.error('Supabase publish failed:', error.message);
    return response.status(502).json({ error: 'Chưa đăng được thay đổi. Vui lòng thử lại.' });
  }
}
