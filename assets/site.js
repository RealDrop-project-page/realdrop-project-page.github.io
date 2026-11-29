(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Explore menu
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });

  // Reveal on scroll
  const rio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => rio.observe(el));

  // Lazy videos: load + play when visible, pause when not
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) {
      if (v.dataset.src && !v.src) { v.src = v.dataset.src; }
      if (!reduce) v.play().catch(() => {});
    } else if (!v.paused) v.pause();
  }), { threshold: 0.25 });
  $$('video[data-src]').forEach(v => vio.observe(v));

  // Hero video
  const hv = $('#heroV');
  if (hv && reduce) hv.pause();

  if (document.getElementById('hlTrack')) {
  // Highlights carousel arrows
  const track = $('#hlTrack'), prev = $('#hlPrev'), next = $('#hlNext');
  const step = () => (track.firstElementChild.getBoundingClientRect().width + 20);
  const upd = () => {
    prev.disabled = track.scrollLeft < 8;
    next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 8;
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
  track.addEventListener('scroll', upd, { passive: true });
  addEventListener('resize', upd); upd();

  }

  // Segmented tabs
  $$('[data-tabs]').forEach(list => {
    const tabs = $$('[role=tab]', list);
    const select = t => {
      tabs.forEach(x => {
        const on = x === t;
        x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
        const p = document.getElementById(x.getAttribute('aria-controls'));
        p.hidden = !on;
        $$('video', p).forEach(v => { if (!on && !v.paused) v.pause(); });
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); select(n); }
      });
    });
  });

  // Lightbox for figures
  const lb = $('#lb'), lbi = $('img', lb);
  function closeLb() { lb.hidden = true; lbi.src = ''; }
  $$('img.zoom').forEach(img => img.addEventListener('click', () => { lbi.src = img.src; lbi.alt = img.alt; lb.hidden = false; }));
  lb.addEventListener('click', closeLb);

  // Copy BibTeX
  const cb = $('#copyBib');
  cb.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('#bibtex').textContent); cb.textContent = 'Copied'; }
    catch { cb.textContent = 'Select and copy'; }
    setTimeout(() => cb.textContent = 'Copy', 1600);
  });
})();
