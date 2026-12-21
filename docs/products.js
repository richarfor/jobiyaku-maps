// 市販薬の製品名の索引。PMDAの検索結果CSVから作ったもので、添付文書の本文は持たない。
// data/products.json が無ければ、何も出さずに黙って引き下がる。
(function () {
  const S = {rows: [], ing: [], cls: [], meta: null, state: 'idle'};
  const norm = s => (s || '').normalize('NFKC')
    .replace(/[\s\u3000・，,．.（）()「」『』【】\-－—–~〜/／]/g, '').toLowerCase();

  async function load() {
    if (S.state === 'done' || S.state === 'fail') return S.state === 'done';
    if (S.state === 'loading') { await S.p; return S.state === 'done'; }
    S.state = 'loading';
    S.p = (async () => {
      try {
        const r = await fetch('data/products.json');
        if (!r.ok) throw 0;
        const d = await r.json();
        S.rows = d.products || []; S.ing = d.ingredients || []; S.cls = d.classes || [];
        S.meta = {source: d.source, note: d.note, ings: S.ing, classes: S.cls};
        S.state = 'done';
      } catch { S.state = 'fail'; }
    })();
    await S.p;
    return S.state === 'done';
  }

  // 製品名の部分一致。q を空にして pick を渡すと、その条件で絞り込む
  function find(q, limit, pick) {
    const n = norm(q);
    if (!pick && n.length < 2) return [];
    const out = [];
    for (const r of S.rows) {
      const rec = {name: r[0], maker: r[1],
                   ing: (r[2] || []).map(i => S.ing[i]).filter(Boolean),
                   cls: (r[3] || []).map(i => S.cls[i]).filter(Boolean),
                   rtier: r[4] || ''};
      if (pick ? pick(rec) : norm(r[0]).includes(n)) {
        out.push(rec);
        if (limit && out.length >= limit) break;
      }
    }
    return out;
  }

  window.Products = {load, find, norm, get count() { return S.rows.length; },
                     get ready() { return S.state === 'done'; }, get meta() { return S.meta; }};
})();
