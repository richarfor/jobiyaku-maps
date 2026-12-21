const pointLeft = (x, y, ws, H, gap) => <path d={`M${x + ws[0] + gap - 3} ${y + H / 2}H${x + ws[0] + 3}`} fill='none' stroke={EDGE} strokeWidth='1.5' markerEnd={`url(#${ID}-a)`}/>;
const step = (h, q) => Bx({h, q: [q], al: 'c', pad: 11, fs: 13});
const drug = (h, l, q, c) => Bx({h, l: [l], q: [q], c, al: 'c', pad: 11, fs: 13});
export default () => Svg('acid', '胃酸の薬はどこで止めるかで3タイプに分かれる', [
  T('胃酸の薬は「どこで止めるか」で3タイプに分かれる'),
  Row([Txt('胃酸が出る流れ', {fw: 700, fill: INK, al: 'c', fs: 13}), Txt('効く薬', {fw: 700, fill: INK, al: 'c', fs: 13})], {gap: 24, noStretch: true}),
  Row([step('「酸を出せ」の信号', '食事などで出る'), Sp(0)], {gap: 24}),
  A({at: 0.25}),
  Row([step('受け皿（H2）', '信号を受け取る'), drug('H2ブロッカー', '受け皿をふさぐ', '例：ファモチジン', K1)], {gap: 24, arrows: pointLeft}),
  A({at: 0.25}),
  Row([step('酸のポンプ', '酸を胃に送り出す'), drug('PPI', 'ポンプを止める', '処方が中心', K2)], {gap: 24, arrows: pointLeft}),
  A({at: 0.25}),
  Row([step('胃酸', '多すぎると胸やけ・胃痛'), drug('制酸剤', '出た酸を中和する', 'すぐ効くが短め', GOOD)], {gap: 24, arrows: pointLeft}),
  Sp(2),
  Bx({h: 'その他の胃の薬', q: ['胃の壁を守る・消化や動きを助ける'], fill: TINT, al: 'c'}),
]);
