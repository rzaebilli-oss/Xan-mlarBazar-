/* ============================================================
   Actions — auth, catalogue, cart, orders, seller tools
   ============================================================ */

/* ---------- Auth ---------- */
function register(e) {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  if (users.some(u => u.email === f.email.toLowerCase())) return toast('Bu email artıq qeydiyyatdadır');
  const u = { id: uid(), ad: f.ad, soyad: f.soyad, tel: f.tel, tel2: f.tel2 || '', unvan: f.unvan, email: f.email.toLowerCase(), sifre: f.sifre, satici: false, kart: '' };
  users.push(u); me = u.id; persist(); toast('Xoş gəldiniz!'); location.hash = '#/';
}

function saveProfile(e) {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target)), u = cur();
  if (f.cari !== u.sifre) return toast('Cari şifrə səhvdir');
  const em = f.email.toLowerCase();
  if (users.some(x => x.id !== u.id && x.email === em)) return toast('Bu email artıq istifadə olunur');
  Object.assign(u, { ad: f.ad, soyad: f.soyad, tel: f.tel, tel2: f.tel2 || '', unvan: f.unvan, email: em });
  if (f.yeni) u.sifre = f.yeni;
  persist(); toast('Məlumatlar yeniləndi'); render();
}

function login(e) {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const u = users.find(x => x.email === f.email.toLowerCase() && x.sifre === f.sifre);
  if (!u) return toast('Email və ya şifrə səhvdir');
  me = u.id; persist(); location.hash = '#/';
}

function becomeSeller(e) {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target)), u = cur(), k = (f.kart || '').replace(/\s/g, '');
  if (f.email.toLowerCase() !== u.email || f.sifre !== u.sifre) return toast('Email və ya şifrə uyğun gəlmir');
  if (!/^\d{16}$/.test(k)) return toast('Kart nömrəsi 16 rəqəm olmalıdır');
  u.satici = true; u.kart = k; persist(); toast('Artıq satıcısınız!'); location.hash = '#/seller';
}

function logout() { me = null; persist(); location.hash = '#/'; render() }

function need() { if (!cur()) { location.hash = '#/login'; toast('Əvvəlcə daxil olun'); return false } return true }

/* ---------- Catalogue ---------- */
function quick(id, now) {
  const p = products.find(x => x.id === id);
  if ((p.olcu && p.olcu.length) || (p.renk && p.renk.length)) { toast('Ölçü/rəng seçmək üçün məhsul səhifəsi açılır'); location.hash = '#/product/' + id; return }
  now ? buy(id, {}) : addCart(id, {});
}

function addReview(e, sid) {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target)), u = cur();
  const d = { star: +f.star, metn: f.metn, ad: u.ad + ' ' + u.soyad.charAt(0) + '.', tarix: new Date().toLocaleDateString('az') };
  const old = reviews.find(r => r.sellerId === sid && r.userId === me);
  old ? Object.assign(old, d) : reviews.push({ id: uid(), sellerId: sid, userId: me, ...d });
  persist(); toast('Rəyiniz əlavə olundu'); render();
}

function setCat(c) { catF = c; render() }

function geyimBox() { const k = $('#kat'), g = $('#gb'); if (k && g) g.style.display = k.value === 'Geyim' ? 'block' : 'none' }

function viewIt(p) {
  try {
    const k = 'xb_v_' + p.id;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, 1);
    p.baxis = (p.baxis || 0) + 1;
    save('xb_products', products);
  } catch { }
}

function like(id) {
  if (!need()) return;
  const p = products.find(x => x.id === id); p.beyeni = p.beyeni || [];
  const i = p.beyeni.indexOf(me); i < 0 ? p.beyeni.push(me) : p.beyeni.splice(i, 1);
  persist(); render();
}

/* ---------- Cart ---------- */
function addCart(id, o) {
  const c = { pid: id, ...(o || pick()) };
  if (!cart.some(x => x.pid === id && x.olcu === c.olcu && x.renk === c.renk)) cart.push(c);
  persist(); nav(); if (drawerOpen) renderDrawer();
  toast('Səbətə əlavə olundu');
}

function rmCart(i) { cart.splice(i, 1); persist(); render() }

function placeOrder(items) {
  if (!need()) return 0;
  const u = cur(), date = new Date().toLocaleDateString('az'); let n = 0;
  items.forEach(c => {
    const p = products.find(x => x.id === c.pid); if (!p) return;
    if (p.sellerId === u.id) return toast('Öz məhsulunuzu ala bilməzsiniz');
    orders.push({ id: uid(), productId: p.id, ad: p.ad, kat: p.kat, bolge: p.bolge, olcu: c.olcu, renk: c.renk, qiymet: +p.qiymet, status: STAT[0], buyerId: u.id, alici: u.ad + ' ' + u.soyad, tel: u.tel, tel2: u.tel2 || '', unvan: u.unvan, sellerId: p.sellerId, tarix: date });
    notify(p.sellerId, `🛍 Yeni sifarişiniz var: «${p.ad}». Alıcının ad, telefon və ünvanına "Satıcı paneli → Sifarişlər" bölməsindən baxın, ona zəng edib sifarişi dəqiqləşdirin və pulu kartınıza köçürməsini xahiş edin.`);
    notify(u.id, `✅ «${p.ad}» sifarişiniz verildi. Sifarişin tam dəqiqləşdirilməsi üçün satıcı tezliklə sizinlə əlaqə saxlayacaq.`);
    n++;
  });
  persist(); return n;
}

function buy(id, o) {
  if (!need()) return;
  if (!confirm('Bu məhsulu almaq istəyirsiniz?')) return;
  if (placeOrder([{ pid: id, ...(o || pick()) }])) { toast('Sifarişiniz verildi! Sifarişin tam dəqiqləşdirilməsi üçün satıcı tezliklə sizinlə əlaqə saxlayacaq.'); location.hash = '#/orders' }
}

function checkout() {
  if (placeOrder(cart)) { cart = []; persist(); toast('Sifarişiniz verildi! Sifarişin tam dəqiqləşdirilməsi üçün satıcı tezliklə sizinlə əlaqə saxlayacaq.'); location.hash = '#/orders' }
}

/* Email göndərmək üçün serverə ehtiyac var. Burada yalnız simulyasiya. */
function notify(userId, metn) { notifs.push({ id: uid(), userId, metn, tarix: new Date().toLocaleString('az'), oxunub: false }); save('xb_notifs', notifs) }

/* ---------- Seller tools ---------- */
function setTab(t) { tabS = t; if (t !== 'add') { editing = null; tmpMedia = [] } render() }

function pickMedia(inp) {
  const files = [...inp.files].slice(0, MAXM - tmpMedia.length);
  if (inp.files.length > files.length) toast('Maksimum ' + MAXM + ' fayl');
  files.forEach(f => {
    const r = new FileReader();
    r.onload = () => { tmpMedia.push({ t: f.type.startsWith('video') ? 'v' : 'i', src: r.result }); prev() };
    r.readAsDataURL(f);
  });
}

function prev() { const el = $('#prev'); if (el) el.innerHTML = tmpMedia.map(m => mediaTag(m)).join('') }

function saveP(e) {
  e.preventDefault();
  const fd = new FormData(e.target), f = Object.fromEntries(fd), g = f.kat === 'Geyim';
  const d = { ad: f.ad, qiymet: +f.qiymet, tesvir: f.tesvir, kat: f.kat, bolge: f.bolge, olcu: g ? fd.getAll('olcu') : [], renk: g ? (f.renk || '').split(',').map(x => x.trim()).filter(Boolean) : [], media: tmpMedia };
  if (editing) Object.assign(products.find(x => x.id === editing), d);
  else products.push({ id: uid(), sellerId: me, aktiv: false, baxis: 0, beyeni: [], ...d });
  if (!save('xb_products', products)) return;
  editing = null; tmpMedia = []; tabS = 'products'; toast('Yadda saxlandı. "Satışa çıxar" düyməsinə basın'); render();
}

function editP(id) { editing = id; tmpMedia = [...products.find(p => p.id === id).media]; tabS = 'add'; render(); prev() }

function toggleP(id) { const p = products.find(x => x.id === id); p.aktiv = !p.aktiv; persist(); render() }

function delP(id) { if (confirm('Silinsin?')) { products = products.filter(p => p.id !== id); cart = cart.filter(x => x !== id); persist(); render() } }

function saveCard(e) {
  e.preventDefault();
  const k = new FormData(e.target).get('kart').replace(/\s/g, '');
  if (!/^\d{16}$/.test(k)) return toast('Kart nömrəsi 16 rəqəm olmalıdır');
  cur().kart = k; persist(); toast('Kart yadda saxlandı'); render();
}

function setStatus(id, v) {
  const o = orders.find(x => x.id === id); o.status = v; persist();
  notify(o.buyerId, `📦 «${o.ad}» sifarişinizin statusu: ${v}`); toast('Status yeniləndi');
}

function big(i, id) { const p = products.find(x => x.id === id); $('#big').innerHTML = mediaTag(p.media[i], 'main-m') }
