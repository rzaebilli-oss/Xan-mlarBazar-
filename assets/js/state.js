/* ============================================================
   State, storage and small helpers — Xanımlar Bazarı
   ============================================================ */
const MAXM = 30;

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { toast('Yaddaş doludur, daha az/kiçik şəkil seçin'); return false } };
const uid = () => Math.random().toString(36).slice(2, 10);

const CATS = ['Geyim','Ayaqqabı','Çanta və aksesuar','Kosmetika','Elektronika','Ev və məişət','Mebel','Uşaq məhsulları','Qida','Avtomobil','İdman','Kitab və hobbi','Əl işi','Digər'];
const SIZES = ['XS','S','M','L','XL','XXL','3XL'];
const REGIONS = ['Bakı','Sumqayıt','Gəncə','Mingəçevir','Şəki','Lənkəran','Naxçıvan','Quba','Qəbələ','Şirvan','Şamaxı','Xaçmaz','Zaqatala','Digər'];
const STAT = ['Yeni', 'Əlaqə saxlanıldı', 'Ödəniş alındı', 'Ləğv edildi'];

let users = load('xb_users', []), products = load('xb_products', []), orders = load('xb_orders', []),
    cart = load('xb_cart', []), me = load('xb_me', null), tabS = 'products', editing = null, tmpMedia = [];
cart = cart.map(x => typeof x === 'string' ? { pid: x } : x);

let catF = '', reviews = load('xb_reviews', []), notifs = load('xb_notifs', []);
let drawerOpen = false;

const rating = sid => { const r = reviews.filter(x => x.sellerId === sid); return { n: r.length, avg: r.length ? r.reduce((a, x) => a + x.star, 0) / r.length : 0 } };
const stars = n => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));
const revList = a => a.length
  ? a.map(r => `<div class="review"><div class="review-head"><span class="stars">${stars(r.star)}</span><b>${esc(r.ad)}</b><span class="review-date">${r.tarix}</span></div><p>${esc(r.metn)}</p></div>`).join('')
  : '<p class="muted">Hələ rəy yoxdur.</p>';
const optTxt = o => { const a = [o.olcu && 'Ölçü: ' + o.olcu, o.renk && 'Rəng: ' + o.renk].filter(Boolean); return a.length ? `<span class="opt-note">${esc(a.join(' · '))}</span>` : '' };
const pick = () => ({ olcu: (document.querySelector('input[name=olcu]:checked') || {}).value, renk: (document.querySelector('input[name=renk]:checked') || {}).value });
const cur = () => users.find(u => u.id === me);
const money = n => (+n).toFixed(2) + ' ₼';

function persist() { save('xb_users', users); save('xb_products', products); save('xb_orders', orders); save('xb_cart', cart); save('xb_reviews', reviews); save('xb_me', me) }

/* Editorial imagery — real-world light, earth tones, no text or logos */
const IMG = {
  hero: 'assets/img/hero.jpg',
  about: 'assets/img/about.jpg'
};
