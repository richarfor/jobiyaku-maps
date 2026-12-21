export default () => Svg('rnd', '新しい薬の分子が決まり承認されるまで', [
  T('新しい薬の分子が決まり、承認されるまで'),
  Txt(PH[0], {fw: 700, fill: INK, fs: 13}),
  Row([Step(0), Step(1), Step(2)], {gap: 30, arrows: hArrows}),
  Raw(30, (x, y, w) => { const c3 = x + w - (w - 60) / 6, c1 = x + (w - 60) / 6; return <path d={`M${c3} ${y}V${y + 14}H${c1}V${y + 28}`} fill='none' stroke={EDGE} strokeWidth='1.5' markerEnd={`url(#${ID}-a)`}/>; }),
  Row([Col([Txt(PH[1], {fw: 700, fill: INK, fs: 13}), Step(3)], {gap: 6}), Col([Txt(PH[2], {fw: 700, fill: INK, fs: 13}), Step(4)], {gap: 6}), Col([Txt(PH[3], {fw: 700, fill: INK, fs: 13}), Step(5)], {gap: 6})], {gap: 30, noStretch: true, arrows: (x, y, ws, H, gap) => hArrows(x, y + 18, ws, H - 18, gap)}),
  N(NOTE),
], {width: 760, gap: 10});
