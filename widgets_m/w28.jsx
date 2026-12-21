export default () => Svg('dist', '薬は卸を通って処方の道と市販の道に分かれる', [
  T('薬は卸を通って、「処方の道」と「市販の道」に分かれる'),
  Bx({h: '製薬会社', q: ['作って出荷する'], al: 'c', pad: 11}),
  A(),
  Bx({h: '医薬品卸', q: ['各地に配送する'], al: 'c', pad: 11}),
  Fork(2, {gap: 12}),
  Row([
    Col([Txt('処方の道', {fw: 700, fill: K2, al: 'c'}), Bx({h: '病院・診療所', q: ['医師が処方箋を書く'], c: K2, op: 0.1, al: 'c', pad: 10, fs: 13}), A({h: 22}), Bx({h: '調剤薬局', q: ['薬剤師が薬を用意'], c: K2, op: 0.1, al: 'c', pad: 10, fs: 13}), Txt('値段は国が決める薬価、窓口は多くの人が3割', {fs: 12.5, fill: K2, fw: 700})], {gap: 6}),
    Col([Txt('市販の道', {fw: 700, fill: GOOD, al: 'c'}), Bx({h: 'ドラッグストア', q: ['薬局・ネットも'], c: GOOD, op: 0.1, al: 'c', pad: 10, fs: 13}), Txt('値段は店が決め、全額自分で払う', {fs: 12.5, fill: GOOD, fw: 700})], {gap: 6}),
  ], {gap: 12, noStretch: true, drop: true}),
  Join(2, {gap: 12}),
  Bx({h: '使う人', q: ['患者・購入者'], al: 'c', pad: 11}),
]);
