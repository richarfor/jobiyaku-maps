const protM = (x, y) => <g>
  <path d={`M${x} ${y + 12}Q${x} ${y} ${x + 12} ${y}H${x + 40}L${x + 48} ${y + 26}H${x + 70}L${x + 78} ${y}H${x + 108}Q${x + 120} ${y} ${x + 120} ${y + 12}V${y + 64}H${x}Z`} fill={TINT} stroke={EDGE} strokeWidth='1.4'/>
  <path d={`M${x + 41} ${y - 13}H${x + 77}L${x + 69} ${y + 24}H${x + 49}Z`} fill={K1} fillOpacity='0.35' stroke={K1} strokeWidth='1.6'/>
  <text x={x + 60} y={y + 52} textAnchor='middle' fontSize='12.5' fontWeight='700' fill={INK}>プラスミン（酵素）</text></g>;
const useBox = (c, title, lines, tag) => w => {
  const L = layout({h: title, hs: 13.5, q: lines, fs: 11.5}, w - 26);
  const h = L.h + 20;
  return {h, d: (x, y) => <g key={k()}><rect x={x} y={y} width={w} height={h} rx='9' fill={c} fillOpacity='0.08' stroke={c} strokeWidth='1.4'/>
    {lines2(L.rows, x + 13, y + 8)}
    <text x={x + w - 13} y={y + 22} textAnchor='end' fontSize='11.5' fontWeight='700' fill={c}>{tag}</text></g>};
};
const lines2 = (rows, x, y) => rows.map(r => <text key={k()} x={x} y={y + r.dy} fontSize={r.fs} fontWeight={r.fw || 400} fill={r.fill}>{r.t}</text>);
export default () => Svg('onemol', '1つの分子がいくつもの目的に使われる', [
  T('1つの分子が、いくつもの目的に使われる（トラネキサム酸の例）'),
  Bx({h: 'トラネキサム酸', q: ['1種類の分子'], c: K1, al: 'c'}),
  A({h: 24}),
  Raw(96, (x, y, w) => <g>{protM(x + w / 2 - 60, y + 22)}
    <text x={x + w / 2} y={y + 8} textAnchor='middle' fontSize='11.5' fontWeight='700' fill={K1}>くぼみにはまって働きを抑える</text></g>),
  Txt('プラスミンが止まると、2つのことが同時に起きる', {fs: 12, fw: 700}),
  Fork(2, {gap: 10}),
  useBox(K2, '血の固まりが溶けるのを防ぐ', ['→ 出血を止める（処方）', '薬価リストでは「止血剤」に分類される'], '処方'),
  useBox(GOOD, '炎症が進むのを抑える', ['→ のど・扁桃の痛み、はれ／口内炎（処方・市販）', '→ 湿疹・じんましんの赤み、かゆみ（処方）'], '市販にもある'),
], {gap: 8});
