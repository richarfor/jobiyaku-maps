'use strict';
/* 国の薬価基準収載品目リスト（docs/data/yakka.json）を読み、
   成分ごとの薬価、先発品と後発品の幅、同じ効果群の中での位置を計算する。
   解説ページと「薬を調べる」ページの両方から使う。 */
window.Yakka = (() => {
  let rows = [], meta = null, state = 'none', waiting = [];
  const norm = s => (s || '').normalize('NFKC').replace(/[\s　・（）()「」]/g, '')
    .replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60)).toLowerCase();
  const strip = n => n.replace(/（.*?）/g, '');
  const price = r => { const v = parseFloat(String(r[4]).replace(/,/g, '')); return isFinite(v) ? v : null; };
  // 薬価分類コードの上3桁が「効果群」。例：114 解熱鎮痛消炎剤
  const cls3 = r => String(r[0] || '').slice(0, 3);
  // 品名に「」が付くのは後発品（販売会社名が入る）という、収載リストの書き方の目安
  const isGeneric = r => /「.+」/.test(r[1]);
  const yen = n => n == null ? '—' : n.toLocaleString('ja-JP', {maximumFractionDigits: 2}) + '円';

  async function load() {
    if (state === 'ok' || state === 'fail') return state === 'ok';
    if (state === 'loading') return new Promise(r => waiting.push(r));
    state = 'loading';
    let ok = false;
    try {
      const res = await fetch('data/yakka.json');
      if (res.ok) { const j = await res.json(); rows = j.rows || []; meta = j.meta || null; ok = rows.length > 0; }
    } catch (e) { ok = false; }
    state = ok ? 'ok' : 'fail';
    waiting.splice(0).forEach(r => r(ok));
    return ok;
  }

  // 成分名でその成分の処方品目を集める。
  // 塩や水和物の違い（〜ナトリウム水和物、〜塩酸塩）は後ろに付くので前方一致で吸収し、
  // 光学異性体の記号（d-、l-、dl-）は収載リスト側の先頭に付くので外してから比べる。
  const ISOMER = /^(dl|d|l|dextro|levo)-/;
  function forIngredient(name, kind) {
    const k = norm(strip(name));
    if (k.length < 3) return [];
    return rows.filter(r => {
      if (kind && r[5] !== kind) return false;
      const n = norm(r[2]);
      return n.startsWith(k) || n.replace(ISOMER, '').startsWith(k);
    });
  }

  function summary(rs) {
    const ps = rs.map(price).filter(v => v != null).sort((a, b) => a - b);
    if (!ps.length) return null;
    const bra = rs.filter(r => !isGeneric(r)).map(price).filter(v => v != null);
    const gen = rs.filter(isGeneric).map(price).filter(v => v != null);
    return {
      n: rs.length, min: ps[0], max: ps[ps.length - 1],
      med: ps[Math.floor(ps.length / 2)],
      brand: bra.length ? {n: bra.length, min: Math.min(...bra), max: Math.max(...bra)} : null,
      generic: gen.length ? {n: gen.length, min: Math.min(...gen), max: Math.max(...gen)} : null,
      kinds: [...new Set(rs.map(r => r[5]).filter(Boolean))],
      cls: (() => { const c = {}; rs.forEach(r => { const k = cls3(r); if (k) c[k] = (c[k] || 0) + 1; });
        return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || null; })(),
    };
  }

  // 同じ効果群（薬効分類の上3桁）の全品目
  const inClass = c3 => rows.filter(r => cls3(r) === c3);

  return {load, norm, strip, price, cls3, isGeneric, yen, forIngredient, summary, inClass,
          get rows() { return rows; }, get meta() { return meta; }, get state() { return state; }};
})();

/* 同じ効果群の中での位置を示す分布マップ（対数目盛の点グラフ） */
window.distMap = function (all, mine, label) {
  const W = 660, H = 92, L = 46, R = 16, T = 30, B = 26;
  const ps = all.map(Yakka.price).filter(v => v != null && v > 0);
  if (ps.length < 3) return '<p class="hint">この効果群には、点を並べられるだけの品目がありませんでした。</p>';
  const lo = Math.min(...ps), hi = Math.max(...ps);
  const lg = v => Math.log10(Math.max(v, 0.01));
  const a = lg(lo), b = lg(hi), span = (b - a) || 1;
  const X = v => L + (W - L - R) * (lg(v) - a) / span;
  const mineSet = new Set(mine.map(r => r[0] + '|' + r[1]));
  const dots = all.map(r => { const p = Yakka.price(r); if (p == null || p <= 0) return '';
    const is = mineSet.has(r[0] + '|' + r[1]);
    return `<circle cx="${X(p).toFixed(1)}" cy="${T + 22}" r="${is ? 5 : 3}" fill="${is ? 'var(--cds-chart-categorical-1)' : 'var(--cds-chart-axis)'}" fill-opacity="${is ? 1 : 0.28}"${is ? '' : ' stroke="none"'}/>`;
  }).join('');
  // 目盛は1円・10円・100円…
  const ticks = [];
  for (let e = Math.floor(a); e <= Math.ceil(b); e++) { const v = Math.pow(10, e);
    if (v < lo / 1.5 || v > hi * 1.5) continue;
    ticks.push(`<line x1="${X(v).toFixed(1)}" x2="${X(v).toFixed(1)}" y1="${T + 8}" y2="${T + 36}" stroke="var(--cds-chart-grid)"/>
      <text x="${X(v).toFixed(1)}" y="${T + 52}" text-anchor="middle" font-size="11" fill="var(--cds-text-secondary)">${v >= 1 ? v.toLocaleString() : v}円</text>`); }
  const mp = mine.map(Yakka.price).filter(v => v != null && v > 0);
  const band = mp.length ? `<rect x="${X(Math.min(...mp)).toFixed(1)}" y="${T + 6}" width="${Math.max(2, X(Math.max(...mp)) - X(Math.min(...mp))).toFixed(1)}" height="32" fill="var(--cds-chart-categorical-1)" fill-opacity="0.1"/>` : '';
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}の薬価の分布">
    <text x="0" y="14" font-size="12" fill="var(--cds-text-secondary)">安い</text>
    <text x="${W}" y="14" text-anchor="end" font-size="12" fill="var(--cds-text-secondary)">高い</text>
    <line x1="${L}" x2="${W - R}" y1="${T + 22}" y2="${T + 22}" stroke="var(--cds-chart-grid)"/>
    ${band}${ticks.join('')}${dots}
    <text x="0" y="${T + 26}" font-size="11" fill="var(--cds-text-secondary)">薬価</text>
  </svg>
  <p class="hint">灰色の点が同じ効果群の全品目、青い点がこの成分の品目です。横軸は対数目盛（10倍ごとに同じ幅）。</p>`;
};
