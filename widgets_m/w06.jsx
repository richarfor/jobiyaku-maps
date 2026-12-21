const Bar = (letter, name, desc, c, frac) => w => {
  const bw = w * frac, L = layout({h: name, hs: 14.5, l: [desc], fs: 13.5}, bw - 62);
  const h = Math.max(56, L.h + 22);
  return {h, d: (x, y) => <g key={k()}><rect x={x} y={y} width={bw} height={h} rx='9' fill={c} fillOpacity='0.12' stroke={c} strokeWidth='1.5'/><rect x={x} y={y} width='44' height={h} rx='9' fill={c} fillOpacity='0.3'/><text x={x + 22} y={y + h / 2 + 7} textAnchor='middle' fontSize='20' fontWeight='700' fill={INK}>{letter}</text>{lines(L.rows, x + 56, y + 10, 'start')}</g>};
};
export default () => Svg('tier', '確認レベルが上がるほど買う前に確かめることが増える', [
  T('確認レベルが上がるほど、買う前に確かめることが増える'),
  Bar('S', '第1類・要指導医薬品', '薬剤師から説明を受けて買う（処方薬と同じ成分が多い）', CRIT, 1),
  Bar('A', '指定第2類', '箱の「してはいけないこと」を必ず読む', WARN, 0.9),
  Bar('B', '第2類', '飲む量と飲み合わせを読む', EDGE, 0.78),
  Bar('C', '第3類', '飲む量を守る', GOOD, 0.66),
  Txt('バーの長さ＝確かめることの多さ（イメージ）', {fs: 12.5}),
]);
