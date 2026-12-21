export default () => Svg('target', '薬の種類ごとに分子がくっつく相手が違う', [
  T('薬の種類ごとに、分子がくっつく相手が違う'),
  Fit(148),
  Row([Card(CARDS[0]), Card(CARDS[1])], {gap: 12}),
  Row([Card(CARDS[2]), Card(CARDS[3])], {gap: 12}),
], {width: 760, gap: 14});
