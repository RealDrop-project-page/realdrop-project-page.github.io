(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Videos load when first shown and play only while on screen.
  const load = v => { if (!v.src && v.dataset.src) { v.preload = 'metadata'; v.src = v.dataset.src; } };
  const visible = new Set();
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      const v = e.target;
      if (e.isIntersecting) {
        visible.add(v);
        if (!v.closest('[hidden]')) load(v);
      } else {
        visible.delete(v);
        v.pause();
      }
    }
  }, { rootMargin: '200px 0px' });
  document.querySelectorAll('video').forEach(v => io.observe(v));

  // Click-to-play frames: no native control bar, so burned-in references stay visible
  document.querySelectorAll('.frame').forEach(fr => {
    const v = fr.querySelector('video'); if (!v) return;
    fr.classList.add('is-paused');
    fr.tabIndex = 0; fr.setAttribute('role', 'button'); fr.setAttribute('aria-label', 'Play or pause video');
    const toggle = () => { load(v); if (v.paused) v.play().catch(() => {}); else v.pause(); };
    fr.addEventListener('click', toggle);
    fr.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    v.addEventListener('play', () => fr.classList.remove('is-paused'));
    v.addEventListener('pause', () => fr.classList.add('is-paused'));

    // Seek bar under the frame (outside the picture, so it never covers anything)
    const bar = document.createElement('div'); bar.className = 'scrub';
    bar.innerHTML = '<input type="range" min="0" max="1000" step="1" value="0" aria-label="Seek"><span class="scrub__t">0:00</span>';
    fr.after(bar);
    const r = bar.querySelector('input'), t = bar.querySelector('.scrub__t');
    const fmt = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';
    let drag = false;
    const paint = () => { const p = v.duration ? v.currentTime / v.duration : 0; r.value = Math.round(p * 1000); r.style.setProperty('--p', (p * 100) + '%'); t.textContent = fmt(v.currentTime) + ' / ' + fmt(v.duration); };
    v.addEventListener('timeupdate', () => { if (!drag) paint(); });
    v.addEventListener('loadedmetadata', paint);
    const seek = () => { load(v); const go = () => { v.currentTime = r.value / 1000 * v.duration; paint(); }; v.duration ? go() : v.addEventListener('loadedmetadata', go, { once: true }); };
    r.addEventListener('pointerdown', () => { drag = true; });
    r.addEventListener('input', () => { r.style.setProperty('--p', (r.value / 10) + '%'); seek(); });
    r.addEventListener('change', () => { drag = false; seek(); });
    r.addEventListener('pointerup', () => { drag = false; });
  });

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
