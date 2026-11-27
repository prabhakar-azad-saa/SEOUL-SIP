/* ==========================================================================
   SEOUL SIP — Emberleaf Editorial Cut-Out Menu, Global Scroll-Scrub Physics,
   Order Tray Drawer, Café Gallery Lightbox & Interactive Forms
   ========================================================================== */

(function () {
  'use strict';

  const MENU = window.SEOUL_SIP_MENU || [];
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeCat = 'all';
  let searchQuery = '';
  const tray = new Map();

  const PROXY_INGR =
    'https://images.higgs.ai/?default=1&output=webp&url=' +
    encodeURIComponent(
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261124_030133_951f1e52-743a-4384-8e3b-b48d09875864.png'
    ) +
    '&w=2048&q=85';

  /* Clean transparent sprite boxes from Higgsfield sheet for botanical accents */
  const SPRITE_MAP = {
    rose:   { W: 2048, H: 1152, x: 61,   y: 655, w: 409, h: 346 },
    peel:   { W: 2048, H: 1152, x: 1561, y: 187, w: 410, h: 295 },
    cassia: { W: 2048, H: 1152, x: 1054, y: 173, w: 435, h: 275 },
    amber:  { W: 2048, H: 1152, x: 616,  y: 650, w: 338, h: 323 },
    card:   { W: 2048, H: 1152, x: 563,  y: 158, w: 420, h: 290 },
    tea:    { W: 2048, H: 1152, x: 57,   y: 144, w: 437, h: 343 }
  };

  function spriteStyle(key) {
    const s = SPRITE_MAP[key] || SPRITE_MAP.amber;
    const bs = `${(s.W / s.w) * 100}% ${(s.H / s.h) * 100}%`;
    const bp = `${(s.x / (s.W - s.w)) * 100}% ${(s.y / (s.H - s.h)) * 100}%`;
    return `background-image:url('${PROXY_INGR}');background-size:${bs};background-position:${bp};`;
  }

  /* Chapter visual configuration (Emberleaf flat colour fields + floating cut-outs) */
  const CHAPTER_META = {
    'espresso-corner': {
      num: '01 / ESPRESSO BAR',
      theme: 'espresso',
      watermark: 'ESPRESSO',
      heroCutout: 'latte',
      floatTL: { type: 'cutout', key: 'arabica' },
      floatBR: { type: 'sprite', key: 'cassia' }
    },
    'icetea-matcha': {
      num: '02 / CEREMONIAL & CHILLED',
      theme: 'matcha',
      watermark: 'MATCHA',
      heroCutout: 'matcha',
      floatTL: { type: 'cutout', key: 'coconut' },
      floatBR: { type: 'sprite', key: 'peel' }
    },
    'blended-mocktails': {
      num: '03 / BOTANICALS & SHAKES',
      theme: 'mocktails',
      watermark: 'CRAFTED',
      heroCutout: 'gulabo',
      floatTL: { type: 'sprite', key: 'rose' },
      floatBR: { type: 'cutout', key: 'cornerR' }
    },
    desserts: {
      num: '04 / PATISSERIE & BAKES',
      theme: 'desserts',
      watermark: 'BAKED',
      heroCutout: 'arabica',
      floatTL: { type: 'sprite', key: 'amber' },
      floatBR: { type: 'sprite', key: 'cassia' }
    }
  };

  /* Smart visual matcher per menu item (automatically uses item.img if user adds custom PNGs later!) */
  function pickItemVisual(catId, groupName, item) {
    if (item.img) return { type: 'img', src: item.img };
    const n = item.name.toLowerCase();
    if (n.includes('matcha') || n.includes('kiwi') || n.includes('pistachio')) {
      return { type: 'cutout', key: 'matcha' };
    }
    if (n.includes('gulabo') || n.includes('hibiscus') || n.includes('cran') || n.includes('berry') || n.includes('watermelon') || n.includes('peach') || n.includes('mango') || n.includes('mojito') || n.includes('lagoon')) {
      return { type: 'cutout', key: 'gulabo' };
    }
    if (n.includes('coconut') || n.includes('pina')) {
      return { type: 'cutout', key: 'coconut' };
    }
    if (catId === 'desserts') {
      if (n.includes('biscoff') || n.includes('croissant')) return { type: 'sprite', key: 'amber' };
      return { type: 'cutout', key: 'arabica' };
    }
    if (groupName === 'Ice Tea') {
      return { type: 'cutout', key: 'gulabo' };
    }
    if (groupName === 'Hot Coffee') {
      return n.includes('affogato') || n.includes('latte') || n.includes('mocha')
        ? { type: 'cutout', key: 'latte' }
        : { type: 'cutout', key: 'arabica' };
    }
    return { type: 'cutout', key: 'latte' };
  }

  const menuContainer = document.getElementById('menuContainer');
  const menuTabsWrap = document.getElementById('menuTabs');
  const menuSearch = document.getElementById('menuSearch');
  const trayCountEl = document.getElementById('trayCount');
  const trayDrawer = document.getElementById('trayDrawer');
  const trayBackdrop = document.getElementById('drawerBackdrop');
  const trayItemsEl = document.getElementById('trayItems');
  const trayTotalEl = document.getElementById('trayTotal');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* Hydrate all [data-cutout] imgs with the razor-sharp flood-filled transparent PNGs */
  function hydrateCutouts(cutouts) {
    if (!cutouts) return;
    document.querySelectorAll('img[data-cutout]').forEach((img) => {
      const k = img.dataset.cutout;
      if (cutouts[k]) img.src = cutouts[k];
    });
  }

  window.addEventListener('seoul-cutouts-ready', (e) => {
    hydrateCutouts(e.detail || window.SEOUL_CUTOUTS);
  });

  /* ========================================================================
     RENDER MENU TABS & FULL-BLEED EMBERLEAF EDITORIAL CHAPTERS
     ======================================================================== */
  function buildTabs() {
    if (!menuTabsWrap) return;
    const tabs = [{ id: 'all', title: 'Full Menu' }, ...MENU.map((c) => ({ id: c.id, title: c.title }))];
    menuTabsWrap.innerHTML = tabs
      .map(
        (t) =>
          `<button class="menu-tab${t.id === activeCat ? ' active' : ''}" data-cat="${t.id}" type="button">${t.title}</button>`
      )
      .join('');

    menuTabsWrap.querySelectorAll('.menu-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.cat;
        menuTabsWrap.querySelectorAll('.menu-tab').forEach((b) => b.classList.toggle('active', b === btn));
        renderMenu();
      });
    });
  }

  function renderFloater(cfg, posClass, sy, srot) {
    if (cfg.type === 'sprite') {
      return `<div class="cutout-floater f-sprite ${posClass}" style="${spriteStyle(cfg.key)}" data-scroll-y="${sy}" data-scroll-rot="${srot}" aria-hidden="true"></div>`;
    }
    const src = window.SEOUL_CUTOUTS?.[cfg.key] || '';
    return `<img class="cutout-floater ${posClass}" data-cutout="${cfg.key}" src="${src}" data-scroll-y="${sy}" data-scroll-rot="${srot}" alt="" aria-hidden="true" />`;
  }

  function renderMenu() {
    if (!menuContainer) return;
    const q = searchQuery.trim().toLowerCase();
    let html = '';
    let totalShown = 0;
    let chapterIndex = 0;

    MENU.forEach((cat) => {
      if (activeCat !== 'all' && cat.id !== activeCat) return;
      const cm = CHAPTER_META[cat.id] || CHAPTER_META['espresso-corner'];

      let firstItem = null;
      let groupsHtml = '';

      cat.groups.forEach((grp) => {
        const filtered = grp.items.filter((item) => {
          if (!q) return true;
          return (
            item.name.toLowerCase().includes(q) ||
            item.desc.toLowerCase().includes(q) ||
            grp.name.toLowerCase().includes(q)
          );
        });
        if (!filtered.length) return;
        totalShown += filtered.length;
        if (!firstItem) firstItem = { item: filtered.find((i) => i.special) || filtered[0], group: grp.name };

        groupsHtml += `
          <div class="menu-group-title">
            <span>${grp.name}</span>
            <span class="menu-group-tag">${grp.tag}</span>
          </div>
          <div class="editorial-menu-list">
            ${filtered
              .map((item) => {
                const vis = pickItemVisual(cat.id, grp.name, item);
                const thumbHtml =
                  vis.type === 'sprite'
                    ? `<span class="thumb-sprite" style="${spriteStyle(vis.key)}"></span>`
                    : vis.type === 'img'
                    ? `<img src="${vis.src}" alt="${item.name}" loading="lazy" />`
                    : `<img data-cutout="${vis.key}" src="${window.SEOUL_CUTOUTS?.[vis.key] || ''}" alt="${item.name}" />`;

                const safeName = item.name.replace(/"/g, '&quot;');
                const safeDesc = item.desc.replace(/"/g, '&quot;');
                const visKey = vis.type === 'cutout' ? vis.key : vis.type === 'img' ? vis.src : cm.heroCutout;

                return `
                  <div class="editorial-row"
                       data-chapter="${cat.id}"
                       data-item-name="${safeName}"
                       data-item-price="₹${item.price}"
                       data-item-desc="${safeDesc}"
                       data-item-vis="${visKey}"
                       data-item-group="${grp.name}">
                    <div class="row-thumb">${thumbHtml}</div>
                    <div class="row-main">
                      <div class="row-title-line">
                        <h4 class="menu-item-name">${item.name}</h4>
                        ${item.special ? `<span class="special-badge">★ Special</span>` : ''}
                      </div>
                      <p class="menu-item-desc">${item.desc}</p>
                    </div>
                    <div class="row-actions">
                      <span class="menu-item-price">₹${item.price}</span>
                      <button class="add-tray-btn" type="button" data-add-name="${safeName}" data-add-price="${item.price}">
                        + Tray
                      </button>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        `;
      });

      if (groupsHtml && firstItem) {
        const reversed = chapterIndex % 2 === 1;
        chapterIndex++;
        const heroSrc = window.SEOUL_CUTOUTS?.[cm.heroCutout] || '';

        html += `
          <div class="menu-chapter${reversed ? ' is-reversed' : ''}" data-theme="${cm.theme}" data-chapter-box="${cat.id}">
            <div class="chapter-watermark" data-scroll-x="${reversed ? 90 : -90}" aria-hidden="true">${cm.watermark}</div>
            <div class="container chapter-layout">
              <div class="chapter-visual-col">
                <div class="cutout-stage">
                  <div class="cutout-halo" data-scroll-y="-18"></div>
                  <div class="cutout-ring"></div>
                  ${renderFloater(cm.floatTL, 'f-tl', -48, -18)}
                  <img class="cutout-hero-img" data-cutout="${cm.heroCutout}" src="${heroSrc}" data-scroll-y="32" data-scroll-rot="${reversed ? -6 : 6}" alt="${firstItem.item.name}" />
                  ${renderFloater(cm.floatBR, 'f-br', 44, 16)}
                </div>
                <div class="cutout-spotlight">
                  <div class="spotlight-kicker">${firstItem.group}</div>
                  <div class="spotlight-title">
                    <span class="sp-name">${firstItem.item.name}</span>
                    <span class="spotlight-price sp-price">₹${firstItem.item.price}</span>
                  </div>
                  <p class="spotlight-desc sp-desc">${firstItem.item.desc}</p>
                </div>
              </div>

              <div class="chapter-list-col">
                <div class="chapter-head">
                  <span class="chapter-num">${cm.num}</span>
                  <h3>${cat.title}</h3>
                  <p>${cat.subtitle}</p>
                </div>
                ${groupsHtml}
              </div>
            </div>
          </div>
        `;
      }
    });

    if (!totalShown) {
      menuContainer.innerHTML = `<div class="menu-empty">No drinks or desserts matched "${searchQuery}". Try "Matcha", "Latte", or "Mojito".</div>`;
    } else {
      menuContainer.innerHTML = html;
      hydrateCutouts(window.SEOUL_CUTOUTS);
      bindMenuInteractions();
      refreshScrollNodes();
    }
  }

  function bindMenuInteractions() {
    // Add to tray button
    menuContainer.querySelectorAll('.add-tray-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        addToTray(btn.dataset.addName, Number(btn.dataset.addPrice));
      });
    });

    // Hover / tap any menu row to smoothly update that chapter's floating cut-out spotlight!
    menuContainer.querySelectorAll('.editorial-row').forEach((row) => {
      const activate = () => {
        const chapId = row.dataset.chapter;
        const box = menuContainer.querySelector(`[data-chapter-box="${chapId}"]`);
        if (!box) return;
        box.querySelectorAll('.editorial-row.is-active').forEach((r) => r.classList.remove('is-active'));
        row.classList.add('is-active');

        const spName = box.querySelector('.sp-name');
        const spPrice = box.querySelector('.sp-price');
        const spDesc = box.querySelector('.sp-desc');
        const spKicker = box.querySelector('.spotlight-kicker');
        const heroImg = box.querySelector('.cutout-hero-img');

        if (spName) spName.textContent = row.dataset.itemName;
        if (spPrice) spPrice.textContent = row.dataset.itemPrice;
        if (spDesc) spDesc.textContent = row.dataset.itemDesc;
        if (spKicker) spKicker.textContent = row.dataset.itemGroup;

        const visKey = row.dataset.itemVis;
        const nextSrc = window.SEOUL_CUTOUTS?.[visKey] || (visKey && visKey.includes('/') ? visKey : null);
        if (heroImg && nextSrc && heroImg.src !== nextSrc) {
          heroImg.classList.add('is-swapping');
          setTimeout(() => {
            heroImg.src = nextSrc;
            heroImg.classList.remove('is-swapping');
          }, 150);
        }
      };

      row.addEventListener('mouseenter', activate);
      row.addEventListener('click', activate);
    });
  }

  /* ========================================================================
     GLOBAL EMBERLEAF SCROLL-SCRUB PHYSICS (Menu, Café, Contact & Footer)
     ======================================================================== */
  let scrollNodes = [];
  function refreshScrollNodes() {
    scrollNodes = Array.from(document.querySelectorAll('[data-scroll-y], [data-scroll-x], [data-scroll-rot]'));
  }

  function tickGlobalScrollScrub() {
    requestAnimationFrame(tickGlobalScrollScrub);
    if (REDUCED || !scrollNodes.length) return;
    const vh = window.innerHeight || 900;

    for (let i = 0; i < scrollNodes.length; i++) {
      const el = scrollNodes[i];
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -160 || rect.top > vh + 160) continue;
      // Normalized viewport progress: -1 (entering bottom) -> 0 (center) -> +1 (leaving top)
      const prog = ((vh * 0.5) - (rect.top + rect.height * 0.5)) / (vh * 0.85);
      const p = Math.max(-1.2, Math.min(1.2, prog));
      const dy = (parseFloat(el.dataset.scrollY) || 0) * p;
      const dx = (parseFloat(el.dataset.scrollX) || 0) * p;
      const rot = (parseFloat(el.dataset.scrollRot) || 0) * p;

      if (el.classList.contains('chapter-watermark') || el.classList.contains('contact-watermark')) {
        el.style.transform = `translate3d(calc(-50% + ${dx.toFixed(1)}px), ${dy.toFixed(1)}px, 0)`;
      } else {
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      }
    }
  }

  /* ========================================================================
     ORDER TRAY DRAWER
     ======================================================================== */
  function addToTray(name, price) {
    const existing = tray.get(name);
    if (existing) existing.qty += 1;
    else tray.set(name, { name, price, qty: 1 });
    updateTrayUI();
    showToast(`Added ${name} to your tray`);
  }

  function changeQty(name, delta) {
    const item = tray.get(name);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) tray.delete(name);
    updateTrayUI();
  }

  function updateTrayUI() {
    let count = 0;
    let total = 0;
    tray.forEach((it) => {
      count += it.qty;
      total += it.price * it.qty;
    });
    if (trayCountEl) trayCountEl.textContent = count;
    if (trayTotalEl) trayTotalEl.textContent = `₹${total}`;

    if (!trayItemsEl) return;
    if (!tray.size) {
      trayItemsEl.innerHTML = `<p style="color:var(--ink-soft);font-size:14px;line-height:1.6;">Your Seoul Sip tray is empty. Tap <strong>+ Tray</strong> on any coffee, matcha, mocktail, or dessert from our menu.</p>`;
      return;
    }

    trayItemsEl.innerHTML = Array.from(tray.values())
      .map(
        (it) => `
        <div class="tray-item">
          <div>
            <strong style="font-family:var(--font-display);font-size:16px;display:block;">${it.name}</strong>
            <span style="font-size:13px;color:var(--head);font-weight:700;">₹${it.price * it.qty}</span>
          </div>
          <div class="tray-qty">
            <button type="button" data-qty-name="${it.name.replace(/"/g, '&quot;')}" data-qty-delta="-1" aria-label="Decrease quantity">−</button>
            <span>${it.qty}</span>
            <button type="button" data-qty-name="${it.name.replace(/"/g, '&quot;')}" data-qty-delta="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
      `
      )
      .join('');

    trayItemsEl.querySelectorAll('button[data-qty-name]').forEach((btn) => {
      btn.addEventListener('click', () => {
        changeQty(btn.dataset.qtyName, Number(btn.dataset.qtyDelta));
      });
    });
  }

  function openTray() {
    trayDrawer.classList.add('open');
    trayBackdrop.classList.add('open');
  }
  function closeTray() {
    trayDrawer.classList.remove('open');
    trayBackdrop.classList.remove('open');
  }

  document.getElementById('openTrayBtn')?.addEventListener('click', openTray);
  document.getElementById('closeTrayBtn')?.addEventListener('click', closeTray);
  trayBackdrop?.addEventListener('click', closeTray);

  document.getElementById('placeOrderBtn')?.addEventListener('click', () => {
    if (!tray.size) {
      showToast('Add at least one drink or dessert first!');
      return;
    }
    const lines = [];
    let total = 0;
    tray.forEach((it) => {
      lines.push(`• ${it.qty}× ${it.name} — ₹${it.price * it.qty}`);
      total += it.price * it.qty;
    });
    const summary = `Hi Seoul Sip! I'd like to order:\n${lines.join('\n')}\nTotal: ₹${total}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summary).catch(() => {});
    }
    showToast(`Order summary copied (₹${total}) — ready for café counter / WhatsApp!`);
    closeTray();
  });

  /* ========================================================================
     GALLERY LIGHTBOX
     ======================================================================== */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  document.querySelectorAll('.cafe-photo-card').forEach((card) => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      if (!img || !lightbox || !lightboxImg) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add('open');
    });
  });
  document.getElementById('lightboxClose')?.addEventListener('click', () => lightbox?.classList.remove('open'));
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.classList.remove('open');
  });

  /* ========================================================================
     CONCIERGE TOPIC CHIPS, GUEST SLIDER, COPY ACTIONS & FORMS
     ======================================================================== */
  const topicInput = document.getElementById('cTopic');
  const guestWrap = document.getElementById('guestRangeWrap');
  const guestSlider = document.getElementById('cGuests');
  const guestValEl = document.getElementById('guestCountVal');

  function setTopic(val) {
    if (topicInput) topicInput.value = val;
    document.querySelectorAll('.topic-chip').forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.topic === val);
    });
    const needsGuests = /bulk|pop-up|event/i.test(val);
    if (guestWrap) {
      guestWrap.classList.toggle('open', needsGuests);
      guestWrap.setAttribute('aria-hidden', String(!needsGuests));
    }
  }

  document.querySelectorAll('.topic-chip').forEach((chip) => {
    chip.addEventListener('click', () => setTopic(chip.dataset.topic));
  });

  // Clicking "Book The Pop-Up Bar" auto-selects Pop-Up Bar chip & opens guest slider!
  document.querySelectorAll('[data-select-topic]').forEach((el) => {
    el.addEventListener('click', () => setTopic(el.dataset.selectTopic));
  });

  guestSlider?.addEventListener('input', (e) => {
    if (guestValEl) guestValEl.textContent = `${e.target.value} Cups`;
  });

  // One-click copy for @seoul__sip handle & phone number
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const txt = btn.dataset.copy;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(() => {});
      }
      showToast(`Copied ${txt}`);
    });
  });

  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = contactForm.querySelector('[name="name"]')?.value?.trim() || 'Friend';
    const topic = topicInput?.value || 'Inquiry';
    if (formStatus) {
      formStatus.textContent = `Thank you, ${name}! Your "${topic}" note has been delivered to the Seoul Sip team.`;
    }
    showToast('Note sent to Seoul Sip!');
    contactForm.reset();
    setTopic('General Visit / Feedback');
  });

  const newsletterForm = document.getElementById('newsletterForm');
  newsletterForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Welcome to the Seoul Sip Craft Club!');
    newsletterForm.reset();
  });

  /* ========================================================================
     SMOOTH ANCHOR LINKS & SCROLL REVEALS
     ======================================================================== */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href').slice(1);
      if (!id) return;
      if (id === 'top') {
        e.preventDefault();
        if (window.SEOUL_STORY) window.SEOUL_STORY.jumpToState(0);
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        if (window.SEOUL_STORY) window.SEOUL_STORY.scrollToEl(target);
        else target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  menuSearch?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderMenu();
  });

  buildTabs();
  renderMenu();
  updateTrayUI();
  refreshScrollNodes();
  tickGlobalScrollScrub();
})();
