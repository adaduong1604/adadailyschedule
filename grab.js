// Đọc tên, giá, ảnh của sản phẩm ngay trên trang đang mở (dùng chung cho nút Lưu và app desktop)
function grabProduct() {
  const meta = k => document.querySelector(`meta[property="${k}"],meta[name="${k}"],meta[itemprop="${k}"]`)?.content || '';
  const num = v => { const s = String(v ?? '').trim(); return /^\d+(\.\d{1,2})?$/.test(s) ? Number(s) : Number(s.replace(/\D/g, '')) || 0; };
  let name = '', price = 0, image = '', cur = '', low = 0, high = 0;
  const walk = o => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) return o.forEach(walk);
    if ([].concat(o['@type']).some(t => t === 'Product' || t === 'ProductGroup')) {
      name ||= o.name || '';
      const im = [].concat(o.image || [])[0]; image ||= (typeof im === 'string' ? im : im?.url) || '';
      for (const f of [].concat(o.offers || o.hasVariant?.[0]?.offers || [])) {
        const n = num(f.price ?? f.lowPrice ?? f.priceSpecification?.price), top = num(f.highPrice) || n;
        price ||= n; cur ||= f.priceCurrency || '';
        if (n) { low = low ? Math.min(low, n) : n; high = Math.max(high, top); }
      }
    }
    if (o['@graph']) walk(o['@graph']);
  };
  document.querySelectorAll('script[type="application/ld+json"]').forEach(s => { try { walk(JSON.parse(s.textContent)); } catch {} });
  price ||= num(meta('product:price:amount') || meta('og:price:amount') || meta('price'));
  cur ||= meta('product:price:currency') || meta('og:price:currency') || meta('priceCurrency');
  // Phân loại đang được chọn trên trang
  const picked = [];
  for (const el of document.querySelectorAll('button,[role="radio"],[role="option"],label,li')) {
    const on = ['aria-checked', 'aria-pressed', 'aria-selected'].some(a => el.getAttribute(a) === 'true')
      || /(^|[\s_-])(selected|checked)($|[\s_-])/i.test(el.getAttribute('class') || '') || el.control?.checked;
    const text = (el.textContent.trim() || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ');
    if (on && text && text.length <= 40 && !/[₫đ]\s?\d|\d\s?[₫đ]/.test(text) && el.getClientRects().length && !picked.includes(text)) picked.push(text);
  }
  document.querySelectorAll('select').forEach(s => { const o = s.selectedOptions[0]; if (s.selectedIndex > 0 && o && s.getClientRects().length) picked.push(o.textContent.trim().slice(0, 40)); });
  // Giá đang hiện to nhất trên trang (đổi theo phân loại), bỏ giá gạch ngang
  const re = /(?:[₫đ]\s?(\d{1,3}(?:[.,]\d{3})+))|(?:(\d{1,3}(?:[.,]\d{3})+)\s?(?:₫|đ|VND|VNĐ))/i;
  const isRange = t => /\d[.,]\d{3}\s?[₫đ]?\s?[-–~]\s?[₫đ]?\s?\d{1,3}[.,]\d{3}/.test(t);
  let best = 0, shown = 0, shownEl = null;
  for (const el of document.body.querySelectorAll('*')) {
    const text = el.textContent.trim();
    if (text.length > 40) continue;
    const m = text.match(re); if (!m) continue;
    let struck = false;
    for (let e = el; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).textDecorationLine.includes('line-through')) struck = true;
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (!struck && el.getClientRects().length && size > best) { best = size; shown = num(m[1] || m[2]); shownEl = el; }
  }
  let range = false;
  const around = shownEl ? [shownEl, shownEl.parentElement].map(e => e.textContent.trim()).filter(t => t.length < 60) : [];
  const preferShown = picked.length || !price || low !== high || /shopee|lazada|tiktok/.test(location.hostname);
  if (shown && preferShown) { price = shown; cur = 'VND'; range = around.some(isRange); if (range) price = 0; }
  name ||= meta('og:title') || document.querySelector('h1')?.textContent || document.title;
  image ||= meta('og:image');
  try { image = image ? new URL(image, location.href).href : ''; } catch { image = ''; }
  return { url: location.href, name: String(name).replace(/\s+/g, ' ').trim().slice(0, 200), price, image, cur: cur || 'VND', variant: picked.slice(0, 4), range };
}

module.exports = grabProduct;
