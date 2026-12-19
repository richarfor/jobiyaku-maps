'use strict';
(() => {
  const links = [...document.querySelectorAll('aside.toc ul ul a')];
  const map = new Map(links.map(a => [decodeURIComponent(a.hash.slice(1)), a]));
  const heads = [...document.querySelectorAll('main.doc h3[id]')].filter(h => map.has(h.id));
  const rail = document.querySelector('aside.rail');
  // 節（h3）ごとに、その中の小見出し（h4）を集めておく
  const subs = new Map();
  heads.forEach(h => { const list = []; for (let n = h.nextElementSibling; n && !/^H[23]$/.test(n.tagName); n = n.nextElementSibling) if (n.tagName === 'H4') list.push(n); subs.set(h, list); });
  let k = 0; subs.forEach(list => list.forEach(h => { if (!h.id) h.id = 'sub-' + (++k); }));
  let cur = null, curHead = null, railLinks = [];
  const drawRail = h => {
    if (!rail) return;
    const list = h ? subs.get(h) : [];
    if (!list || !list.length) { rail.innerHTML = ''; railLinks = []; return; }
    rail.innerHTML = `<p>この節の内容</p><ul>${list.map(x => `<li><a href="#${x.id}">${x.textContent}</a></li>`).join('')}</ul>`;
    railLinks = [...rail.querySelectorAll('a')].map((a, i) => [list[i], a]);
  };
  const setToc = a => { if (a === cur) return; cur?.classList.remove('active'); a?.classList.add('active'); cur = a;
    if (a) { const box = a.closest('aside'); const r = a.getBoundingClientRect(), b = box.getBoundingClientRect(); if (r.top < b.top + 40 || r.bottom > b.bottom - 40) box.scrollTop += r.top - b.top - b.height / 3; } };
  const onScroll = () => {
    const y = innerHeight * 0.3; let last = null;
    for (const h of heads) { if (h.getBoundingClientRect().top <= y) last = h; else break; }
    if (last !== curHead) { curHead = last; drawRail(last); }
    setToc(last ? map.get(last.id) : null);
    let sub = null; for (const [h, a] of railLinks) { a.classList.remove('active'); if (h.getBoundingClientRect().top <= y) sub = a; }
    sub?.classList.add('active');
  };
  addEventListener('scroll', onScroll, {passive: true}); onScroll();
  const btn = document.querySelector('.toc-toggle');
  btn?.addEventListener('click', () => { const o = document.body.classList.toggle('toc-open'); btn.setAttribute('aria-expanded', o); btn.textContent = o ? '閉じる' : '目次'; });
  document.querySelectorAll('aside.toc a').forEach(a => a.addEventListener('click', () => { if (document.body.classList.contains('toc-open')) btn.click(); }));
})();

// ---- 図：拡大表示と、横スクロールの案内 ----
(() => {
  const figs = [...document.querySelectorAll('figure.dia:not(.strip)')];
  if (!figs.length) return;
  const v = document.createElement('div');
  v.className = 'viewer'; v.hidden = true; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true');
  v.innerHTML = '<div class="vbar"><span class="vtitle"></span><button data-z="-1" aria-label="縮小">−</button><button data-z="0">全体</button><button data-z="1" aria-label="拡大">＋</button><button data-x>閉じる</button></div><p class="vhint">スマートフォンを横向きにすると、図全体が見やすくなります。</p><div class="vbody"></div>';
  document.body.appendChild(v);
  const body = v.querySelector('.vbody'), title = v.querySelector('.vtitle');
  let svg = null, z = 1, base = 760;
  const fit = () => Math.min(1.6, (body.clientWidth - 32) / base);
  const apply = () => { if (svg) svg.style.width = Math.round(base * z) + 'px'; };
  const open = f => {
    const src = f.querySelector('svg'); svg = src.cloneNode(true);
    base = parseFloat((src.getAttribute('viewBox') || '0 0 760 1').split(/\s+/)[2]) || 760;
    title.textContent = f.querySelector('figcaption .cap')?.textContent.trim() || '図';
    body.innerHTML = ''; body.appendChild(svg);
    v.hidden = false; document.body.classList.add('viewer-open');
    z = Math.max(1, fit()); apply(); body.scrollTo(0, 0);
    v.querySelector('[data-x]').focus();
  };
  const close = () => { v.hidden = true; document.body.classList.remove('viewer-open'); body.innerHTML = ''; svg = null; };
  v.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-x')) return close();
    const d = +b.dataset.z;
    z = d === 0 ? fit() : Math.min(3, Math.max(0.3, z * (d > 0 ? 1.25 : 0.8))); apply();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !v.hidden) close(); });
  addEventListener('resize', () => { if (!v.hidden && z < 1) { z = fit(); apply(); } });

  figs.forEach(f => {
    const cap = f.querySelector('figcaption');
    const text = cap.textContent; cap.innerHTML = '';
    const bar = document.createElement('div'); bar.className = 'fig-bar';
    bar.innerHTML = `<span class="cap"></span><span class="fig-hint" hidden>横にスクロールできます</span><button class="fig-zoom" type="button">拡大して見る</button>`;
    bar.querySelector('.cap').textContent = text;
    cap.appendChild(bar);
    bar.querySelector('.fig-zoom').addEventListener('click', () => open(f));
    const sc = f.querySelector('.fig-scroll'), hint = bar.querySelector('.fig-hint');
    const check = () => { hint.hidden = !(sc.scrollWidth > sc.clientWidth + 4); };
    check(); addEventListener('resize', check, {passive: true});
  });
})();
