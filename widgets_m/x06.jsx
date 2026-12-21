const ROWS = [['自分の体の信号を一時的に止める','痛み止め・鼻炎薬・胃酸を抑える薬','症状で効いたか分かる。やめれば戻る','市販になりやすい',0],
  ['外から来た相手を叩く','抗菌薬・抗ウイルス薬','相手が何かを自分では特定できない','処方',1],
  ['数値を動かす','血圧・血糖・コレステロールの薬','自覚症状がなく、測らないと分からない','処方',1],
  ['体の調節の仕組みそのものを変える','ホルモン・免疫・脳に働く薬','効き始めも、やめ方にも手順が要る','処方',1]];
const row = r => w => { const c = r[4] ? K2 : GOOD;
  const H = layout({h: r[0], hs: 13.5}, w - 24), S = layout({q: [r[1]], fs: 11.5}, w - 24), J = layout({l: [r[2]], fs: 12}, w - 24);
  const sh = (L, dy, fill) => L.rows.map(x => ({...x, dy: x.dy + dy, fill: fill || x.fill}));
  const rows = [...H.rows, ...sh(S, H.h + 2), ...sh(J, H.h + 8 + S.h, INK)];
  const h = H.h + 8 + S.h + J.h + 42;
  return {h, d: (x, y) => <g key={k()}><rect x={x} y={y} width={w} height={h} rx='8' fill={c} fillOpacity='0.07' stroke={c} strokeWidth='1.25'/>
    {lines(rows, x + 12, y + 10, 'start')}
    <text x={x + 12} y={y + h - 12} fontSize='12.5' fontWeight='700' fill={c}>{r[3]}</text></g>}; };
export default () => Svg('line', '仕組みのちがいが市販と処方の線を決めている', [
  T('線は「効き目の強さ」ではなく、「自分だけで安全に使い切れるか」で引かれている'),
  ...ROWS.map(row),
], {gap: 8});
