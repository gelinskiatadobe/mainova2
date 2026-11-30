/*
 * Mainova replica — shared chrome behaviour (header menus, drawer, announcement,
 * tooltips, footer collapse, floating navigation). Client-only, no framework.
 * Initial (t=0) state is untouched: everything here reacts to user input only.
 */
(() => {
  const qa = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const DESKTOP = window.matchMedia('(min-width: 768px)');

  /* ---- Announcement close ---- */
  qa('.announcement__close').forEach((btn) => btn.addEventListener('click', () => {
    const bar = btn.closest('.announcement');
    if (bar) bar.hidden = true;
  }));

  /* ---- Flyouts: one open at a time ---- */
  const toggles = qa('.main-nav__toggle, .main-nav__meta-btn');
  const lockScroll = () => {
    const anyOpen = toggles.some((t) => t.getAttribute('aria-expanded') === 'true');
    const drawerOpen = document.querySelector('.main-nav__drawer.is-open');
    document.documentElement.style.overflow = (!DESKTOP.matches && (anyOpen || drawerOpen)) ? 'hidden' : '';
  };
  const closeAll = (except) => {
    toggles.forEach((t) => {
      if (t === except) return;
      t.setAttribute('aria-expanded', 'false');
      const f = document.getElementById(t.getAttribute('aria-controls'));
      if (f) f.classList.remove('is-open');
    });
    lockScroll();
  };
  toggles.forEach((t) => t.addEventListener('click', () => {
    const open = t.getAttribute('aria-expanded') !== 'true';
    closeAll(t);
    t.setAttribute('aria-expanded', String(open));
    const f = document.getElementById(t.getAttribute('aria-controls'));
    if (f) {
      f.classList.toggle('is-open', open);
      lockScroll();
      if (open) {
        const input = f.querySelector('input[type="search"]');
        if (input) input.focus();
      }
    }
  }));
  qa('.flyout__close').forEach((b) => b.addEventListener('click', () => closeAll()));
  qa('.flyout__back').forEach((b) => b.addEventListener('click', () => closeAll()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
  document.addEventListener('click', (e) => {
    if (e.target.closest('.flyout, .main-nav__toggle, .main-nav__meta-btn, .main-nav__drawer-close')) return;
    closeAll();
  });

  /* ---- Mega-menu second level: tabs (hover/click on desktop, accordion on mobile) ---- */
  qa('.flyout__tabs').forEach((list) => {
    const tabs = qa(':scope > .flyout__tab', list);
    const activate = (tab, open) => {
      tabs.forEach((x) => {
        const on = x === tab && open;
        x.classList.toggle('is-open', on);
        const b = x.querySelector('.flyout__tab-btn[aria-expanded]');
        if (b) b.setAttribute('aria-expanded', String(on));
      });
    };
    tabs.forEach((tab) => {
      const btn = tab.querySelector('button.flyout__tab-btn');
      if (!btn) return;
      btn.addEventListener('click', () => activate(tab, !tab.classList.contains('is-open')));
      btn.addEventListener('mouseenter', () => { if (DESKTOP.matches) activate(tab, true); });
    });
  });

  /* ---- Mobile drawer ---- */
  const burger = document.querySelector('.main-nav__burger');
  const drawer = document.getElementById('main-nav-drawer');
  if (burger && drawer) {
    const set = (open) => {
      drawer.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      lockScroll();
    };
    burger.addEventListener('click', (e) => { e.preventDefault(); set(true); });
    qa('.main-nav__drawer-close').forEach((b) => b.addEventListener('click', () => { set(false); closeAll(); }));
  }

  /* ---- Tooltips (data-tip holds trusted, captured HTML from the source page) ---- */
  let bubble = null;
  let owner = null;
  const hideTip = () => {
    if (bubble) bubble.remove();
    if (owner) owner.setAttribute('aria-expanded', 'false');
    bubble = null; owner = null;
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tip]');
    if (!t) { if (bubble && !e.target.closest('.tip-bubble')) hideTip(); return; }
    e.preventDefault();
    if (owner === t) { hideTip(); return; }
    hideTip();
    bubble = document.createElement('div');
    bubble.className = 'tip-bubble';
    bubble.setAttribute('role', 'tooltip');
    bubble.innerHTML = t.getAttribute('data-tip');
    document.body.append(bubble);
    const r = t.getBoundingClientRect();
    const w = bubble.offsetWidth;
    const left = Math.max(8, Math.min(window.scrollX + r.left + r.width / 2 - w / 2, window.scrollX + document.documentElement.clientWidth - w - 8));
    bubble.style.left = `${left}px`;
    bubble.style.top = `${window.scrollY + r.bottom + 8}px`;
    owner = t;
    t.setAttribute('aria-expanded', 'true');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideTip(); });

  /* ---- Footer collapse (mobile) ---- */
  qa('.site-footer__toggle').forEach((b) => b.addEventListener('click', () => {
    b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true'));
  }));

  /* ---- Floating navigation: back to top ---- */
  const top = document.querySelector('.floatnav__top');
  if (top) {
    top.querySelector('button').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    window.addEventListener('scroll', () => { top.hidden = window.scrollY < window.innerHeight; }, { passive: true });
  }
})();
