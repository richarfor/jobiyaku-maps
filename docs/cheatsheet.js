// チートシートをどのページからでも開けるようにする。
// 中身は tools/make_cheatsheet.py が作った data/cheatsheet.json で、
// 解説ページの表・ヒートマップと同じ出所。ここで数字を持たない。
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let data = null, tiers = null, dlg = null;

  const money = y => y == null ? '―' : '約' + (y < 1 ? y.toFixed(2) : y < 10 ? y.toFixed(1) : Math.round(y)) + '円';

  function shelfHtml(sh) {
    return `<section class="cs-shelf"><h3>${esc(sh.short)}<span>${esc(sh.title)}</span></h3>
      <ul>${sh.rows.map(r => `<li>
        <span class="cs-n">${esc(r.name)}</span>
        <span class="tier t-${esc(r.tier)}"${r.tiercond ? ` title="${esc(r.tiercond)}の製品のみ"` : ''}>${esc((tiers[r.tier] || {}).label || r.tier)}${r.tiercond ? '※' : ''}</span>
        <span class="cs-m">${r.max1d ? '1日 ' + esc(r.max1d) + 'まで' : (r.std && r.std.includes('対象外') ? '基準の対象外' : '上限は箱で確認')}</span>
        <span class="cs-y">${money(r.yen)}${r.pos ? `<i>棚の中では${esc(r.pos)}</i>` : ''}</span>
      </li>`).join('')}</ul></section>`;
  }

  async function build() {
    if (data) return;
    const [cs, ing, svg] = await Promise.all([
      fetch('data/cheatsheet.json').then(r => r.json()),
      fetch('data/ingredients.json').then(r => r.json()),
      fetch(matchMedia('(max-width: 640px)').matches ? 'data/cheat-heat-m.svg' : 'data/cheat-heat.svg')
        .then(r => r.text()).catch(() => ''),
    ]);
    data = cs;
    tiers = Object.fromEntries(ing.tiers.map(t => [t.code, t]));
    dlg.querySelector('.cs-body').innerHTML =
      `<p class="hint">「中身の値段」は、その成分を承認基準の1日最大分量まで使ったとき、同じ成分の処方薬（いちばん安い単味のもの）の薬価でいくらになるかです。国が決めた値段なのでブランド料は入っていません。金額の大小は効き目の順位ではありません。</p>`
      + (svg ? `<figure class="cs-heat">${svg}</figure>` : '')
      + data.shelves.map(shelfHtml).join('');
  }

  function ensure() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.id = 'cheatdlg';
    dlg.innerHTML = `<div class="cs-head"><h2>チートシート</h2>
      <button class="ghost cs-close" aria-label="閉じる">閉じる</button></div>
      <div class="cs-body"><p class="hint">読み込んでいます…</p></div>`;
    document.body.appendChild(dlg);
    dlg.querySelector('.cs-close').onclick = () => dlg.close();
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    return dlg;
  }

  async function open() {
    ensure();
    if (!dlg.open) dlg.showModal();
    try { await build(); }
    catch { dlg.querySelector('.cs-body').innerHTML = '<p class="hint">チートシートを読み込めませんでした。解説ページの「薬の全体マップ」で同じ表が見られます。</p>'; }
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cheat]');
    if (!b) return;
    e.preventDefault();
    open();
  });
})();
