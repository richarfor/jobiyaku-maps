const body = TINT, otcC = GOOD, rxC = K2;
const BODY = () => <g><g fill={body} stroke={EDGE} strokeWidth='1.25'><circle cx='380' cy='88' r='30'/><rect x='370' y='116' width='20' height='14'/><path d='M330 132Q380 122 430 132L446 150L440 300L320 300L314 150Z'/><path d='M318 138L290 150L268 292L284 295L306 178Z'/><path d='M442 138L470 150L492 292L476 295L454 178Z'/><path d='M324 300L376 300L370 476L344 476Z'/><path d='M384 300L436 300L416 476L390 476Z'/></g><g fill={otcC} fillOpacity='0.35' stroke={otcC} strokeWidth='1.25'><ellipse cx='380' cy='78' rx='18' ry='11' fill={rxC} stroke={rxC}/><circle cx='392' cy='97' r='5'/><circle cx='380' cy='128' r='5'/><ellipse cx='362' cy='176' rx='14' ry='22'/><ellipse cx='398' cy='176' rx='14' ry='22'/><circle cx='392' cy='196' r='8' fill={rxC} stroke={rxC}/><ellipse cx='400' cy='226' rx='18' ry='11'/><rect x='352' y='248' width='56' height='36' rx='12'/><circle cx='332' cy='142' r='6'/><circle cx='357' cy='392' r='8'/><circle cx='480' cy='248' r='6'/></g></g>;
// 番号の位置（体の上）と、引き出し線
const PIN = [[1, 362, 78], [2, 356, 176], [3, 392, 196], [4, 332, 142], [5, 397, 96], [6, 400, 226], [7, 380, 266], [8, 480, 248], [9, 357, 392]];
const S = 0.86, Y0 = 52;
const map = (x, y, w) => <g transform={`translate(${x + w / 2 - S * 380} ${y - S * Y0})`}><g transform={`scale(${S})`}>{BODY()}{PIN.map(p => <g key={p[0]}><circle cx={p[1]} cy={p[2]} r={13 / S} fill='var(--cds-chart-reference-tint)' stroke={EDGE} strokeWidth={1.25 / S}/><text x={p[1]} y={p[2] + 5 / S} textAnchor='middle' fontSize={14 / S} fontWeight='700' fill={INK}>{p[0]}</text></g>)}</g></g>;
const AREAS = [
  [1, '脳・神経・こころ', '睡眠改善薬・酔い止め', '抗うつ薬・睡眠薬・認知症の薬', 'h-処方薬の世界'],
  [2, 'のど・気管支・肺', '咳止め・痰切り・かぜ薬', '吸入ステロイド・ぜんそくの薬', 'h-咳-痰'],
  [3, '心臓・血管', 'ほとんどない（EPAなど一部）', '血圧・血栓・不整脈の薬', 'h-処方薬の世界'],
  [4, '筋肉（肩・腰）', '湿布・塗り薬', '筋肉のこわばりをとる薬', 'h-筋肉-関節の痛み-湿布-塗り薬'],
  [5, '目・鼻', 'アレルギーの薬・点眼・点鼻', '緑内障の点眼薬・舌下免疫療法', 'h-鼻-目のアレルギー-花粉症など'],
  [6, '胃', '制酸剤・H2ブロッカー', '強い胃酸の薬（PPI）・ピロリ菌の除菌', 'h-胃-胸やけ-胃痛-胃もたれ'],
  [7, '腸', '整腸薬・下痢止め・便秘薬', '潰瘍性大腸炎の薬・新しい便秘薬', 'h-腸-下痢-便秘'],
  [8, '皮膚', 'III群以下のステロイド・水虫薬', 'I・II群のステロイド・アトピーの薬', 'h-皮膚-湿疹-かぶれ-虫さされ-水虫'],
  [9, '関節（ひざなど）', '湿布・塗り薬', '関節リウマチ・骨粗しょう症の薬', 'h-筋肉-関節の痛み-湿布-塗り薬'],
];
const Item = a => w => {
  const H = layout({h: a[1], hs: 14.5}, w - 36), O = layout({l: ['市販：' + a[2]], fs: 13}, w - 36), X = layout({l: ['処方だけ：' + a[3]], fs: 13}, w - 36);
  const sh = (L, dy, fill) => L.rows.map(r => ({...r, dy: r.dy + dy, fill}));
  const rows = [...H.rows, ...sh(O, H.h + 3, otcC), ...sh(X, H.h + 3 + O.h, rxC)];
  const h = H.h + 3 + O.h + X.h + 8;
  return {h, d: (x, y) => <g key={k()}><a href={'#' + a[4]} className='hot'><rect x={x - 4} y={y - 4} width={w + 8} height={h} rx='8' fill='transparent'/>{Badge(x + 12, y + 12, a[0], EDGE)}{lines(rows, x + 32, y, 'start')}<text x={x + w - 6} y={y + 14} textAnchor='end' fontSize='13' fill={QUIET}>›</text></a></g>};
};
export default () => Svg('bodymap', '薬が効く場所の地図', [
  T('薬が効く場所の地図：どの領域にも、市販薬と処方だけの薬の両方がある'),
  Raw(436 * S, map),
  Raw(24, (x, y) => <g><circle cx={x + 8} cy={y + 10} r='6' fill={otcC} fillOpacity='0.35' stroke={otcC}/><text x={x + 20} y={y + 15} fontSize='13' fill={QUIET}>市販でも対応できる場所</text><circle cx={x + 180} cy={y + 10} r='6' fill={rxC} fillOpacity='0.35' stroke={rxC}/><text x={x + 192} y={y + 15} fontSize='13' fill={QUIET}>処方が中心の場所</text></g>),
  Txt('領域名を押すと、その節に移動します', {fs: 12.5}),
  ...AREAS.map(Item),
], {gap: 8});
