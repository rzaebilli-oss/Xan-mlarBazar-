/* ============================================================
   Chrome, cart drawer & router
   ============================================================ */

function toast(m) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = m;
  t.style.display = 'block';
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.style.display = 'none' }, 6500);
}

function nav() {
  const u = cur(), un = u ? notifs.filter(n => n.userId === u.id && !n.oxunub).length : 0;
  const bag = $('#bagcount');
  if (bag) bag.textContent = cart.length;
  const el = $('#nav');
  if (!el) return;
  el.innerHTML = `<a class="nav-link" href="#/about">Haqqında</a>` + (u
    ? `${u.satici ? '<a class="nav-link" href="#/seller">Satıcı paneli</a>' : '<a class="nav-link" href="#/become">Satıcı ol</a>'}
       <a class="nav-link" href="#/orders">Sifarişlərim</a>
       <a class="nav-link" href="#/notifs">Bildirişlər${un ? ` <sup>${un}</sup>` : ''}</a>
       <a class="nav-link" href="#/account">${esc(u.ad)}</a>
       <button class="nav-link nav-quit" type="button" onclick="logout()">Çıxış</button>`
    : `<a class="nav-link" href="#/login">Giriş</a><a class="nav-link" href="#/register">Qeydiyyat</a>`);
}

/* ---------- Cart drawer (pushes the page instead of covering it) ---------- */
function renderDrawer() {
  const body = $('#drawerBody');
  if (!body) return;
  const items = cart.map((c, i) => ({ c, i, p: products.find(x => x.id === c.pid) })).filter(x => x.p);
  const sum = items.reduce((a, x) => a + +x.p.qiymet, 0);
  if (!items.length) {
    body.innerHTML = `<div class="drawer-empty">
      <h2>Səbətiniz boşdur.</h2>
      <p class="muted">Arxivdən bəyəndiyiniz əsərləri buraya əlavə edin.</p>
      <button class="link-cta" type="button" onclick="closeCart()">Arxivə qayıt</button>
    </div>`;
    return;
  }
  body.innerHTML = `<div class="drawer-items">${items.map(x => {
    const m = x.p.media[0];
    const thumb = m && m.t === 'i' ? `<img src="${m.src}" alt="">` : `<div class="media-ph"><span>XB</span></div>`;
    return `<div class="drawer-item">
      <div class="drawer-thumb">${thumb}</div>
      <div>
        <p class="eyebrow">${esc(x.p.kat || 'Digər')}</p>
        <p class="drawer-item-title">${esc(x.p.ad)}</p>
        <p class="list-meta">${optTxt(x.c)}</p>
        <p class="drawer-item-price">${money(x.p.qiymet)}</p>
      </div>
      <button class="drawer-remove" type="button" onclick="rmCart(${x.i})">Sil</button>
    </div>`;
  }).join('')}</div>
  <div class="drawer-total"><span>Cəmi</span><b>${money(sum)}</b></div>
  <button class="btn-solid drawer-checkout" type="button" onclick="checkout()">Sifariş et</button>
  <p class="drawer-note">Ödəniş sayt üzərindən deyil — satıcı sizinlə əlaqə saxlayacaq.</p>`;
}

function openCart() {
  drawerOpen = true;
  document.body.classList.add('cart-open');
  const d = $('#drawer');
  if (d) d.setAttribute('aria-hidden', 'false');
  renderDrawer();
}

function shutDrawer() {
  drawerOpen = false;
  document.body.classList.remove('cart-open');
  const d = $('#drawer');
  if (d) d.setAttribute('aria-hidden', 'true');
}

function closeCart() {
  shutDrawer();
  if (location.hash === '#/cart') location.hash = '#/';
}

/* ---------- Mobile menu ---------- */
function toggleMenu() {
  const open = document.body.classList.toggle('menu-open');
  const b = $('#menuBtn');
  if (b) b.setAttribute('aria-expanded', String(open));
  if (open) $('#siteHead').classList.remove('is-hidden');
}

function closeMenu() {
  document.body.classList.remove('menu-open');
  const b = $('#menuBtn');
  if (b) b.setAttribute('aria-expanded', 'false');
}

/* ---------- Router ---------- */
function render() {
  nav();
  const raw = location.hash || '#/';
  const [, r, a] = raw.split('/');
  const guarded = ['seller', 'account', 'become', 'orders', 'notifs'];
  if (guarded.includes(r) && !cur()) { location.hash = '#/login'; return }
  const app = $('#app');

  if (r === 'cart') {
    app.innerHTML = views.home();
    openCart();
  } else {
    app.innerHTML = (views[r || 'home'] || views.home)(a);
    if (r === 'seller' && tabS === 'add') { prev(); geyimBox() }
  }

  if (document.body.classList.contains('menu-open')) closeMenu();
  if (drawerOpen) renderDrawer();
  window.scrollTo(0, 0);
}

addEventListener('hashchange', () => {
  if (drawerOpen && location.hash !== '#/cart') shutDrawer();
  render();
});

/* ---------- Chrome: header, progress line, cursor, footer ---------- */
function initChrome() {
  const head = $('#siteHead'), bar = $('#progressBar');
  let last = window.scrollY;

  const onScroll = () => {
    const y = window.scrollY;
    head.classList.toggle('is-scrolled', y > 20);
    if (y > last && y > 220 && !document.body.classList.contains('cart-open') && !document.body.classList.contains('menu-open')) {
      head.classList.add('is-hidden');
    } else {
      head.classList.remove('is-hidden');
    }
    last = y;
    if (bar) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleY(${h > 0 ? Math.min(1, y / h) : 0})`;
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeCart(); closeMenu(); }
  });

  if (window.matchMedia('(pointer:fine)').matches) {
    document.documentElement.classList.add('fine');
    const dot = $('#cursor');
    let cx = -100, cy = -100, tx = -100, ty = -100;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
    const tick = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      if (dot) dot.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    document.addEventListener('mouseover', e => {
      if (dot && e.target.closest('a, button, .card, .opt, input, select, textarea, .chip')) dot.classList.add('is-active');
    });
    document.addEventListener('mouseout', e => {
      if (dot && e.target.closest('a, button, .card, .opt, input, select, textarea, .chip')) dot.classList.remove('is-active');
    });
  }

  const foot = $('#siteFoot');
  if (foot) {
    if (!('IntersectionObserver' in window)) {
      foot.classList.add('is-in');
    } else {
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) { foot.classList.add('is-in'); io.disconnect() }
        });
      }, { threshold: 0.05 });
      io.observe(foot);
    }
  }
}

initChrome();
render();
