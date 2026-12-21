export default () => Svg('rnd', '新しい薬の分子が決まり承認されるまで', [
  T('新しい薬の分子が決まり、承認されるまで'),
  Txt(PH[0], {fw: 700, fill: INK, fs: 13}),
  Step(0), A({h: 22}), Step(1), A({h: 22}), Step(2), A({h: 22}),
  Txt(PH[1], {fw: 700, fill: INK, fs: 13}), Step(3), A({h: 22}),
  Txt(PH[2], {fw: 700, fill: INK, fs: 13}), Step(4), A({h: 22}),
  Txt(PH[3], {fw: 700, fill: INK, fs: 13}), Step(5),
  N(NOTE),
], {gap: 6});
