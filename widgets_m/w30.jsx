const Q = (h, cond, side, c) => w => {
  const pad = 14, L = layout({h, hs: 14.5}, w - 2 * pad), S = layout({l: [(cond ? cond + ' → ' : '→ ') + side], fs: 13.5}, w - 2 * pad - 20);
  const sh = S.h + 14, h2 = pad + L.h + 8 + sh + pad - 2;
  return {h: h2, d: (x, y) => <g key={k()}><rect x={x} y={y} width={w} height={h2} rx='9' fill='none' stroke={EDGE} strokeWidth='1.25'/>{lines(L.rows, x + pad, y + pad - 2, 'start')}<rect x={x + pad} y={y + pad + L.h + 6} width={w - 2 * pad} height={sh} rx='7' fill={c || TINT} fillOpacity={c ? 0.14 : 1} stroke={c || 'none'} strokeWidth='1.25'/>{lines(S.rows, x + pad + 10, y + pad + L.h + 6 + 5, 'start')}</g>};
};
export default () => Svg('buy', '迷ったらこの順番で考える', [
  T('迷ったら、この順番で考える'),
  Q('① 病院へ行くサインはある？', 'ある', '市販薬で様子を見ずに病院へ', CRIT), A(),
  Q('② 4つのグループのどれ？', '', '感染・アレルギー・痛み・消化'), A(),
  Q('③ 症状はいくつ？', '', '1つ→その症状の薬、複数→配合薬'), A(),
  Q('④ 箱で確認レベルと成分を見る', '', '確認レベルSは薬剤師の説明を受ける'), A(),
  Q('⑤ 手持ちの薬と成分が重ならない？', '重なる', 'どちらか一方だけを使う', WARN), A(),
  Q('⑥ 使う人の年齢・妊娠・持病は大丈夫？', '不安', '薬剤師に相談する', WARN), A(),
  Bx({h: '使う', q: ['説明書の量と日数を守る'], c: K1, al: 'c'}),
], {gap: 4});
