export default () => Svg('target', '薬の種類ごとに分子がくっつく相手が違う', [
  T('薬の種類ごとに、分子がくっつく相手が違う'),
  FitNarrow(),
  ...CARDS.map(Card),
], {gap: 10});
