/* ============================================================
   Views — editorial layouts for every route
   ============================================================ */

const manifest = `<section class="manifest">
  <div class="manifest-in">
    <p class="eyebrow">Manifest</p>
    <h2>Komissiya yoxdur.<br><em>Yalnız əsərlər.</em></h2>
    <p class="manifest-text">Xanımlar Bazarı satıcıdan faiz tutmur. Sifarişi satıcı təsdiqləyir, alıcı ilə əlaqə saxlayır və ödəniş birbaşa satıcının kartına köçürülür.</p>
    <a class="link-cta light" href="#/about">Sayt haqqında</a>
  </div>
</section>`;

function mediaTag(m, cls = '', extra = '') {
  if (!m) return `<div class="media-ph ${cls}"><span>XB</span></div>`;
  return m.t === 'v'
    ? `<video class="${cls}" ${extra} src="${m.src}" ${cls ? 'controls' : 'muted'} playsinline></video>`
    : `<img class="${cls}" ${extra} src="${m.src}" alt="">`;
}

function card(p) {
  const m = p.media[0], m2 = p.media[1], rt = rating(p.sellerId);
  const primary = !m
    ? `<div class="media-ph"><span>XB</span></div>`
    : m.t === 'v'
      ? `<video class="cover" src="${m.src}" muted playsinline preload="metadata"></video>`
      : `<img class="cover" src="${m.src}" alt="${esc(p.ad)}" loading="lazy">`;
  const alt = m2 && m2.t === 'i' ? `<img class="alt" src="${m2.src}" alt="" loading="lazy">` : '';
  return `<article class="card" onclick="location.hash='#/product/${p.id}'">
    <div class="card-media">${primary}${alt}</div>
    <div class="card-body">
      <div class="card-line"><span class="eyebrow">${esc(p.kat || 'Digər')}</span><span class="card-price">${money(p.qiymet)}</span></div>
      <h3 class="card-title">${esc(p.ad)}</h3>
      <div class="card-meta">
        <span>${esc(p.bolge || '—')}</span>
        ${rt.n ? `<span class="dot"></span><span>★ ${rt.avg.toFixed(1)}</span>` : ''}
        <span class="dot"></span><span>♥ ${(p.beyeni || []).length}</span>
        <span class="dot"></span><span>${p.baxis || 0} baxış</span>
      </div>
      <div class="card-actions">
        <button class="mini" type="button" onclick="event.stopPropagation();quick('${p.id}',1)">Al</button>
        <button class="mini" type="button" onclick="event.stopPropagation();quick('${p.id}',0)">Səbətə at</button>
      </div>
    </div>
  </article>`;
}

const views = {
  home() {
    const q = ($('#q') && $('#q').value || '').toLowerCase();
    const list = products.filter(p => p.aktiv && (!catF || p.kat === catF) && (p.ad + ' ' + (p.bolge || '')).toLowerCase().includes(q));
    const hero = (!q && !catF) ? `<section class="hero">
        <img class="hero-img" src="${IMG.hero}" alt="">
        <div class="hero-veil"></div>
        <div class="hero-in">
          <p class="eyebrow">Küratorluq arxivi · Bakı</p>
          <h1 class="hero-title"><span>Xanımlar</span> <span class="it">Bazarı</span></h1>
          <p class="hero-sub">Seçilmiş əşyalar, səssiz lüks. Komissiya yoxdur — alıcı pulu birbaşa satıcıya köçürür.</p>
          <button class="link-cta" type="button" onclick="document.getElementById('atelier').scrollIntoView({behavior:'smooth'})">Arxivə daxil ol</button>
        </div>
        <div class="hero-foot"><span>01 — Kolleksiya</span><span>2026</span></div>
      </section>` : '';
    const chips = `<div class="chips">
        <button class="chip ${!catF ? 'is-active' : ''}" type="button" onclick="setCat('')">Hamısı</button>
        ${CATS.map(c => `<button class="chip ${catF === c ? 'is-active' : ''}" type="button" onclick="setCat('${c}')">${c}</button>`).join('')}
      </div>`;
    const grid = list.length
      ? `<div class="atelier">${list.map(card).join('')}</div>`
      : `<div class="empty">
          <p class="eyebrow">Arxiv</p>
          <h2>${q ? 'Axtarışa uyğun əsər yoxdur.' : (catF ? 'Bu bölmədə hələ əsər yoxdur.' : 'Arxiv hələ açılmamışdır.')}</h2>
          <p>${q ? 'Başqa söz ilə axtarın və ya bütün kolleksiyaya qayıdın.' : 'İlk kolleksiyanı təqdim edən siz olun — komissiya yoxdur, alıcı pulu birbaşa satıcıya köçürür.'}</p>
          ${q ? '<button class="link-cta" type="button" onclick="document.getElementById(\'q\').value=\'\';render()">Axtarışı təmizlə</button>' : '<a class="link-cta" href="#/become">Satıcı ol</a>'}
        </div>`;
    return `${hero}
      <section class="atelier-wrap" id="atelier">
        <div class="section-head">
          <div><p class="eyebrow">Kolleksiya</p><h2>${catF ? esc(catF) : 'Bütün əsərlər'}</h2></div>
          <p class="section-count">${list.length} əsər</p>
        </div>
        ${chips}
        ${grid}
      </section>
      ${!q ? manifest : ''}`;
  },

  product(id) {
    const p = products.find(x => x.id === id);
    if (!p) return `<div class="page"><div class="empty"><h2>Məhsul tapılmadı</h2><a class="link-cta" href="#/">Arxivə qayıt</a></div></div>`;
    viewIt(p);
    const s = users.find(u => u.id === p.sellerId), others = products.filter(x => x.sellerId === p.sellerId && x.id !== p.id && x.aktiv);
    const liked = (p.beyeni || []).includes(me), rt = rating(p.sellerId);
    const opts = (k, lb, arr) => arr && arr.length
      ? `<div class="field"><span class="field-label">${lb}</span><div class="opt-grid">${arr.map((v, i) => `<label class="opt"><input type="radio" name="${k}" value="${esc(v)}" ${i ? '' : 'checked'}> <span>${esc(v)}</span></label>`).join('')}</div></div>`
      : '';
    const gallery = p.media.length
      ? p.media.map(m => `<figure class="pdp-media">${mediaTag(m, 'pdp-media-el')}</figure>`).join('')
      : `<figure class="pdp-media"><div class="media-ph"><span>XB</span></div></figure>`;
    return `<div class="pdp">
      <div class="pdp-gallery">
        <a class="back-link" href="#/">← Arxiv</a>
        ${gallery}
      </div>
      <aside class="pdp-info">
        <p class="eyebrow">${esc(p.kat || 'Digər')}</p>
        <h1 class="pdp-title">${esc(p.ad)}</h1>
        <div class="pdp-price">${money(p.qiymet)}</div>
        <div class="pdp-meta">
          <span>${esc(p.bolge || '—')}</span><span class="dot"></span>
          <span>${p.baxis || 0} baxış</span><span class="dot"></span>
          <span>${(p.beyeni || []).length} bəyənmə</span>
        </div>
        <p class="pdp-desc">${esc(p.tesvir)}</p>
        ${opts('olcu', 'Ölçü', p.olcu)}
        ${opts('renk', 'Rəng', p.renk)}
        <div class="pdp-actions">
          <button class="btn-solid" type="button" onclick="buy('${p.id}')">Al</button>
          <button class="btn-line" type="button" onclick="addCart('${p.id}')">Səbətə əlavə et</button>
          <button class="btn-text" type="button" onclick="like('${p.id}')">${liked ? 'Bəyənildi ♥' : 'Bəyən ♡'}</button>
        </div>
        <a class="seller-card" href="#/shop/${p.sellerId}">
          <div>
            <p class="eyebrow">Satıcı</p>
            <p class="seller-name">${esc(s ? s.ad + ' ' + s.soyad : '—')}</p>
          </div>
          <div class="seller-rating">
            <span class="stars">${stars(rt.avg)}</span>
            <span>${rt.n ? rt.avg.toFixed(1) : '—'} · ${rt.n} rəy</span>
          </div>
        </a>
        <p class="pdp-note">Rəylərə baxmaq və ya rəy yazmaq üçün satıcı kartına toxunun.</p>
      </aside>
    </div>
    ${others.length ? `<section class="atelier-wrap"><div class="section-head"><div><p class="eyebrow">Satıcı</p><h2>Digər əsərlər</h2></div><p class="section-count">${others.length} əsər</p></div><div class="atelier">${others.map(card).join('')}</div></section>` : ''}`;
  },

  about() {
    return `<div class="page">
      <div class="about-head">
        <p class="eyebrow">Sayt haqqında</p>
        <h1>Bir bazar deyil,<br><em>bir arxiv.</em></h1>
        <p class="lead">XanımlarBazarı — xanımların hər kateqoriyada məhsul paylaşıb sata biləcəyi bazardır. Saytda ödəniş qəbul edilmir və heç kimdən komissiya tutulmur.</p>
      </div>
      <figure class="about-figure"><img src="${IMG.about}" alt=""></figure>
      <div class="about-grid">
        <div><p class="eyebrow">Proses</p><h2>Sifariş necə işləyir?</h2></div>
        <ol class="steps">
          <li><span>01</span><p>Alıcı bəyəndiyi məhsulu seçir və pul ödəmədən sifariş verir.</p></li>
          <li><span>02</span><p>Alıcıya bildiriş gedir: sifariş verildi və sifarişin tam dəqiqləşdirilməsi üçün satıcı tezliklə sizinlə əlaqə saxlayacaq.</p></li>
          <li><span>03</span><p>Satıcıya "yeni sifarişiniz var" bildirişi gedir.</p></li>
          <li><span>04</span><p>Satıcı saytda sifarişin detallarına baxır və alıcının ünvanını və telefon nömrəsini görür.</p></li>
          <li><span>05</span><p>Satıcı alıcıya zəng edərək sifarişi dəqiqləşdirir və pulun öz kartına köçürülməsini xahiş edir.</p></li>
          <li><span>06</span><p>Satıcılar qeydiyyat zamanı pulun köçürüləcəyi kartın 16 rəqəmli nömrəsini daxil edirlər.</p></li>
        </ol>
      </div>
    </div>`;
  },

  notifs() {
    const mine = notifs.filter(n => n.userId === me).reverse();
    setTimeout(() => {
      let ch = false;
      notifs.forEach(n => { if (n.userId === me && !n.oxunub) { n.oxunub = true; ch = true } });
      if (ch) { save('xb_notifs', notifs); nav() }
    }, 400);
    return `<div class="page">
      <div class="page-head"><p class="eyebrow">Bildirişlər</p><h1 class="page-title">Sizin üçün</h1></div>
      ${mine.length
        ? mine.map(n => `<div class="notif"><span>${esc(n.metn)}</span><time>${n.tarix}</time></div>`).join('')
        : '<p class="muted">Bildiriş yoxdur.</p>'}
    </div>`;
  },

  shop(id) {
    const s = users.find(u => u.id === id);
    if (!s || !s.satici) return `<div class="page"><div class="empty"><h2>Satıcı tapılmadı</h2><a class="link-cta" href="#/">Arxivə qayıt</a></div></div>`;
    const rs = reviews.filter(x => x.sellerId === id).reverse(), rt = rating(id), ps = products.filter(p => p.sellerId === id && p.aktiv);
    const can = me && me !== id && orders.some(o => o.buyerId === me && o.sellerId === id);
    const mineR = reviews.find(x => x.sellerId === id && x.userId === me) || {};
    const form = can
      ? `<form class="form" onsubmit="addReview(event,'${id}')">
          <div class="field"><label>Qiymətiniz</label><select name="star">${[5, 4, 3, 2, 1].map(n => `<option value="${n}" ${mineR.star === n ? 'selected' : ''}>${'★'.repeat(n)} (${n})</option>`).join('')}</select></div>
          <div class="field"><label>Rəyiniz</label><textarea name="metn" rows="3" required>${esc(mineR.metn)}</textarea></div>
          <button class="btn-solid" type="submit">Rəy göndər</button>
        </form>`
      : `<p class="muted">${me ? (me === id ? '' : 'Rəy yazmaq üçün bu satıcıdan sifariş etməlisiniz.') : 'Rəy yazmaq üçün daxil olun.'}</p>`;
    return `<div class="page">
      <div class="shop-head">
        <div><p class="eyebrow">Satıcı</p><h1>${esc(s.ad)} ${esc(s.soyad)}</h1></div>
        <div class="shop-sub"><span class="stars">${stars(rt.avg)}</span><span>${rt.n ? rt.avg.toFixed(1) : '—'} · ${rt.n} rəy</span></div>
      </div>
      <div class="about-grid">
        <div><p class="eyebrow">Rəylər</p><h2>Alıcıların sözü</h2></div>
        <div>${form}${revList(rs)}</div>
      </div>
      <div class="section-head" style="margin-top:8vh">
        <div><p class="eyebrow">Kolleksiya</p><h2>Satıcının əsərləri</h2></div>
        <p class="section-count">${ps.length} əsər</p>
      </div>
      ${ps.length ? `<div class="atelier">${ps.map(card).join('')}</div>` : '<p class="muted">Məhsul yoxdur.</p>'}
    </div>`;
  },

  orders() {
    const mine = orders.filter(o => o.buyerId === me).reverse();
    return `<div class="page">
      <div class="page-head">
        <p class="eyebrow">Sifarişlər</p>
        <h1 class="page-title">Sifarişlərim</h1>
        <p class="lead">Ödəniş sayt üzərindən olmur: satıcı sizə zəng edib sifarişi dəqiqləşdirəcək və pulu onun kartına köçürməyi xahiş edəcək.</p>
      </div>
      ${mine.length
        ? mine.map(o => `<div class="list-row">
            <div>
              <p class="list-title">${esc(o.ad)} <span class="list-price">${money(o.qiymet)}</span></p>
              <p class="list-meta">${optTxt(o)}</p>
              <p class="list-meta">${esc(o.bolge || '—')} · ${esc(o.kat || '')}</p>
            </div>
            <div class="list-actions" style="flex-direction:column;align-items:flex-end">
              <span class="status">${esc(o.status || STAT[0])}</span>
              <span class="list-meta">${o.tarix}</span>
            </div>
          </div>`).join('')
        : '<p class="muted">Hələ sifariş yoxdur.</p>'}
    </div>`;
  },

  login() {
    return `<div class="auth">
      <p class="eyebrow">Hesab</p>
      <h1>Giriş</h1>
      <form class="form" onsubmit="login(event)">
        <div class="field"><label>Email</label><input name="email" type="email" required></div>
        <div class="field"><label>Şifrə</label><input name="sifre" type="password" required></div>
        <button class="btn-solid" type="submit">Daxil ol</button>
      </form>
      <p class="auth-alt">Hesabınız yoxdur? <a href="#/register">Qeydiyyat</a></p>
    </div>`;
  },

  register() {
    return `<div class="auth">
      <p class="eyebrow">Hesab</p>
      <h1>Qeydiyyat</h1>
      <form class="form" onsubmit="register(event)">
        <div class="form-row">
          <div class="field"><label>Ad</label><input name="ad" required></div>
          <div class="field"><label>Soyad</label><input name="soyad" required></div>
        </div>
        <div class="field"><label>Telefon</label><input name="tel" type="tel" required placeholder="+994..."></div>
        <div class="field"><label>Əlavə telefon nömrəsi (istəyə bağlı)</label><input name="tel2" type="tel" placeholder="+994..."></div>
        <p class="muted" style="font-size:12px;margin:-1rem 0 1.8rem">Telefon nömrələri sifarişlərin dəqiqləşdirilməsi üçün istifadə olunur.</p>
        <div class="field"><label>Ünvan</label><input name="unvan" required></div>
        <div class="field"><label>Email</label><input name="email" type="email" required></div>
        <div class="field"><label>Şifrə</label><input name="sifre" type="password" minlength="4" required></div>
        <button class="btn-solid" type="submit">Qeydiyyatdan keç</button>
      </form>
      <p class="auth-alt">Hesabınız var? <a href="#/login">Giriş</a></p>
    </div>`;
  },

  become() {
    return `<div class="auth">
      <p class="eyebrow">Satıcı</p>
      <h1>Satıcı ol</h1>
      <p class="lead">Təsdiq üçün email və şifrənizi daxil edin.</p>
      <form class="form" onsubmit="becomeSeller(event)">
        <div class="field"><label>Email</label><input name="email" type="email" required></div>
        <div class="field"><label>Şifrə</label><input name="sifre" type="password" required></div>
        <div class="field"><label>Kart nömrəsi (16 rəqəm)</label><input name="kart" required inputmode="numeric" maxlength="19" pattern="[0-9 ]{16,19}" placeholder="0000 0000 0000 0000"></div>
        <p class="muted" style="font-size:12px;margin:-1rem 0 2.4rem">Alıcılar sifarişi dəqiqləşdirdikdən sonra pulu bu karta köçürəcək. Komissiya tutulmur.</p>
        <button class="btn-solid" type="submit">Satıcı ol</button>
      </form>
    </div>`;
  },

  account() {
    const u = cur();
    return `<div class="page">
      <div class="page-head">
        <p class="eyebrow">Hesab</p>
        <h1 class="page-title">Məlumatlarım</h1>
        <p class="lead">Telefon nömrələri sifarişlərin dəqiqləşdirilməsi üçün istifadə olunur.</p>
      </div>
      <form class="form" onsubmit="saveProfile(event)">
        <div class="form-row">
          <div class="field"><label>Ad</label><input name="ad" required value="${esc(u.ad)}"></div>
          <div class="field"><label>Soyad</label><input name="soyad" required value="${esc(u.soyad)}"></div>
        </div>
        <div class="form-row">
          <div class="field"><label>Telefon</label><input name="tel" type="tel" required value="${esc(u.tel)}"></div>
          <div class="field"><label>Əlavə telefon (istəyə bağlı)</label><input name="tel2" type="tel" value="${esc(u.tel2)}"></div>
        </div>
        <div class="field"><label>Ünvan</label><input name="unvan" required value="${esc(u.unvan)}"></div>
        <div class="field"><label>Email</label><input name="email" type="email" required value="${esc(u.email)}"></div>
        <div class="form-row">
          <div class="field"><label>Yeni şifrə (boş buraxa bilərsiniz)</label><input name="yeni" type="password" minlength="4"></div>
          <div class="field"><label>Cari şifrə (təsdiq üçün)</label><input name="cari" type="password" required></div>
        </div>
        <div class="form-actions">
          <button class="btn-solid" type="submit">Yadda saxla</button>
          <a class="btn-line" href="#/orders">Sifarişlərim</a>
        </div>
      </form>
    </div>`;
  },

  seller() {
    const u = cur();
    if (!u.satici) return `<div class="page"><div class="empty"><h2>Satıcı paneli</h2><p>Əvvəlcə satıcı olun.</p><a class="link-cta" href="#/become">Satıcı ol</a></div></div>`;
    const mine = products.filter(p => p.sellerId === u.id), ords = orders.filter(o => o.sellerId === u.id);
    const tabs = [['products', 'Məhsullarım'], ['add', editing ? 'Redaktə' : 'Yeni məhsul'], ['orders', 'Sifarişlər (' + ords.length + ')'], ['reviews', 'Rəylər (' + reviews.filter(x => x.sellerId === u.id).length + ')'], ['card', 'Kart']];
    let body = '';

    if (tabS === 'products') body = mine.length
      ? mine.map(p => `<div class="list-row">
          <div>
            <p class="list-title">${esc(p.ad)} <span class="list-price">${money(p.qiymet)}</span></p>
            <p class="list-meta">${p.aktiv ? '<span class="status is-live">Satışda</span>' : '<span class="status">Qaralama</span>'}${esc(p.kat || '')} · ${esc(p.bolge || '—')} · ${p.baxis || 0} baxış · ♥ ${(p.beyeni || []).length}</p>
          </div>
          <div class="list-actions">
            <button class="mini" type="button" onclick="editP('${p.id}')">Redaktə</button>
            <button class="mini" type="button" onclick="toggleP('${p.id}')">${p.aktiv ? 'Satışdan götür' : 'Satışa çıxar'}</button>
            <button class="mini" type="button" onclick="delP('${p.id}')">Sil</button>
          </div>
        </div>`).join('')
      : '<p class="muted">Hələ məhsul yoxdur.</p>';

    if (tabS === 'add') {
      const p = editing ? products.find(x => x.id === editing) : {};
      body = `<form class="form" onsubmit="saveP(event)">
        <div class="form-row">
          <div class="field"><label>Məhsulun adı</label><input name="ad" required value="${esc(p.ad)}"></div>
          <div class="field"><label>Qiymət (₼)</label><input name="qiymet" type="number" step="0.01" min="0" required value="${esc(p.qiymet)}"></div>
        </div>
        <div class="form-row">
          <div class="field"><label>Kateqoriya</label><select name="kat" id="kat" onchange="geyimBox()">${CATS.map(c => `<option ${p.kat === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
          <div class="field"><label>Məhsulun yerləşdiyi bölgə</label><input name="bolge" list="reg" required value="${esc(p.bolge)}" placeholder="Məs: Bakı, Yasamal"><datalist id="reg">${REGIONS.map(r => `<option value="${r}">`).join('')}</datalist></div>
        </div>
        <div id="gb" style="display:none">
          <div class="field"><span class="field-label">Ölçülər</span><div class="opt-grid">${SIZES.map(z => `<label class="opt"><input type="checkbox" name="olcu" value="${z}" ${(p.olcu || []).includes(z) ? 'checked' : ''}> <span>${z}</span></label>`).join('')}</div></div>
          <div class="field"><label>Rənglər (vergüllə ayırın)</label><input name="renk" value="${esc((p.renk || []).join(', '))}" placeholder="Qara, Ağ, Çəhrayı"></div>
        </div>
        <div class="field"><label>Təsvir</label><textarea name="tesvir" rows="4">${esc(p.tesvir)}</textarea></div>
        <div class="field"><label>Şəkil / video (maks. ${MAXM})</label><input type="file" accept="image/*,video/*" multiple onchange="pickMedia(this)"><div class="previews" id="prev"></div></div>
        <div class="form-actions"><button class="btn-solid" type="submit">Yadda saxla</button></div>
      </form>`;
    }

    if (tabS === 'orders') body = (ords.length ? '<p class="muted" style="margin-bottom:1.5rem">Alıcıya zəng edin, sifarişi dəqiqləşdirin və pulu kartınıza köçürməsini xahiş edin.</p>' : '') + (ords.length
      ? ords.slice().reverse().map(o => `<div class="list-row">
          <div>
            <p class="list-title">${esc(o.ad)} <span class="list-price">${money(o.qiymet)}</span></p>
            <p class="list-meta">${optTxt(o)}</p>
            <p class="list-meta">${esc(o.alici)}</p>
            <p class="list-meta"><a class="phone" href="tel:${esc(o.tel)}">${esc(o.tel)}</a>${o.tel2 ? ` · <a class="phone" href="tel:${esc(o.tel2)}">${esc(o.tel2)}</a>` : ''}</p>
            <p class="list-meta">${esc(o.unvan)}</p>
            <p class="list-meta">${o.tarix}</p>
          </div>
          <div class="list-actions"><select class="status-select" onchange="setStatus('${o.id}',this.value)">${STAT.map(x => `<option ${(o.status || STAT[0]) === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
        </div>`).join('')
      : '<p class="muted">Sifariş yoxdur.</p>');

    if (tabS === 'reviews') {
      const rt = rating(u.id);
      body = `<div class="rating-block"><span class="stars big">${stars(rt.avg)}</span><b>${rt.n ? rt.avg.toFixed(1) : '—'}</b><span class="muted">(${rt.n} rəy)</span></div>
        ${revList(reviews.filter(x => x.sellerId === u.id).reverse())}`;
    }

    if (tabS === 'card') body = `<p class="muted" style="margin-bottom:1rem">Alıcılar pulu birbaşa bu karta köçürəcək. Komissiya tutulmur.</p>
      <p style="margin-bottom:2.4rem">Hazırkı kart: <b>${u.kart ? '•••• •••• •••• ' + u.kart.slice(-4) : 'daxil edilməyib'}</b></p>
      <form class="form" onsubmit="saveCard(event)">
        <div class="field"><label>Kart nömrəsi (16 rəqəm)</label><input name="kart" required inputmode="numeric" maxlength="19" pattern="[0-9 ]{16,19}" placeholder="0000 0000 0000 0000"></div>
        <button class="btn-solid" type="submit">Yadda saxla</button>
      </form>`;

    return `<div class="page">
      <div class="page-head"><p class="eyebrow">Satıcı</p><h1 class="page-title">Satıcı paneli</h1></div>
      ${u.kart ? '' : '<div class="panel-warn">Kart nömrənizi əlavə edin (Kart bölməsi).</div>'}
      <div class="tabs">${tabs.map(t => `<button class="tab ${tabS === t[0] ? 'is-active' : ''}" type="button" onclick="setTab('${t[0]}')">${t[1]}</button>`).join('')}</div>
      <div class="panel">${body}</div>
    </div>`;
  }
};
