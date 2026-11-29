(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Videos load when first shown and play only while on screen.
  const load = v => { if (!v.src && v.dataset.src) v.src = v.dataset.src; };
  const visible = new Set();
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      const v = e.target;
      if (e.isIntersecting) {
        visible.add(v);
        if (!v.closest('[hidden]')) { load(v); if (!reduce) v.play().catch(() => {}); }
      } else {
        visible.delete(v);
        v.pause();
      }
    }
  }, { rootMargin: '200px 0px' });
  document.querySelectorAll('video').forEach(v => io.observe(v));

  // Tabs
  document.querySelectorAll('[data-tabs]').forEach(group => {
    const tabs = [...group.querySelectorAll('[role="tab"]')];
    const select = (tab, focus) => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        panel.hidden = !on;
        panel.querySelectorAll('video').forEach(v => {
          if (!on) { v.pause(); return; }
          load(v);
          if (!reduce && visible.has(v)) v.play().catch(() => {});
        });
      });
      if (focus) tab.focus();
    };
    tabs.forEach(t => t.addEventListener('click', () => select(t)));
    group.addEventListener('keydown', e => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });

  // Figure lightbox
  const lb = document.getElementById('lb');
  const lbImg = lb.querySelector('img');
  document.querySelectorAll('.plate img').forEach(img => img.addEventListener('click', () => {
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lb.hidden = false;
  }));
  const close = () => { lb.hidden = true; lbImg.removeAttribute('src'); };
  lb.addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });

  // Copy BibTeX
  const btn = document.getElementById('copyBib');
  if (btn) btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById('bibtex').textContent);
      btn.textContent = 'Copied';
    } catch { btn.textContent = 'Press ⌘C'; }
    setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
  });
})();
