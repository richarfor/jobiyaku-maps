'use strict';
/* 解説ページの「値段を確かめる道具」。*Widget: price-tools* の場所に入る。 */
(() => {
  const host = document.querySelector('[data-widget="price-tools"]');
  if (!host) return;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  host.innerHTML = '<p class="hint">読み込んでいます…</p>';
  let D = null, loaded = false;

  // 画面に入ったときに初めて読み込む（薬価データは数MBあるため）
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting) && !loaded) { loaded = true; io.disconnect(); boot(); } }, {rootMargin: '400px'});
  io.observe(host);

  async function boot() {
    try { D = await (await fetch('data/ingredients.json')).json(); } catch (e) { host.innerHTML = '<p class="hint">成分辞書を読み込めませんでした。</p>'; return; }
    const ok = await Yakka.load();
    if (!ok) {
      host.innerHTML = '<div class="wbox"><p class="hint">国の薬価データ（<code>docs/data/yakka.json</code>）がまだ入っていないため、ここでの計算はできません。リポジトリの Actions から「薬価リストを更新」を実行すると、この場所に値段の比較が出ます。</p></div>';
      return;
    }
    render();
  }

  // 処方でも使われている成分だけを選べるようにする
  function candidates() {
    return D.ingredients.filter(i => i.rx && i.rx.length && Yakka.forIngredient(i.name).length)
      .sort((a, b) => (a.area + a.name).localeCompare(b.area + b.name, 'ja'));
  }

  function render() {
    const cands = candidates();
    const pre = cands.find(i => i.name === 'ロキソプロフェン') || cands[0];
    host.innerHTML = `
      <div class="wbox">
        <p class="wtitle">同じ成分でも、値段はどこまで違うか</p>
        <p class="hint">成分を選ぶと、その成分の処方薬の薬価の幅と、先発品・後発品の差が出ます。中身が同じ分子でも値段がどれだけ違うかを見るための道具です。下のほうに、手元の箱の値段と並べる欄もあります。<br>国の薬価基準収載品目リスト（${Yakka.rows.length.toLocaleString()}品目${Yakka.meta?.source_date ? '・' + esc(Yakka.meta.source_date) : ''}）から、その場で計算します。</p>
        <label class="wlabel">成分を選ぶ
          <select id="pw-ing">${cands.map(i => `<option value="${esc(i.name)}"${i === pre ? ' selected' : ''}>${esc(i.name)}（${esc(D.areas[i.area] || '')}）</option>`).join('')}</select>
        </label>
        <div id="pw-kinds"></div>
        <div id="pw-out"></div>
      </div>
      <div class="wbox">
        <p class="wtitle">総合かぜ薬の成分を、処方でそろえると</p>
        <p class="hint">かぜ薬1箱に入っている成分を、処方薬の薬価で1つずつ見た場合です。1箱に何種類も詰め合わせることの意味が、金額で見えます。</p>
        <div id="pw-cold"></div>
      </div>`;
    document.getElementById('pw-ing').addEventListener('change', e => one(e.target.value));
    one(pre.name);
    cold();
  }

  function one(name, kind) {
    const out = document.getElementById('pw-out'), kbox = document.getElementById('pw-kinds');
    const ing = D.ingredients.find(i => i.name === name);
    const all = Yakka.forIngredient(name);
    // 飲み薬と貼り薬では1単位の意味が違うので、剤形の区分ごとに分けて見る
    const kinds = [...new Set(all.map(r => r[5]).filter(Boolean))];
    if (!kind) kind = kinds.includes(name.includes('外用') ? '外用薬' : '内用薬') ? (name.includes('外用') ? '外用薬' : '内用薬') : kinds[0];
    kbox.innerHTML = kinds.length > 1
      ? `<p class="wkind">剤形：${kinds.map(k => `<button type="button" class="kbtn${k === kind ? ' on' : ''}" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</p>` : '';
    kbox.querySelectorAll('.kbtn').forEach(b => b.onclick = () => one(name, b.dataset.k));
    const rs = all.filter(r => r[5] === kind), s = Yakka.summary(rs);
    if (!s) { out.innerHTML = '<p class="hint">この成分の処方品目が見つかりませんでした。</p>'; return; }
    const g = s.generic, b = s.brand;
    const peers = s.cls ? Yakka.inClass(s.cls).filter(r => r[5] === kind) : [];
    const same = b && g && b.max > 0 ? (b.max / g.min) : null;

    out.innerHTML = `
      <table class="kv">
        <tr><th>処方での品目数</th><td>${s.n}品目（${esc(kind)}）</td></tr>
        <tr><th>薬価の幅</th><td>${Yakka.yen(s.min)} 〜 ${Yakka.yen(s.max)}<span class="sub">規格（1錠あたりの量など）が違うと値段も違います</span></td></tr>
        ${b ? `<tr><th>先発品</th><td>${b.n}品目　${Yakka.yen(b.min)}${b.min !== b.max ? ' 〜 ' + Yakka.yen(b.max) : ''}</td></tr>` : ''}
        ${g ? `<tr><th>後発品</th><td>${g.n}品目　${Yakka.yen(g.min)}${g.min !== g.max ? ' 〜 ' + Yakka.yen(g.max) : ''}<span class="sub">有効成分は先発品と同じ分子です</span></td></tr>` : ''}
        ${same && same >= 1.3 ? `<tr><th>同じ分子なのに</th><td>いちばん高い先発品は、いちばん安い後発品の<b>約${same.toFixed(1)}倍</b>の薬価です。値段の差は、中身の分子の差ではありません。</td></tr>` : ''}
        <tr><th>3割負担なら</th><td>${Yakka.yen(s.min * 0.3)} 〜 ${Yakka.yen(s.max * 0.3)}（1錠・1枚などの1単位あたりの薬代）<span class="sub">このほかに診察料・調剤料などがかかります</span></td></tr>
        ${ing && ing.otc && ing.otc.length ? `<tr><th>市販薬の例</th><td>${esc(ing.otc.join('、'))}<span class="sub">市販の値段は店が決めるため、ここには出せません。下の計算に手元の箱の値段を入れてください</span></td></tr>` : ''}
      </table>
      ${peers.length > 3 ? `<p class="wsub">同じ効果群（薬効分類 ${esc(s.cls)}）${peers.length}品目の中での位置</p>${distMap(peers, rs, name)}` : ''}
      <p class="wsub">手元の箱と並べる</p>
      <p class="hint">箱の値段・入数・1回に飲む数を入れると、市販で1回分いくらかと、同じ成分を処方で受け取ったときの薬代が並びます。</p>
      <div class="wcalc">
        <label>箱の値段 <input type="number" id="pw-price" min="0" step="1" placeholder="980"><span>円</span></label>
        <label>入数 <input type="number" id="pw-count" min="1" step="1" placeholder="12"><span>錠</span></label>
        <label>1回に飲む数 <input type="number" id="pw-dose" min="1" step="1" value="1"><span>錠</span></label>
      </div>
      <p class="hint">入数と1回に飲む数は、手元の箱の表示を見て入れてください。</p>
      <div id="pw-cmp"></div>`;
    const calc = () => {
      const p = +document.getElementById('pw-price').value, c = +document.getElementById('pw-count').value, d = +document.getElementById('pw-dose').value || 1;
      const el = document.getElementById('pw-cmp');
      if (!(p > 0 && c > 0)) { el.innerHTML = ''; return; }
      const otc1 = p / c * d, rx1lo = s.min * 0.3 * d, rx1hi = s.max * 0.3 * d;
      el.innerHTML = `<table class="kv">
        <tr><th>市販（1回分）</th><td><b>${Yakka.yen(otc1)}</b>　薬代のほかに要るものはありません</td></tr>
        <tr><th>処方（1回分）</th><td><b>${Yakka.yen(rx1lo)} 〜 ${Yakka.yen(rx1hi)}</b>　3割負担の薬代だけ。診察料・調剤料が別にかかります</td></tr>
      </table><p class="hint">同じ成分でも規格が違えば1錠の量が違います。量までそろえた比較ではありません。</p>`;
    };
    ['pw-price', 'pw-count', 'pw-dose'].forEach(id => document.getElementById(id).addEventListener('input', calc));
  }

  function cold() {
    const el = document.getElementById('pw-cold');
    const want = ['アセトアミノフェン', 'クロルフェニラミン', 'デキストロメトルファン', 'ブロムヘキシン', 'dl-メチルエフェドリン'];
    const rowsOut = [];
    for (const w of want) {
      const ing = D.ingredients.find(i => Yakka.norm(i.name).startsWith(Yakka.norm(w))) || {name: w, purpose: ''};
      const rs = Yakka.forIngredient(ing.name, '内用薬');
      const s = Yakka.summary(rs);
      rowsOut.push([ing.name, ing.purpose || '', s]);
    }
    const found = rowsOut.filter(r => r[2]);
    const lo = found.reduce((a, r) => a + r[2].min, 0), hi = found.reduce((a, r) => a + r[2].max, 0);
    el.innerHTML = `<table class="kv">
      ${rowsOut.map(r => `<tr><th>${esc(r[0])}</th><td>${r[2] ? `${Yakka.yen(r[2].min)} 〜 ${Yakka.yen(r[2].max)}<span class="sub">${esc(r[1])}</span>` : '<span class="sub">処方の品目が見つかりませんでした</span>'}</td></tr>`).join('')}
      ${found.length ? `<tr><th>合計（1回分）</th><td><b>${Yakka.yen(lo)} 〜 ${Yakka.yen(hi)}</b>　3割負担なら ${Yakka.yen(lo * 0.3)} 〜 ${Yakka.yen(hi * 0.3)}</td></tr>` : ''}
    </table>
    <p class="hint">よく使われる5成分を、それぞれ1単位ずつ処方でそろえた場合の薬価です。実際のかぜ薬の配合量とは違うので、桁の感覚をつかむための目安として見てください。処方では、この薬代に診察料・調剤料が加わります。</p>`;
  }
})();
